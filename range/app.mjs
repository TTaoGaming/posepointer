// The hand goniometer: start the camera, open and close your hands, and read every finger, left against right.
// It is a new face on the hand lab's parts, not a second core: the same trackers, angle maths, free session, file,
// clinic correction and report. Nothing is kept here; the person saves their own file.
import {dashboard,joints} from './dash.mjs';
import {board,png} from './shot.mjs';
import * as straight from './straight.mjs';
import * as kept from './kept.mjs';
import {PROTOCOLS,createRun} from './protocols.mjs';
import {visits,change,day,SAYS} from './visits.mjs';
import {open as openRows} from '../whiteboard/lab/record/record.mjs';
import {save} from '../whiteboard/lab/record/share.mjs';
import {cameraTracker,recordedTracker,sharedCamera} from '../whiteboard/lab/atlas/tracker.mjs';
import {readHands,settle} from '../whiteboard/lab/atlas/read.mjs';
import {createSession,totalNow,edgeOn} from '../whiteboard/lab/atlas/session.mjs';
import {createResults} from '../whiteboard/lab/atlas/results.mjs';
import {FINGERS} from '../whiteboard/lab/rom.mjs';
import {cameraView} from '../whiteboard/lab/atlas/camera-view.mjs';
import {glance,chart,compare,BY_HAND,trials,THUMB,CLINIC,SIDES,UNREAD,UNREAD_SAYS} from './glance.mjs';
import {DARK,LIGHT,PROFILE,axis,fingerRow,filling,profile} from './marks.mjs';
import {drawHands} from './draw.mjs';
import {createClinic} from './clinic.mjs';

