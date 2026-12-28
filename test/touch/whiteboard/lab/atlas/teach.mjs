// The anatomy teaching screen: three views, one hand, hand tracking with a freeze, quizzes and own cards.
// Everything else (fingers, single layers) moves into the one Menu's sheet. No hand math here.
import {createQuiz} from './quiz.mjs';

const $=id=>document.getElementById(id);

export const PRESETS=[
  ['Bones',['bones','ligaments']],
  ['Movement',['bones','muscles','tendons','ligaments']],
  ['Nerves and blood',['bones','nerves','arteries','veins']]];
/** What the person is told when the hand is not following them; '' when it is. */
export const trackingHint=(state,side)=>!state.on?'':state.failed?'Hand tracking stopped. Reload the page.':state.stopped?'No camera picture. Check the camera on the bar.':
  state.seen?'':state.other?`I see your ${state.other} hand. Tap "${side} hand" to switch.`:'No hand in view. Show one hand to the camera.';

export function createTeach({model,view,measure,start,button,el,more,shared,bank}){
  const dock=$('dock'),sheet=$('sheet'),first=$('views').previousElementSibling;
  // step by step: these stay available, one Menu away
  for(const [title,node] of [['Fingers',$('fingers')],['Layers',$('layers')]]){
    const h=document.createElement('h2');h.textContent=title;sheet.insertBefore(h,first);sheet.insertBefore(node,first);
  }

  const presets=el('div','',document.querySelector('header'));presets.id='presets';presets.setAttribute('role','group');presets.setAttribute('aria-label','Views');
  for(const [label,keys] of PRESETS){
    const same=()=>[...model.layers.keys()].every(k=>!!model.state.on[k]===keys.includes(k));
    button(presets,label,()=>{model.preset(keys);more(false)},same);
  }

  const row=el('div','',dock);row.id='controls';
  let frozen=false,count=0,timer=0,last=null,lastTags=null;
  const raw=view.pose.bind(view);
  view.pose=(angles,tags)=>{if(!frozen&&!model.state.quiz){last=angles;lastTags=tags;raw(angles,tags)}};
  // the numbers must stay with the picture: take them at the same moment, not as the camera goes on
  function hold(){
    const tags=lastTags&&[0,1,2,3,4].map(lastTags);
    frozen=true;raw(last,tags&&(f=>tags[f]));
  }
  const track=button(row,'Hand tracking',()=>{
    if(measure.state.busy)return;if(measure.state.on){thaw();measure.stop();view.face('Palm')}else start('camera')});
  const freeze=button(row,'Freeze',()=>{
    if(frozen||count){thaw();return}
    count=3;say();timer=setInterval(()=>{if(--count<=0){clearInterval(timer);hold()}say()},1000);
  });
  const hand=button(row,'',()=>{measure.hold=true;model.side(model.state.side==='left'?'right':'left');view.face('Palm')});
  function thaw(){clearInterval(timer);count=0;frozen=false;say()}
  function say(){
    // however tracking was stopped, a held hand goes with it
    if(!measure.state.on&&(frozen||count)){clearInterval(timer);count=0;frozen=false;last=null;raw(null)}
    track.textContent=measure.state.busy?'Starting…':measure.state.on?'Stop tracking':'Hand tracking';
    track.disabled=measure.state.busy;
    freeze.textContent=frozen?'Unfreeze':count?`Hold… ${count}`:'Freeze';
    freeze.disabled=!measure.state.on&&!frozen;freeze.setAttribute('aria-pressed',String(frozen));
  }
  const side=()=>{const s=model.state.side==='left'?'Left':'Right';hand.textContent=`${s} hand ⇄`;hand.setAttribute('aria-label',`Showing the ${s.toLowerCase()} hand. Switch hand`)};
  model.watch(side);side();say();
  if(!shared){const m=button(row,'More',()=>more($('sheet').hidden));m.id='more'}

  // quizzes and own cards take the place of the controls, under the hand
  const study=el('div','',dock);study.id='study';
  let held=false;
  const quiz=createQuiz({model,view,dock,button,el,more,bank,hide:on=>{
    // the hand asked about is the hand that stays: the camera may not switch sides mid quiz
    if(on){held=measure.hold;measure.hold=true}else measure.hold=held;
    row.hidden=study.hidden=on;thaw()}});
  button(study,'Quiz',()=>quiz.picker());button(study,'My cards',()=>quiz.sets());
  model.watch(()=>{for(const b of presets.children)b.disabled=!!model.state.quiz});

  model.preset(PRESETS[1][1]);view.setLook('teaching');model.repaint();
  return {paint:say};
}
