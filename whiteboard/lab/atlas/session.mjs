// A free session: the person opens and closes their hands as they like, and every joint is measured as they go. No steps and
// no holding still. Pure: time and hands are handed in. Rows are the same kind the guided check gives (check.mjs), so the
// file, the clinic correction and the report are shared.
import {FINGERS} from '../rom.mjs';
import {JOINTS,bendNow,possible,furthest,within,reported,pointsFor,share,sessionOf} from './check.mjs';

/** A finger that moved less than this between its ends has only one end; under FLAT it is the open one. Our own choices. */
const MOVED=25,FLAT=60;
/** Readings within this share of a finger's own travel from an end count as that end. */
const NEAR={open:.08,closed:.15};
/** Fewer readings than this is a glimpse of a hand, not play. */
const WHILE=20;
const FEWEST=3,GAP=300; // readings for an end; milliseconds that part one visit from the next
const middle=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
/** The whole finger, knuckle to tip: therapists write it as total active motion. No joint adds more than it can bend. */
const sum=(a,finger)=>{const v=JOINTS(finger).map(j=>within(j,a?.[finger][j]));return v.every(Number.isFinite)?v.reduce((x,y)=>x+y,0):null};
const reading=(hand,from,finger,joint)=>{const a=from==='picture'?hand.flat:hand.angles;return joint==='total'?sum(a,finger):a?.[finger][joint]};
/** False when a joint reads bent backwards further than any finger goes. A fingertip that points at the camera flips between 60
 * forwards and 60 backwards in the picture reading, and the middle of the two is a bend nobody made. */
const forward=(hand,from,finger,joint)=>{const a=from==='picture'?hand.flat:hand.angles;return (joint==='total'?JOINTS(finger):[joint]).every(j=>!(a?.[finger][j]<0)||possible(j,a[finger][j]))};
export const totalNow=(hand,finger)=>{const v=JOINTS(finger).map(j=>within(j,bendNow(hand,finger,j)));return v.every(Number.isFinite)?v.reduce((x,y)=>x+y,0):null};

/** How closed the finger is, to find its two ends. The readings as they came, so a joint read past its limit still tells a deep fist from a
 * loose one. A sum no finger makes, over 320 or under -60, is one wild joint or a very deep fist: then no joint adds more than it can bend. */
const depth=(hand,finger)=>{const v=JOINTS(finger).map(j=>bendNow(hand,finger,j)),c=v.reduce((x,y)=>x+y,0);return v.every(Number.isFinite)&&c>=-60&&c<=320?c:totalNow(hand,finger)};

/** The palm is turned more than 70 degrees from the camera, so the fingers cover each other. On one person far from the camera about
 * half of such readings were lost (HO-Cap, thread hand accuracy); a close hand is not measured. square: read.mjs. */
export const edgeOn=hand=>hand.square<.34;
export function createSession(){
  const hands={Left:[],Right:[]},edge={Left:0,Right:0};let heard=-Infinity;
  /** The readings of this finger, without the ones that jump away for a frame or two and come straight back: no finger does that, and a few of
   * them once became the whole answer. A bend that lasts three readings stays, however deep. Readings far apart in time have no neighbours to judge by. */
  function steady(side,finger){
    const all=hands[side].map(f=>({...f,c:depth(f.hand,finger)})).filter(f=>f.c!==null);
    return all.filter((f,i)=>{const near=all.slice(Math.max(0,i-2),i+3).filter(q=>Math.abs(q.t-f.t)<=GAP);return near.length<5||Math.abs(f.c-middle(near.map(q=>q.c)))<=MOVED});
  }
  /** The readings with this finger open, and with it closed. */
  function ends(side,finger){
    const all=steady(side,finger);if(all.length<FEWEST)return {open:[],closed:[]};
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
      for(const side of Object.keys(hands)){const mine=list.filter(h=>h.side===side);if(mine.length!==1)continue;if(edgeOn(mine[0]))edge[side]++;else hands[side].push({t,hand:mine[0]})}},
    count:side=>hands[side].length,
    /** Seen, but mostly edge on: its numbers would be few or none, and the person can do something about it. */
    turned:side=>edge[side]>=FEWEST&&edge[side]>hands[side].length,
    /** How many times this hand has closed so far: what most of its fingers say. */
    closed:side=>middle(FINGERS.slice(1).map(f=>visits(side,ends(side,f).closed).filter(g=>g.length>=FEWEST).length)),
    /** For the bands on the live screen: how far it went so far. The 5th and 95th percentile, or further once three readings in a row went
     * there: after a long open hand the first short fist is far less than 5% of the readings. */
    span(side,finger,joint='total'){
      const v=steady(side,finger).map(f=>joint==='total'?totalNow(f.hand,finger):within(joint,bendNow(f.hand,finger,joint))).filter(Number.isFinite);
      if(v.length<FEWEST)return null;let low=share(v,.05),high=share(v,.95);
      for(let i=2;i<v.length;i++){const a=[v[i-2],v[i-1],v[i]];high=Math.max(high,Math.round(Math.min(...a)));low=Math.min(low,Math.round(Math.max(...a)))}
      return {p05:low,p95:high};
    },
    /** For play, where nobody asked for a full movement: the range a joint was used over, 5th to 95th percentile. band: how far apart the
     * two camera methods put each end; null when only one of them read this joint. Not the camera's error. past: it was read as bent further
     * than that joint goes. Such a reading counts as the furthest bend: leaving it out made a full fist look half bent. */
    used(side,finger,joint){
      const of=read=>{const v=hands[side].map(f=>read(f.hand)).map(v=>v>furthest(joint)?furthest(joint):v).filter(v=>possible(joint,v));return v.length<WHILE?null:[share(v,.05),share(v,.95)]};
      const main=of(h=>bendNow(h,finger,joint)),ways=[of(h=>h.angles[finger][joint]),of(h=>h.flat?.[finger][joint])];
      if(!main)return null;const both=ways.every(Boolean)?[...ways,main]:null,ends=i=>both.map(w=>w[i]);
      return {low:main[0],high:main[1],past:main[1]===furthest(joint),band:both&&{low:[Math.min(...ends(0)),Math.max(...ends(0))],high:[Math.min(...ends(1)),Math.max(...ends(1))]}};
    },
    rows(about){return Object.keys(hands).flatMap(side=>{
      const all=hands[side];if(all.length<FEWEST)return [];
      const near=middle(all.map(f=>f.hand.share)),square=middle(all.map(f=>f.hand.square));
      return FINGERS.flatMap(finger=>{
        const end=ends(side,finger),kept=steady(side,finger);
        return [...JOINTS(finger),'total'].flatMap(joint=>{
          const run=joint==='total'?sessionOf(kept,finger,joint,f=>totalNow(f,finger),Number.isFinite,v=>v):sessionOf(kept,finger,joint);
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
