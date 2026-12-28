// Input adapters: a camera, the whiteboard's shared camera, or a recorded hand. All give, for each new frame, a list of {label, score, image, world},
// the way the hand tracker names them; undefined = no new frame. Neither ever makes up a hand.
/** A camera that stops gives no new frame, so the last hand would stay on screen as if it were live. After this long without
 * a frame the tracker says once that no hand is there, and `stopped` stays true until the next frame. */
const SILENT=1000;
export function watched(t){
  const read=t.read;let seen=null;t.stopped=false;
  t.read=now=>{
    const hands=read.call(t,now);if(hands){seen=now;t.stopped=false;return hands}
    seen??=now;if(t.stopped||now-seen<=SILENT)return undefined;
    t.stopped=true;return [];
  };
  return t;
}
const here=p=>new URL('../../vendor/'+p,import.meta.url).href;
// busy: true while hands are being measured, when the chip must not change.
export async function cameraTracker(video,busy=()=>false){
  const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'user'}});
  const stop=()=>{for(const t of stream.getTracks())t.stop();video.srcObject=null};
  try{
    video.srcObject=stream;const lens=stream.getVideoTracks()[0];
    // a camera that another tab or app holds never sends a picture, and play() would wait for one for ever
    await Promise.race([video.play(),new Promise(done=>setTimeout(done,3000))]);
    const {HandLandmarker}=await import(here('tasks-vision/vision_bundle.mjs'));
    const files={wasmLoaderPath:here('tasks-vision/wasm/vision_wasm_internal.js'),wasmBinaryPath:here('tasks-vision/wasm/vision_wasm_internal-20261027UTC.wasm')};
    const make=delegate=>HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:here('models/hand_landmarker-20261027UTC.task'),delegate},runningMode:'VIDEO',numHands:2});
    // the whiteboard's own setting: a phone or tablet tracks on its processor, where the graphics chip can fail without a word
    const use=(await (await fetch(new URL('../../bindings.json',import.meta.url))).json()).delegate[matchMedia('(pointer: fine)').matches?'fine':'coarse'];
    let tracker=await (use==='gpu'?make('GPU').catch(()=>make('CPU')):make('CPU')).catch(e=>{console.error(e);throw Object.assign(new Error('the hand tracker did not load'),{name:'TrackerError'})});
    // Starting on the processor, the graphics chip is tried later, once hands are tracked. The same rule and the same
    // memory as the whiteboard.
    if(use==='cpu'){
      const [{createAutoChip,besideChip},store,build]=await Promise.all([import('../optimize/auto-chip.mjs'),import('../store/store.mjs'),
        fetch(new URL('../../../build.json',import.meta.url)).then(r=>r.ok?r.json():null).catch(()=>null)]).catch(()=>[{}]);
      if(createAutoChip)tracker=createAutoChip({safe:tracker,busy,hidden:()=>document.hidden,
        open:delegate=>besideChip({url:new URL('../optimize/chip-worker.mjs',import.meta.url),load:{bundle:here('tasks-vision/vision_bundle.mjs'),
          wasm:here('tasks-vision/wasm/vision_wasm_internal.js').replace(/\/[^/]+$/,''),kind:'hand',settings:{baseOptions:{modelAssetPath:here('models/hand_landmarker-20261027UTC.task'),delegate},runningMode:'VIDEO',numHands:2}}}),
        openMain:async delegate=>{const made=await make(delegate),blank=document.createElement('canvas');blank.width=blank.height=64;made.detectForVideo(blank,1);return made},
        saved:await store.setting('core.autoChip').then(JSON.parse).catch(()=>null),
        keep:v=>store.choose('core.autoChip',v?JSON.stringify(v):''),
        device:navigator.userAgent.slice(0,250)+' '+(build?.commit??'').slice(0,12)});
      await tracker.ready;
    }
    let last=-1,failed=false;
    return watched({recorded:false,name:lens.label||'camera',aspect:()=>video.videoWidth/video.videoHeight||16/9,
      read(now){
        if(lens.readyState==='ended'||lens.muted||video.readyState<2||video.currentTime===last)return undefined;
        last=video.currentTime;
        let r;try{r=tracker.detectForVideo(video,now);failed=false}catch(e){if(!failed)console.error(e);failed=true;return undefined}
        return r.landmarks.map((image,i)=>({image,world:r.worldLandmarks[i],label:r.handedness[i][0].categoryName,score:r.handedness[i][0].score}));
      },
      // why there was no new frame, in words for the person
      problem:()=>lens.readyState==='ended'?'The camera stopped.':failed?'Hand tracking stopped. Reload the page.':'No camera picture. Another tab or app may be using the camera.',
      stop(){stop();try{tracker.close()}catch(e){console.error(e)}}});
  }catch(e){stop();throw e}
}

/** Inside the whiteboard's frame its one camera already tracks the hands, so none is opened here. */
export function sharedCamera(){
  let next,at=-Infinity,aspect=16/9,camera='camera';
  return {
    get live(){return performance.now()-at<1500},
    // the frame hands over the points exactly as the tracker read them from the picture (shareHands in host.js), as cameraTracker does here
    take(f){at=performance.now();aspect=f.aspect;camera=f.camera||'camera';next=f.hands.filter(h=>h.points&&h.world&&h.side).map(h=>({image:h.points,world:h.world,label:h.side,score:h.score??0}))},
    open(){return watched({recorded:false,shared:true,get name(){return camera},aspect:()=>aspect,read(){const hands=next;next=undefined;return hands},stop(){}})}};
}

/** A recording is tracked points of a real hand, no picture:
 * {side, aspect, loop:[ms,ms], holds:{open:ms, fist:ms}, both?:{open,point?,fist} (a time, or one for each try), frames:[{t, hands:[{label,score,image:[[x,y]..],world:[[x,y,z]..]}]}]} */
export function recordedTracker(clip){
  const xyz=a=>a.map(([x,y,z])=>({x,y,z})),frames=clip.frames.map(f=>({t:f.t,hands:f.hands.map(h=>({label:h.label,score:h.score,image:xyz(h.image),world:xyz(h.world)}))}));
  let from=null,at=clip.loop[0],last=null,loops=0;
  return {recorded:true,side:clip.side,name:'recorded hand',aspect:()=>clip.aspect,
    read(now){
      from??=now;
      let t=at+now-from;
      if(t>clip.loop[1]){at=t=clip.loop[0];from=now;loops++}
      const f=frames.findLast(f=>f.t<=t);
      if(!f||f===last)return undefined;
      last=f;return f.hands;
    },
    /** Every frame of the recording's loop, for measuring it the same on any device. */
    all:()=>frames.filter(f=>f.t>=clip.loop[0]&&f.t<=clip.loop[1]),
    ended:()=>loops>0,
    /** The recording's own time of the last frame given. */
    clock:()=>last?.t,
    // jump to just before the moment this hand (or both hands) really held the asked shape, each time it did
    seek(move,lead,both,rep=1){const t=[(both?clip.both:clip.holds)[move]].flat();at=t[Math.min(rep,t.length)-1]-lead;from=null},
    stop(){}};
}
