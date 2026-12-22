// One frame of tracked hands turned into what a check and a screen need. Pure; shared by the hand model and the goniometer.
import {rom,palmNormal,FINGERS} from '../rom.mjs';
import {curlOf} from '../record/profile.mjs';

/** hands: a tracker's {label, score, image, world} list. aspect: picture width over height.
 * square: 1 = palm flat to the camera, 0 = seen from its side. share: palm length over picture height. */
/** angles: from the tracker's 3D points. flat: the same maths on the picture points with their depth, which read a straight
 * finger much closer to straight, and a fist worse. The check keeps both. */
export const readHands=(hands,aspect)=>hands.map(h=>{
  const {side,angles}=rom({label:h.label,mirroredInput:false,score:h.score,image:h.image,world:h.world}),flat=rom({label:h.label,mirroredInput:false,score:h.score,image:h.image,world:h.image.map(q=>({x:q.x*aspect,y:q.y,z:q.z*aspect}))}).angles,n=palmNormal(h.world.map(q=>[q.x,q.y,q.z]),h.label),p=h.image;
  return {side,angles,flat,curl:curlOf(p,aspect),square:n?Math.abs(n[2]):1,share:Math.hypot((p[9].x-p[0].x)*aspect,p[9].y-p[0].y),image:p};
});
/** The smoothed angles a person watches. Only the screen uses these; a check always gets the raw ones. */
export const settle=(was,angles)=>Object.fromEntries(FINGERS.map(f=>[f,Object.fromEntries(Object.entries(angles[f]).map(([j,v])=>[j,v===null?null:was?.[f][j]==null?v:was[f][j]+(v-was[f][j])*.5]))]));
