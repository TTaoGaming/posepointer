// P5-R8: receiver-only adapter. No query parameter registers a receiver.
var stockRoutes = /* @__PURE__ */ new Map([
  ["excalidraw", "apps/excalidraw/index.html"],
  ["touch", "apps/touch/tracker/multi-touch-tracker-pointer-hud.html"]
]);

export const primaryReceiver = stockRoutes.keys().next().value;
const genericControls='button,[role="button"],label,input,select,summary,a[href],[data-tab]';
export const observedControls = id => id === "excalidraw" ? stockControlSelector : genericControls;
export const avoidedControls = id => id === "excalidraw" ? receiverAvoidance :
  id === "touch" ? ".dg.main,.dg .close-button,.dg li.cr," + genericControls : genericControls;
export const previewClass = id => id === "inputs" ? "anchored" : id === "fluid" ? "free" : "normal";
// The site's own touch pages, filled in by site/build.py and empty in the plain whiteboard.
// Each is {id,label,detail,url}. Only a page of this same site is valid.
const localReceivers=[{"id": "anatomy", "label": "Hand anatomy", "detail": "Name every part", "icon": "bone-fill", "url": "../anatomy/index.html"}, {"id": "range", "label": "Hand range", "detail": "Both hands, every joint", "icon": "angle-fill", "url": "../range/index.html"}, {"id": "pop", "label": "Balloon pop", "detail": "Touch balloons to pop them", "icon": "hand-tap-fill", "url": "../pop/index.html", "hand": "move", "spot": "center"}, {"id": "sculpt", "label": "Sculpting", "detail": "Shape clay", "icon": "../sculpt/icon.svg", "url": "../sculpt/index.html"}, {"id": "fluid", "label": "Fluid colors", "detail": "Move to make color flow", "icon": "palette-fill", "url": "../fluid/index.html", "hand": "move", "spot": "center"}, {"id": "tracer", "label": "Letter tracing", "detail": "Trace big letters", "icon": "hand-tap-fill", "url": "../tracer/index.html", "hand": "move", "spot": "center"}, {"id": "beatpad", "label": "Music maker", "detail": "Make a tune", "icon": "hand-tap-fill", "url": "../beatpad/index.html"}];
// Each app's own picture for the start screen, by id: {gif,png,back,alt}. Filled in the same way.
export const startPictures={"excalidraw": {"gif": "../img/start/whiteboard.gif", "png": "../img/start/whiteboard.png", "back": "#fefefe", "alt": "An open hand turns to a point, draws a line, then opens to lift."}, "anatomy": {"gif": "../img/start/anatomy.gif", "png": "../img/start/anatomy.png", "back": "#0b1120", "alt": "Two hands open, point and close, first in natural colors, then in teaching colors."}, "range": {"png": "../img/start/range.png", "back": "#191e27", "alt": "Both hands with a band for each finger that shows how far it bends."}, "pop": {"gif": "../img/start/pop.gif", "png": "../img/start/pop.png", "back": "#17343a", "alt": "A hand sweeps across the screen and pops the balloons it touches."}, "sculpt": {"gif": "../img/start/sculpt.gif", "png": "../img/start/sculpt.png", "back": "#323232", "alt": "A hand points at a clay head and shapes its face."}, "fluid": {"gif": "../img/start/fluid.gif", "png": "../img/start/fluid.png", "back": "#081932", "alt": "A hand sweeps across the screen and bright color flows behind it."}, "tracer": {"gif": "../img/start/tracer.gif", "png": "../img/start/tracer.png", "back": "#e2432f", "alt": "A computer-made hand follows the road of a big letter A and the letter fills in."}, "beatpad": {"png": "../img/start/beatpad.png", "back": "#000000", "alt": "A hand points at the note editor and picks a bar of a tune."}};
const localPage=/^(?:\.\.\/)?[\w-]+\/index\.html$/;
export const selectPad=(doc,selector)=>doc?.querySelector(selector);
export function readReceivers(apps,refuseReceiver) {
  const [first,...rest]=stockRoutes;
  const routes=new Map([first]);
  for(const r of localReceivers) {
    if(!r || !/^[a-z][a-z0-9_-]*$/.test(r.id) || stockRoutes.has(r.id) || routes.has(r.id) ||
       typeof r.url!=="string" || !localPage.test(r.url) ||
       [...routes.values()].includes(r.url))refuseReceiver("Invalid receiver registration.");
    routes.set(r.id,r.url);
  }
  for(const [id,url] of rest)routes.set(id,url);
  apps=[...apps,...localReceivers];
var testers = /* @__PURE__ */ new Map();
for (const [id, path] of routes) {
  const matches2 = apps.filter((app2) => app2.id === id);
  const app = matches2[0];
  if (matches2.length !== 1 || !app || app.url !== path || !(localReceivers.includes(app) || /^apps\/[\w.+-]+(?:\/[\w.+-]+)*\.html$/.test(path) && !path.split("/").includes("..")) || typeof app.label!=="string" || !app.label.trim() || app.mouseTab || app.input !== void 0 && app.input !== "touch") {
    refuseReceiver("The stock touch app list is incomplete or inconsistent.");
  }
  testers.set(id, app);
}

  return testers;
}
var practiceUndo = 'button[data-testid="button-undo"]:not([disabled],[aria-disabled="true"])';

