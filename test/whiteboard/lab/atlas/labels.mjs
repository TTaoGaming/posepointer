// The chosen part's name and details. They take the place of the finger buttons, beside the hand on a wide screen
// and under it on a tall one, so they never cover the anatomy. Every control works by holding the fingertip on it.
// It only reads the hand model and sends it commands; it does no hand math.

/** Parts in the order the layers are listed, from the surface inwards. */
export const DEPTH=['nerves','arteries','veins','tendons','muscles','pulleys','ligaments','bones'];

/** The parts "Part" steps through: the chosen layer's, on the chosen finger if there is one. */
export function partsIn(model,layer){
  const f=model.state.finger;
  return [...model.structures.values()].filter(s=>s.layer===layer&&(f===null||s.fingers.includes(f)));
}
/** The next layer, by depth, that has a part to show. */
export function nextLayer(model,layer,by){
  const order=[...DEPTH,...[...model.layers.keys()].filter(k=>!DEPTH.includes(k))].filter(k=>partsIn(model,k).length);
  return order[(order.indexOf(layer)+by+order.length)%order.length];
}

export function createLabels({model,view,box,button,el}){
  let before=null,shown=null,detail=false; // before: the layers that were on when the first part was picked
  const step=by=>{
    const s=model.structures.get(model.state.part),list=partsIn(model,s.layer);
    if(list.length)model.select(list[(list.findIndex(x=>x.key===s.key)+by+list.length)%list.length].key);
  };
  const layerStep=by=>{
    const s=model.structures.get(model.state.part),next=nextLayer(model,s.layer,by);
    if(next)model.select(partsIn(model,next)[0].key);
  };
  const back=()=>{
    const layers=before;before=null;
    if(layers){for(const k of Object.keys(model.state.on))model.state.on[k]=layers[k]}
    model.select(null);
  };
  const row=(parent,list)=>{const r=el('div','',parent,'card-row');for(const [label,act,name] of list){const b=button(r,label,act);b.setAttribute('aria-label',name)}};
  model.watch(()=>{
    const s=model.state.part&&model.structures.get(model.state.part);
    document.body.classList.toggle('part',!!s);box.hidden=!s;
    if(!s){before=shown=null;detail=false;return}
    if(shown===s.key+model.state.side+detail)return;
    const focus=box.contains(document.activeElement)&&document.activeElement.getAttribute('aria-label');
    shown=s.key+model.state.side+detail;box.replaceChildren();
    const layer=model.layers.get(s.layer),list=partsIn(model,s.layer),at=list.findIndex(x=>x.key===s.key);
    const head=el('div','',box,'card-head');
    el('p',layer.label+(at<0?'':` ${at+1} of ${list.length}`),head,'std');el('h2',s.plain,head);el('p',s.standard,head,'std');
    const text=el('div','',box,'card-text');el('p',s.line,text);
    if(detail){
      if(s.note)el('p',s.note,text,'src');
      el('p','Source: '+s.source+(model.state.side==='left'?' The left hand is the right hand mirrored.':''),text,'src');
    }
    const acts=el('div','',box,'card-acts');
    row(acts,[['‹ Part',()=>step(-1),'Previous part'],['Part ›',()=>step(1),'Next part'],['‹ Layer',()=>layerStep(-1),'Layer above'],['Layer ›',()=>layerStep(1),'Layer below']]);
    row(acts,[['⟲ Turn',()=>view.turnBy(-Math.PI/4),'Turn the hand left'],['Turn ⟳',()=>view.turnBy(Math.PI/4),'Turn the hand right'],
      [detail?'Less':'Source',()=>{detail=!detail;model.repaint()},detail?'Hide the source':'Show the source'],['Back',back,'Back to the whole view']]);
    if(focus)box.querySelector(`[aria-label="${focus}"]`)?.focus({preventScroll:true});
  });
  return {
    /** Call before anything picks a part, so Back can put the layers back. */
    remember(){before??={...model.state.on}},
    /** The first part to name, for someone who only holds a fingertip on buttons. */
    begin(){
      this.remember();
      const layer=[...DEPTH].reverse().find(k=>model.state.on[k]&&partsIn(model,k).length)??'bones';
      model.select(partsIn(model,layer)[0]?.key??null);
    },
    back,
  };
}
