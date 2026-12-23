// Joint angles from one frame of hand landmarks. Pure: no page, no state, nothing remembered between frames.
// rom({label,mirroredInput,score,width,height,image,world}) -> {side, angles}
//   label: MediaPipe's handedness for this image. side is the person's real hand. Measured with the web tracker on
//   public photos (hands.test.py): on an unmirrored picture the label is already the real hand; mirrored input flips it.
//   degrees: 0 = straight, positive = bent toward the palm, null = not measured (lost, low score, off the picture).
//   Finger knuckle (mcp): bend out of the palm plane (wrist, index knuckle, little knuckle), so spreading is not counted.
//   pip, dip, thumb mcp, ip: angle between the two bones, signed by which way they turn.
export const FINGERS=['thumb','index','middle','ring','little'];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const DEG=180/Math.PI,between=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b))))*DEG;
const blank=()=>Object.fromEntries(FINGERS.map((f,i)=>[f,i?{mcp:null,pip:null,dip:null}:{mcp:null,ip:null}]));
// The palm's outward direction, or null. Which way it points depends only on MediaPipe's label.
export function palmNormal(p,label){
  if(!p?.[0]||!p[5]||!p[17]||(label!=='Left'&&label!=='Right'))return null;
  const n=cross(sub(p[5],p[0]),sub(p[17],p[0]));
  return Math.hypot(...n)>0?unit(label==='Right'?n:[-n[0],-n[1],-n[2]]):null;
}
export function rom({label,mirroredInput,score=1,image,world}={}){
  const side=label==='Left'||label==='Right'?(mirroredInput?(label==='Left'?'Right':'Left'):label):null,angles=blank();
  if(!world?.length||!image?.length||score<.5)return {side,angles};
  const p=world.map((q,i)=>{const s=image[i];
    return q&&s&&[q.x,q.y,q.z].every(Number.isFinite)&&s.x>=0&&s.x<=1&&s.y>=0&&s.y<=1?[q.x,q.y,q.z]:null});
  const palm=palmNormal(p,label);
  FINGERS.forEach((f,i)=>{
    const ids=i?[0,4*i+1,4*i+2,4*i+3,4*i+4]:[1,2,3,4],names=Object.keys(angles[f]);
    names.forEach((name,k)=>{
      const [a,j,b]=ids.slice(k,k+3).map(n=>p[n]);
      if(!a||!j||!b||!palm)return;
      const u0=unit(sub(j,a)),u=unit(sub(b,j));
      if(i&&!k){const along=unit(add(u0,palm,-dot(u0,palm)));const out=dot(u,palm),flat=add(u,palm,-out);angles[f][name]=Math.atan2(out,Math.hypot(...flat)*(dot(flat,along)<0?-1:1))*DEG;return}
      // which way is "toward the palm" for this joint
      let toward=palm;
      if(!i){if(!p[17])return;toward=unit(add(palm,unit(sub(p[17],j))))}
      let axis;
      if(i){const mcp=p[4*i+1];if(!mcp||!p[0])return;axis=cross(unit(add(sub(mcp,p[0]),palm,-dot(sub(mcp,p[0]),palm))),palm)}
      else axis=cross(u0,toward);
      angles[f][name]=between(u0,u)*(dot(cross(u0,u),axis)<0?-1:1);
    });
  });
  return {side,angles};
}
