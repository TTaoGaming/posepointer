// The results sheet: camera value, the therapist's own reading beside it, the numbers from an opened file, and export.
// Everything lives in this page's memory; closing the page forgets it. Rows are only ever added (record.mjs).
import {open,append,toJSON,toCSV} from '../record/record.mjs';
import {fitAll,correct} from '../record/correction.mjs';
import {report,save} from '../record/share.mjs';
import {words} from '../report.mjs';
import {FINGERS} from '../rom.mjs';
import {JOINTS,withheld} from './check.mjs';
import {JOINT} from './measure.mjs';

const cap=s=>s[0].toUpperCase()+s.slice(1);
const MOVE={extension:'straighten',flexion:'bend'},CLINIC={mcp:'MCP',pip:'PIP',dip:'DIP',ip:'IP'};
export const plain=(v,movement)=>movement==='flexion'?`${v}°`:v>0?`${v}° short of straight`:v<0?`${-v}° past straight`:'straight';
const day=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const last=a=>a[a.length-1];
/** Camera rows for one joint and movement, oldest first; recorded-hand rows never mix with a person's own. */
export const history=(rows,side,finger,joint,movement,sample)=>rows.filter(r=>r.kind==='camera'&&r.side===side&&r.finger===finger&&r.joint===joint&&r.movement===movement&&!!r.sample===sample).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
export const byHand=(rows,camera)=>last(rows.filter(r=>r.of===camera.id));

