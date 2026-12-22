// Measuring: runs a tracker, shows each joint's angle on the hand, and leads the short check. Raw angles are what is
// stored; only the drawing is smoothed. With no tracker running there is no number anywhere.
import {rom,palmNormal,FINGERS} from '../rom.mjs';
import {createCheck} from './check.mjs';
import {cameraTracker,recordedTracker} from './tracker.mjs';

export const JOINT={mcp:'Knuckle',pip:'Middle joint',dip:'End joint',ip:'End joint'};
const POINT=(i,j)=>i?4*i+1+['mcp','pip','dip'].indexOf(j):j==='mcp'?2:3;
const SAY={open:['Open your hand','Palm to the camera'],fist:['Make a fist','Little finger to the camera']};
const LINKS=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
export const modelSide=side=>side==='Left'?'left':'right';

export function createMeasure({model,view,video,picture,clip,shared,onState,onRows}){
  let tracker=null,check=null,shown=null,raf=0,move='',lead=0,before=null,alone=0,fresh=0;
  const state={on:false,busy:false,recorded:false,seen:false,stopped:false,say:null};
  const tell=()=>onState(state);
  const tags=finger=>Object.entries(shown?.[FINGERS[finger]]??{}).map(([j,v])=>({point:POINT(finger,j),
    label:v===null?`${JOINT[j]}: not seen`:finger===0||j!=='mcp'||v<30?`${JOINT[j]}: not reliable from this view`:`${JOINT[j]} ${Math.round(v)}°`}));
  function draw(hands){
    const c=picture,w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,g=c.getContext('2d');g.lineWidth=5;g.strokeStyle='#5ac8fa';g.fillStyle='#fff';
    for(const {image:p} of hands){
      g.beginPath();for(const [a,b] of LINKS){g.moveTo(p[a].x*w,p[a].y*h);g.lineTo(p[b].x*w,p[b].y*h)}g.stroke();
      for(const q of p){g.beginPath();g.arc(q.x*w,q.y*h,4,0,7);g.fill()}
    }
  }
  function frame(now){
    raf=requestAnimationFrame(frame);
    let hands=tracker.read(now),mine;
    // a camera that stops sending pictures must not leave its last angles on screen
    const was=state.stopped;
    if(hands){fresh=now;state.stopped=false}else if(!tracker.recorded&&now-fresh>1000){hands=[];fresh=now;state.stopped=true}
    if(was!==state.stopped)tell();
    if(hands){
      draw(hands);
      const read=hands.map(h=>({...rom({label:h.label,mirroredInput:false,score:h.score,image:h.image,world:h.world}),h}));
      // free look follows the one hand in view, once it has been alone for a while; a check keeps to its own hand
      alone=read.length===1&&read[0].side&&modelSide(read[0].side)!==model.state.side?alone+1:0;
      if(!check&&alone>=10&&modelSide(read[0].side)!==model.state.side)model.side(modelSide(read[0].side));
      const r=read.find(r=>r.side&&modelSide(r.side)===model.state.side);
      mine=null;
      if(r){
        const n=palmNormal(r.h.world.map(q=>[q.x,q.y,q.z]),r.h.label),p=r.h.image,a=tracker.aspect();
        mine={side:r.side,angles:r.angles,square:n?Math.abs(n[2]):1,share:Math.hypot((p[9].x-p[0].x)*a,p[9].y-p[0].y)};
        shown=Object.fromEntries(FINGERS.map(f=>[f,Object.fromEntries(Object.entries(r.angles[f]).map(([j,v])=>{const was=shown?.[f]?.[j];return [j,v===null?null:was==null?v:was+(v-was)*.5]}))]));
        view.pose(shown,tags);
      }else if(shown){shown=null;view.pose(null,tags)}
      if(!!r!==state.seen){state.seen=!!r;tell()}
    }
    if(!check)return;
    const s=check.feed(now,mine);
    if(s.done){const c=check;check=null;state.say=null;model.focus(before);onRows(c,tracker);tell();return}
    const key=s.move+s.rep;if(key!==move){move=key;tracker.seek?.(s.move,lead)}
    state.say={title:SAY[s.move][0],line:state.stopped?'The camera stopped':s.seen==='other'?'That looks like the other hand':s.seen==='none'?'I cannot see your hand yet':state.recorded?'':SAY[s.move][1],
      count:`${model.state.side==='left'?'Left':'Right'} hand${s.of>1?`, ${s.rep} of ${s.of}`:''}`,progress:s.progress};
    tell();
  }
  return {state,
    async start(from){
      this.stop();state.busy=true;tell();
      try{tracker=from==='recorded'?recordedTracker(clip):shared?shared.open():await cameraTracker(video)}finally{state.busy=false;tell()}
      state.on=true;state.recorded=tracker.recorded;state.shared=!!tracker.shared;if(tracker.side)model.side(modelSide(tracker.side));
      view.pose(null,tags);fresh=performance.now();raf=requestAnimationFrame(frame);tell();
    },
    check(){
      if(!tracker)return;
      lead=tracker.recorded?1500:2500;before=model.state.finger;move='';
      if(tracker.side)model.side(modelSide(tracker.side));
      // a recording holds each shape once, so it counts once
      check=createCheck({side:model.state.side==='left'?'Left':'Right',now:performance.now(),ready:lead,reps:tracker.recorded?1:3});
    },
    stop(){
      cancelAnimationFrame(raf);tracker?.stop();tracker=check=shown=null;Object.assign(state,{on:false,seen:false,stopped:false,say:null});
      view.pose(null);tell();
    }};
}
