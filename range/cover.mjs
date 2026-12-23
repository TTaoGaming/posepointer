// The printed record: page one is the sheet a therapist fills in, page two every try behind it. Our own form: the rows and columns
// are the ones therapists know, the title, layout and drawings are ours, and it carries nobody else's name or number.
import {signed,SIDES,BY_HAND,UNREAD,UNREAD_SAYS,chart,trials,compareWords,COMPARE,POOLED} from './glance.mjs';
import {LIGHT as c,text,sheet,outline} from './marks.mjs';
import {visits,change,day,SAYS} from './visits.mjs';
import {csvCell} from '../whiteboard/lab/record/record.mjs';

const W=540,line=(x,y,to)=>`<path d="M${x} ${y}H${to}" stroke="${c.ink}" stroke-width=".7"/>`,box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c.ink}" stroke-width=".9"/>`;
const page=(h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Roboto" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">${s}</svg>`;
/** Words into lines of at most this many letters; what does not fit in the box is said, never dropped in silence. */
function wrap(words,most,lines){
  const out=[];for(const part of String(words??'').split('\n')){let l='';for(const w of part.split(' ')){if(l&&(l+' '+w).length>most){out.push(l);l=w}else l=l?l+' '+w:w}out.push(l)}
  return out.length>lines?[...out.slice(0,lines-1),out[lines-1].slice(0,most-28)+' … (shortened to fit)']:out;
}
const fit=(s,most)=>s.length>most?s.slice(0,most-1)+'…':s;
/** US letter, 540 by 734 points inside the margins. picture: both hands as a data address, or null. info: {name, therapist, notes},
 * typed on this page and kept nowhere else. compared: compare() for this session. @returns two pages as SVG text, three with goniometer pairs */
export function pages(g,picture,info={},compared=null,earlier=null,typed=[]){
  const seen=SIDES.filter(s=>g.fingers.some(f=>f[s])),field=(x,y,w,label,value)=>box(x,y,w,31)+text(x+5,y+10,7.5,label,c)+text(x+5,y+25,11.5,fit(value??'',Math.floor(w/6)),c);
  let y=0,s=text(0,17,18,'Hand range of motion record',c,{bold:true});
  s+=text(0,30,8.5,`Active motion, both ways, in degrees. Measured with an ordinary camera.${g.sample?' SAMPLE, recorded hands.':''}`,c);
  s+=field(0,37,230,'Name',info.name)+field(230,37,190,'Date of birth or ID','')+field(0,68,140,'Therapist',info.therapist)+field(140,68,122,'Date',g.when?new Date(g.when).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'}):'')+field(262,68,86,'Hand tested',seen.length===2?'Left and right':seen[0]??'')+field(348,68,72,'Dominant hand','');
  if(picture)s+=`<image x="428" y="0" width="112" height="100" xlink:href="${picture}"/>`;
  y=106;
  for(const side of SIDES){const d=sheet(side,g,W,c,9.6,33);s+=`<g transform="translate(0 ${y})">${d.svg}</g>`;y+=d.height+7}
  const marks=SIDES.flatMap(s=>chart(g,s).flatMap(r=>r.cells)).filter(Boolean),extra=[marks.some(q=>q.unread)&&UNREAD_SAYS,'Chart range: what therapists\u2019 charts commonly print, for comparison.',marks.some(q=>q.again)&&'* Tries differ by more than 10°, or the range is wider than 45°: measure again.',marks.some(q=>q.byHand)&&`${BY_HAND} Bends back unusually far: check this joint by hand.`,marks.some(q=>q.differs||q.openDiffers)&&'Boxed: left and right clearly differ.'].filter(Boolean);
  for(const t of ['Large: the average of up to three tries. Extension: - is short of straight, + is past it. +40+: as far as that joint goes, or further.',
    'Small numbers: the lowest to highest reading. The bar shows flexion, by two camera methods, so the average need not sit in the middle.',
    'TAM: total active motion, the bends added, less what is missing from straight. '+(compared?.rows.length?'How far this camera was from the goniometer: last page.':'Camera error is not measured yet.'),...extra])s+=text(0,y+=10.5,8.2,t,c);
  y+=7;const deep=694-y;s+=box(0,y,W,deep)+text(5,y+10,7.5,'Notes',c)+wrap(info.notes,100,Math.floor((deep-12)/12)).map((t,i)=>text(5,y+22+12*i,10,t,c)).join('');
  s+=line(0,718,300)+line(320,718,W)+text(0,726,7.5,'Therapist signature',c)+text(320,726,7.5,'Date signed',c);
  s+=text(0,734,7,'A useful approximation from an ordinary camera. For clinical-grade measurements, use a goniometer or specialist equipment.',c);
  return [page(736,s),tries(g,info),...(typed.length?listed(typed,info):[]),...(compared?.rows.length?[against(g,info,compared)]:[]),...(earlier?[twice(earlier,g,info)]:[]),];
}
/** Every reading somebody typed, goniometer or by eye, active or passive, with who and when. */
function listed(typed,info){
  const x=[4,100,145,195,235,300,345,470],head=['When','Hand','Finger','Joint','Movement','Degrees','Motion and how','By'],out=[],per=52;
  for(let k=0;k<typed.length;k+=per){
    let y=14,s=text(0,y,13,'Clinic readings typed in',c,{bold:true})+text(170,y,8.5,info.name?fit(info.name,40):'',c);y+=10;
    s+=`<rect x="0" y="${y}" width="${W}" height="13" fill="${c.track}"/>`+head.map((t,i)=>text(x[i],y+9.5,8.6,t,c,{bold:true})).join('');y+=13;
    for(const r of typed.slice(k,k+per)){
      const v=r.movement==='extension'?signed(r.bend_deg):`${r.bend_deg}`;
      s+=[new Date(r.time).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'}),r.side,r.finger,r.joint.toUpperCase(),r.movement,v,`${r.motion}, ${r.method}`,fit(r.by??'',10)].map((t,i)=>text(x[i],y+9,8.4,t,c)).join('')+line(0,y+12,W);y+=12;
    }
    s+=text(0,y+=12,8,'Extension: - is short of straight, + is past it. Only goniometer readings stand in the Gonio. column.',c);
    out.push(page(y+8,s));
  }
  return out;
}
/** The last page, when an earlier file was opened: both dates, joint by joint, straightening first. */
function twice(then,g,info){
  const row=12,x=[4,130,240],list=visits(then,g);let y=14,s=text(0,y,13,'Two visits',c,{bold:true})+text(90,y,9,`${info.name?fit(info.name,40)+', ':''}${day(then.when)} → ${day(g.when)}${then.sample||g.sample?'. SAMPLE, recorded hands':''}`,c);y+=10;
  for(const side of SIDES){
    s+=`<rect x="0" y="${y}" width="${W}" height="${row+2}" fill="${c.track}"/>`+[`${side} hand`,'Straighten','Bend'].map((t,i)=>text(x[i],y+10,9,t,c,{bold:true})).join('');y+=row+2;
    for(const r of list.filter(r=>r.side===side)){s+=[`${r.finger} ${r.joint}`,change(r.straight),change(r.bend)].map((t,i)=>text(x[i],y+9,8.6,t,c)).join('')+line(0,y+row,W);y+=row}
    y+=8;
  }
  for(const l of wrap(SAYS,125,3))s+=text(0,y+=10.5,8,l,c);
  return page(y+6,s);
}
/** Page two: three tries and their average for each joint, with an empty box for the therapist's own reading. */
function tries(g,info){
  const row=13,x=[0,40,68],at=side=>112+(side==='Left'?0:214),wide=[27,27,27,33,60,40],cols=['1','2','3','Avg.','Range','Gonio.'],list=trials(g);
  let y=14,s=text(0,y,13,'Every try',c,{bold:true})+text(70,y,8.5,`${info.name?fit(info.name,40)+', ':''}${g.when?new Date(g.when).toLocaleString():''}. Gonio.: your own reading.`,c);y+=8;
  const top=y;s+=`<rect x="0" y="${y}" width="${W}" height="${2*row}" fill="${c.track}"/>`;
  for(const side of SIDES){s+=text(at(side)+107,y+10,9,`${side} hand`,c,{bold:true,anchor:'middle'});let u=at(side);cols.forEach((t,i)=>{s+=text(u+wide[i]/2,y+row+9.5,8,t,c,{anchor:'middle',bold:i===3});u+=wide[i]})}
  y+=2*row;
  list.forEach((r,k)=>{
    const first=!k||list[k-1].finger!==r.finger,new2=first||list[k-1].joint!==r.joint;
    s+=line(first?0:new2?x[1]:x[2],y,W);if(first)s+=text(4,y+9.5,8.8,r.finger,c,{bold:true});if(new2)s+=text(x[1]+3,y+9.5,8.8,r.joint,c);s+=text(x[2]+3,y+9.5,8.2,r.movement,c);
    for(const side of SIDES){let e=r[side];let u=at(side);if(e&&r.movement==='Flexion'&&e.avg.endsWith('+'))e={...e,tries:e.tries.map(t=>t.endsWith('+')?UNREAD:t),avg:UNREAD,low:UNREAD,high:UNREAD,again:false};if(e)[...[0,1,2].map(i=>e.tries[i]??''),e.avg+(e.again?' *':'')+(e.byHand?' '+BY_HAND:''),e.low===e.high?e.low:`${e.low} to ${e.high}`,e.own??''].forEach((t,i)=>{s+=text(u+wide[i]/2,y+9.5,8.8,t,c,{anchor:'middle',bold:i===3});u+=wide[i]})}
    y+=row;
  });
  for(const side of SIDES){let u=at(side);s+=`<path d="M${u} ${top}V${y}" stroke="${c.ink}" stroke-width="1.2"/>`;for(const q of wide.slice(0,-1)){u+=q;s+=`<path d="M${u} ${top+row}V${y}" stroke="${c.ink}" stroke-width=".5"/>`}}
  s+=`<path d="M${x[1]} ${top+2*row}V${y}M${x[2]} ${top+2*row}V${y}" stroke="${c.ink}" stroke-width=".5"/>`+box(0,top,W,y-top)+line(0,top+2*row,W);
  y+=8;s+=box(0,y,W,140)+['Mark pain, swelling,','scars or wounds.','Back of each hand.'].map((t,i)=>text(5,y+12+11*i,8.5,t,c)).join('');
  for(const [side,cx,t] of [['Left',180,1],['Right',360,-1]])s+=`<g transform="translate(${cx} ${y+32})">${outline(c,t)}</g>`+text(cx+t*48,y+100,9,side,c,{anchor:'middle',bold:true});
  return page(y+144,s);
}
/** Page three, once a therapist has typed readings of the same day: how far apart the two were, then each number three ways. */
function against(g,info,compared){
  const row=14,cx=[0,92,128,162,272,318,378],who=`${info.name?fit(info.name,40)+', ':''}${g.when?new Date(g.when).toLocaleString():''}`;
  let y=14,s=text(0,y,13,'Camera and goniometer',c,{bold:true})+text(170,y,8.5,who,c);y+=8;
  const cells=(list,bold)=>list.map((t,i)=>text(cx[i]+3,y+10,8.4,t,c,{bold})).join(''),top=y;
  s+=`<rect x="0" y="${y}" width="${W}" height="${row}" fill="${c.track}"/>`+cells(COMPARE,true);y+=row;
  for(const r of compared.rows){
    const c7=compareWords(r),end=wrap(c7.pop(),36,4);s+=line(0,y,W)+cells([...c7,end[0]]);for(const t of end.slice(1))s+=text(cx[6]+3,(y+=11)+10,8.4,t,c);y+=row}
  s+=box(0,top,W,y-top);
  for(const t of ['For this person, this device and this camera only. '+POOLED,'Too straight: the goniometer read more bend than the camera. Varies: how much that changes from pair to pair (1 SD). Your repeats: the same for repeated goniometer readings; not camera error.',
    `A correction needs ${compared.need.fewest} pairs over ${compared.need.days} days, and is used only if it was at least ${compared.need.gain}° closer on days it had not seen. Our own limits, not a published standard.`])for(const l of wrap(t,125,3))s+=text(0,y+=10.5,8,l,c);
  const list=trials(g).filter(r=>SIDES.some(q=>r[q]?.fixed));y+=20;
  if(!list.length)return page(y+6,s+text(0,y,9.5,'No correction is in use. Camera numbers are as the camera read them; typed readings are marked as typed.',c));
  const at=q=>120+(q==='Left'?0:210),wide=[48,50,52,60],head=['Camera','Correction','Corrected','Range'],t2=y;
  s+=`<rect x="0" y="${y}" width="${W}" height="${2*row}" fill="${c.track}"/>`;
  for(const q of SIDES){s+=text(at(q)+105,y+10,9,`${q} hand`,c,{bold:true,anchor:'middle'});let u=at(q);head.forEach((t,i)=>{s+=text(u+wide[i]/2,y+row+10,8,t,c,{anchor:'middle',bold:true});u+=wide[i]})}
  y+=2*row;
  for(const r of list){
    s+=line(0,y,W)+text(3,y+10,8.6,`${r.finger} ${r.joint} ${r.movement.toLowerCase()}`,c);
    for(const q of SIDES){const e=r[q],f=e?.fixed;let u=at(q);if(e)[e.avg,f?f.by:'–',f?f.avg:'–',f?`${f.low} to ${f.high}`:''].forEach((t,i)=>{s+=text(u+wide[i]/2,y+10,8.6,t,c,{anchor:'middle',bold:i===2});u+=wide[i]})}
    y+=row;
  }
  for(const q of SIDES)s+=`<path d="M${at(q)} ${t2}V${y}" stroke="${c.ink}" stroke-width="1"/>`;
  s+=box(0,t2,W,y-t2);
  for(const l of ['The camera number is never changed. The corrected one is an estimate; its range held about 95 of 100 new readings in tests with made-up pairs, not yet with patients.'])for(const k of wrap(l,125,3))s+=text(0,y+=11,8,k,c);
  return page(y+6,s);
}
/** The CSV: the same rows and names as page two. An angle goes in as a plain number, so -10 can be used in a spreadsheet; typed words
 * keep the guard against formulas. */
export function csv(g,info={}){
  const when=g.when?new Date(g.when).toISOString():'';
  return [['Name','Date','Therapist','Hand','Finger','Joint','Movement','Try 1','Try 2','Try 3','Average','Lowest','Highest','Chart range','Measure again','Goniometer','Sample','Correction','Corrected','Corrected lowest','Corrected highest'],
    ...SIDES.flatMap(s=>g.fingers.some(f=>f[s])?[...trials(g).map(r=>{const e=r[s];return [info.name??'',when,info.therapist??'',s,r.finger,r.joint,r.movement,...[0,1,2].map(i=>e?.tries[i]??''),e?.avg??'',e?.low??'',e?.high??'',r.normal,e?.byHand?'check by hand':e?.again?'yes':'',e?.own??'',g.sample?'recorded hands':'',e?.fixed?.by??'',e?.fixed?.avg??'',e?.fixed?.low??'',e?.fixed?.high??'']}),
      ...g.fingers.map(f=>{const m=f[s]?.motion,p=m?.past?'+':'';return [info.name??'',when,info.therapist??'',s,f.name,'TAM','Total active motion','','','',m?m.avg+p:'',m?.low??'',m?m.high+p:'','',m?.again?'yes':'','',g.sample?'recorded hands':'','','','','']})]:[])]
    .map(r=>r.map((v,i)=>csvCell(i<=6?v:/^[+-]?\d+$/.test(v)?+v:/^\+\d+\+$/.test(v)?v.slice(1):v)).join(',')).join('\r\n')+'\r\n';
}
