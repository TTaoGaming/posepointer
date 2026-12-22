// The printed record: page one is the sheet a therapist fills in, page two every try behind it. Our own form: the rows and columns
// are the ones therapists know, the title, layout and drawings are ours, and it carries nobody else's name or number.
import {SIDES,BY_HAND,chart,trials} from './glance.mjs';
import {LIGHT as c,text,sheet,outline} from './marks.mjs';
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
 * typed on this page and kept nowhere else. @returns two pages as SVG text */
export function pages(g,picture,info={}){
  const seen=SIDES.filter(s=>g.fingers.some(f=>f[s])),field=(x,y,w,label,value)=>box(x,y,w,31)+text(x+5,y+10,7.5,label,c)+text(x+5,y+25,11.5,fit(value??'',Math.floor(w/6)),c);
  let y=0,s=text(0,17,18,'Hand range of motion record',c,{bold:true});
  s+=text(0,30,8.5,`Active motion, both ways, in degrees. Measured with an ordinary camera.${g.sample?' SAMPLE, recorded hands.':''}`,c);
  s+=field(0,37,230,'Name',info.name)+field(230,37,190,'Date of birth or ID','')+field(0,68,140,'Therapist',info.therapist)+field(140,68,122,'Date',g.when?new Date(g.when).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'}):'')+field(262,68,86,'Hand tested',seen.length===2?'Left and right':seen[0]??'')+field(348,68,72,'Dominant hand','');
  if(picture)s+=`<image x="428" y="0" width="112" height="100" xlink:href="${picture}"/>`;
  y=106;
  for(const side of SIDES){const d=sheet(side,g,W,c,9.6,33);s+=`<g transform="translate(0 ${y})">${d.svg}</g>`;y+=d.height+7}
  const marks=SIDES.flatMap(s=>chart(g,s).flatMap(r=>r.cells)).filter(Boolean),extra=[marks.some(q=>q.again)&&'* Tries differ by more than 10°, or the range is wider than 45°: measure again.',marks.some(q=>q.byHand)&&`${BY_HAND} Bends back unusually far: check this joint by hand.`,marks.some(q=>q.differs||q.openDiffers)&&'Boxed: left and right clearly differ.'].filter(Boolean);
  for(const t of ['Large: the average of up to three tries. Extension: - is short of straight, + is past it. 90+: bent as far as that joint goes.',
    'Small numbers: the lowest to highest reading. The bar shows flexion, by two camera methods, so the average need not sit in the middle.',
    'TAM: total active motion, the bends added, less what is missing from straight. Camera error is not measured yet.',...extra])s+=text(0,y+=10.5,8.2,t,c);
  y+=7;const deep=694-y;s+=box(0,y,W,deep)+text(5,y+10,7.5,'Notes',c)+wrap(info.notes,100,Math.floor((deep-12)/12)).map((t,i)=>text(5,y+22+12*i,10,t,c)).join('');
  s+=line(0,718,300)+line(320,718,W)+text(0,726,7.5,'Therapist signature',c)+text(320,726,7.5,'Date signed',c);
  s+=text(0,734,7,'A useful approximation from an ordinary camera. For clinical-grade measurements, use a goniometer or specialist equipment.',c);
  return [page(736,s),tries(g,info)];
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
    for(const side of SIDES){const e=r[side];let u=at(side);if(e)[...[0,1,2].map(i=>e.tries[i]??''),e.avg+(e.again?' *':'')+(e.byHand&&e.low!==''?' '+BY_HAND:''),e.low===''?'by hand':e.low===e.high?e.low:`${e.low} to ${e.high}`,e.own??''].forEach((t,i)=>{s+=text(u+wide[i]/2,y+9.5,8.8,t,c,{anchor:'middle',bold:i===3});u+=wide[i]})}
    y+=row;
  });
  for(const side of SIDES){let u=at(side);s+=`<path d="M${u} ${top}V${y}" stroke="${c.ink}" stroke-width="1.2"/>`;for(const q of wide.slice(0,-1)){u+=q;s+=`<path d="M${u} ${top+row}V${y}" stroke="${c.ink}" stroke-width=".5"/>`}}
  s+=`<path d="M${x[1]} ${top+2*row}V${y}M${x[2]} ${top+2*row}V${y}" stroke="${c.ink}" stroke-width=".5"/>`+box(0,top,W,y-top)+line(0,top+2*row,W);
  y+=8;s+=box(0,y,W,140)+['Mark pain, swelling,','scars or wounds.','Back of each hand.'].map((t,i)=>text(5,y+12+11*i,8.5,t,c)).join('');
  for(const [side,cx,t] of [['Left',180,1],['Right',360,-1]])s+=`<g transform="translate(${cx} ${y+32})">${outline(c,t)}</g>`+text(cx+t*48,y+100,9,side,c,{anchor:'middle',bold:true});
  return page(y+144,s);
}
/** The CSV: the same rows and names as page two. An angle goes in as a plain number, so -10 can be used in a spreadsheet; typed words
 * keep the guard against formulas. */
export function csv(g,info={}){
  const when=g.when?new Date(g.when).toISOString():'';
  return [['Name','Date','Therapist','Hand','Finger','Joint','Movement','Try 1','Try 2','Try 3','Average','Lowest','Highest','Normal','Measure again','Goniometer','Sample'],
    ...SIDES.flatMap(s=>g.fingers.some(f=>f[s])?[...trials(g).map(r=>{const e=r[s];return [info.name??'',when,info.therapist??'',s,r.finger,r.joint,r.movement,...[0,1,2].map(i=>e?.tries[i]??''),e?.avg===BY_HAND?'':e?.avg??'',e?.low??'',e?.high??'',r.normal,e?.byHand?'check by hand':e?.again?'yes':'',e?.own??'',g.sample?'recorded hands':'']}),
      ...g.fingers.map(f=>{const m=f[s]?.motion,p=m?.past?'+':'';return [info.name??'',when,info.therapist??'',s,f.name,'TAM','Total active motion','','','',m?m.avg+p:'',m?.low??'',m?m.high+p:'','',m?.again?'yes':'','',g.sample?'recorded hands':'']})]:[])]
    .map(r=>r.map((v,i)=>csvCell(i>6&&/^[+-]?\d+$/.test(v)?+v:v)).join(',')).join('\r\n')+'\r\n';
}