const $=id=>document.getElementById(id),VERSION=document.documentElement.dataset.version;
const el=(tag,text,parent,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
function button(parent,label,act,cls){const b=el('button',label,parent,cls);b.type='button';b.dataset.dwell='';b.addEventListener('click',act);return b}
const cap=s=>s[0].toUpperCase()+s.slice(1),NAMES=FINGERS.map(f=>[f,cap(f)]);
const drawing=(w,h,inside,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${Math.ceil(h)}" aria-hidden="true">${inside}</svg>`;
const put=(html,parent)=>{const t=document.createElement('template');t.innerHTML=html;parent.append(t.content)};

// Inside the whiteboard's frame its bar, pointer and one camera serve this page too.
const shared=(()=>{try{return frameElement?.id==='app'?sharedCamera():null}catch{return null}})();
if(!shared)cameraView('goniometer',$('cam')); // under the whiteboard's bar the picture is the bar's own
const clip=document.documentElement.dataset.recorded?await (await fetch(document.documentElement.dataset.recorded)).json():null;

let tracker=null,session=null,raf=0,seenAt=null,doubt=false,live={},spans={},spanned=0,closed=0,screen='start',source='camera',asked=false,mine=true;
// typed on the sheet for the print and the CSV. Never put in the profile, and gone with the person
const info={name:'',therapist:'',notes:''},forget=()=>Object.assign(info,{name:'',therapist:'',notes:''});
const model={state:{side:'left',finger:1},side(s){model.state.side=s}}; // which hand the clinic sheet shows
const phone=navigator.userAgentData?.platform||/iPhone|iPad|Android|Mac|Windows|CrOS|Linux/.exec(navigator.userAgent)?.[0]||'unknown';
const results=createResults({box:$('results'),model,button,el,measure:{state:{on:false}},stamp:VERSION,phone,
  sheet:async rows=>{const m=await import('./cover.mjs'),g=glance(rows);return {cover:m.pages(g,pair?.picture(960,860)??null,info,compare(rows,g.when),earlier,rows.filter(r=>r.kind!=='camera')),csv:m.csv(g,info)}},
  onChange:text=>{$('said').textContent=text;if(text.startsWith('Opened'))forget();if(!session&&results.rows().length&&(text.startsWith('Opened')||$('clinic').hidden))go('readout')}});
const clinic=createClinic({box:$('clinic'),results,el,button});
navigator.userAgentData?.getHighEntropyValues?.(['model']).then(d=>{if(d.model)results.name(`${d.model} (${phone})`)}).catch(()=>{});

// The hand model comes in behind everything else. Until it is here, or if it never comes, the tracked hands are drawn as lines.
let pair=null;
import('../whiteboard/lab/atlas/pair.mjs').then(m=>m.createPair($('hands'),FINGERS.map(f=>DARK[f]))).then(p=>{pair=p;$('points').hidden=true}).catch(e=>{console.warn('The hand model did not load.',e)});
// Four screens and one Export, reachable from each other. Every one is a real button: click, touch, or the bar's hold-still pointer.
const TABS=[['live','Live hands'],['dash','Dashboard'],['table','Table'],['dates','Two dates'],['clinic','Clinic reading']];
// which check guides the measuring; quick unless another is pressed
let picked='quick',run=null;
let tab='dash',view={finger:null,open:''},picture=null,earlier=null;
// an earlier visit, read from a file the person picks. It stays in this page's memory only.
const pickEarlier=el('input','',document.body);pickEarlier.type='file';pickEarlier.accept='.json,application/json';pickEarlier.hidden=true;pickEarlier.id='earlier';
pickEarlier.onchange=async()=>{const file=pickEarlier.files[0];pickEarlier.value='';if(!file)return;
  try{const rows=openRows(await file.text());if(!rows.some(r=>r.kind==='camera'))throw new Error('That file has no camera readings.');earlier=glance(rows);$('said').textContent='';drawDates()}catch(e){console.error(e);$('said').textContent=e.message}};
function drawDates(){
  const box=$('dates'),g=glance(results.rows());box.replaceChildren();
  button(box,earlier?'Open a different earlier file':'Open an earlier file',()=>pickEarlier.click(),'main');
  const list=el('div','',box,'kept');keptList(list);
  if(!earlier){el('p','Pick the profile file (JSON) saved at an earlier visit. It is read here and kept nowhere.',box,'fine');return}
  el('h3',`${day(earlier.when)} → ${day(g.when)}`,box);if(earlier.sample||g.sample)el('p','SAMPLE, recorded hands.',box,'fine');
  const all=visits(earlier,g);
  for(const side of ['Left','Right']){
    const t=el('table','',box,'visits'),h=el('tr','',el('thead','',t));for(const x of [`${side} hand`,'Straighten','Bend'])el('th',x,h);
    const b=el('tbody','',t);for(const r of all.filter(r=>r.side===side)){const tr=el('tr','',b);el('th',`${r.finger} ${r.joint}`,tr);for(const v of [r.straight,r.bend])el('td',change(v),tr,v[2]?'changed':'')}
  }
  el('p',SAYS,box,'fine');
}
fetch(new URL('hand.json',import.meta.url)).then(r=>r.json()).then(async p=>{picture={...p,href:await new Promise((ok,no)=>fetch(new URL('hand.png',import.meta.url)).then(r=>r.blob()).then(b=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)},no))};if(screen==='readout')drawDash()}).catch(e=>console.warn('The hand picture did not load.',e));
const tabs=Object.fromEntries(TABS.map(([k,t])=>[k,button($('tabs'),t,()=>open(k))]));
const shot=button($('tabs'),'Screenshot',screenshot),all=button($('tabs'),'Export all',exportAll,'main');
// A picture of the table or the dashboard, whichever is showing.
async function screenshot(){
  const g=glance(results.rows()),name=`hand-range-${g.sample?'SAMPLE-':''}${tab}-${new Date().toLocaleDateString('en-CA')}.png`;
  try{
    const svg=tab==='table'?(await import('./cover.mjs')).pages(g,picture?.href??null,info)[0]:board((view.move==='flex'?joints:straight.joints)(g),picture,`Hand range, ${view.move==='flex'?'bending':'straightening'}, ${new Date(g.when).toLocaleString()}${g.sample?'. SAMPLE, recorded hands':''}`,view.move??'ext');
    await save(name,await png(svg));$('said').textContent=`Saved ${name}.`;
  }catch(e){console.error(e);$('said').textContent='Not saved: '+e.message}
}
function lit(){const now=!$('clinic').hidden?'clinic':screen==='measure'?'live':screen==='readout'?tab:'';for(const [k] of TABS)tabs[k].setAttribute('aria-pressed',String(k===now));all.disabled=!results.rows().length;shot.disabled=all.disabled||now!=='dash'&&now!=='table'}
new MutationObserver(lit).observe($('clinic'),{attributes:true,attributeFilter:['hidden']});
function open(k,side){
  if(k==='live'){$('clinic').hidden=true;if(screen!=='measure')start(source);return}
  if(screen==='measure')finish();
  if(!results.rows().length){$('said').textContent='Nothing measured yet. Press Live hands first.';return}
  if(k==='clinic'){if(screen!=='readout')go('readout');$('close').hidden=true;clinic.show(side);$('clinic').style.setProperty('--under',`${document.querySelector('header').offsetHeight+4}px`);if(results.rows().every(r=>r.sample)){const n=$('clinic').querySelector('.note');if(n)n.textContent='This is a recording. Clinic readings go beside a live measurement only.'}return}
  tab=k;$('clinic').hidden=$('close').hidden=true;if(screen!=='readout')go('readout');else document.body.dataset.tab=tab;drawDash();if(k==='dates')drawDates();lit();
}
function drawDash(){if(!picture||!results.rows().length)return;const at=$('dash').scrollTop;dashboard({box:$('dash'),g:glance(results.rows()),el,button,picture,...view,pick:v=>{view=v;drawDash()},clinic:side=>open('clinic',side)});$('dash').scrollTop=at}
async function exportAll(){
  if(screen==='measure')finish();
  $('said').textContent='Saving…';for(const kind of ['pdf','csv','json']){await results.give(kind);if($('said').textContent.startsWith('Not saved'))return;await new Promise(ok=>setTimeout(ok,500))}
  safe=mark();
  $('said').textContent='Saved three files. Put the PDF in the chart; keep the profile (JSON) to compare the next visit.';
}
const how=$('how');
// what was measured or typed and is in no file and not kept: leaving then asks first
const mark=()=>results.rows().filter(r=>!r.sample).map(r=>r.id).sort().join();let safe='';
addEventListener('beforeunload',e=>{const m=mark();if(m&&m!==safe){e.preventDefault();e.returnValue=''}});
async function keptList(box){
  keepSwitch(el('div','',box,'keep'),drawDates);
  let visits=[];try{visits=await kept.list()}catch(e){console.error(e);el('p','This browser would not open what is kept.',box,'fine');return}
  const now=glance(results.rows()).when;
  for(const v of visits.filter(v=>v.started!==now)){
    const row=el('div','',box,'visit');el('span',kept.when(v.started),row);
    button(row,'Compare',()=>{try{earlier=glance(v.rows);drawDates()}catch(e){console.error(e);$('said').textContent='That visit could not be read.'}});
    button(row,'Remove',async()=>{await kept.remove(v);drawDates()});
  }
}if(how.dataset.src){how.onload=()=>{how.hidden=false};how.src=how.dataset.src}

