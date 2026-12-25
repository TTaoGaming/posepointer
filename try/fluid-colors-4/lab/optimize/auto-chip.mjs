// Where and how the hands are tracked. One copy of this file is the source: flagship/optimize/auto-chip.mjs.
// The whiteboard carries the same text between its AUTOCHIP marks (python3 -I flagship/optimize/sync.py).
// 1. offPage: the tracker runs in a worker, so a reading never holds up the page. Where that cannot be done, or it dies or
//    goes silent, the page tracks as it always did, and says so.
// 2. oneWhenSlow: asked for two hands with one in view, the model searches the whole picture for the other one on every
//    reading. On a device where that is slow, a second worker follows the one hand and the first one looks for the other.
// 3. createAutoChip: the graphics chip is built in a worker while the app is still starting and tried on the same camera
//    pictures, while the processor keeps driving the cursor. A chip that finds the hands as often, agrees about where they are,
//    is as steady and is clearly faster takes over between two strokes, is watched, and is used at once from the next start.
//    Anything wrong with it puts the processor back, and that is remembered for this device.
// store.json: core.offMain, core.slowOneHand and core.chipTrial are each "on" (everywhere), "mouse" (computers with a mouse) or "off".
// A tracker is {detectForVideo(input,stamp) -> the result, or a promise of it, close()}.
export const AUTO_CHIP={key:"posepointer:autochip:v1",settleMs:1000,samples:20,every:2,warmup:3,missed:.1,
  faster:.8,apart:13,jitter:1.25,jitterPx:1.5,stillPx:4,slowMs:250,freezeMs:1000,openMs:20000,
  stallMs:8000,lostMs:700,recheckMs:300,idleMs:2000,misses:2,watchMs:10000,testMs:30000,tries:3,unfinished:2};
