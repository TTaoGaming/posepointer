// Bends the model by measured joint angles. Pure. The palm stays where it is and each finger keeps its own spread.
// The angles mean exactly what rom.mjs says they mean: rom(posed(angles)) gives the same angles back (pose.test.mjs).
import {rom,palmNormal,FINGERS} from '../rom.mjs';
import {buildRig,solve,SEGMENT_INDEX} from '../rig.mjs';

const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>Math.hypot(...a),unit=a=>add([0,0,0],a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const RAD=Math.PI/180;
// turn v about a unit axis
const rotate=(v,k,a)=>add(add(add([0,0,0],v,Math.cos(a)),cross(k,v),Math.sin(a)),k,dot(k,v)*(1-Math.cos(a)));
export const asWorld=points=>points.map(([x,y,z])=>({x,y,z}));
const INSIDE=Array.from({length:21},()=>({x:.5,y:.5}));
export const restAngles=(rest,side)=>rom({label:side,mirroredInput:false,image:INSIDE,world:asWorld(Array.from({length:21},(_,i)=>rest[i]))}).angles;

/** 21 points for these angles; a null angle keeps the model's own resting angle. side is 'Left' or 'Right'. */
export function posed(rest,side,angles){
  const p=Array.from({length:21},(_,i)=>[...rest[i]]);
  if(!angles)return p;
  const base=restAngles(rest,side),at=(f,j)=>(angles[f]?.[j]??base[f][j])*RAD;
  const palm=palmNormal(asWorld(p).map(q=>[q.x,q.y,q.z]),side);
  for(let i=1;i<5;i++){
    const f=FINGERS[i],k=4*i+1,d=sub(rest[k+1],rest[k]),flat=unit(add(d,palm,-dot(d,palm)));
    let a=0;['mcp','pip','dip'].forEach((j,n)=>{a+=at(f,j);p[k+n+1]=add(p[k+n],add(add([0,0,0],flat,Math.cos(a)),palm,Math.sin(a)),len(sub(rest[k+n+1],rest[k+n])))});
  }
  let u=unit(sub(rest[2],rest[1]));
  [['mcp',2],['ip',3]].forEach(([j,k])=>{
    const toward=unit(add(palm,unit(sub(rest[17],p[k]))));
    u=rotate(u,unit(cross(u,toward)),at('thumb',j));p[k+1]=add(p[k],u,len(sub(rest[k+1],rest[k])));
  });
  return p;
}
export const matrices=(rest,points)=>solve(rest,{hand:points}).mats;
export const SEGMENTS=Object.keys(SEGMENT_INDEX).length;

/** Which one or two bones each point follows, for meshes the rig does not know (drawn parts, skin, rounded copies). */
export function bindings(rightParts,pieces,side){
  const bones=rightParts.filter(p=>p.system==='skeletal'),sheets=[...new Set(pieces.filter(p=>p.segment===undefined).map(p=>p.positions))];
  const flip=P=>{if(side==='right')return P;const Q=P.slice();for(let i=0;i<Q.length;i+=3)Q[i]=-Q[i];return Q};
  const rig=buildRig([...bones,...sheets.map(P=>({id:'',name:'',system:'soft',positions:flip(P),indices:new Uint32Array(0)}))],'right');
  return new Map(sheets.map((P,i)=>[P,rig.parts[bones.length+i].bind]));
}