function go(to){screen=document.body.dataset.screen=to;$('close').hidden=$('clinic').hidden=true;$('more').replaceChildren();if(to!=='measure')for(const s of SIDES)pair?.pose(s,null);document.body.dataset.tab=tab;if(to==='readout'){show();drawDash();button($('more'),'New person',fresh)}dock();lit()}
function stop(){cancelAnimationFrame(raf);tracker?.stop();tracker=session=null;live={};spans={};closed=0;$('cam').hidden=true;$('cue').textContent=''}

function begin(){
  stop();$('said').textContent='';asked=false;$('begin').replaceChildren();
  button($('begin'),'Start camera',()=>start('camera'),'main');
  if(clip&&!shared)button($('begin'),'Watch recorded hands',()=>start('recorded'));
  button($('begin'),'Open my profile',()=>file.click());
  choices();
  go('start');
}
function choices(){
  const box=$('checks');box.replaceChildren();
  const row=el('div','',box,'picks');
  for(const [k,p] of Object.entries(PROTOCOLS)){const b=button(row,p.name,()=>{picked=k;choices()});b.setAttribute('aria-pressed',String(k===picked));el('small',p.takes,b)}
  const p=PROTOCOLS[picked];
  if(p.source){const s=el('p','',box,'source'),a=el('a',p.source.name,s);a.href=p.source.link;a.target='_blank';a.rel='noopener'}
  else el('p','Open and close your hands three times, then press Done.',box,'source');
  keepSwitch(el('div','',box,'keep'),choices);
}
/** Off to start. It is the only thing that lets a reading stay on this device. */
async function keepSwitch(box,again){
  const is=await kept.on();box.replaceChildren();
  const b=button(box,`Keep range readings on this device: ${is?'On':'Off'}`,async()=>{try{await kept.turn(!is)}catch(e){console.error(e);$('said').textContent='This browser would not remember that. Nothing will be kept.'}again()});
  b.setAttribute('aria-pressed',String(is));el('small',is?'Numbers only, no video. Turning it off keeps older sessions until you remove them.':'Export to keep a copy.',box);
}
/** One file is one person. What is not saved is kept until the button is pressed a second time. */
function fresh(){
  if(!results.clear(asked)){
    asked=true;$('said').textContent='Not saved yet. Press it again to clear it.';return}
  forget();mine=false;view={finger:null,open:''};tab='dash';earlier=null;begin();
}
const file=Object.assign(document.createElement('input'),{type:'file',accept:'.json,application/json',id:'pick',hidden:true});document.body.append(file);
file.onchange=async()=>{if(file.files[0]){const before=mark();await results.openFile(file.files[0]);if(!before||before===safe)safe=mark()}file.value=''};