export const chipTrialWanted=setting=>setting==="on"||setting==="mouse"&&!!globalThis.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
export function createAutoChip({safe,open,openMain=open,busy=()=>false,hidden=()=>false,saved:kept=null,keep,device,trial=true,now=()=>performance.now(),limits=AUTO_CHIP}){
  const L=limits,mid=list=>list.length?[...list].sort((a,b)=>a-b)[Math.floor(list.length/2)]:0;
  // keep(row or null) stores it and may answer later. false: it could not be stored.
  const write=value=>new Promise(done=>done(keep(value?{...value,device}:null))).then(()=>true,()=>false);
  // Until the chip has proved itself, the row says so: a page that dies meanwhile leaves that behind.
  const TRIAL=["opening","testing","won"];
  let active=safe,other=null,phase="waiting",chip="CPU",reason="",closed=false,run=0,tries=0,known=null;
  let since=null,seenAt=null,started=null,samples=[],seen=0,cpuTimes=[],frames=0,slow=0,pending=null,passed=null,checkedAt=0,misses=0;
  const drop=()=>{run++;if(other){try{other.close()}catch{}other=null}active=safe;chip="CPU";samples=[];since=null;slow=0;pending=null;misses=0};
  // Back to the processor for good on this device, until the app or the browser changes.
  function fail(why){
    if(phase!=="done"||chip==="GPU")console.warn("[DEGRADED] Hands are tracked on the processor: "+why+".");
    drop();phase="done";reason=why;known=null;write({chip:"CPU",reason:why});
  }
  function retreat(why){drop();phase=++tries>=L.tries?"done":"waiting";reason=why;write(null)}
  let asked=!!kept?.asked,allowed=trial||asked;
  const old=kept?.chip==="GPU"&&!allowed,saved=!old&&!kept?.chosen&&kept?.device===device?kept:null;
  if(old)void write(null);
  // "Use safe setting" is the person's own pick: it outlives a new build or browser, until they ask for a test.
  if(kept?.chosen){allowed=false;phase='done';reason='you chose it'}
  const remembered=()=>({chip:"GPU",reason:"faster",cpuMs:known.cpuMs,...asked&&{asked}});
  const watch=()=>{active=other;chip="GPU";phase="watching";started=null;samples=[];seenAt=null;misses=0;checkedAt=now()};
  // A start on the chip it was chosen for. The count stays up if the page dies before the chip has proved itself.
  async function start(){
    phase="starting";
    const mine=run,unfinished=(saved.unfinished??0)+1;
    if(!await write({...remembered(),unfinished}))return fail("storage is blocked");
    if(mine!==run||closed)return;
    let opened;
    try{opened=await openMain("GPU")}catch{if(mine===run&&!closed)fail("the graphics chip did not start");return}
    if(mine!==run||closed){opened.close();return}
    other=opened;watch();
  }
  let ready=Promise.resolve(),unfinished=Number(saved?.trying??0);
  if(saved&&unfinished>=L.unfinished)fail("the last tries did not finish");
  else if(saved?.chip==="CPU"){phase="done";reason=saved.reason??""}
  else if(saved?.chip==="GPU"){
    known={cpuMs:saved.cpuMs};
    if((saved.unfinished??0)>=L.unfinished)fail("starts on the graphics chip did not finish");
    else ready=start();
  }
  async function begin(){
    phase="opening";started=now();
    const mine=run;
    // Written before the chip is touched. One page closed in the middle is forgiven, a second one is not.
    if(!await write({trying:++unfinished,...asked&&{asked}}))return fail("storage is blocked");
    if(mine!==run||closed)return;
    let opened;
    try{opened=await open("GPU")}catch{if(mine===run&&!closed)fail("the graphics chip could not be tried here");return}
    if(mine!==run||closed){opened.close();return}
    other=opened;phase="testing";started=null;samples=[];frames=0;seen=0;cpuTimes=[];slow=0;pending=passed=null;
  }
  // Built now, while the app is starting, because loading the chip can hold up the screen for a moment.
  if(phase==="waiting"&&allowed)void begin();
  const px=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*640;
  // Two trackers need not list two hands in the same order: each tip is matched with the nearest one the other saw.
  const tips=result=>(result?.landmarks??[]).map(h=>h?.[8]).filter(Boolean);
  const nearest=(a,list)=>list.reduce((best,b)=>!best||px(a,b)<px(a,best)?b:best,null);
  function judge(){
    const withHand=samples.filter(s=>s.cpu.length);
    if(samples.length>=10&&withHand.length>=5&&!samples.some(s=>s.gpu.length))return fail("the graphics chip found no hand");
    if(samples.length<L.samples)return;
    // One tracker asked for one hand cannot say that a second one is not there.
    const most=safe.hands===1?1:2,count=list=>Math.min(most,list.length);
    if(samples.filter(s=>count(s.gpu)<count(s.cpu)).length>samples.length*L.missed)return fail("the graphics chip found your hand less often");
    if(samples.filter(s=>count(s.gpu)>count(s.cpu)).length>samples.length*L.missed*2)return fail("the graphics chip saw a hand that is not there");
    const both=samples.filter(s=>s.cpu.length&&s.gpu.length).map(s=>({cpu:s.cpu[0],gpu:nearest(s.cpu[0],s.gpu),worst:Math.max(...s.cpu.slice(0,s.gpu.length).map(a=>px(a,nearest(a,s.gpu))))}));
    if(!both.length||mid(both.map(s=>s.worst))>L.apart)return fail("the graphics chip put your hand somewhere else");
    // Steadiness: how far each tip moves between samples in which the processor saw it rest.
    const rest=both.slice(1).map((s,i)=>[px(s.cpu,both[i].cpu),px(s.gpu,both[i].gpu)]).filter(([c])=>c<=L.stillPx);
    if(rest.length>=5&&mid(rest.map(r=>r[1]))>mid(rest.map(r=>r[0]))*L.jitter+L.jitterPx)return fail("the graphics chip was less steady");
    if(!(mid(samples.map(s=>s.gpuMs))<=mid(cpuTimes)*L.faster))return fail("the graphics chip was not clearly faster");
    known={cpuMs:mid(cpuTimes)};phase="won";reason="faster";
  }
  function second(input,stamp,cpu){
    const mine=run,job={at:now()};
    pending=job;
    let answer;
    try{answer=other.detectForVideo(input,stamp)}catch{return fail("the graphics chip stopped working")}
    Promise.resolve(answer).then(result=>{
      if(mine!==run||closed||pending!==job)return;
      pending=null;
      // The first readings build the chip's programs and are not counted.
      if(++seen<=L.warmup)return;
      const ms=result?.ms??now()-job.at;
      if(ms>L.slowMs&&++slow>=2)return fail("the graphics chip was too slow");
      samples.push({cpu,gpu:tips(result),gpuMs:ms});
      judge();
    },()=>{if(mine===run&&!closed)fail("the graphics chip stopped working")});
  }
  // On the chip: has it lost a hand that the processor still sees?
  function check(input,stamp,t){
    const gone=seenAt===null?t-checkedAt:t-seenAt;
    if(seenAt!==null&&gone<L.lostMs)return;
    if(t-checkedAt<(misses||(seenAt!==null&&gone<3000)?L.recheckMs:L.idleMs))return;
    checkedAt=t;
    const mine=run,tell=result=>{
      if(mine!==run||closed)return;
      misses=tips(result).length?misses+1:0;
      if(misses>=L.misses)fail("the graphics chip lost your hand");
    };
    let answer;
    try{answer=safe.detectForVideo(input,stamp)}catch{return}
    if(answer?.then)answer.then(tell,()=>{});else tell(answer);
  }
  function detectForVideo(input,stamp){
    if(phase==="won"&&!busy()){watch();void write({...remembered(),unfinished:1})}
    const t0=now(),used=active;
    const broke=error=>{
      if(closed||used===safe)throw error;
      // Switched off by hand meanwhile: that is not a fault of the chip.
      if(active===used)fail("the graphics chip stopped working");
      return safe.detectForVideo(input,stamp);
    };
    let result;
    try{result=used.detectForVideo(input,stamp)}catch(error){return broke(error)}
    return result?.then?result.then(later=>after(later,input,stamp,t0,used),broke):after(result,input,stamp,t0,used);
  }
  function after(result,input,stamp,t0,used){
    // ms is the reading itself, as the worker timed it; a page tracker takes as long as the call did.
    const t=now(),ms=result?.ms??t-t0,seen_=tips(result),found=seen_.length>0;
    if(closed||used!==active)return result;
    if(hidden()){
      if(TRIAL.includes(phase)&&phase!=="opening"){drop();phase="waiting";write(null)}
      return result;
    }
    if(found){seenAt=t;since??=t}
    else if(seenAt===null||t-seenAt>200)since=null;
    if(phase==="waiting"){
      // A try that was given up for want of a hand starts again when one is there.
      if(allowed&&since!==null&&t-since>=L.settleMs&&!busy())void begin();
    }else if(phase==="opening"){
      if(t-started>L.openMs)fail("the graphics chip did not start");
    }else if(phase==="testing"){
      if(pending&&t-pending.at>L.stallMs){fail("the graphics chip did not answer");return result}
      // Time without a hand, or in a stroke, is not the chip's. It stays loaded meanwhile: loading it again could hold up the screen.
      const step=t-(passed??t);passed=t;
      if(since===null||t-since<L.settleMs||busy()){if(started!==null)started+=step;return result}
      started??=t;
      if(t-started>L.testMs){retreat("the check took too long");return result}
      cpuTimes.push(ms);frames++;
      // One picture at a time, only while a hand is around, and never during a stroke.
      if(!pending&&frames%L.every===0)second(input,stamp,seen_);
    }else if(phase==="watching"){
      if(ms>L.freezeMs){fail("the graphics chip froze");return result}
      if(found){
        misses=0;started??=t;
        samples.push(ms);if(samples.length>20)samples.shift();
        if(samples.length>=20&&known.cpuMs&&mid(samples)>known.cpuMs){fail("the graphics chip became slower than the processor");return result}
        if(t-started>=L.watchMs){phase="done";reason="faster";write(remembered())}
      }else check(input,stamp,t);
    }else if(chip==="GPU"){
      if(found){
        misses=0;
        // The same limit as while it was watched, for as long as it is in use.
        samples.push(ms);if(samples.length>20)samples.shift();
        if(samples.length>=20&&known?.cpuMs&&mid(samples)>known.cpuMs)fail("the graphics chip became slower than the processor");
      }else check(input,stamp,t);
    }
    return result;
  }
  const words={waiting:"Processor. Checks the graphics chip once your hand is tracked.",opening:"Processor. Checking the graphics chip in the background…",
    testing:"Processor. Checking the graphics chip in the background…",won:"Processor. The graphics chip was faster and takes over after this stroke.",
    starting:"Starting on the graphics chip.",watching:"Graphics chip, being watched."};
  return {
    detectForVideo,
    get ready(){return ready},
    get chip(){return chip},
    status(){
      const text=phase==="waiting"&&!allowed?"Processor (safe setting).":phase!=="done"?words[phase]:chip==="GPU"?"Graphics chip: faster on this device.":
        "Processor (safe setting)"+(reason?": "+reason+".":".");
      return {chip,phase,reason,text};
    },
    useSafe(){drop();phase="done";reason="you chose it";known=null;write({chip:"CPU",reason,chosen:true})},
    testAgain(){asked=allowed=true;drop();reason="";tries=0;known=null;unfinished=0;void begin()},
    // An ordinary stop is not a crash: forget the unfinished try.
    close(){
      if(closed)return;
      closed=true;
      if(TRIAL.includes(phase))write(null);
      else if(known)write(remembered());
      drop();safe.close();
    }
  };
}
// On a device that reads slowly, one hand is followed on its own while only one is in view: `one` is asked for one hand, and
// `two` looks at a picture now and then for the other one. When it sees it, both are followed again, also in the middle of a
// press. Slowness has to last (a warm-up or a hiccup is not a slow device). Without a worker for each, two hands stay as they are.
export const SLOW_HANDS={slowMs:55,samples:10,warm:10,lastsMs:2000,aloneMs:1500,lookMs:300,lookLimitMs:3000,againMs:30000,tries:3,near:.2,
  // Seen on real people cut together (Zenodo 16040322): when the hand it follows goes, this tracker gives one empty reading and
  // then the next person's hand, or slides straight over when the hands touch. A real pointing palm crosses .2 of the picture
  // between two readings 6 times in 10 000.
  nearAfterGap:.15};
