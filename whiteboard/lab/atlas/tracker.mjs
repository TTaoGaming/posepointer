// Input adapters: a camera, the whiteboard's shared camera, or a recorded hand. All give, for each new frame, a list of {label, score, image, world},
// the way the hand tracker names them; undefined = no new frame. Neither ever makes up a hand.
const here=p=>new URL('../../vendor/'+p,import.meta.url).href;
export async function cameraTracker(video){
  const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'user'}});
  const stop=()=>{for(const t of stream.getTracks())t.stop();video.srcObject=null};
  try{
    video.srcObject=stream;await video.play();const lens=stream.getVideoTracks()[0];
    const {HandLandmarker}=await import(here('tasks-vision/vision_bundle.mjs'));
    const files={wasmLoaderPath:here('tasks-vision/wasm/vision_wasm_internal.js'),wasmBinaryPath:here('tasks-vision/wasm/vision_wasm_internal-20261027UTC.wasm')};
    const make=delegate=>HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:here('models/hand_landmarker-20261027UTC.task'),delegate},runningMode:'VIDEO',numHands:2});
    const tracker=await make('GPU').catch(()=>make('CPU'));
    let last=-1;
    return {recorded:false,name:lens.label||'camera',aspect:()=>video.videoWidth/video.videoHeight||16/9,
      read(now){
        if(lens.readyState==='ended'||lens.muted||video.readyState<2||video.currentTime===last)return undefined;
        last=video.currentTime;
        const r=tracker.detectForVideo(video,now);
        return r.landmarks.map((image,i)=>({image,world:r.worldLandmarks[i],label:r.handedness[i][0].categoryName,score:r.handedness[i][0].score}));
      },
      stop(){stop();tracker.close()}};
  }catch(e){stop();throw e}
}

/** Inside the whiteboard's frame its one camera already tracks the hands, so none is opened here. */
export function sharedCamera(){
  let next,at=-Infinity,aspect=16/9;
  return {
    get live(){return performance.now()-at<1500},
    // the frame hands over mirrored picture points; this page works on the unmirrored picture
    take(f){at=performance.now();aspect=f.aspect;next=f.hands.filter(h=>h.points&&h.world&&h.side).map(h=>({image:h.points.map(p=>({...p,x:1-p.x})),world:h.world,label:h.side,score:h.score??0}))},
    open(){return {recorded:false,shared:true,name:'camera',aspect:()=>aspect,read(){const hands=next;next=undefined;return hands},stop(){}}}};
}

/** A recording is tracked points of a real hand, no picture:
 * {side, aspect, loop:[ms,ms], holds:{open:ms, fist:ms}, frames:[{t, hands:[{label,score,image:[[x,y]..],world:[[x,y,z]..]}]}]} */
export function recordedTracker(clip){
  const xyz=a=>a.map(([x,y,z])=>({x,y,z})),frames=clip.frames.map(f=>({t:f.t,hands:f.hands.map(h=>({label:h.label,score:h.score,image:xyz(h.image),world:xyz(h.world)}))}));
  let from=null,at=clip.loop[0],last=null;
  return {recorded:true,side:clip.side,name:'recorded hand',aspect:()=>clip.aspect,
    read(now){
      from??=now;
      let t=at+now-from;
      if(t>clip.loop[1]){at=t=clip.loop[0];from=now}
      const f=frames.findLast(f=>f.t<=t);
      if(!f||f===last)return undefined;
      last=f;return f.hands;
    },
    // jump to just before the moment this hand really held the asked shape
    seek(move,lead){at=clip.holds[move]-lead;from=null},
    stop(){}};
}
