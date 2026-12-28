// The guided check: one hand, open hand and fist, three held tries each (one for a recording). Pure: time and hands are handed in.
import {tryValue,result,MIN_FRAMES} from '../report.mjs';
import {FINGERS} from '../rom.mjs';

export const JOINTS=f=>f==='thumb'?['mcp','ip']:['mcp','pip','dip'];
// What one front camera can carry: the knuckle's bend in a fist, and nothing else. On a flat open hand the tracker's
// depth reads straight joints as bent (index end joint 41 to 43, middle joint of the middle finger 24 to 35 degrees, on
// one recorded hand and 267 public photos), so no straightening is counted as reliable. The rest is kept in the file as 'rough'.
export const reported=(finger,joint,movement)=>finger!=='thumb'&&joint==='mcp'&&movement==='flexion';
/** No number is shown or printed for this row; files saved by an older version count too. */
export const withheld=r=>!!r.trust||!reported(r.finger,r.joint,r.movement);
// Two readings of one joint: '3d' = the tracker's 3D points, 'picture' = the picture points with their depth. On one
// recorded pair of flat hands the picture reads all 24 finger joints within 10 degrees of straight and 3D up to 41, so a
// finger's straight end comes from the picture. On that person's fist the picture read middle joints at 119 to 131, so the
// bent end stays 3D. The other reading is kept beside it in other_deg.
export const pointsFor=(finger,movement)=>finger!=='thumb'&&movement==='extension'?'picture':'3d';
// Past these a reading is a tracking fault, not a joint. A wide outer bound of our own choosing, not a normal range. A swan neck
// finger's middle joint does bend back past 10; of 4,212 readings of one healthy person 15 passed 10 and none passed 20.
// A thumb's end joint can bend back past 50; one healthy person's reads 25 to 35 in three recordings, by both camera methods.
const LIMITS={mcp:[-30,100],pip:[-40,120],dip:[-20,90],ip:[-60,100]};
export const furthest=joint=>LIMITS[joint][1],least=joint=>LIMITS[joint][0];
/** A reading past what the joint can do counts as the furthest it can go. It is never left out: that emptied whole fingers off the sheet. */
export const within=(joint,v)=>Number.isFinite(v)?Math.max(least(joint),Math.min(furthest(joint),v)):v;
export const possible=(joint,v)=>Number.isFinite(v)&&v>=LIMITS[joint][0]&&v<=LIMITS[joint][1];
export const share=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s.length?Math.round(s[Math.round(p*(s.length-1))]):null};
/** One frame's bend of one joint over the whole session: the picture reading while the finger is open, the 3D reading once
 * it is curled, and a smooth mix between, by how curled the picture shows it. 40 and 110 degrees are our own choice. */
export function bendNow(hand,finger,joint){
  const deep=hand.angles[finger][joint],flat=hand.flat?.[finger][joint],curl=hand.curl?.[finger];
  if(finger==='thumb'||!Number.isFinite(flat)||!Number.isFinite(curl)||!Number.isFinite(deep))return deep;
  const k=Math.max(0,Math.min(1,(curl-40)/70)),w=k*k*(3-2*k);return flat*(1-w)+deep*w;
}
const LINE=48; // points in the small line of a session
const middle=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:null;

const OPPOSITE={Left:'Right',Right:'Left'};
// The second hand is measured along the way and may be doing something else, so it counts only while it plainly holds the
// asked shape: open = no middle joint reads past OPEN; fist = the middle joints turned at least CLOSED since open. A stiff
// hand can miss these; it is then left out here and measured on its own. Both limits are our own starting choices.
const OPEN=60,CLOSED=20;

/** The whole session of one joint: 5th and 95th percentile, how many readings, how many no hand could do, and its line. */
export function sessionOf(session,finger,joint,now=hand=>bendNow(hand,finger,joint),good=v=>possible(joint,v),keep=v=>within(joint,v)){
  const all=session.map(({t,hand})=>[t,now(hand)]).filter(([,v])=>Number.isFinite(v)),ok=all.filter(([,v])=>good(v)),v=ok.map(q=>q[1]);
  if(!all.length)return {p05_deg:null,p95_deg:null,readings:0,skipped:all.length,seconds:null,line:null};
  const from=all[0][0],step=(all.at(-1)[0]-from)/LINE||1,bins=Array.from({length:LINE},()=>[]);
  for(const [t,b] of all)bins[Math.min(LINE-1,Math.floor((t-from)/step))].push(keep(b));
  return {p05_deg:share(v,.05),p95_deg:share(v,.95),readings:v.length,skipped:all.length-v.length,seconds:Math.round((all.at(-1)[0]-from)/1000),line:bins.map(b=>b.length?Math.round(middle(b)):'-').join(' ')};
}

/** side: 'Left' or 'Right' measures that hand, and the other one along the way. 'Both' asks for the two together.
 * moves: the shapes to hold, in order. 'point' is the index straight and the other three bent; it only feeds curls(). */
