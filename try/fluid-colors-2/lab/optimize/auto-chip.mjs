// Which chip tracks the hands. One copy of this file is the source: flagship/optimize/auto-chip.mjs.
// The whiteboard carries the same text between its AUTOCHIP marks (python3 -I flagship/optimize/sync.py).
// Every app starts on the processor. Only once a hand is really being tracked is the graphics chip tried, in a
// background worker (chip-worker.mjs), on the same camera pictures, while the processor keeps driving the cursor.
// Nothing changes under the user's hand: a chip that finds the hand at least as often, agrees about where it is,
// is as steady and is clearly faster is used from the next start, built while the app is still loading, and
// watched. Where the worker cannot hold the graphics tracker there is no test and the processor stays.
// store.json core.chipTrial: "mouse" tries it only on computers with a mouse, "on" everywhere, "off" nowhere.
// trial false: no check by itself and a chip that such a check picked is not used; a check that
// the person asks for with Test again still runs, and its answer is kept.
// open(chip) gives the trial tracker {read(input,stamp) -> Promise<{result,ms}>, close}.
// openMain(chip) gives the page's own tracker {detectForVideo,close}. busy() is true during a stroke, a press or
// a measurement. Callers wait for `ready` before they show the first picture.
export const AUTO_CHIP={key:"posepointer:autochip:v1",settleMs:3000,samples:30,confirmSamples:12,every:3,warmup:3,
  faster:.8,apart:13,jitter:1.25,jitterPx:1.5,stillPx:4,heavyMs:80,heavier:1.6,slowMs:250,freezeMs:1000,openMs:20000,
  stallMs:8000,gapMs:1000,lostMs:700,recheckMs:300,idleMs:2000,misses:2,watchMs:10000,testMs:30000,tries:3,unfinished:2};
