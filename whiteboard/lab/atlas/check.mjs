// The guided check: one hand, open hand and fist, three held tries each (one for a recording). Pure: time and hands are handed in.
import {tryValue,result,MIN_FRAMES} from '../report.mjs';
import {FINGERS} from '../rom.mjs';

export const JOINTS=f=>f==='thumb'?['mcp','ip']:['mcp','pip','dip'];
// What one front camera can carry: the knuckle's bend in a fist, and nothing else. On a flat open hand the tracker's
// depth reads straight joints as bent (index end joint 41 to 43, middle joint of the middle finger 24 to 35 degrees, on
// one recorded hand and 267 public photos), so no straightening is reported. The rest is kept in the file as 'rough'.
export const reported=(finger,joint,movement)=>finger!=='thumb'&&joint==='mcp'&&movement==='flexion';
/** No number is shown or printed for this row; files saved by an older version count too. */
export const withheld=r=>!!r.trust||!reported(r.finger,r.joint,r.movement);
const middle=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:null;

export function createCheck({side,now,ready=2500,hold=2000,reps=3}){
  const steps=Array.from({length:reps},(_,i)=>i+1).flatMap(rep=>['open','fist'].map(move=>({move,rep})));
  const tries={},views={open:[],fist:[]},shares=[];
  let i=0,start=now+ready,frames=[],seen='none';
  return {side,
    /** hand: {side, angles, square, share}; null = no hand in this frame; undefined = no new frame. */
    feed(t,hand){
      if(i>=steps.length)return {done:true};
      const step=steps[i],p=(t-start)/hold;
      if(hand!==undefined)seen=!hand?'none':hand.side===side?'yes':'other';
      // a slow or warming device gets up to three times as long, not a blank try
      if(hand&&hand.side===side&&p>=0&&(p<1||(frames.length<MIN_FRAMES&&p<3))){frames.push(hand.angles);views[step.move].push(hand.square);shares.push(hand.share)}
      if(p>=1&&(frames.length>=MIN_FRAMES||p>=3)){
        for(const f of FINGERS)for(const j of JOINTS(f))(tries[`${f} ${j} ${step.move}`]??=[]).push(tryValue(frames.map(a=>a[f][j])));
        frames=[];i++;start=t+ready;
        if(i>=steps.length)return {done:true};
      }
      return {done:false,...steps[i],of:reps,seen,progress:Math.max(0,Math.min(1,(t-start)/hold)),waiting:t<start};
    },
    /** One row per joint and movement that was seen on at least two tries (of three). */
    rows(about){
      const share=middle(shares);
      return FINGERS.flatMap(finger=>JOINTS(finger).flatMap(joint=>['extension','flexion'].flatMap(movement=>{
        const move=movement==='extension'?'open':'fist',t=tries[`${finger} ${joint} ${move}`]??[],v=reps>1?result(t):t[0]??null,square=middle(views[move]);
        if(v===null)return [];
        return [{id:`${about.time}/${side}/${finger}/${joint}/${movement}`,kind:'camera',side,finger,joint,movement,motion:'active',bend_deg:v,
          tries:t.map(x=>x===null?'-':x).join(' '),trust:reported(finger,joint,movement)?null:'rough',
          palm_share:share===null?null:Math.round(share*100)/100,hand_view:square===null?null:square<.5?'side':'palm',...about}];
      })));
    }};
}