const stockToolGroup = ".App-toolbar,.zoom-actions,.undo-redo-buttons";
const stockTool = 'button:enabled:not([aria-disabled="true"]),label.ToolIcon';
// Resolve one semantic control, including hits on its nested swatch or SVG.
// The selected-element actions row also contains Delete and Hyperlink, so
// never authorize a whole panel or every button in a buttonList.
function propertyControl(point) {
  const control=point?.closest('button,label');
  if (!control || control.closest('a,form,[contenteditable=true],[inert],[hidden],[disabled],:disabled,[aria-hidden=true],[aria-disabled=true],[data-tap-only]')) return null;
  const button=point.closest('button:enabled');
  if (button?.matches('.color-picker__button') &&
      button.closest('.selected-shape-actions,.color-picker-container,.color-picker-content--default')) return button;
  // The phone drawer renders the same property fieldsets outside the
  // desktop selection panel. Keep the radio and fill-button checks below.
  if (!point.closest('.selected-shape-actions .buttonList') &&
      !point.closest('section.App-mobile-menu > .panelColumn > fieldset > .buttonList')) return null;
  if (button) return button.matches('[data-testid="fill-hachure"],[data-testid="fill-cross-hatch"],[data-testid="fill-solid"]') ? button : null;
  const label=point.closest('label');
  const radio=label?.querySelector(':scope > input[type=radio]:enabled:not([aria-disabled=true])');
  return radio && label.control===radio ? label : null;
}
// Single buttons of the board that a hand may press too: its own two, and the ways out of a window or a message.
const boardButtons = '[data-testid="new-board"],.one-tab button,.help-icon,.Dialog__close,.Modal__background,.Toast button.close,.Toast .close button';
export const receiverTargets = practiceUndo + "," + stockTool;
function boardHit(hit,iframe,x,y) {
  if (hit !== iframe || iframe.inert) return null;
  const doc = iframe.contentDocument;
  const box = iframe.getBoundingClientRect();
  if (!doc?.defaultView || !box.width || !box.height) return null;
  return doc.elementFromPoint((x-box.left)*doc.defaultView.innerWidth/box.width,
    (y-box.top)*doc.defaultView.innerHeight/box.height);
}
export function stockDwellExclusion(hit,iframe,x,y) {
  const point = boardHit(hit,iframe,x,y);
  return !point || !!point.closest(stockControlSelector + "," + genericControls);
}
// Any touch page, with no code of its own for hands: what a finger can press, a hand can point at or hold on.
// Leaving the page, picking a file, sending a form and typing still need a real touch.
const pressable='button,[role="button"],[role="tab"],[role="switch"],[role="checkbox"],[role="radio"],[role="menuitem"],summary,label,input';
function pageControl(point) {
  const control=point?.closest(pressable);
  if(!control || control.closest('a[href],[hidden],[inert],[disabled],:disabled,[aria-hidden=true],[aria-disabled=true],[data-tap-only],[contenteditable=true]'))return null;
  if(control.matches("button") && control.form && control.type!=="button")return null;
  const field=control.matches("label") ? control.control : control;
  if(!field || field.disabled)return null;
  return !field.matches("input") || ["checkbox","radio","button"].includes(field.type) ? control : null;
}
export function targetFor(hit,iframe,cfg,intro,x,y) {
    if (hit !== iframe || iframe.inert) return null;
    if (cfg.tester !== "excalidraw") return intro.hidden ? pageControl(boardHit(hit,iframe,x,y)) : null;
    const view = iframe.contentDocument;
    const box = iframe.getBoundingClientRect();
    if (!view?.defaultView || !box.width || !box.height) return null;
    const point = view.elementFromPoint(
      (x - box.left) * view.defaultView.innerWidth / box.width,
      (y - box.top) * view.defaultView.innerHeight / box.height
    );
    if (!intro.hidden && cfg.inputProfile !== "stock") return point?.closest(practiceUndo) ?? null;
    if (cfg.inputProfile === "stock") {
      const property=propertyControl(point);
      if(property)return property;
      const single=point?.closest(boardButtons);
      if(single && !single.closest('[hidden],[inert],:disabled,[aria-disabled="true"]'))return single;
      const tool = point?.closest(stockTool);
      if (tool && !tool.closest('[hidden],[inert],[aria-disabled="true"]') &&
          !tool.closest('a,[contenteditable="true"]')) {
        // Shape radios are part of the pinned stock toolbar, even on layouts
        // that place them outside the mobile .App-toolbar footer.
        const radio = tool.querySelector(':scope > input[type="radio"][name="editor-current-shape"]:enabled:not([aria-disabled="true"])');
        if (radio && /^toolbar-(selection|rectangle|diamond|ellipse|arrow|line|freedraw|text|eraser|hand)$/.test(radio.getAttribute("data-testid") ?? "")) return tool;
        if (tool.matches("button") && tool.closest(stockToolGroup) &&
            !tool.matches('[aria-haspopup],[data-testid*="file"],[data-testid*="export"],[data-testid*="image"],[data-testid*="link"],[data-testid*="upload"]')) return tool;
      }
    }
    const exit=point?.closest('button.sidebar__close:is([data-testid="sidebar-close"],#sidebar-close):enabled:not([aria-disabled="true"])');
    if (exit && !exit.closest('[hidden],[inert],[aria-disabled="true"]') &&
        view.querySelector("label.sidebar-trigger__label-element > .default-sidebar-trigger")) return exit;
    const library=point?.closest("label.sidebar-trigger__label-element");
    if (!library || library.closest('[hidden],[inert],[aria-disabled="true"]') ||
        !library.querySelector(':scope > input.ToolIcon_type_checkbox[type=checkbox]:enabled:not([aria-disabled="true"])') ||
        !library.querySelector(':scope > .default-sidebar-trigger') ||
        point.closest('a,button,[contenteditable=true]')) return null;
    return library;

}
export function innerBox(target,box) {
    const b=box.width&&box.height ? box : target.querySelector(".default-sidebar-trigger")?.getBoundingClientRect()||box;

  return b;
}
export const stockControlSelector = ".App-toolbar,.App-menu__left,.App-menu__right,.App-menu_top__left,.selected-shape-actions,.sidebar,.sidebar-trigger,.default-sidebar-trigger,.zoom-actions,.undo-redo-buttons,.dropdown-menu-container,.layer-ui__wrapper__footer-left,.layer-ui__wrapper__footer-right";
export function stockControlBoxes(frame3, app) {
  const bounds = frame3.getBoundingClientRect(), doc = frame3.contentDocument, view = doc?.defaultView;
  if (!doc || !view || !bounds.width || !bounds.height) return { known: false, boxes: [] };
  // Other pages may put a button anywhere. The bar can be dragged, and the page is lifted clear of it.
  if (app !== "excalidraw") return { known: true, boxes: [] };
  const groups = Array.from(doc.querySelectorAll(stockControlSelector));
  const boxes = groups.flatMap((el) => {
    const r = el.getBoundingClientRect(), style = view.getComputedStyle(el);
    if (!r.width || !r.height || style.visibility === "hidden" || style.display === "none" || style.opacity === "0") return [];
    if (r.right <= 0 || r.bottom <= 0 || r.left >= bounds.width || r.top >= bounds.height) return [];
    const sx = bounds.width / Math.max(1, view.innerWidth), sy = bounds.height / Math.max(1, view.innerHeight);
    return [{
      left: bounds.x + Math.max(0, r.left * sx),
      top: bounds.y + Math.max(0, r.top * sy),
      right: bounds.x + Math.min(bounds.width, r.right * sx),
      bottom: bounds.y + Math.min(bounds.height, r.bottom * sy),
      name: Array.from(el.classList).filter((c) => stockControlSelector.includes("." + c)).join(" ")
    }];
  }).filter((b) => b.left < b.right && b.top < b.bottom);
  return { known: boxes.some((b) => b.name.split(" ").includes("App-toolbar")), boxes };
}
export const receiverAvoidance = '.App-toolbar,.App-menu__left,.App-menu__right,.zoom-actions,.undo-redo-buttons,.sidebar-trigger,.dg.main,.dg .close-button,.dg li.cr,button,[role="button"],label,input,select,summary,a[href],[data-tab]';
export const receiverPositions = {
    fluid: { pipX: 19, dockX: 26, foldDockAtWidth: 540 },
    inputs: { short: { pipY: 55 } }
  };

