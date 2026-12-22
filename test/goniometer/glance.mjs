// What the readout says about a session. Pure: rows from the person's file in, plain facts out.
// Each finger is one whole curl, knuckle to tip, and its joints. Both ends are always ranges: the 5th to 95th percentile of
// the readings there, widened to both camera methods where neither can be preferred. That is the camera's own spread. A
// plus or minus against a goniometer appears only when this device's own clinic readings gave one.
import {history} from '../whiteboard/lab/atlas/results.mjs';
import {JOINTS,withheld,possible} from '../whiteboard/lab/atlas/check.mjs';
import {FINGERS} from '../whiteboard/lab/rom.mjs';
import {correct,fitAll,group,RULES} from '../whiteboard/lab/record/correction.mjs';

export const SIDES=['Left','Right'],FULL=270,topOf=joint=>joint==='total'?FULL:120; // the whole-finger scale; joints use 0 to 120
export const JOINT={total:'Whole finger',mcp:'Knuckle',pip:'Middle',dip:'End',ip:'End'},CLINIC={total:'TAM',mcp:'MCP',pip:'PIP',dip:'DIP',ip:'IP'};
const cap=s=>s[0].toUpperCase()+s.slice(1),last=a=>a[a.length-1],when=r=>Date.parse(r.time);
const newest=(rows,side)=>last(rows.filter(r=>r.kind==='camera'&&r.side===side).sort((a,b)=>when(a)-when(b)));
const ok=(joint,v)=>joint==='total'?Number.isFinite(v)&&v>=-60&&v<=320:possible(joint,v);
// past these no finger joint bends; a reading there says "bent all the way", not how far
const MOST={mcp:100,pip:120,dip:90,ip:100,total:320};

function one(rows,fits,now,finger,joint){
  const get=move=>{const all=now?history(rows,now.side,finger,joint,move,!!now.sample):[],r=last(all);return r&&r.time===now.time?{r,all}:null};
  const bent=get('flexion'),flat=get('extension'),any=bent?.r??flat?.r;if(!any)return null;
  const out={joint,p05:any.p05_deg,p95:any.p95_deg,readings:any.readings??0,seconds:any.seconds??null,line:any.line?any.line.split(' ').map(v=>v==='-'?null:+v):null,open:null,closed:null,weak:false,past:false,best:null,error:'',progress:'',before:null,openRow:flat?.r??null,row:bent?.r??null};
  const ends=(r,both)=>{const t=(r.tries??'').split(' ').filter(Boolean).map(Number).filter(Number.isFinite),v=[r.low_deg??Math.min(...t,r.bend_deg),r.high_deg??Math.max(...t,r.bend_deg),both?r.other_deg:null].filter(v=>v!==null&&ok(joint,v));return v.length?[Math.min(...v),Math.max(...v)]:null};
  if(flat)out.open=ends(flat.r,false);
  if(!bent)return out;
  const r=bent.r,fixed=correct(r,fits),fit=fits.get(group(r)),mine=r.device?bent.all.filter(x=>x.device===r.device):[r];
  out.weak=!fixed&&withheld(r);
  if(fixed){const by=Math.max(1,Math.round(fixed.band)),v=Math.round(fixed.bend_deg);out.closed=[v-by,v+by];out.best=v;out.error=`±${by}° against a goniometer, from ${fixed.pairs} clinic readings`}
  else{
    out.closed=ends(r,out.weak);out.past=!ok(joint,r.bend_deg)||(r.high_deg??0)>MOST[joint];
    // bent as far as a joint goes: the band runs to the end, and the number says at least
    if(out.past&&r.bend_deg>0){out.closed=[out.closed?.[0]??MOST[joint],MOST[joint]];out.p95=Math.max(out.p95??0,out.closed[0])}
    if(fit?.n)out.progress=fit.n<RULES.fewest?`${fit.n} of ${RULES.fewest} clinic readings`:'Clinic readings do not agree enough yet';
  }
  // the middle reading, for the mark on the bar; a reading no joint can do has none
  if(!fixed&&out.closed&&!out.past&&ok(joint,r.bend_deg))out.best=Math.max(out.closed[0],Math.min(out.closed[1],r.bend_deg));
  if(mine.length>1)out.before=mine.at(-2).bend_deg;
  return out;
}
/** {when, sample, readings, seconds, fingers:[{finger, name, joints:[key], Left:{total, mcp, ...}|null, Right}]}, thumb to little. */
export function glance(rows){
  const fits=fitAll(rows),now=Object.fromEntries(SIDES.map(s=>[s,newest(rows,s)]));
  const fingers=FINGERS.map(finger=>({finger,name:cap(finger),joints:JOINTS(finger),...Object.fromEntries(SIDES.map(s=>[s,now[s]?Object.fromEntries(['total',...JOINTS(finger)].map(j=>[j,one(rows,fits,now[s],finger,j)])):null]))}));
  const all=fingers.flatMap(f=>SIDES.flatMap(s=>f[s]?Object.values(f[s]).filter(Boolean):[])),any=SIDES.map(s=>now[s]).filter(Boolean).sort((a,b)=>when(b)-when(a))[0];
  return {when:any?.time??null,sample:!!any?.sample,readings:Math.max(0,...all.map(q=>q.readings)),seconds:Math.max(0,...all.map(q=>q.seconds??0)),fingers};
}
/** How far it closed, in words. Always a range. */
export const closedWords=q=>!q?.closed?'–':q.closed[0]===q.closed[1]?q.past?`${q.closed[0]}°+`:`about ${q.closed[0]}°`:`${q.closed[0]}–${q.closed[1]}°${q.past?'+':''}`;
/** Straight is 0. A flat hand reads up to 10 degrees either side of it, so within that it is simply flat. */
export const openWords=q=>!q?.open?'–':q.open[0]>=-10&&q.open[1]<=10?'flat':q.open[1]<0?`${-q.open[1]}–${-q.open[0]}° past flat`:q.open[0]<0?`${-q.open[0]}° past flat to ${q.open[1]}°`:`${q.open[0]}–${q.open[1]}°`;
/** Both hands' opening in a few words; a finger that goes past flat is simply flat here, the close view has the number. */
export function opensWords(f){
  const say=q=>!q?.open?null:q.open[1]<=10?'flat':`${Math.max(0,q.open[0])}–${q.open[1]}°`,[l,r]=SIDES.map(s=>say(f[s]?.total));
  return l===r||!r?l?`opens ${l==='flat'?'flat':`to ${l}`}`:'':!l?`opens ${r==='flat'?'flat':`to ${r}`}`:`opens L ${l}, R ${r}`;
}