export function oneWhenSlow({two,makeOne,pressing=()=>false,stranger=()=>{},now=()=>performance.now(),limits=SLOW_HANDS}){
  const L=limits,hands=result=>result?.landmarks?.length??0,mid=list=>[...list].sort((a,b)=>a-b)[Math.floor(list.length/2)];
  let one=null,using=two,making=false,failed=0,retryAt=0,closed=false,times=[],warm=0,slowSince=null,aloneSince=null;
  let looking=null,lookedAt=0,found=false,held=null,path=null;
  const back=()=>{using=two;found=false;times=[];warm=0;slowSince=aloneSince=null};
  async function prepare(){
    making=true;
    try{const made=await makeOne();if(closed)made.close();else one=made}
    catch(error){failed++;retryAt=now()+L.againMs;console.warn("[DEGRADED] One hand cannot be followed on its own here: "+(error?.message??error)+".")}
    making=false;
  }
  // The looking tracker answers beside the readings. If it goes silent, or a stroke is running and it does not see the hand
  // that is pressing, nothing changes under that hand.
  function look(input,stamp,t){
    if(looking){if(t-looking.at>L.lookLimitMs)back();return}
    if(t-lookedAt<L.lookMs)return;
    const job=looking={at:t};lookedAt=t;
    const done=result=>{
      if(looking===job)looking=null;
      if(closed||using!==one)return;
      const same=!held||result?.landmarks?.some(h=>Math.hypot(h[0].x-held.x,h[0].y-held.y)<L.near);
      if(hands(result)>=2&&(same||!pressing()))found=true;
    };
    let answer;
    try{answer=two.detectForVideo(input,stamp)}catch{looking=null;return back()}
    if(answer?.then)answer.then(done,()=>{if(looking===job)looking=null;if(using===one)back()});else done(answer);
  }
  // Whether this palm is somebody else's. Only the hand it follows is known here, so the page cannot see two and tell them apart.
  function changed(palm){
    const was=path;
    if(!palm){if(was)was.gap=true;return false}
    path={x:palm.x,y:palm.y,dx:was&&!was.gap?palm.x-was.x:0,dy:was&&!was.gap?palm.y-was.y:0,gap:false};
    if(!was)return false;
    const step=Math.hypot(palm.x-was.x,palm.y-was.y);
    if(was.gap)return step>L.nearAfterGap;
    // A fast hand goes on the way it went; a leap does not.
    return pressing()&&Math.min(step,Math.hypot(palm.x-was.x-was.dx,palm.y-was.y-was.dy))>L.near;
  }
  function after(used,result,t0){
    const t=now();
    held=result?.landmarks?.[0]?.[0]??null;
    if(used!==using){path=null;return result}
    if(changed(held)&&used===one){
      // Told before the reading is handed over, so a line ends where the first hand left it.
      found=true;stranger();
    }
    if(used===two){
      if(++warm>L.warm){times.push(result?.ms??t-t0);if(times.length>L.samples)times.shift()}
      slowSince=times.length>=L.samples&&mid(times)>L.slowMs?slowSince??t:null;
      aloneSince=hands(result)>=2?null:aloneSince??t;
    }
    return result;
  }
  return {
    get hands(){return using===two?2:1},
    detectForVideo(input,stamp){
      const t0=now();
      if(using===one&&found)back();
      else if(using===two&&slowSince!==null&&t0-slowSince>=L.lastsMs&&aloneSince!==null&&t0-aloneSince>=L.aloneMs&&!pressing()){
        if(one){using=one;lookedAt=t0;found=false}
        else if(!making&&failed<L.tries&&t0>=retryAt)void prepare();
      }
      const used=using;
      const broke=error=>{
        if(closed||used===two)throw error;
        // The one-hand tracker is gone: both hands again, on the same picture.
        try{one?.close()}catch{}
        one=null;failed++;retryAt=now()+L.againMs;back();
        console.warn("[DEGRADED] One hand can no longer be followed on its own: "+(error?.message??error)+".");
        return two.detectForVideo(input,stamp);
      };
      let result;
      try{result=used.detectForVideo(input,stamp)}catch(error){return broke(error)}
      // Asked after the reading, so the picture for the hand on screen goes first.
      if(used===one)look(input,stamp,t0);
      return result?.then?result.then(later=>after(used,later,t0),broke):after(used,result,t0);
    },
    close(){if(closed)return;closed=true;one?.close();two.close()}
  };
}
// A tracker in its own worker: the page only hands over a copy of the picture and takes back the points.
// One that does not load or answer in time is ended, so nothing waits for it for ever.
// The copy is made at once, not later: the camera's canvas is drawn over again, and a copy that comes when the page has time
// would wait behind the page's own work.
export function pictureOf(input){
  const width=input.videoWidth??input.width,height=input.videoHeight??input.height,canvas=pictureOf.canvas??=new globalThis.OffscreenCanvas(width,height);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  (pictureOf.context??=canvas.getContext("2d",{alpha:false})).drawImage(input,0,0,width,height);
  return canvas.transferToImageBitmap();
}
export const BESIDE={loadMs:30000,firstMs:10000,answerMs:2500,settled:5,lateMs:500};
export function besideChip({url,load,Worker:Kind=globalThis.Worker,copy=pictureOf,limits=BESIDE,now=()=>performance.now(),
  later=(f,ms)=>{const id=setTimeout(f,ms);return ()=>clearTimeout(id)}}){
  return new Promise((done,no)=>{
    if(!Kind||!globalThis.OffscreenCanvas)return no(new Error("no background tracking in this browser"));
    const worker=new Kind(url,{type:"module"}),waiting=[];
    let ended=null,answers=0;
    const end=error=>{if(ended)return;ended=error;worker.terminate();for(const job of waiting.splice(0)){job.stop();job.no(error)}};
    // A timer that itself comes late (the computer slept, the page was frozen) says nothing about the worker: wait once more.
    const limit=(ms,again=true)=>{
      const due=now()+ms;
      let stop=later(()=>{if(again&&now()-due>limits.lateMs)stop=limit(ms,false);else end(new Error("the background tracker did not answer"))},ms);
      return ()=>stop();
    };
    const ask=(message,ms,transfer=[])=>new Promise((yes,fail)=>{
      if(ended)return fail(ended);
      waiting.push({yes,no:fail,stop:limit(ms)});
      try{worker.postMessage(message,transfer)}catch(error){end(error)}
    });
    worker.onerror=event=>end(new Error(event.message||"the background tracker stopped"));
    worker.onmessageerror=()=>end(new Error("the background tracker sent something unreadable"));
    // The worker answers in the order it is asked.
    worker.onmessage=({data})=>{const job=waiting.shift();if(!job)return;job.stop();answers++;if(data?.error)job.no(new Error(data.error));else job.yes(data)};
    const read=async input=>{
      if(ended)throw ended;
      const picture=copy(input);
      return ask({picture},answers>limits.settled?limits.answerMs:limits.firstMs,[picture]);
    };
    ask(load,limits.loadMs).then(()=>done({
      read,
      detectForVideo:input=>read(input).then(({result,ms})=>({...result,ms})),
      close(){end(new Error("closed"))}
    }),error=>{end(error);no(error)});
  });
}
// The page's own tracker, off the page's thread. open() gives a worker tracker, onPage() one on the page, as it was before:
// that one is built only when there can be no worker, or when the worker dies or goes silent. say(where,why) hears which.
export async function offPage({open,onPage,say=()=>{}}){
  let side=null,page=null,closed=false,last=0;
  // The page's tracker refuses a picture stamped earlier than one before it, so it gets a clock that only goes on.
  const onPageNow=input=>page.detectForVideo(input,last=Math.max(performance.now(),last+1));
  const degrade=why=>{console.warn("[DEGRADED] Hands are tracked on the page's own thread: "+why+".");say("page",why)};
  try{side=await open();say("worker","")}catch(error){page=await onPage();degrade(error?.message??String(error))}
  const instead=async(input,stamp,error)=>{
    if(closed)throw error;
    if(side){
      try{side.close()}catch{}
      side=null;degrade(error?.message??String(error));
      const made=await onPage();
      if(closed){made.close();throw error}
      page=made;
    }
    if(!page)throw error;
    return onPageNow(input);
  };
  return {
    get inWorker(){return !!side},
    detectForVideo(input,stamp){
      if(page)return onPageNow(input);
      if(!side)return Promise.reject(new Error("the tracker is being built again"));
      return side.detectForVideo(input,stamp).catch(error=>instead(input,stamp,error));
    },
    close(){closed=true;side?.close();page?.close()}
  };
}
// The three together, the same for every page that opens a camera. make(more) builds the tracker on the page, as before, and
// beside(more) the same one in a worker; both take settings that replace the usual ones. settings(name) reads store.json.
export async function fastTracker({make,beside,hands=2,delegate="CPU",settings=null,keep,device="",busy,pressing,stranger,hidden,chipToo=true}){
  const wanted=async name=>{try{return !!settings&&chipTrialWanted(await settings(name))}catch{return false}};
  let where="page",why="",pair=null,auto=null;
  const offMain=await wanted("core.offMain");
  if(!offMain)why="core.offMain is off";
  let tracker=offMain?await offPage({open:()=>beside({}),onPage:()=>make({}),say(a,b){where=a;why=b}}):await make({});
  if(tracker.inWorker&&hands>1&&delegate==="CPU"&&await wanted("core.slowOneHand"))
    tracker=pair=oneWhenSlow({two:tracker,makeOne:()=>beside({numHands:1}),pressing,stranger});
  if(chipToo&&delegate==="CPU"&&settings){
    let saved=null;
    try{saved=JSON.parse(await settings("core.autoChip"))}catch{}
    tracker=auto=createAutoChip({safe:tracker,open:chip=>beside({delegate:chip}),trial:await wanted("core.chipTrial"),busy,hidden,saved,keep,device});
    await auto.ready;
  }
  return {
    detectForVideo:(input,stamp)=>tracker.detectForVideo(input,stamp),
    close:()=>tracker.close(),
    auto,
    get chip(){return auto?.chip??delegate},
    // Where the readings are made now: "worker", or "page" and why.
    get place(){return auto?.chip==="GPU"?{where:"worker",why:""}:{where,why}},
    get hands(){return auto?.chip==="GPU"?hands:pair?.hands??hands}
  };
}
