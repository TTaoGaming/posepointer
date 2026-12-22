// What the live panel shows: every joint of both hands, raw, as the camera reads it. Pure: readings in, a view out.
// No error figure is ever guessed. One appears only beside a joint whose correction was learned from this device's own
// goniometer readings (record/correction.mjs).
import {FINGERS} from '../rom.mjs';
import {JOINTS,reported} from './check.mjs';

const NAME={mcp:'knuckle',pip:'middle joint',dip:'end joint',ip:'end joint'};
const cap=s=>s[0].toUpperCase()+s.slice(1);
export const SIDES=['Left','Right'];

/** live: {Left?: angles, Right?: angles}. adjust(side, finger, joint, value) -> {bend_deg, band} or null.
 * @param {any} o */
export function readingsView({live,recorded=false,stopped=false,adjust=()=>null,actions=[]}){
  const seen=SIDES.filter(s=>live[s]);
  const knuckles=side=>{const v=FINGERS.slice(1).map(f=>live[side]?.[f].mcp).filter(Number.isFinite);return v.length===4?Math.round(v.reduce((a,b)=>a+b)/4):null};
  return {
    status:stopped?{text:'The camera stopped',tone:'warn'}:!seen.length?{text:'Show your hands',tone:'warn'}:{text:recorded?'Recorded hand':'Live',tone:'good'},
    tiles:SIDES.map(side=>({label:`${side} knuckles`,value:knuckles(side),unit:'°',note:live[side]?'average bend of four':'not in view'})),
    groups:SIDES.map(side=>({title:`${side} hand`,rows:!live[side]?[{label:'Not in view',value:''}]:FINGERS.flatMap(f=>JOINTS(f).map(j=>{
      const v=live[side][f][j],seen=Number.isFinite(v),a=seen&&adjust(side,f,j,v);
      return {label:`${cap(f)}, ${NAME[j]}`,value:seen?Math.round(v):null,unit:'°',
        note:!seen?'not seen':a?`with your clinic readings ${Math.round(a.bend_deg)}° ±${Math.round(a.band)}`:reported(f,j,'flexion')&&v>=30?'':'raw'};
    }))})),
    footnote:'Live 3D readings: a straight joint can show as bent. Press Check for the straight reading.',
    actions};
}
