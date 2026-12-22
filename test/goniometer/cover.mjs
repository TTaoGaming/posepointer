// The PDF: page one is the screen's own picture on white, page two the table a therapist fills in beside it.
import {SIDES,CLINIC,chart,closedWords,openWords} from './glance.mjs';
import {LIGHT as c,text,sheet} from './marks.mjs';
import {byHand} from '../whiteboard/lab/atlas/results.mjs';

/** US letter, 540 by 734 points inside the margins. picture: both hands as a data address, or null. @returns an SVG as text */
export function cover(g,picture){
  const W=540,soft={fill:c.soft};let y=18;
  let s=text(0,y,19,'Hand range of motion',c,{bold:true})+text(0,y+18,10.5,new Date(g.when).toLocaleString(),c,soft);
  if(g.readings)s+=text(150,y+18,10.5,`${g.readings} readings of each joint${g.seconds?` in ${g.seconds} seconds`:''}`,c,soft);
  if(g.sample)s+=text(0,y+33,10.5,'SAMPLE, recorded hands',c,{bold:true});
  s+=text(0,y+62,11,'Name ______________________________________',c)+text(0,y+86,11,'Therapist ___________________________________',c);
  if(picture)s+=`<image x="372" y="0" width="150" height="134" xlink:href="${picture}"/>`;
  s+=text(400,144,10,'Left',c,{anchor:'middle',...soft})+text(494,144,10,'Right',c,{anchor:'middle',...soft});
  y=158;
  for(const side of SIDES){const d=sheet(side,chart(g,side),g.fingers,W,c,11.5,50);s+=`<g transform="translate(0 ${y})">${d.svg}</g>`;y+=d.height+14}
  s+=text(0,y+2,10.5,'Large: bends to. Small: straightens to. Degrees, 0 is flat. Bar: lowest to highest reading; dot: the middle one.',c)
    +text(0,y+18,10.5,'Boxed: left and right clearly differ. Total: all joints added. Camera error on a bent joint is not known yet.',c)
    +text(0,y+34,10.5,'Beside each joint: normal range, as printed on Oregon form 2279.',c,soft);
  s+=text(0,731,9,'A useful approximation from an ordinary camera. For clinical-grade measurements, use a goniometer or specialist equipment.',c,soft);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Roboto" width="${W}" height="734" viewBox="0 0 ${W} 734">${s}</svg>`;
}
/** Finger by finger, thumb to little, knuckle to end. The goniometer columns hold the readings in the file, or stay empty to write in. */
export function table(g,rows){
  const signed=v=>v>0?`-${v}°`:v<0?`+${-v}°`:'0°',own=(r,way)=>{const h=r&&byHand(rows,r);return h?way==='open'?signed(h.bend_deg):`${h.bend_deg}°`:''};
  const hand=q=>[q?.openRow&&own(q.openRow,'open'),q?.row&&own(q.row,'closed')].filter(Boolean).join(' / ');
  return {title:'Joint by joint',head:['Joint',...SIDES.flatMap(s=>[`${s} straightens to`,`${s} bends to`,`${s} goniometer`])],widths:[86,'*','*',62,'*','*',62],
    rows:g.fingers.flatMap(f=>[...f.joints,'total'].map(j=>[{text:`${f.name} ${CLINIC[j]}`,bold:j==='total'},...SIDES.flatMap(s=>{const q=f[s]?.[j];return [openWords(q),{text:closedWords(q)+(q?.error?` (${q.error.split(' ')[0]})`:''),bold:true},hand(q)]})]))};
}
