// A free session: the person opens and closes their hands as they like, and every joint is measured as they go. No steps and
// no holding still. Pure: time and hands are handed in. Rows are the same kind the guided check gives (check.mjs), so the
// file, the clinic correction and the report are shared.
import {FINGERS} from '../rom.mjs';
import {JOINTS,bendNow,possible,reported,pointsFor,share,sessionOf} from './check.mjs';

/** A finger that moved less than this between its ends has only one end; under FLAT it is the open one. Our own choices. */
const MOVED=25,FLAT=60;
/** Readings within this share of a finger's own travel from an end count as that end. */
const NEAR={open:.08,closed:.15};
const FEWEST=3,GAP=300; // readings for an end; milliseconds that part one visit from the next
const middle=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
const sum=(a,finger)=>{const v=JOINTS(finger).map(j=>a?.[finger][j]);return v.every(Number.isFinite)?v.reduce((x,y)=>x+y,0):null};
/** The whole finger, knuckle to tip. Therapists write it as total active motion. */
const whole=v=>Number.isFinite(v)&&v>=-60&&v<=320;
const reading=(hand,from,finger,joint)=>{const a=from==='picture'?hand.flat:hand.angles;return joint==='total'?sum(a,finger):a?.[finger][joint]};
/** False when a joint reads bent backwards further than any finger goes. A fingertip that points at the camera flips between 60
 * forwards and 60 backwards in the picture reading, and the middle of the two is a bend nobody made. */
const forward=(hand,from,finger,joint)=>{const a=from==='picture'?hand.flat:hand.angles;return (joint==='total'?JOINTS(finger):[joint]).every(j=>!(a?.[finger][j]<0)||possible(j,a[finger][j]))};
export const totalNow=(hand,finger)=>{const v=JOINTS(finger).map(j=>bendNow(hand,finger,j));return v.every(Number.isFinite)?v.reduce((x,y)=>x+y,0):null};

export function createSession(){
  const hands={Left:[],Right:[]};let heard=-Infinity;
  /** The readings with this finger open, and with it closed. */
  function ends(side,finger){
    const all=hands[side].map(f=>({...f,c:totalNow(f.hand,finger)})).filter(f=>whole(f.c));if(all.length<FEWEST)return {open:[],closed:[]};
    const v=all.map(f=>f.c),lo=share(v,.05),hi=share(v,.95),far=hi-lo;
    if(far<MOVED)return hi<FLAT?{open:all,closed:[]}:{open:[],closed:[]};
    return {open:all.filter(f=>f.c<=lo+far*NEAR.open),closed:all.filter(f=>f.c>=hi-far*NEAR.closed)};
  }
  /** A slow device reads twice a second, so its next reading always comes later than GAP: one and a half of its own steps then. */
  const gap=side=>{const a=hands[side],steps=a.slice(1).map((f,i)=>f.t-a[i].t);return Math.max(GAP,1.5*(middle(steps)??0))};
  const visits=(side,list)=>{const most=gap(side);return list.reduce((out,f)=>{const was=out.at(-1);if(was&&f.t-was.at(-1).t<most)was.push(f);else out.push([f]);return out},[])};
  return {
    /** What the two-hand view needs: each joint as it is measured, so the drawing and the numbers agree. */
    angles:hand=>Object.fromEntries(FINGERS.map(f=>[f,{...hand.angles[f],...Object.fromEntries(JOINTS(f).map(j=>[j,possible(j,bendNow(hand,f,j))?bendNow(hand,f,j):hand.angles[f][j]]))}])),
    /** list: every hand in this frame. clock: a recording's own time, so no frame counts twice. */
    feed(t,list){if(!list||t<=heard)return;heard=t;
      // two hands with one name: nobody can say which is which, so neither counts
      for(const side of Object.keys(hands)){const mine=list.filter(h=>h.side===side);if(mine.length===1)hands[side].push({t,hand:mine[0]})}},
    count:side=>hands[side].length,
    /** How many times this hand has closed so far: what most of its fingers say. */
    closed:side=>middle(FINGERS.slice(1).map(f=>visits(side,ends(side,f).closed).filter(g=>g.length>=FEWEST).length)),
    /** For the bands on the live screen: 5th and 95th percentile so far. */
    span(side,finger,joint='total'){
      const v=hands[side].map(f=>joint==='total'?totalNow(f.hand,finger):bendNow(f.hand,finger,joint)).filter(v=>joint==='total'?whole(v):possible(joint,v));
      return v.length<FEWEST?null:{p05:share(v,.05),p95:share(v,.95)};
    },
    rows(about){return Object.keys(hands).flatMap(side=>{
      const all=hands[side];if(all.length<FEWEST)return [];
      const near=middle(all.map(f=>f.hand.share)),square=middle(all.map(f=>f.hand.square));
      return FINGERS.flatMap(finger=>{
        const end=ends(side,finger);
        return [...JOINTS(finger),'total'].flatMap(joint=>{
          const run=joint==='total'?sessionOf(all,finger,joint,f=>totalNow(f,finger),whole):sessionOf(all,finger,joint);
          return ['extension','flexion'].flatMap(movement=>{
            const list=end[movement==='extension'?'open':'closed'],from=pointsFor(finger,movement),read=(f,p)=>reading(f.hand,p,finger,joint);
            const v=list.map(f=>read(f,from)).filter(Number.isFinite),other=list.filter(f=>forward(f.hand,from==='3d'?'picture':'3d',finger,joint)).map(f=>read(f,from==='3d'?'picture':'3d')).filter(Number.isFinite);
            if(v.length<FEWEST)return [];
            const tries=visits(side,list).map(g=>g.map(f=>read(f,from)).filter(Number.isFinite)).filter(g=>g.length>=FEWEST).map(g=>Math.round(middle(g))).slice(0,12);
            return [{id:`${about.time}/${side}/${finger}/${joint}/${movement}`,kind:'camera',side,finger,joint,movement,motion:'active',bend_deg:Math.round(middle(v)),
              tries:tries.join(' '),trust:joint!=='total'&&reported(finger,joint,movement)?null:'rough',points:from,other_deg:other.length?Math.round(middle(other)):null,
              low_deg:share(v,.05),high_deg:share(v,.95),...run,palm_share:Math.round(near*100)/100,hand_view:square<.5?'side':'palm',...about}];
          });
        });
      });
    })},
    /** Each finger's own curl range, for hand control (../record/profile.mjs). */
    curls({time,device,sample=false}){return Object.keys(hands).flatMap(side=>FINGERS.slice(1).flatMap(finger=>{
      const end=ends(side,finger),of=list=>visits(side,list).filter(g=>g.filter(f=>Number.isFinite(f.hand.curl?.[finger])).length>=FEWEST).map(g=>Math.max(0,Math.round(middle(g.map(f=>f.hand.curl?.[finger]).filter(Number.isFinite))))).slice(0,12);
      return end.open.length?[{time,device,sample,side,finger,open:of(end.open),point:[],fist:of(end.closed)}]:[];
    }))},
  };
}