/** The top of the normal range printed on the form therapists fill in (Oregon Workers' Compensation Division, form 2279). */
export const NORMAL={mcp:90,pip:100,dip:70},THUMB={mcp:60,ip:80};
const ROWS=[['mcp','MCP','knuckle'],['pip','PIP','middle'],['dip','DIP','end'],['total','Total','all joints']];
const bends=q=>!q?.closed?'–':q.closed[0]===q.closed[1]?`${q.closed[0]}${q.past?'+':''}`:`${q.closed[0]}–${q.closed[1]}${q.past?'+':''}`;
const range=(a,b)=>a===b?`${a}`:`${a}–${b}`;
const opens=q=>!q?.open?'':q.open[0]>=-10&&q.open[1]<=10?'flat':q.open[1]>10?`from ${range(Math.max(0,q.open[0]),q.open[1])}`:`past ${range(Math.max(0,-q.open[1]),-q.open[0])}`;
/** Turning a hand 15 degrees moved rendered readings by up to 23 (95 in 100), so a smaller gap between two hands may be the view alone. */
const VIEW=25,mid=a=>(a[0]+a[1])/2;
const apart=(a,b,endless)=>!!a&&!!b&&Math.abs(mid(a)-mid(b))>=VIEW&&(a[0]>(endless[1]?Infinity:b[1])||b[0]>(endless[0]?Infinity:a[1]));
/** The form's own grid for one hand: fingers across, joints down, then the total. bend: where it stopped when closed; open: where it
 * stopped when open; bar: low, high and middle reading of the bend as shares of the joint's scale, 0 to 120 or 0 to 270 for the total. differs: this range and the other hand's do not meet and lie VIEW apart. A thumb has no PIP; its IP stands in the end row. */
export function chart(g,side){
  const other=SIDES.find(s=>s!==side);
  return ROWS.map(([joint,name,plain])=>({joint,name,plain,normal:NORMAL[joint]??null,cells:g.fingers.map(f=>{
    const j=joint==='dip'&&f.finger==='thumb'?'ip':joint;if(j==='pip'&&f.finger==='thumb')return null;
    const q=f[side]?.[j],o=f[other]?.[j],lag=q?.open&&o?.open&&(opens(q).startsWith('from')||opens(o).startsWith('from'));
    return {finger:f.finger,bend:bends(q),bar:q?.closed?[...q.closed,q.best].map(v=>v===null?null:Math.max(0,Math.min(1,v/topOf(joint)))):null,open:opens(q),differs:apart(q?.closed,o?.closed,[q?.past,o?.past]),openDiffers:!!lag&&apart(q.open,o.open,[false,false])};
  })}));
}