export function createCheck({side,now,ready=2500,hold=2000,reps=3,moves=['open','fist']}){
  const both=side==='Both',asked=both?['Left','Right']:[side],hands={};
  for(const s of both?asked:[side,OPPOSITE[side]])hands[s]={tries:{},flats:{},curls:{},views:Object.fromEntries(moves.map(m=>[m,[]])),shares:[],frames:[],flat:[],bends:[],holds:{},session:[]};
  const steps=Array.from({length:reps},(_,i)=>i+1).flatMap(rep=>moves.map(move=>({move,rep})));
  let i=0,start=now+ready,heard=-Infinity,seen=both?[]:'none';
  const keep=(hand,move)=>{const k=hands[hand.side];k.frames.push(hand.angles);if(hand.flat)k.flat.push(hand.flat);if(hand.curl)k.bends.push(hand.curl);k.views[move].push(hand.square);k.shares.push(hand.share)};
  const of=(who,f,j,m,from='tries')=>{const t=hands[who][from][`${f} ${j} ${m}`]??[];return reps>1?result(t):t[0]??null};
  const turned=(who,m)=>middle(FINGERS.slice(m==='point'?2:1).map(f=>[of(who,f,'pip',m),of(who,f,'pip','open')]).filter(p=>!p.includes(null)).map(([a,b])=>a-b));
  /** Did this hand hold the asked shape? The one hand that was asked for alone is taken as it is. */
  const held=(who,m)=>{
    if(who===side)return true;
    const flat=f=>{const v=of(who,f,'pip','open');return v!==null&&v<OPEN};
    if(!FINGERS.slice(1).every(flat))return false;
    if(m==='open')return true;
    const index=of(who,'index','pip',m);
    return turned(who,m)>=CLOSED&&(m!=='point'||(index!==null&&index<OPEN));
  };
  return {side,held,
    /** hand: {side, angles, square, share, curl?}; null = no hand in this frame; undefined = no new frame.
     * For 'Both', hand is the list of hands in the frame. clock: a recording's own time, so no frame counts twice. */
    feed(t,hand,other,clock=t){
      if(i>=steps.length)return {done:true};
      const step=steps[i],p=(t-start)/hold,short=s=>hands[s].frames.length<MIN_FRAMES;
      const list=hand===undefined?[]:both?hand??[]:[hand?.side===side?hand:null,other?.side===side?null:other].filter(Boolean);
      if(hand!==undefined)seen=both?asked.filter(s=>list.some(h=>h.side===s)):!hand?'none':hand.side===side?'yes':'other';
      if(hand!==undefined&&clock>heard){heard=clock;for(const h of list)hands[h.side]?.session.push({t:clock,hand:h})}
      // a slow or warming device gets up to three times as long, not a blank try
      for(const h of list)if(hands[h.side]&&p>=0&&(p<1||(asked.includes(h.side)&&short(h.side)&&p<3)))keep(h,step.move);
      // with both asked, a hand that is not there at all is not waited for so long
      const gone=both&&p>=1.5&&asked.some(s=>!short(s))&&asked.every(s=>!short(s)||!hands[s].frames.length);
      if(p>=1&&(!asked.some(short)||p>=3||gone)){
        for(const k of Object.values(hands)){
          for(const f of FINGERS){
            for(const j of JOINTS(f))for(const [to,from] of [[k.tries,k.frames],[k.flats,k.flat]]){
              const at=`${f} ${j} ${step.move}`,v=from.map(a=>a[f][j]).filter(Number.isFinite);(to[at]??=[]).push(tryValue(from.map(a=>a[f][j])));
              (k.holds[(to===k.flats?'picture ':'3d ')+at]??=[]).push(...v);
            }
            if(f!=='thumb')(k.curls[`${f} ${step.move}`]??=[]).push(tryValue(k.bends.map(b=>b[f])));
          }
          k.frames=[];k.flat=[];k.bends=[];
        }
        i++;start=t+ready;
        if(i>=steps.length)return {done:true};
      }
      return {done:false,...steps[i],index:i,total:steps.length,of:reps,seen,progress:Math.max(0,Math.min(1,(t-start)/hold)),waiting:t<start};
    },
    /** One row per hand, joint and movement that was seen on at least two tries (of three). */
    rows(about){return Object.keys(hands).flatMap(who=>{
      const {tries,flats,views,shares,holds,session}=hands[who],near=middle(shares),ok={open:held(who,'open'),fist:held(who,'fist')};
      return FINGERS.flatMap(finger=>JOINTS(finger).flatMap(joint=>{const whole=sessionOf(session,finger,joint);return ['extension','flexion'].flatMap(movement=>{
        const move=movement==='extension'?'open':'fist',deep=of(who,finger,joint,move),seen=of(who,finger,joint,move,'flats'),flat=seen!==null&&pointsFor(finger,movement)==='picture',v=flat?seen:deep,t=(flat?flats:tries)[`${finger} ${joint} ${move}`]??[],square=middle(views[move]??[]);
        if(v===null||!ok[move])return [];
        return [{id:`${about.time}/${who}/${finger}/${joint}/${movement}`,kind:'camera',side:who,finger,joint,movement,motion:'active',bend_deg:v,
          tries:t.map(x=>x===null?'-':x).join(' '),trust:reported(finger,joint,movement)?null:'rough',points:flat?'picture':'3d',other_deg:flat?deep:seen,
          low_deg:share(holds[`${flat?'picture':'3d'} ${finger} ${joint} ${move}`],.05),high_deg:share(holds[`${flat?'picture':'3d'} ${finger} ${joint} ${move}`],.95),...whole,
          palm_share:near===null?null:Math.round(near*100)/100,hand_view:square===null?null:square<.5?'side':'palm',...about}];
      })}));
    })},
    /** Each finger's own curl range, for hand control (../record/profile.mjs): the held tries of every shape. */
    curls({time,device,sample=false}){return Object.keys(hands).flatMap(who=>{
      const at=(f,m)=>moves.includes(m)&&held(who,m)?(hands[who].curls[`${f} ${m}`]??[]).filter(v=>v!==null):[];
      return FINGERS.slice(1).flatMap(finger=>{
        const open=at(finger,'open'),point=at(finger,'point'),fist=at(finger,'fist');
        return open.length?[{time,device,sample,side:who,finger,open,point,fist}]:[];
      });
    })}};
}
