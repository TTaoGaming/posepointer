// The drawn parts of the readout, as SVG text, so the screen, the live view and the PDF show the same thing.
// One colour for each finger, the same on its bones and its bands. Left and right are told apart by place and letter.
import {SIDES,FULL,topOf,JOINT,THUMB,closedWords,opensWords} from './glance.mjs';
export const DARK={ink:'#f4f7fb',soft:'#aab4c6',line:'#313b4d',track:'#1d2738',back:'#0b111c',thumb:'#338ced',index:'#e76624',middle:'#00a888',ring:'#d28e05',little:'#e24d8b'};
export const LIGHT={ink:'#191919',soft:'#555555',line:'#cfd4dc',track:'#e9ecf1',back:'#ffffff',thumb:'#257de0',index:'#f47230',middle:'#00b894',ring:'#f2a600',little:'#ee7fac'};
const n=v=>+v.toFixed(2),esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
export const text=(x,y,size,s,c,{bold=false,fill=c.ink,anchor='start'}={})=>`<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${bold?' font-weight="bold"':''}>${esc(s)}</text>`;

/** One band from flat to full curl. Solid: 5th to 95th percentile. Outlined: where it stopped when closed. now: the live curl, filled from flat. */
export function band(q,colour,x,y,w,h,c,{now}={}){
  const top=topOf(q?.joint??'total'),cut=v=>Math.max(0,Math.min(top,v)),at=v=>x+cut(v)/top*w,r=Math.min(h/2,6);
  const box=(a,b,more)=>{const l=Math.min(at(a),at(b)),wide=Math.max(3,Math.abs(at(b)-at(a)));return `<rect x="${n(Math.min(l,x+w-wide))}" y="${n(y)}" width="${n(wide)}" height="${n(h)}" rx="${n(Math.min(r,wide/2))}" ${more}/>`};
  let s=`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${c.track}"/>`;if(!q)return s;
  if(now!==undefined){
    s+=box(q.p05,q.p95,`fill="${colour}" fill-opacity=".3"`);if(now!==null)s+=box(0,now,`fill="${colour}"`)+`<rect class="now" x="${n(at(now)-1.5)}" y="${n(y-2)}" width="3" height="${n(h+4)}" rx="1.5" fill="${c.ink}"/>`;
    return s;
  }
  if(q.p95!==null&&q.p95!==undefined)s+=box(q.p05,q.p95,`fill="${colour}"${q.weak&&q.joint!=='total'?' fill-opacity=".55"':''}`);
  if(q.closed)s+=box(q.closed[0],q.closed[1],`fill="${colour}" fill-opacity=".45" stroke="${c.ink}" stroke-width="${h>10?1.6:1}"`);
  return s;
}
/** The curl over the session, flat at the bottom. A gap means no hand was read. */
export function spark(q,x,y,w,h,c){
  if(!q?.line)return '';const top=topOf(q.joint),at=v=>y+h-Math.max(0,Math.min(top,v))/top*h;
  let d='',pen='M';q.line.forEach((v,i)=>{if(v===null){pen='M';return}d+=`${pen}${n(x+i/(q.line.length-1)*w)} ${n(at(v))}`;pen='L'});
  return `<path d="${d}" fill="none" stroke="${c.ink}" stroke-opacity=".8" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const cols=(w,size)=>{const x=size*1.3,num=size*5.6,sp=w*.16;return {x,num,sp,bw:w-x-num-sp-10}};
/** The scale over the bands, once: flat to full curl. */
export function axis(w,c,size){
  const {x,bw}=cols(w,size),s=size*.85;let out='';
  for(const [v,t,anchor] of [[0,'0° flat','start'],[90,'90°','middle'],[180,'180°','middle'],[270,'270° full curl','end']])out+=text(x+bw*v/FULL+(v===270?size*2.2:0),s,s,t,c,{fill:c.soft,anchor})+`<path d="M${n(x+bw*v/FULL)} ${n(s+4)}v4" stroke="${c.soft}"/>`;
  return {svg:out,height:s+9};
}
/** One finger: left above right on one scale, how it moved, how far it closed, then its joints. */
export function fingerRow(f,w,c,size){
  const {x,num,sp,bw}=cols(w,size),colour=c[f.finger],col=w/3,small=size*.94,thick=size*1.15;let y=0;
  let s=`<circle cx="6" cy="${n(size*.68)}" r="5.5" fill="${colour}"/>`+text(17,size,size*1.12,f.name,c,{bold:true})+text(w,size,small,opensWords(f),c,{fill:c.soft,anchor:'end'});y+=size*1.4;
  for(const side of SIDES){const q=f[side]?.total;s+=text(0,y+size*.98,size*.94,side[0],c,{fill:c.soft})+band(q,colour,x,y,bw,thick,c)+spark(q,x+bw+6,y,sp,thick,c)+text(w,y+size,size*1.06,closedWords(q),c,{bold:true,anchor:'end'});y+=size*1.4}
  f.joints.forEach((j,i)=>{const x0=i*col;s+=text(x0,y+size*.95,small,JOINT[j],c,{fill:c.soft});
    SIDES.forEach((side,k)=>{const p=f[side]?.[j],yy=y+size*1.2+k*size*1.2,b=col*.32;s+=text(x0,yy+size*.9,small,side[0],c,{fill:c.soft})+band(p,colour,x0+size,yy+size*.25,b,size*.62,c)+text(x0+size+b+5,yy+size*.9,small,closedWords(p),c)})});
  return {svg:s,height:y+size*3.7};
}
/** A whisker bar: lowest to highest reading, a dot on the middle one. bar: shares of the scale (glance.mjs). */
const whisker=(bar,colour,x,y,w,c)=>{const [a,b,m]=bar.map(v=>v===null?null:x+v*w);return `<path d="M${n(x)} ${n(y)}h${n(w)}" stroke="${c.line}" stroke-width="1.5"/><path d="M${n(a)} ${n(y)}H${n(b)}" stroke="${colour}" stroke-width="3"/><path d="M${n(a)} ${n(y-4)}v8M${n(b)} ${n(y-4)}v8" stroke="${colour}" stroke-width="2"/>`+(m===null?'':`<circle cx="${n(m)}" cy="${n(y)}" r="3" fill="${c.back}" stroke="${c.ink}" stroke-width="1.6"/>`)};
/** One hand's chart as a drawing, for print. rows: glance.mjs chart(). */
export function sheet(side,rows,fingers,w,c,size,row=size*3){
  const label=w*.19,col=(w-label)/5,head=size*2.1,h=head+row*rows.length,mid=i=>label+col*(i+.5);
  let s=`<rect x="0" y="${n(h-row)}" width="${w}" height="${n(row)}" fill="${c.track}"/>`+text(6,head*.7,size*1.15,`${side} hand`,c,{bold:true});
  fingers.forEach((f,i)=>{s+=text(mid(i),head*.66,size*1.05,f.name,c,{bold:true,anchor:'middle'})+`<rect x="${n(label+col*i+8)}" y="${n(head-5)}" width="${n(col-16)}" height="3" rx="1.5" fill="${c[f.finger]}"/>`});
  rows.forEach((r,k)=>{const y=head+k*row;
    s+=text(6,y+row*.42,size*1.05,r.name+(r.joint==='dip'?' (thumb IP)':''),c,{bold:true})+text(6,y+row*.78,size*.82,r.plain+(r.normal?`, 0–${r.normal}`:''),c,{fill:c.soft});
    r.cells.forEach((q,i)=>{if(!q){[`normal MCP 0–${THUMB.mcp}`,`IP 0–${THUMB.ip}`].forEach((t,m)=>{s+=text(mid(i),y+row*(.46+.32*m),size*.82,t,c,{fill:c.soft,anchor:'middle'})});return}s+=(q.bar?whisker(q.bar,c[q.finger],label+col*i+10,y+row*.57,col-20,c):'')+text(mid(i),y+row*.38,size*1.25,q.bend,c,{bold:true,anchor:'middle'})+text(mid(i),y+row*.88,size*.88,q.open,c,{fill:c.soft,anchor:'middle'});
      if(q.differs||q.openDiffers)s+=`<rect x="${n(label+col*i+3)}" y="${n(y+3)}" width="${n(col-6)}" height="${n(row-6)}" rx="4" fill="none" stroke="${c.ink}" stroke-width="1.8"/>`})});
  for(let k=0;k<=rows.length;k++)s+=`<path d="M0 ${n(head+k*row)}H${w}" stroke="${c.line}"/>`;
  for(let i=0;i<=5;i++)s+=`<path d="M${n(label+col*i)} ${i<5?0:0}V${n(h)}" stroke="${c.line}"/>`;
  return {svg:s+`<rect x="0" y="0" width="${w}" height="${n(h)}" fill="none" stroke="${c.line}"/>`,height:h};
}
/** The live screen: each finger fills from flat as it curls, over the range it has reached so far.
 * live: {Left:{thumb:{now,p05,p95}|null}, Right} */
export function filling(live,names,w,c,size){
  const x=size*5.6,num=size*5.4,bw=w-x-num,h=size*1.05;let s='',y=0;
  for(const [finger,name] of names){
    s+=text(0,y+size*1.65,size*1.08,name,c,{bold:true});
    for(const side of SIDES){const q=live[side]?.[finger];s+=text(x-size*1.1,y+size*.92,size*.9,side[0],c,{fill:c.soft})+band(q&&{joint:'total',...q},c[finger],x,y,bw,h,c,{now:q?.now??null})+text(w,y+size*.95,size,!q?'–':q.p95<=10?'flat':`${Math.max(0,q.p05)}–${q.p95}°`,c,{anchor:'end'});y+=size*1.28}
    y+=size*.55;
  }
  return {svg:s,height:y};
}
const TOP=120;
/** The arc of one joint: where it stopped when closed is always a range. */
export function gauge(q,colour,c){
  const O=[42,84],at=(d,r)=>{const a=Math.max(-15,Math.min(TOP,d))*Math.PI/180;return [n(O[0]+r*Math.cos(a)),n(O[1]-r*Math.sin(a))]};
  const arc=(a,b,r)=>`M${at(a,r)}A${r} ${r} 0 0 0 ${at(b,r)}`,pie=(a,b,r)=>`M${O}L${at(a,r)}A${r} ${r} 0 0 0 ${at(b,r)}Z`,line=(d,r,w,o)=>`<path d="M${O}L${at(d,r)}" stroke="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
  let s=`<path d="${arc(0,TOP,56)}" fill="none" stroke="${c.track}" stroke-width="7" stroke-linecap="round"/>`;
  for(const d of [0,30,60,90,120]){const [x,y]=at(d,70);s+=text(x,y+3,9,d,c,{fill:c.soft,anchor:'middle'})}
  s+=line(Math.max(0,q?.open?.[1]??0),50,7,c.line);
  if(q?.closed){const [a,b]=q.closed,z=Math.max(b,a+1);s+=`<path d="${pie(Math.max(0,q.open?.[1]??0),a,50)}" fill="${colour}" fill-opacity=".18"/><path d="${pie(a,z,56)}" fill="${colour}" fill-opacity=".55"/><path d="${arc(a,z,56)}" fill="none" stroke="${colour}" stroke-width="7"/>${line(a,50,2,c.ink)}${line(z,50,2,c.ink)}`}
  return s+`<path d="M${O[0]-30} ${O[1]}H${O[0]}" stroke="${c.soft}" stroke-width="8" stroke-linecap="round"/><circle cx="${O[0]}" cy="${O[1]}" r="4.5" fill="${c.back}" stroke="${c.ink}" stroke-width="2"/>`;
}