// For a page whose row says "hand":"move": every tracked hand, whatever its shape, moves over the page like a mouse
// with no button down. Nothing here presses; holding still on a real button does that, in the shell's own hold clock.
// The camera often loses a moving hand for a few readings. Until quietMs (shell-look.json "handGapMs") has passed the hand counts as
// still there: its last place is told again, so the page goes on with the same pointer and the first move after the gap is one
// straight line. Such a move has detail 1 (a real one has 0), so a page can tell where a hand is from where it was. A new number
// may be another hand, so it never ends the missing one. Meanwhile it is over the page but over nothing on it, so no button takes a lost hand for one that holds still.
export function createHandMoves(frame,now=()=>performance.now(),quietMs=250) {
  const hands=new Map();
  let quiet=0;
  const chain=e=>{const all=[];for(;e;e=e.parentElement)all.push(e);return all;};
  function tell(h,type,target,bubbles,related=null,detail=0) {
    if(!target?.isConnected)return;
    const view=target.ownerDocument.defaultView;
    if(view)target.dispatchEvent(new view.PointerEvent(type,{bubbles,cancelable:bubbles,composed:true,view,pointerId:h.pointerId,pointerType:"mouse",
      isPrimary:h.primary,clientX:h.x,clientY:h.y,button:-1,buttons:0,pressure:0,relatedTarget:related,detail}));
  }
  function enter(h,next) {
    const old=h.over;
    if(old===next)return;
    h.over=next;
    const was=chain(old),is=chain(next);
    if(old){tell(h,"pointerout",old,true,next);for(const e of was)if(!is.includes(e))tell(h,"pointerleave",e,false,next);}
    if(next){tell(h,"pointerover",next,true,old);for(const e of is.reverse())if(!was.includes(e))tell(h,"pointerenter",e,false,old);}
  }
  function drop(id) { const h=hands.get(id);if(h){hands.delete(id);enter(h,null);const next=h.primary&&hands.values().next().value;if(next)next.primary=true;} }
  return {
    clear() { clearTimeout(quiet);for(const id of [...hands.keys()])drop(id); },
    // points: {id,x,y} on the shell's screen. blocked: the shell is using the hands itself.
    update(points,blocked=false) {
      clearTimeout(quiet);
      const t=now(),doc=frame.contentDocument,view=doc?.defaultView,box=frame.getBoundingClientRect();
      if(blocked||!view||!box.width||!box.height){this.clear();return;}
      for(const h of hands.values())if(h.doc!==doc)hands.delete(h.id);
      for(const p of points) {
        if(document.elementFromPoint(p.x,p.y)!==frame)continue;
        const x=(p.x-box.left)*view.innerWidth/box.width,y=(p.y-box.top)*view.innerHeight/box.height;
        let h=hands.get(p.id);
        if(!h)hands.set(p.id,h={id:p.id,doc,pointerId:0x50000000+p.id%0x10000000,primary:!hands.size,over:null});
        h.x=x;h.y=y;h.seen=t;
        enter(h,doc.elementFromPoint(x,y));
        tell(h,"pointermove",h.over,true);
      }
      // A short loss or a swing past the edge is not the hand leaving.
      for(const h of [...hands.values()])if(t-h.seen>quietMs)drop(h.id);
      for(const h of hands.values())if(h.seen!==t){enter(h,doc.documentElement);tell(h,"pointermove",h.over,true,null,1);}
      // When the readings themselves stop, nothing calls this again, so it calls itself until the hands have left.
      const beat=Math.min(quietMs*.4,...[...hands.values()].map(h=>h.seen+quietMs+1-t));
      if(hands.size)quiet=setTimeout(()=>document.hidden?this.clear():this.update([]),beat);
    }
  };
}
// "spot" on an app's row, only together with "hand":"move": which place on the hand is the pointer. The default is the fingertip.
// The center, a knuckle and the ray stay almost still when the hand closes or a finger bends, so any hand shape plays the same.
// The ray runs from the wrist through the middle knuckle and lands a little over one palm length past it, so tilting the hand aims it.
const handSpots={fingertip:null,knuckle:p=>p[5],center:p=>mean([0,5,9,13,17].map(i=>p[i])),ray:p=>({x:p[9].x+(p[9].x-p[0].x)*1.2,y:p[9].y+(p[9].y-p[0].y)*1.2})};
const mean=a=>({x:a.reduce((n,q)=>n+q.x,0)/a.length,y:a.reduce((n,q)=>n+q.y,0)/a.length});
const clamp01=v=>Math.min(1,Math.max(0,v));
export const isHandSpot=name=>Object.hasOwn(handSpots,name);
// A cursor moved to that spot. The hand's own fingertip and landmarks are measured in the same way, so the difference between them carries over.
export function atHandSpot(c,name) {
  const find=handSpots[name],p=c.landmarks;
  if(!find||p?.length!==21||!Number.isFinite(c.point?.x))return c;
  const tip=p[c.fingertip??8],q=find(p),at=k=>{
    // Past the used part of the picture a fingertip rests on the screen's edge; the rest of the hand has not stopped there.
    const v=c.point[k],from=v>=0&&v<=1?clamp01(tip[k]):tip[k],to=v+q[k]-from;
    return v>=0&&v<=1&&from!==tip[k]?clamp01(to):to;
  },x=at("x"),y=at("y");
  if(!Number.isFinite(x)||!Number.isFinite(y))return c;
  return {...c,point:{...c.point,x,y},visualPoint:undefined,forecast:undefined,inCrop:x>=0&&x<=1&&y>=0&&y<=1};
}