export function createResults({box,model,button,el,measure,stamp}){
  let rows=[],said='',who='',gonio=true,opened=false,unsaved=false;
  const side=()=>model.state.side==='left'?'Left':'Right';
  // what the page shows is the newest session of this hand
  const newest=()=>last(rows.filter(r=>r.kind==='camera'&&r.side===side()).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time)));
  function tell(text){said=text;show()}
  function entry(cell,camera){
    const mine=byHand(rows,camera),i=el('input','',cell),turn=camera.movement==='extension'?-1:1,was=mine?turn*mine.bend_deg||0:'';
    Object.assign(i,{type:'number',min:-60,max:150,step:1,inputMode:'numeric',placeholder:'–',value:was});
    i.setAttribute('aria-label',`Therapist reading, ${camera.finger} ${JOINT[camera.joint]} ${MOVE[camera.movement]}, degrees${turn<0?', minus is short of straight':''}`);
    i.onchange=()=>{
      // typed the way a clinic writes it: minus = short of straight. The file keeps bend as positive (record.mjs).
      const v=turn*i.valueAsNumber||0;if(!Number.isFinite(i.valueAsNumber)||Math.abs(v)>150||v===mine?.bend_deg){i.value=was;return}
      const time=new Date().toISOString();
      rows=append(rows,[{...camera,id:`${camera.id}/${gonio?'clinic':'therapist'}/${time}`,kind:gonio?'clinic':'therapist',of:camera.id,time,bend_deg:v,by:who||null,method:gonio?'goniometer':'by eye',tries:null,trust:null}]);
      unsaved=true;tell('Reading added beside the camera value.');
    };
  }
  function line(cell,list){
    if(list.length<2)return;
    const v=list.map(r=>byHand(rows,r)?.bend_deg??r.bend_deg),lo=Math.min(...v),hi=Math.max(...v),ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');
    const at=v.map((y,i)=>[6+108*i/(v.length-1),24-18*(hi>lo?(y-lo)/(hi-lo):.5)]);
    s.setAttribute('viewBox','0 0 120 30');s.setAttribute('aria-hidden','true');
    const p=document.createElementNS(ns,'polyline');p.setAttribute('points',at.join(' '));s.append(p);
    for(const [x,y] of at){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',3);s.append(c)}
    cell.append(s);el('small',`${day(list[0].time)}: ${v[0]}°, ${day(last(list).time)}: ${last(v)}°`,cell);
  }
  function show(){
    box.replaceChildren();
    const top=el('div','',box,'top'),now=newest();el('h2',`${side()} hand`,top);button(top,'Close',()=>{box.hidden=true});
    if(said)el('p',said,box,'said');
    if(!now)el('p','Angles not measured yet. Press Measure, or open your last file.',box);
    else{
      const sample=!!now.sample,fits=fitAll(rows),only=model.state.finger;
      el('p',`${sample?'SAMPLE, recorded hand. ':''}${new Date(now.time).toLocaleString()}`,box,'src');
      const table=el('table','',box),head=el('tr','',el('thead','',table));for(const h of ['Joint','Camera','Therapist °'])el('th',h,head);
      const body=el('tbody','',table);
      FINGERS.forEach((finger,i)=>{
        if(only!==null&&only!==i)return;
        const th=el('th',cap(finger),el('tr','',body));th.colSpan=3;
        for(const joint of JOINTS(finger))for(const movement of ['extension','flexion']){
          const list=history(rows,side(),finger,joint,movement,sample),r=last(list),tr=el('tr','',body),name=el('td',`${JOINT[joint]}, ${MOVE[movement]}`,tr);
          const cam=el('td','',tr),own=el('td','',tr);
          if(!r||r.time!==now.time){cam.textContent='not seen';continue}
          entry(own,r);
          if(withheld(r)){el('small','not reliable from this view',cam);if(!sample)line(name,list.filter(x=>byHand(rows,x)));continue}
          el('b',plain(r.bend_deg,movement),cam);
          const fixed=correct(r,fits),notes=[r.tries?.includes(' ')&&`tries ${r.tries}`,fixed&&`adjusted to your clinic ${plain(Math.round(fixed.bend_deg),movement)}`].filter(Boolean);
          if(notes.length)el('small',notes.join(' · '),cam);
          if(!sample)line(name,list);
        }
      });
      el('p','Your own reading for straightening: minus is short of straight, plus is past straight.',box,'src');
      const by=el('div','',box,'by'),l=el('label','Therapist initials ',by),init=el('input','',l);init.maxLength=8;init.value=who;init.onchange=()=>{who=init.value.trim()};
      const g=el('label','',by),c=el('input','',g);c.type='checkbox';c.checked=gonio;c.onchange=()=>{gonio=c.checked};g.append(' Measured with a goniometer');
      if(sample)el('p','This is one recorded session.',box,'src');
      else if(!rows.some(r=>r.kind==='camera'&&!!r.sample===sample&&r.time!==now.time&&r.side===now.side))el('p','Nothing is kept here. Save your file, and open it next time to see both sets of numbers.',box,'src');
      el('p','Camera estimate, not a clinical measurement. How close it is to a goniometer: not measured yet. One front camera cannot tell a straight joint from a slightly bent one, so only knuckle bend gets a number.',box,'src');
    }
    const acts=el('div','',box,'acts'),name=`hand-range-${now?.sample?'SAMPLE-':''}${new Date().toISOString().slice(0,10)}`;
    const give=async(file,make)=>{try{await save(file,await make());if(file.endsWith('.json'))unsaved=false;tell(`Saved ${file}.`)}catch(e){console.error(e);tell('Not saved: '+e.message)}};
    if(now){
      button(acts,'PDF page',()=>give(name+'.pdf',()=>page(rows,stamp).pdf()));
      button(acts,'CSV table',()=>give(name+'.csv',()=>toCSV(rows)));
      button(acts,'My file (JSON)',()=>give(name+'.json',()=>toJSON(rows)));
    }
    const pick=el('input','',acts);pick.type='file';pick.accept='.json,application/json';pick.hidden=true;
    pick.onchange=async()=>{
      try{
        // the file's rows come first and stay as they were; this visit's rows are added after them
        const old=open(await pick.files[0].text());
        // one file is one person: readings that are saved, or came from another file, are never added to it
        if(opened&&unsaved)return tell('Save “My file (JSON)” first, then open the next one.');
        rows=append(old,unsaved?rows:[]);opened=true;
        const l=last(old);if(l&&!rows.some(r=>r.side===side()))model.side(l.side==='Left'?'left':'right');
        tell(`Opened ${old.length} rows.`);
      }catch(e){tell(e.message)}
    };
    button(acts,'Open last file',()=>pick.click());
    if(!measure.state.on)el('p','Nothing is saved by us. Keep your own file and open it next time.',box,'src');
  }
  return {show(){said='';box.hidden=false;show()},refresh(){if(!box.hidden)show()},rows:()=>rows,
    add(added){rows=append(rows,added);if(added.some(r=>!r.sample))unsaved=true;box.hidden=false;tell(added.length?'':'The hand was not seen well enough. Nothing was recorded.')}};
}

