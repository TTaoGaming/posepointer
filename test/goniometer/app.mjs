// The hand goniometer: start the camera, open and close your hands, and read every finger, left against right.
// It is a new face on the hand lab's parts, not a second core: the same trackers, angle maths, free session, file,
// clinic correction and report. Nothing is kept here; the person saves their own file.
import {cameraTracker,recordedTracker,sharedCamera} from '../whiteboard/lab/atlas/tracker.mjs';
import {readHands,settle} from '../whiteboard/lab/atlas/read.mjs';
import {createSession,totalNow} from '../whiteboard/lab/atlas/session.mjs';
import {createResults} from '../whiteboard/lab/atlas/results.mjs';
import {FINGERS} from '../whiteboard/lab/rom.mjs';
import {cameraView} from '../whiteboard/lab/atlas/camera-view.mjs';
import {glance,chart,BY_HAND,trials,THUMB,CLINIC,SIDES} from './glance.mjs';
import {DARK,LIGHT,PROFILE,axis,fingerRow,filling,profile} from './marks.mjs';
import {drawHands} from './draw.mjs';

const $=id=>document.getElementById(id),VERSION=document.documentElement.dataset.version;
const el=(tag,text,parent,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
function button(parent,label,act,cls){const b=el('button',label,parent,cls);b.type='button';b.dataset.dwell='';b.addEventListener('click',act);return b}
const cap=s=>s[0].toUpperCase()+s.slice(1),NAMES=FINGERS.map(f=>[f,cap(f)]);
const drawing=(w,h,inside,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${Math.ceil(h)}" aria-hidden="true">${inside}</svg>`;
const put=(html,parent)=>{const t=document.createElement('template');t.innerHTML=html;parent.append(t.content)};

// Inside the whiteboard's frame its bar, pointer and one camera serve this page too.
const shared=(()=>{try{return frameElement?.id==='app'?sharedCamera():null}catch{return null}})();
if(!shared)cameraView('goniometer',$('cam')); // under the whiteboard's bar the picture is the bar's own
const clip=null;

let tracker=null,session=null,raf=0,live={},spans={},spanned=0,closed=0,screen='start',source='camera',asked=false,mine=true;
// typed on the sheet for the print and the CSV. Never put in the profile, and gone with the person
const info={name:'',therapist:'',notes:''},forget=()=>Object.assign(info,{name:'',therapist:'',notes:''});
const model={state:{side:'left',finger:1},side(s){model.state.side=s}}; // which hand the clinic sheet shows
const phone=navigator.userAgentData?.platform||/iPhone|iPad|Android|Mac|Windows|CrOS|Linux/.exec(navigator.userAgent)?.[0]||'unknown';
const results=createResults({box:$('results'),model,button,el,measure:{state:{on:false}},stamp:VERSION,phone,
  sheet:async rows=>{const m=await import('./cover.mjs'),g=glance(rows);return {cover:m.pages(g,pair?.picture(960,860)??null,info),csv:m.csv(g,info)}},
  onChange:text=>{$('said').textContent=text;if(text.startsWith('Opened'))forget();if(!session&&results.rows().length)go('readout')}});
navigator.userAgentData?.getHighEntropyValues?.(['model']).then(d=>{if(d.model)results.name(`${d.model} (${phone})`)}).catch(()=>{});

// The hand model comes in behind everything else. Until it is here, or if it never comes, the tracked hands are drawn as lines.
let pair=null;
import('../whiteboard/lab/atlas/pair.mjs').then(m=>m.createPair($('hands'),FINGERS.map(f=>DARK[f]))).then(p=>{pair=p;$('points').hidden=true}).catch(e=>{console.warn('The hand model did not load.',e)});
const how=$('how');if(how.dataset.src){how.onload=()=>{how.hidden=false};how.src=how.dataset.src}

function go(to){screen=document.body.dataset.screen=to;$('close').hidden=true;$('more').replaceChildren();if(to!=='measure')for(const s of SIDES)pair?.pose(s,null);if(to==='readout'){show();button($('more'),'New person',fresh)}dock()}
function stop(){cancelAnimationFrame(raf);tracker?.stop();tracker=session=null;live={};spans={};closed=0;$('cam').hidden=true;$('cue').textContent=''}

function begin(){
  stop();$('said').textContent='';asked=false;$('begin').replaceChildren();
  button($('begin'),'Start camera',()=>start('camera'),'main');
  button($('begin'),'Open my profile',()=>file.click());
  go('start');
}
/** One file is one person. What is not saved is kept until the button is pressed a second time. */
function fresh(){
  if(!results.clear(asked)){asked=true;$('said').textContent='Not saved yet. Press New person again to clear it.';return}
  forget();mine=false;begin();
}
const file=Object.assign(document.createElement('input'),{type:'file',accept:'.json,application/json',id:'pick',hidden:true});document.body.append(file);
file.onchange=async()=>{if(file.files[0])await results.openFile(file.files[0]);file.value=''};

async function start(from){
  const say=t=>{$('said').textContent=t};
  if(from==='camera'&&shared&&!shared.live)return say('Start the camera on the bar first.');
  stop();source=from;say('Starting…');
  try{tracker=from==='recorded'?recordedTracker(clip):shared?shared.open():await cameraTracker($('cam'))}
  catch(e){console.error(e);begin();return say(e.name==='NotAllowedError'?'The camera is blocked here. Open this page in a browser and allow it.':e.name==='NotFoundError'?'No camera found.':'The camera did not start.')}
  say(tracker.recorded?'Recorded hands, not live.':'');
  $('cam').hidden=tracker.recorded||!!tracker.shared;session=createSession();$('results').hidden=true;
  go('measure');bands();raf=requestAnimationFrame(frame);
}
function frame(now){
  raf=requestAnimationFrame(frame);
  const hands=tracker.read(now);if(tracker.ended?.())return finish();
  if(!hands)return;
  const read=readHands(hands,tracker.aspect()).filter(h=>h.side),at=tracker.clock?.()??now;
  session.feed(at,read);
  if(now-spanned>250){spanned=now;for(const s of SIDES)spans[s]=Object.fromEntries(FINGERS.map(f=>[f,session.span(s,f)]));closed=Math.min(...SIDES.filter(s=>session.count(s)).map(s=>session.closed(s)));if(!Number.isFinite(closed))closed=0}
  for(const s of SIDES){
    const h=read.find(h=>h.side===s);live[s]=h?{hand:settle(live[s]?.hand,session.angles(h)),now:h}:null;
    if(h||screen==='measure')pair?.pose(s,h?live[s].hand:null,!!h);
  }
  if(!pair)drawHands($('points'),read,tracker.aspect());
  const gone=SIDES.filter(s=>!live[s]);
  $('cue').textContent=tracker.stopped?'The camera stopped. Press Done, or Cancel to start again.':gone.length===2?'Hold up your hands':gone.length?`I cannot see your ${gone[0].toLowerCase()} hand`:closed?`Closed ${Math.min(closed,3)} of 3 times`:'';
  bands();
}
/** Ten fingers filling from flat to full curl. */
function bands(){
  const w=$('live').clientWidth-24,size=Math.max(11,Math.min(20,w/28,innerHeight/40));if(w<=0)return;
  const of=s=>Object.fromEntries(FINGERS.map(f=>{const q=spans[s]?.[f],v=live[s]&&totalNow(live[s].now,f);return [f,q?{...q,now:Number.isFinite(v)?v:null}:null]}));
  const d=filling({Left:of('Left'),Right:of('Right')},NAMES,w,DARK,size);$('live').innerHTML=drawing(w,d.height,d.svg);
}
/** A recording is measured from every one of its frames, so a slow device gives the same numbers as a fast one. */
function whole(){const t=recordedTracker(clip),s=createSession();for(const f of t.all())s.feed(f.t,readHands(f.hands,t.aspect()).filter(h=>h.side));return s}
function finish(){
  const about={time:new Date().toISOString(),...results.device(),camera:tracker.name,app_version:VERSION,sample:tracker.recorded},recorded=tracker.recorded,s=recorded?whole():session;
  stop();
  const rows=s.rows(about),has=(side,m)=>rows.some(r=>r.side===side&&r.joint==='total'&&r.movement===m);
  results.add(rows,{curls:s.curls(about),quiet:true});
  if(!rows.length){begin();$('said').textContent='Your hands were not seen well enough. Nothing was recorded.';return}
  // what is missing, and what to do about it
  const gaps=SIDES.flatMap(side=>!has(side,'extension')&&!has(side,'flexion')?[`${side} hand not seen`]:!has(side,'flexion')?[`${side} hand did not close`]:[]);
  $('said').textContent=[recorded&&'Recorded hands, not live',...gaps].filter(Boolean).join('. ')+(recorded||gaps.length?'.':'');
  go('readout');
}

/** The record sheet, the same as page one of the PDF. Fingers across, joints down, one grid for each hand. Tap a finger for its tries. */
function show(){
  const box=$('readout'),g=glance(results.rows()),charts=SIDES.map(s=>[s,chart(g,s)]),every=charts.flatMap(([,rows])=>rows.flatMap(r=>r.cells)).filter(Boolean);box.replaceChildren();
  const field=(label,key,parent,tag='input')=>{const l=el('label',label,parent),i=el(tag,'',l);i.value=info[key];i.maxLength=tag==='input'?60:600;i.autocomplete='off';i.oninput=()=>{info[key]=i.value};return i};
  const head=el('div','',box,'fields');field('Name','name',head);field('Therapist','therapist',head);
  el('span',g.when?new Date(g.when).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'',el('p','Date',head));
  for(const [side,rows] of charts){
    const t=el('table','',box,'chart');t.dataset.side=side;
    const top=el('thead','',t),tr=el('tr','',top),corner=el('th',side,tr),sub=el('tr','',top,'ways');corner.scope='col';el('th','',sub);
    for(const f of g.fingers){const h=el('th','',tr);h.scope='col';h.style.setProperty('--c',LIGHT[f.finger]);button(h,f.name,()=>near(f.finger)).setAttribute('aria-label',`${side} hand, ${f.name}, every try`);const w=el('th','',sub);el('span','Ext.',w);el('span','Flex.',w)}
    const body=el('tbody','',t);
    for(const r of rows){
      const tr=el('tr','',body,r.joint),h=el('th',r.name,tr);h.scope='row';el('small',r.plain,h);if(r.normal)el('small',`0–${r.normal}`,h);
      for(const c of r.cells){
        const d=el('td','',tr);
        // a thumb has no PIP: its own normal range stands in that box
        if(!c){el('small','normal:',d);el('small',`MCP 0–${THUMB.mcp}`,d);el('small',`IP 0–${THUMB.ip}`,d);continue}
        d.dataset.finger=c.finger;d.addEventListener('click',()=>near(c.finger));if(c.differs||c.openDiffers)d.className='differs';
        const two=el('span','',d,'both');if(r.joint!=='total'){const x=el('b',c.ext,two,'ext');if(c.byHand&&c.ext!==BY_HAND)el('sup',BY_HAND,x)};el('b',c.flex,two,c.again?'flex again':'flex');
        if(c.bar){const e=el('i','',d,'err');e.style.cssText=`--c:${LIGHT[c.finger]};--a:${c.bar[0]*100}%;--b:${(1-c.bar[1])*100}%`;el('i','',e).style.left=`${c.bar[2]*100}%`}
        const low=el('span','',d,'low');if(c.extRange)el('small',c.extRange,low);if(c.range)el('small',c.range,low);
      }
    }
    const look=el('tr','',body,'look');el('th','Side view',look);
    for(const f of g.fingers){const d=el('td','',look);d.addEventListener('click',()=>near(f.finger));put(`<svg viewBox="${PROFILE}" aria-hidden="true">${profile(f,side,LIGHT)}</svg>`,d)}
  }
  const key=el('p','',box,'key');el('span','Large: average of up to three tries. Small numbers: lowest to highest, extension then flexion. Bar: flexion, by two camera methods. Extension: - is short of straight, + is past it. TAM: total active motion. 90+: as far as that joint goes. Side view, grey: how far it opened.',key);
  if(every.some(c=>c.again))el('span','* Tries differ or the range is too wide: measure again.',key,'again');
  if(every.some(c=>c.byHand))el('span',`${BY_HAND} Bends back unusually far: check this joint by hand.`,key,'again');
  if(every.some(c=>c.differs||c.openDiffers))el('span','Boxed: left and right differ.',key);
  const notes=field('Notes','notes',box,'textarea');notes.rows=2;notes.parentNode.className='notes';
}
/** One finger close up: from the side, every try, and how it moved. */
function near(finger){
  const box=$('close'),g=glance(results.rows()),f=g.fingers.find(f=>f.finger===finger);box.hidden=false;box.replaceChildren();box.scrollTop=0;
  const top=el('div','',box,'top');el('h3',f.name,top);button(top,'Close',()=>{box.hidden=true});
  const pick=el('div','',box,'row pick');for(const [k,t] of NAMES){const b=button(pick,t,()=>near(k));b.style.setProperty('--c',DARK[k]);b.setAttribute('aria-pressed',String(k===finger))}
  const two=el('div','',box,'two');for(const side of SIDES){const d=el('div','',two);el('h4',`${side} hand`,d);put(`<svg class="side" viewBox="${PROFILE}" aria-hidden="true">${profile(f,side,DARK,{deg:true})}</svg>`,d)}
  for(const side of SIDES){
    if(!f[side])continue;
    const t=el('table','',box,'tries'),h=el('tr','',el('thead','',t)),body=el('tbody','',t);for(const x of [side,'1','2','3','Average','Range'])el('th',x,h);
    for(const r of trials(g).filter(r=>r.finger===f.name)){const e=r[side],tr=el('tr','',body);el('th',`${r.joint} ${r.movement.toLowerCase()}`,tr);for(let i=0;i<3;i++)el('td',e?.tries[i]??'–',tr);el('b',e?e.avg+(e.again?' *':'')+(e.byHand&&e.low!==''?' '+BY_HAND:''):'–',el('td','',tr));el('td',!e?'–':e.low===''?'check by hand':e.low===e.high?e.low:`${e.low} to ${e.high}`,tr)}
    for(const j of f.joints){const q=f[side][j];for(const t of [q?.error,q?.progress,q?.before!==null&&q?.before!==undefined&&`last visit about ${q.before}°`])if(t)el('p',`${CLINIC[j]} flexion: ${t}`,box,'key')}
  }
  const w=Math.min(620,innerWidth-16)-30,size=Math.max(11.5,Math.min(17,w/26)),scale=axis(w,DARK,size),r=fingerRow(f,w,DARK,size);
  put(drawing(w,scale.height+r.height+4,`${scale.svg}<g transform="translate(0 ${scale.height+4})">${r.svg}</g>`,'whole'),box);
  const say=el('p','',box,'key');for(const [k,t] of [['','how it moved'],['stop','where it stopped when closed']]){const i=el('span','',say);el('i','',i,k);i.append(t)}
  const add=el('div','',box,'two');for(const side of SIDES)button(add,`Add clinic reading, ${side.toLowerCase()}`,()=>{model.state.side=side.toLowerCase();model.state.finger=FINGERS.indexOf(finger);results.show()});
  el('p','Hand model adapted from BodyParts3D, © The Database Center for Life Science, CC BY 4.0.',box,'key');
}
function dock(){
  const d=$('dock');d.replaceChildren();
  if(screen==='measure'){button(d,'Cancel',begin);button(d,'Done',finish,'main')}
  if(screen!=='readout')return;
  button(d,'Measure again',()=>start(source));button(d,'PDF',()=>results.give('pdf'));button(d,'CSV',()=>results.give('csv'));button(d,'Save profile',()=>results.give('json'),'main');
}
addEventListener('resize',()=>{if(screen==='measure')bands()});
if(shared)window.posePointerPage={
  handsBusy:false, // a pointing hand can press Done
  leave:()=>results.rows().length?'Results are not kept. Save your profile first.':'',
  // the camera on the bar is already on: the first visit goes straight to measuring
  hands(f){shared.take(f);if(mine&&screen==='start'){mine=false;start('camera')}}};
begin();
window.goniometer={results,start,get session(){return session},get screen(){return screen},get pair(){return pair}};