const limits=await (await fetch(new URL('../whiteboard/lab/atlas/check.json',import.meta.url))).json();
/** Only the person at the page knows whose hands these are, so two people's readings never join without a yes. */
function ask(text,yes,no){
  go('start');$('checks').replaceChildren();$('begin').replaceChildren();$('said').textContent=text;
  button($('begin'),yes[0],yes[1],'main');button($('begin'),no[0],no[1]);
}
async function start(from,same=false){
  const say=t=>{$('said').textContent=t};
  if(from==='camera'&&!same&&results.rows().some(r=>!r.sample)){asked=false;return ask('Is this the same person as the reading already here?',['Same person',()=>start(from,true)],['Someone else',fresh])}
  if(from==='camera'&&shared&&!shared.live)return say('Start the camera on the bar first.');
  stop();source=from;say('Starting…');
  try{tracker=from==='recorded'?recordedTracker(clip):shared?shared.open():await cameraTracker($('cam'))}
  catch(e){console.error(e);begin();return say(e.name==='NotAllowedError'?'The camera is blocked here. Open this page in a browser and allow it.':e.name==='NotFoundError'?'No camera found.':'The camera did not start.')}
  say(tracker.recorded?'Trailer using recorded landmarks.':'');
  $('cam').hidden=tracker.recorded||!!tracker.shared;session=createSession();seenAt=null;doubt=false;$('results').hidden=true;
  run=tracker.recorded||!PROTOCOLS[picked].steps.length?null:createRun(PROTOCOLS[picked].steps);
  go('measure');bands();raf=requestAnimationFrame(frame);
}
function frame(now){
  raf=requestAnimationFrame(frame);
  const hands=tracker.read(now);if(tracker.ended?.())return finish();
  if(!hands)return;
  const read=readHands(hands,tracker.aspect()).filter(h=>h.side),at=tracker.clock?.()??now;
  session.feed(at,read);
  if(read.length){if(seenAt!==null&&at-seenAt>limits.awayMs)doubt=true;seenAt=at}
  if(now-spanned>250){spanned=now;for(const s of SIDES)spans[s]=Object.fromEntries(FINGERS.map(f=>[f,session.span(s,f)]));closed=Math.min(...SIDES.filter(s=>session.count(s)).map(s=>session.closed(s)));if(!Number.isFinite(closed))closed=0}
  for(const s of SIDES){
    const h=read.find(h=>h.side===s);live[s]=h?{hand:settle(live[s]?.hand,session.angles(h)),now:h}:null;
    if(h||screen==='measure')pair?.pose(s,h?live[s].hand:null,!!h);
  }
  if(!pair)drawHands($('points'),read,tracker.aspect());
  const gone=SIDES.filter(s=>!live[s]),edge=SIDES.filter(s=>live[s]&&edgeOn(live[s].now));
  $('cue').textContent=tracker.stopped?'The camera stopped. Press Done, or Cancel to start again.':gone.length===2?'Hold up your hands':gone.length?`I cannot see your ${gone[0].toLowerCase()} hand`:edge.length?`Turn your ${edge.length===2?'palms':edge[0].toLowerCase()+' palm'} to the camera`:closed?`Closed ${Math.min(closed,3)} of 3 times`:'';
  if(run&&guide(now,edge,gone))return;
  bands();
}
function guide(now,edge,gone){
  const s=run.feed(now,edge.length||tracker.stopped?[]:SIDES.filter(x=>live[x]).map(x=>live[x].hand));
  if(s.done){run=null;finish();return true}
  const step=`${s.at+1} of ${s.total}: ${s.step.say}. ${s.step.how}.`;
  $('cue').textContent=tracker.stopped||edge.length||gone.length===2?`${$('cue').textContent} (${s.at+1} of ${s.total}: ${s.step.say})`:`${step}${s.progress?` Hold ${Math.ceil((1-s.progress)*1.5)}…`:''}`;
}
/** Ten fingers filling from flat to full curl. */
function bands(){
  const w=$('live').clientWidth-24,size=Math.max(11,Math.min(20,w/28,innerHeight/40));if(w<=0)return;
  const of=s=>Object.fromEntries(FINGERS.map(f=>{const q=spans[s]?.[f],v=live[s]&&totalNow(live[s].now,f);return [f,q?{...q,now:Number.isFinite(v)?v:null}:null]}));
  const d=filling({Left:of('Left'),Right:of('Right')},NAMES,w,DARK,size);$('live').innerHTML=drawing(w,d.height,d.svg);
}
/** A recording is measured from every one of its frames, so a slow device gives the same numbers as a fast one. */
function whole(){const t=recordedTracker(clip),s=createSession();for(const f of t.all())s.feed(f.t,readHands(f.hands,t.aspect()).filter(h=>h.side));return s}
function finish(sure=false){
  // a hand that was away may be someone else's when it is back
  if(doubt&&sure!==true&&!tracker.recorded){
    cancelAnimationFrame(raf);tracker.stop();$('cam').hidden=true;
    return ask('The hands left the picture for a moment. Was it the same person all the time?',['Same person',()=>finish(true)],['Measure again',()=>{doubt=false;stop();start(source,true)}]);
  }
  const about={time:new Date().toISOString(),...results.device(),camera:tracker.name,app_version:VERSION,sample:tracker.recorded},recorded=tracker.recorded,s=recorded?whole():session;
  stop();
  const rows=s.rows(about),has=(side,m)=>rows.some(r=>r.side===side&&r.joint==='total'&&r.movement===m);
  results.add(rows,{curls:s.curls(about),quiet:true});view={finger:null,open:''};
  if(!recorded)kept.save(rows,VERSION).then(n=>{if(n&&results.rows().every(r=>r.sample||r.kind==='camera'))safe=mark()}).catch(e=>{console.error(e);$('said').textContent='Not saved on this device. The reading is still here: export it.'});
  const sideways=side=>`${side} hand was edge on: measure again with the palm to the camera`;
  if(!rows.length){const e=SIDES.filter(s.turned);begin();$('said').textContent=e.length?e.map(sideways).join('. ')+'.':'Your hands were not seen well enough. Nothing was recorded. Hold them up, palms to the camera, and try again.';return}
  // what is missing, and what to do about it
  const gaps=SIDES.flatMap(side=>s.turned(side)?[sideways(side)]:!has(side,'extension')&&!has(side,'flexion')?[`${side} hand not seen: hold it up, palm to the camera, and measure again`]:!has(side,'flexion')?[`${side} hand did not close: make a fist and measure again`]:[]);
  $('said').textContent=[recorded&&'Trailer using recorded landmarks',...gaps].filter(Boolean).join('. ')+(recorded||gaps.length?'.':'');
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
        if(!c){el('small','chart range:',d);el('small',`MCP 0–${THUMB.mcp}`,d);el('small',`IP 0–${THUMB.ip}`,d);continue}
        d.dataset.finger=c.finger;d.addEventListener('click',()=>near(c.finger));if(c.differs||c.openDiffers)d.className='differs';
        const two=el('span','',d,'both');if(r.joint!=='total'){const x=el('b',c.ext,two,'ext');if(c.byHand)el('sup',BY_HAND,x)};el('b',c.flex,two,c.again?'flex again':'flex');
        if(c.bar){const e=el('i','',d,'err');e.style.cssText=`--c:${LIGHT[c.finger]};--a:${c.bar[0]*100}%;--b:${(1-c.bar[1])*100}%`;el('i','',e).style.left=`${c.bar[2]*100}%`}
        const low=el('span','',d,'low');if(c.extRange)el('small',c.extRange,low);if(c.range)el('small',c.range,low);
      }
    }
    const look=el('tr','',body,'look');el('th','Side view',look);
    for(const f of g.fingers){const d=el('td','',look);d.addEventListener('click',()=>near(f.finger));put(`<svg viewBox="${PROFILE}" aria-hidden="true">${profile(f,side,LIGHT)}</svg>`,d)}
  }
  const key=el('p','',box,'key');el('span','Large: average of up to three tries. Small numbers: lowest to highest, extension then flexion. Bar: flexion, by two camera methods. Extension: - is short of straight, + is past it. TAM: total active motion. Side view, grey: how far it opened.',key);
  if(every.some(c=>/\d\+/.test(`${c.ext} ${c.flex}`)))el('span','+ after a number: as far as that joint goes, or further.',key);
  if(every.some(c=>c.unread))el('span',UNREAD_SAYS,key,'again');
  el('span','Chart range: what therapists\u2019 charts commonly print, for comparison.',key);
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
    for(const r of trials(g).filter(r=>r.finger===f.name)){let e=r[side];if(e&&r.movement==='Flexion'&&e.avg.endsWith('+'))e={...e,tries:e.tries.map(t=>t.endsWith('+')?UNREAD:t),avg:UNREAD,low:UNREAD,high:UNREAD,again:false};const tr=el('tr','',body);el('th',`${r.joint} ${r.movement.toLowerCase()}`,tr);for(let i=0;i<3;i++)el('td',e?.tries[i]??'–',tr);el('b',e?e.avg+(e.again?' *':'')+(e.byHand?' '+BY_HAND:''):'–',el('td','',tr));el('td',!e?'–':e.low===e.high?e.low:`${e.low} to ${e.high}`,tr)}
    const fixed=trials(g).filter(r=>r.finger===f.name&&r[side]?.fixed);for(const r of fixed){const e=r[side],q=e.fixed;el('p',`${r.joint} ${r.movement.toLowerCase()}: camera ${e.avg}°, correction ${q.by}°, corrected ${q.avg}° (${q.low} to ${q.high}), from ${q.pairs} goniometer pairs on ${q.days} days`,box,'key fixed')}
    for(const j of f.joints){const q=f[side][j];for(const t of [q?.progress,q?.before!==null&&q?.before!==undefined&&`last visit about ${q.before}°`])if(t)el('p',`${CLINIC[j]} flexion: ${t}`,box,'key')}
  }
  const w=Math.min(620,innerWidth-16)-30,size=Math.max(11.5,Math.min(17,w/26)),scale=axis(w,DARK,size),r=fingerRow(f,w,DARK,size);
  put(drawing(w,scale.height+r.height+4,`${scale.svg}<g transform="translate(0 ${scale.height+4})">${r.svg}</g>`,'whole'),box);
  const say=el('p','',box,'key');for(const [k,t] of [['','how it moved'],['stop','where it stopped when closed']]){const i=el('span','',say);el('i','',i,k);i.append(t)}
  const add=el('div','',box,'two');for(const side of SIDES)button(add,`Therapist readings, ${side.toLowerCase()}`,()=>{box.hidden=true;clinic.show(side)});
  el('p','Scans adapted from BodyParts3D, © The Database Center for Life Science. These files were made from a copy marked CC BY-SA 2.1 Japan; the owner now offers the data under CC BY 4.0.',box,'key');
}
function dock(){
  const d=$('dock');d.replaceChildren();
  if(screen==='measure'){button(d,'Cancel',begin);if(run)button(d,'Next position',()=>{if(run?.next().done)finish()});button(d,'Done',finish,'main')}
  if(screen!=='readout')return;
}
addEventListener('resize',()=>{if(screen==='measure')bands()});
if(shared)window.posePointerPage={
  handsBusy:false, // a pointing hand can press Done
  get drawsHands(){return screen==='measure'}, // the two hands on this screen are the person's own; the bar's would cover the numbers
  leave:()=>results.rows().length?'Results are not kept. Save your profile first.':'',
  // the camera on the bar is already on: the first visit goes straight to measuring
  hands(f){shared.take(f);if(mine&&screen==='start'){mine=false;start('camera')}}};
begin();
window.goniometer={results,start,get session(){return session},get screen(){return screen},get pair(){return pair}};