/** The one-page report: the newest session of each hand. */
export function page(rows,stamp){
  const cams=rows.filter(r=>r.kind==='camera'),values=[],missing=[];let sample=false,when='';
  const day=t=>new Date(t).toLocaleDateString('en-CA');
  for(const side of ['Left','Right']){
    const now=last(cams.filter(r=>r.side===side).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time)));
    if(!now){missing.push(`${side.toLowerCase()} hand`);continue}
    sample||=!!now.sample;when=now.time>when?now.time:when;
    const rough=[],before=values.length;
    for(const finger of FINGERS)for(const joint of JOINTS(finger))for(const movement of ['extension','flexion']){
      const r=cams.find(r=>r.time===now.time&&r.side===side&&r.finger===finger&&r.joint===joint&&r.movement===movement),own=r&&byHand(rows,r);
      const label=`${cap(finger)} ${CLINIC[joint]} ${movement}`;
      // one front camera cannot carry these joints: only a therapist's own reading of them is printed
      if((!r||withheld(r))&&!own){rough.push(label);continue}
      const move=movement==='flexion'?'closed':'open',hand=own&&`${own.method==='goniometer'?'goniometer':'therapist'} ${words(own.bend_deg,move)}${own.by?` (${own.by})`:''}${day(own.time)===day(now.time)?'':`, read ${day(own.time)}`}`;
      values.push({kind:'range',section:`${side} hand, measured ${day(now.time)}${now.sample?', recorded sample':''}`,label,unit:'°',value:withheld(r)?own.bend_deg:r.bend_deg,text:withheld(r)?hand:words(r.bend_deg,move),
        note:[withheld(r)?'camera not reliable here':hand,!withheld(r)&&(r.tries.includes(' ')?`tries ${r.tries}`:'one try')].filter(Boolean).join(' · ')});
    }
    if(values.length===before)missing.push(`${side.toLowerCase()} hand on ${day(now.time)}: no number to print`);
    // the short summary does not cover a knuckle bend, so one that was not seen is always named
    const knuckles=rough.filter(x=>x.endsWith(' MCP flexion')&&!x.startsWith('Thumb')),others=rough.filter(x=>!knuckles.includes(x));
    const named=[...others.length>12?['straightening, middle and end joint bend, and thumb']:others,...knuckles];
    if(named.length)missing.push(`${side.toLowerCase()} ${named.join(', ')} (not reliable from this view, or not seen)`);
  }
  return report({app:'Hand active range of motion, camera estimate',date:when||new Date().toISOString(),sample:sample?'recorded hand':null,values,notMeasured:missing,notes:[
    '0° is straight. Extension: minus is short of straight, plus is past straight. Flexion is bent toward the palm.',
    'Estimate from one ordinary camera. Not a clinical measurement and not a diagnosis.',
    'How close these numbers are to a goniometer: not measured yet. Small differences between days may mean nothing.',
    `Made with PosePointer hand model ${stamp}. Nothing is stored by PosePointer.`]});
}
