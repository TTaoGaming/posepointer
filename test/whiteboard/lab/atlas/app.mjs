// Wiring: sources plug into the model, the view draws it, buttons send commands to it.
import {createHandModel,FINGERS} from './model.mjs';
import {loadScans} from './scans.mjs';
import {drawnLigaments} from './ligaments.mjs';
import {drawnSoftParts} from './softparts.mjs';
import {createView} from './view.mjs';
import {createMeasure} from './measure.mjs';
import {createResults} from './results.mjs';
import {sharedCamera} from './tracker.mjs';
import {readingsView} from './readings.mjs';
import {createGlassPanel} from './glass-panel.mjs';
import {createLabels} from './labels.mjs';
import {cameraView} from './camera-view.mjs';

const $=id=>document.getElementById(id);
const el=(tag,text,parent,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const css=c=>'#'+c.toString(16).padStart(6,'0');
const VERSION=document.documentElement.dataset.version;
const model=createHandModel();
// Inside the whiteboard's frame: its bar, menu, pointer and camera serve this page too.
const shared=(()=>{try{return frameElement?.id==='app'?sharedCamera():null}catch{return null}})();
const forMeasuring='measure' in document.documentElement.dataset;
// the anatomy showcase: the model follows the hand; readings and reports are the goniometer's job
const showcase='showcase' in document.documentElement.dataset;

function button(parent,label,act,pressed){
  const b=el('button',label,parent);b.type='button';b.dataset.dwell='';b.addEventListener('click',act);
  if(pressed)model.watch(()=>b.setAttribute('aria-pressed',String(pressed())));
  return b;
}
function more(open){$('sheet').hidden=!open;$('more').setAttribute('aria-expanded',String(open))}

// Live angles, the short check, and the results sheet
function measuring(view,looks,clip){
  for(const [key,l] of Object.entries(looks.looks)){
    const b=button($('looks'),l.label,()=>{view.setLook(key);model.repaint()});
    model.watch(()=>b.setAttribute('aria-pressed',String(view.look()===key)));
  }
  const say=$('say');let results,panel=null,drawn=0;
  // the live panel: every joint of both hands, a few times a second
  const readings=now=>{
    const t=performance.now();if(!now&&t-drawn<200)return;drawn=t;
    panel.update(readingsView({live:measure.live,recorded:measure.state.recorded,stopped:measure.state.stopped,adjust:results.adjust,actions:[
      {id:'check',label:'Check',run:()=>{closePanel();$('go').click()}},{id:'report',label:'Report',run:()=>{closePanel();results.show()}}]}));
  };
  const closePanel=()=>{panel?.close();panel=null;document.body.classList.remove('reading')};
  const phone=navigator.userAgentData?.platform||/iPhone|iPad|Android|Mac|Windows|CrOS|Linux/.exec(navigator.userAgent)?.[0]||'unknown';
  let device=phone;navigator.userAgentData?.getHighEntropyValues?.(['model']).then(d=>{if(d.model){device=`${d.model} (${phone})`;results?.name(device)}}).catch(()=>{});
  let last='';
  const paint=state=>{
    document.body.classList.toggle('checking',!!shared&&!!state.say); // hands press nothing during a check
    $('pip').hidden=!state.on||!!state.shared; // on the bar, its own camera view shows the person
    $('cam').hidden=state.recorded||!!state.shared;$('stop').hidden=!state.on;$('show').textContent=state.on?'Readings':'Results';if(!state.on||state.say)closePanel();$('go').hidden=state.on&&(showcase||!!state.say);$('show').hidden=showcase;
    $('go').textContent=state.busy?'Starting…':state.on?'Check':showcase?'Move it with my hand':'Measure';$('go').disabled=state.busy;
    const hint=state.on?(state.stopped?'The camera stopped. Press Stop, then start it again.':state.seen?(model.state.finger===null&&!showcase?'Pick a finger to see its angles':''):'Show one hand to the camera'):model.state.finger===null||showcase?'':'Angles not measured';
    const now=JSON.stringify([state.say,hint]);if(now===last)return;last=now;
    say.replaceChildren();say.hidden=!state.say&&!hint;
    if(!state.say){say.textContent=hint;return}
    el('b',state.say.title,say);if(state.say.count)el('span',state.say.count,say);if(state.say.line)el('small',state.say.line,say);
    const m=el('meter','',say);m.value=state.say.progress;
  };
  const measure=createMeasure({model,view,video:$('cam'),picture:$('points'),clip,shared,numbers:!showcase,onState:paint,onLive:(live,now)=>panel&&readings(now),
    onRows:(check,from)=>results.add(check.rows({time:new Date().toISOString(),...results.device(),camera:from.name,app_version:VERSION,sample:from.recorded}))});
  results=createResults({box:$('results'),model,button,el,measure,stamp:VERSION,phone:device});
  // a bend is seen from the side
  const sideOn=()=>model.state.finger===null?'Three-quarter':'Thumb';
  const start=async from=>{
    $('ask').hidden=true;$('results').hidden=true;more(false);
    if(shared&&!shared.live&&from==='camera'){say.hidden=false;last='';say.textContent='Angles not measured. Start the camera on the bar first.';return}
    try{await measure.start(from);view.face(sideOn())}
    catch(e){console.error(e);say.hidden=false;last='';say.textContent=e.name==='NotAllowedError'?'The camera is blocked here. Angles not measured.':e.name==='NotFoundError'?'No camera found. Angles not measured.':'The camera did not start. Angles not measured.'}
  };
  $('go').addEventListener('click',()=>{if(measure.state.on){$('results').hidden=true;measure.check()}else if(clip)$('ask').hidden=!$('ask').hidden;else start('camera')});
  $('stop').addEventListener('click',()=>{measure.stop();view.face('Palm')});
  $('show').addEventListener('click',()=>{
    if(measure.state.on){
      if(panel)return closePanel();
      more(false);$('ask').hidden=$('results').hidden=true;document.body.classList.add('reading');
      panel=createGlassPanel({mount:$('stage'),title:'Both hands',onClose:()=>{panel=null;document.body.classList.remove('reading')},mayPress:()=>!measure.state.say});readings(true);return;
    }
    if($('results').hidden){more(false);$('ask').hidden=true;results.show()}else $('results').hidden=true});
  if(clip){button($('ask'),'Use my camera',()=>start('camera'));}
  if(shared){
    let greeted=false;
    window.posePointerPage={
      get handsBusy(){return !!measure.state.say}, // hands being measured are not pressing buttons
      leave:()=>results.rows().length?'Results are not kept. Save them first.':'',
      hands(f){shared.take(f);if((forMeasuring||showcase)&&!greeted&&f.hands.length){greeted=true;start('camera')}}};
  }
  let finger=null;
  model.watch(()=>{
    paint(measure.state);results.refresh();
    if(model.state.finger!==finger){finger=model.state.finger;if(measure.state.on)view.face(sideOn())}
  });
  return {measure,results};
}

function controls(view,labels){
  button($('fingers'),'Whole hand',()=>model.focus(null),()=>model.state.finger===null);
  FINGERS.forEach((f,i)=>button($('fingers'),f,()=>model.focus(i),()=>model.state.finger===i));
  // two looks to switch between; single layers are under More
  const full=[...model.layers.values()].filter(l=>l.on).map(l=>l.key);
  for(const [label,keys] of [['Anatomy',full],['Bones',['bones']]])button($('layers'),label,()=>model.show(keys),()=>model.showing(keys));
  const order=['bones','muscles','tendons','ligaments','pulleys','nerves','arteries','veins'];
  for(const l of [...model.layers.values()].sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key))){
    const b=button($('more-layers'),l.label,()=>model.toggle(l.key),()=>model.state.on[l.key]);
    const dot=el('i','',b);b.prepend(dot);model.watch(()=>dot.style.background=css(view.colourOf(l.key)));
  }
  const n=button($('layers'),'Name parts',()=>{more(false);labels.begin()});n.id='name';
  const m=button($('layers'),'More',()=>more($('sheet').hidden));m.id='more';m.setAttribute('aria-expanded','false');
  for(const name of ['Palm','Back','Thumb'])button($('views'),name+' side',()=>{view.face(name);more(false)});
  for(const side of ['left','right'])button($('sides'),side==='left'?'Left hand':'Right hand',()=>{model.side(side);more(false)},()=>model.state.side===side);
  button($('sides'),'Start again',()=>{model.side('right');model.reset();$('search').value='';$('search').dispatchEvent(new Event('input'));view.face('Palm');more(false)});
  for(const [d,label] of [['smooth','Smooth'],['light','Light']]){
    const b=button($('detail'),label,()=>{view.setDetail(d);model.repaint();more(false)});
    model.watch(()=>b.setAttribute('aria-pressed',String(view.detail()===d)));
  }
  button($('sheet-top'),'Close',()=>more(false));
  const list=()=>{
    const box=$('list');box.replaceChildren();
    const found=model.find($('search').value);
    for(const l of model.layers.values()){
      const in_=found.filter(s=>s.layer===l.key);if(!in_.length)continue;
      el('h3',l.label,box);
      for(const s of in_){const b=button(box,s.plain,()=>{labels.remember();model.select(s.key);more(false)});el('span',s.standard,b)}
    }
    if(!found.length)el('p','No part with that name.',box);
  };
  $('search').addEventListener('input',list);list();
  addEventListener('keydown',e=>{if(e.key==='Escape'){labels.back();more(false)}});
}

try{
  const scans=await loadScans();
  model.add(scans);
  model.add(drawnLigaments(scans));
  model.add(drawnSoftParts(scans));
  const looks=await (await fetch(new URL('looks.json',import.meta.url))).json();
  // a private preview may carry a recorded hand (tracked points only); a build never has one
  const clip=null;
  let labels=null;
  const view=createView($('gl'),model,side=>scans.rig(side),looks,key=>{if(key){labels.remember();model.select(key)}else labels.back()});
  labels=createLabels({model,view,box:$('card'),button,el});
  controls(view,labels);
  const tools=measuring(view,looks,clip);
  // opened by itself: the same camera view the whiteboard's bar gives, around the page's own camera
  if(!shared)cameraView('anatomy',$('pip'));
  model.reset();
  if(forMeasuring)model.focus(1);
  $('status').hidden=true;
  window.handAtlas={model,view,...tools};
}catch(e){console.error(e);$('status').textContent='The hand did not load: '+e.message}
