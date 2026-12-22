// Source adapter: the hand's skin, cut from the official BodyParts3D whole-body skin (CC BY 4.0).
import {decodeAsset} from '../rig.mjs';
import {weld,normalsOf} from './smooth.mjs';

export async function loadSkin(){
  const get=async n=>{const r=await fetch(new URL(n,import.meta.url));if(!r.ok)throw new Error(n);return r};
  const [doc,bin]=await Promise.all([get('skin.json').then(r=>r.json()),get('skin.bin').then(r=>r.arrayBuffer())]);
  const [part]=decodeAsset(doc,bin),key='Skin';
  const whole=weld(part.positions,part.indices),normals=normalsOf(whole.positions,whole.indices);
  const mirrored=()=>{
    const positions=whole.positions.slice(),n=normals.slice(),indices=whole.indices.slice();
    for(let i=0;i<positions.length;i+=3){positions[i]=-positions[i];n[i]=-n[i]}
    for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
    return {positions,normals:n,indices};
  };
  return {
    layers:[{key:'skin',label:'Skin',colour:0xc99578,on:false,seeThrough:.38}],
    structures:[{key,plain:key,standard:'Skin of the hand',layer:'skin',fingers:[0,1,2,3,4],line:'The outer covering. Creases on the palm side mark where the joints fold.',source:'BodyParts3D FJ2810, CC BY 4.0, cropped to the hand.'}],
    pieces:side=>[{key,fingers:[0,1,2,3,4],...(side==='left'?mirrored():{...whole,normals})}],
  };
}