export const chipTrialWanted=setting=>setting==="on"||setting==="mouse"&&!!globalThis.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
export function createAutoChip({safe,open,openMain,busy=()=>false,hidden=()=>false,saved:kept=null,keep,device,trial=true,now=()=>performance.now(),limits=AUTO_CHIP}){
  const L=limits,mid=list=>list.length?[...list].sort((a,b)=>a-b)[Math.floor(list.length/2)]:0;
  // keep(row or null) stores it and may answer later. false: it could not be stored.
  const write=value=>new Promise(done=>done(keep(value?{...value,device}:null))).then(()=>true,()=>false);
  const TRIAL=["opening","testing"];
  let active=safe,other=null,phase="waiting",chip="CPU",reason="",closed=false,run=0,tries=0,known=null;
  let since=null,seenAt=null,calledAt=null,started=0,samples=[],seen=0,cpuTimes=[],before=[],frames=0,sent=0,added=0,slow=0,last=null,pending=null,checkedAt=0,misses=0;
  const drop=()=>{run++;if(other){try{other.close()}catch{}other=null}active=safe;chip="CPU";samples=[];since=null;slow=0;pending=null;misses=0};
  // Back to the processor for good on this device, until the app or the browser changes.
  function fail(why){drop();phase="done";reason=why;known=null;write({chip:"CPU",reason:why})}
  function retreat(why){drop();phase=++tries>=L.tries?"done":"waiting";reason=why;write(null)}
  let asked=!!kept?.asked,allowed=trial||asked;
  const old=kept?.chip==="GPU"&&!allowed,saved=!old&&!kept?.chosen&&kept?.device===device?kept:null;
  if(old)void write(null);
  // "Use safe setting" is the person's own pick: it outlives a new build or browser, until they ask for a test.
  if(kept?.chosen){allowed=false;phase='done';reason='you chose it'}
  const remembered=()=>({chip:"GPU",reason:"faster",cpuMs:known.cpuMs,...asked&&{asked}});
  // A start on the chip it was chosen for. The count stays up if the page dies before the chip has proved itself.
  async function start(){
    phase="starting";
    const mine=run,unfinished=(saved.unfinished??0)+1;
    if(!await write({...remembered(),unfinished}))return fail("storage is blocked");
    if(mine!==run||closed)return;
    let opened;
    try{opened=await openMain("GPU")}catch{if(mine===run&&!closed)fail("the graphics chip did not start");return}
    if(mine!==run||closed){opened.close();return}
    other=opened;active=opened;chip="GPU";phase="watching";started=null;samples=[];seenAt=null;checkedAt=now();
  }
  let ready=Promise.resolve();
  if(saved?.trying)fail("the last try did not finish");
  else if(saved?.chip==="CPU"){phase="done";reason=saved.reason??""}
  else if(saved?.chip==="GPU"){
    known={cpuMs:saved.cpuMs};
    if((saved.unfinished??0)>=L.unfinished)fail("starts on the graphics chip did not finish");
    else ready=start();
  }
  async function begin(t){
    phase="opening";started=t;
    const mine=run;
    // Written before the chip is touched: a crash or a closed tab leaves this behind and it is never tried again.
    if(!await write({trying:true}))return fail("storage is blocked");
    if(mine!==run||closed)return;
    let opened;
    try{opened=await open("GPU")}catch{if(mine===run&&!closed)fail("the graphics chip could not be tried here");return}
    if(mine!==run||closed){opened.close();return}
    other=opened;phase="testing";started=now();samples=[];frames=0;sent=0;added=0;seen=0;cpuTimes=[];slow=0;last=null;pending=null;
  }
  const tipOf=result=>result?.landmarks?.[0]?.[8]??null;
  const px=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*640;
  function judge(){
    const need=L.samples,cpu=samples.filter(s=>s.cpu),gpu=samples.filter(s=>s.gpu);
    if(samples.length>=10&&!gpu.length&&cpu.length)return fail("the graphics chip found no hand");
    if(samples.length<need)return;
    if(gpu.length<cpu.length)return fail("the graphics chip found your hand less often");
    const both=samples.filter(s=>s.cpu&&s.gpu);
    if(!both.length||mid(both.map(s=>px(s.cpu,s.gpu)))>L.apart)return fail("the graphics chip put your hand somewhere else");
    // Steadiness: how far each tip moves between samples in which the processor saw it rest.
    const rest=both.slice(1).map((s,i)=>[px(s.cpu,both[i].cpu),px(s.gpu,both[i].gpu)]).filter(([c])=>c<=L.stillPx);
    if(rest.length>=5&&mid(rest.map(r=>r[1]))>mid(rest.map(r=>r[0]))*L.jitter+L.jitterPx)return fail("the graphics chip was less steady");
    if(!(mid(samples.map(s=>s.gpuMs))<=mid(cpuTimes)*L.faster))return fail("the graphics chip was not clearly faster");
    // Not switched now: building the chip's own tracker on the page stops the picture. The next start does it.
    known={cpuMs:mid(before.length?before:cpuTimes)};
    drop();phase="done";reason="faster";write(remembered());
  }
  function second(input,stamp,cpu,t){
    const mine=run,job={at:t};
    pending=job;sent++;
    const s0=now();
    let answer;
    try{answer=other.read(input,stamp)}catch{return fail("the graphics chip stopped working")}
    added+=now()-s0;
    answer.then(({result,ms})=>{
      if(mine!==run||closed||pending!==job)return;
      pending=null;
      // The first readings build the chip's programs and are not counted.
      if(++seen<=L.warmup)return;
      if(ms>L.slowMs&&++slow>=2)return fail("the graphics chip was too slow");
      samples.push({cpu,gpu:tipOf(result),gpuMs:ms});
      judge();
    },()=>{if(mine===run&&!closed)fail("the graphics chip stopped working")});
  }
  // On the chip: has it lost a hand that the processor still sees?
  function check(input,stamp,t){
    const gone=seenAt===null?t-checkedAt:t-seenAt;
    if(seenAt!==null&&gone<L.lostMs)return;
    if(t-checkedAt<(misses||(seenAt!==null&&gone<3000)?L.recheckMs:L.idleMs))return;
    checkedAt=t;
    let there=false;
    try{there=!!tipOf(safe.detectForVideo(input,stamp))}catch{return}
    misses=there?misses+1:0;
    if(misses>=L.misses)fail("the graphics chip lost your hand");
  }
  function detectForVideo(input,stamp){
    const t0=now();
    let result;
    try{result=active.detectForVideo(input,stamp)}
    catch(error){
      if(active!==safe){fail("the graphics chip stopped working");return safe.detectForVideo(input,stamp)}
      if(other)fail("not enough memory for both");
      throw error;
    }
    const t=now(),ms=t-t0,tip=tipOf(result),found=!!tip;
    const gap=calledAt===null?0:t0-calledAt;
    calledAt=t;
    if(closed)return result;
    if(hidden()){
      if(TRIAL.includes(phase)){drop();phase="waiting";write(null)}
      calledAt=null;
      return result;
    }
    if(found){seenAt=t;since??=t}
    else if(seenAt===null||t-seenAt>200)since=null;
    // The page stood still while the chip was being tried: give up on this try.
    if(TRIAL.includes(phase)&&(gap>L.gapMs||ms>L.freezeMs)){fail("the page slowed during the check");return result}
    if(phase==="waiting"){
      before.push(ms);if(before.length>20)before.shift();
      if(allowed&&since!==null&&t-since>=L.settleMs&&!busy())void begin(t);
    }else if(phase==="opening"){
      if(t-started>L.openMs)fail("the graphics chip did not start");
    }else if(phase==="testing"){
      if(t-started>L.testMs){retreat("your hand was not in view long enough");return result}
      if(pending&&t-pending.at>L.stallMs){fail("the graphics chip did not answer");return result}
      cpuTimes.push(ms);frames++;
      const resting=found&&last&&px(tip,last)<=L.stillPx;
      last=tip;
      // A heavy phone: the chip reads slowly, or the second tracker is slowing the first one.
      const heavy=(samples.length>=L.warmup&&mid(samples.map(s=>s.gpuMs))>L.heavyMs)||(cpuTimes.length>=10&&mid(cpuTimes.slice(-10))>mid(before)*L.heavier);
      // One picture at a time, only while a hand is around, never during a stroke, and on a heavy phone only while it rests.
      if(!pending&&since!==null&&!busy()&&frames%L.every===0&&(!heavy||resting))second(input,stamp,tip,t);
    }else if(phase==="watching"){
      if(ms>L.freezeMs){fail("the graphics chip froze the page");return result}
      if(found){
        misses=0;started??=t;
        samples.push(ms);if(samples.length>20)samples.shift();
        if(samples.length>=20&&known.cpuMs&&mid(samples)>known.cpuMs){fail("the graphics chip slowed the page");return result}
        if(t-started>=L.watchMs){phase="done";reason="faster";write(remembered())}
      }else check(input,stamp,t);
    }else if(chip==="GPU"){
      if(found)misses=0;else check(input,stamp,t);
    }
    return result;
  }
  const words={waiting:"Processor. Checks the graphics chip once your hand is tracked.",opening:"Processor. Checking the graphics chip in the background…",
    testing:"Processor. Checking the graphics chip in the background…",starting:"Starting on the graphics chip.",watching:"Graphics chip, being watched."};
  return {
    detectForVideo,
    get ready(){return ready},
    get chip(){return chip},
    status(){
      const text=phase==="waiting"&&!allowed?"Processor (safe setting).":phase!=="done"?words[phase]:chip==="GPU"?"Graphics chip: faster on this device.":
        reason==="faster"?"Processor for now. The graphics chip was faster, so it is used from the next start.":
        "Processor (safe setting)"+(reason?": "+reason+".":".");
      return {chip,phase,reason,text,addedMsPerPicture:sent?added/frames:0};
    },
    useSafe(){drop();phase="done";reason="you chose it";known=null;write({chip:"CPU",reason,chosen:true})},
    testAgain(){asked=allowed=true;drop();phase="waiting";reason="";tries=0;known=null;write(null)},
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
// The trial tracker, in its own worker: the page only hands over a copy of the picture and takes back the points.
export function besideChip({url,load,Worker:Kind=globalThis.Worker,copy=globalThis.createImageBitmap}){
  return new Promise((done,no)=>{
    if(!Kind||!copy||!globalThis.OffscreenCanvas)return no(new Error("no background graphics here"));
    const worker=new Kind(url,{type:"module"});
    let waiting=null;
    const lost=error=>{worker.terminate();waiting?.no(error);waiting=null;no(error)};
    const ask=(message,transfer=[])=>new Promise((yes,fail)=>{waiting={yes,no:fail};worker.postMessage(message,transfer)});
    worker.onerror=event=>lost(new Error(event.message||"the worker stopped"));
    worker.onmessage=({data})=>{const job=waiting;waiting=null;if(data?.error)job?.no(new Error(data.error));else job?.yes(data)};
    ask(load).then(()=>done({
      read:async input=>{const picture=await copy.call(globalThis,input);return ask({picture},[picture])},
      close(){worker.terminate()}
    }),lost);
  });
}