// On a fast move the tracker can report one hand twice for a few readings: same side, palms on top of each other. That would
// be two pointers and a broken trail, so on the same pages each hand counts once. The copy that is where the hand was heading
// stays. Two hands that were just seen as two always stay two, however close they come or whatever the tracker calls them.
export function createHandsOnce({near=.65,quietMs=260}={}) {
  const last=new Map();
  let two=-Infinity; // when two hands were last seen
  return frame=>{
    const hands=frame.hands??[],sides=frame.handedness??[],aspect=(frame.imageSize?.width/frame.imageSize?.height)||16/9;
    const far=(a,b)=>Math.hypot((a.x-b.x)*aspect,a.y-b.y),spots=hands.map(h=>h?.length===21?handSpots.center(h):null),out=new Set(),known=frame.t-two<quietMs;
    if(!known)for(let i=0;i<hands.length;i++)for(let j=i+1;j<hands.length;j++){
      if(!spots[i]||!spots[j]||out.has(i)||out.has(j)||!sides[i]||sides[i]!==sides[j])continue;
      if(far(spots[i],spots[j])>=near*Math.max(far(hands[i][0],hands[i][9]),far(hands[j][0],hands[j][9])))continue;
      const was=last.get(sides[i]),k=was&&frame.t-was.t<quietMs?frame.t-was.t:-1,next=k<0?spots[i]:{x:was.x+was.vx*k,y:was.y+was.vy*k};
      out.add(far(spots[j],next)<far(spots[i],next)?i:j);
    }
    const keep=list=>list?.filter((_,i)=>!out.has(i)),one=out.size?{...frame,hands:keep(hands),handedness:keep(sides),gestures:keep(frame.gestures),
      worldLandmarks:keep(frame.worldLandmarks),handScores:keep(frame.handScores)}:frame;
    if(one.hands?.length>1)two=frame.t;
    one.hands?.forEach((h,i)=>{
      const p=h?.length===21&&handSpots.center(h),side=one.handedness?.[i],was=last.get(side);if(!p||!side)return;
      const ms=was?frame.t-was.t:0,moving=ms>0&&ms<quietMs;last.set(side,{x:p.x,y:p.y,t:frame.t,vx:moving?(p.x-was.x)/ms:0,vy:moving?(p.y-was.y)/ms:0});
    });
    return one;
  };
}
