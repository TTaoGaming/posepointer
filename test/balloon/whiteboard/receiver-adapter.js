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
const localReceivers=[{"id": "anatomy", "label": "Hand anatomy", "detail": "Name every part", "icon": "bone-fill", "url": "../anatomy/index.html"}, {"id": "range", "label": "Hand range", "detail": "How far knuckles bend", "icon": "angle-fill", "url": "../range/index.html"}, {"id": "pop", "label": "Balloon pop", "detail": "Touch balloons to pop them", "icon": "hand-tap-fill", "url": "../pop/index.html", "hand": "move", "spot": "center"}];
// Each app's own picture for the start screen, by id: {gif,png,back,alt}. Filled in the same way.
export const startPictures={"excalidraw": {"gif": "../img/start/whiteboard.gif", "png": "../img/start/whiteboard.png", "back": "#fefefe", "alt": "An open hand turns to a point, draws a line, then opens to lift."}, "anatomy": {"gif": "../img/start/anatomy.gif", "png": "../img/start/anatomy.png", "back": "#0b1120", "alt": "Two hands open, point and close, first in natural colors, then in teaching colors."}};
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
export function createHandMoves(frame,now=()=>performance.now(),quietMs=250) {
  const hands=new Map();
  let quiet=0;
  const chain=e=>{const all=[];for(;e;e=e.parentElement)all.push(e);return all;};
  function tell(h,type,target,bubbles,related=null) {
    if(!target?.isConnected)return;
    const view=target.ownerDocument.defaultView;
    if(view)target.dispatchEvent(new view.PointerEvent(type,{bubbles,cancelable:bubbles,composed:true,view,pointerId:h.pointerId,pointerType:"mouse",
      isPrimary:h.primary,clientX:h.x,clientY:h.y,button:-1,buttons:0,pressure:0,relatedTarget:related}));
  }
  function enter(h,next) {
    const old=h.over;
    if(old===next)return;
    h.over=next;
    const was=chain(old),is=chain(next);
    if(old){tell(h,"pointerout",old,true,next);for(const e of was)if(!is.includes(e))tell(h,"pointerleave",e,false,next);}
    if(next){tell(h,"pointerover",next,true,old);for(const e of is.reverse())if(!was.includes(e))tell(h,"pointerenter",e,false,old);}
  }
  function drop(id) { const h=hands.get(id);if(h){hands.delete(id);enter(h,null);} }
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
      // When the readings themselves stop, nothing calls this again, so the hands leave on their own.
      if(hands.size)quiet=setTimeout(()=>this.clear(),quietMs);
    }
  };
}
// "spot" on an app's row, only together with "hand":"move": which place on the hand is the pointer. The default is the fingertip.
// The center, a knuckle and the ray stay almost still when the hand closes or a finger bends, so any hand shape plays the same.
// The ray runs from the wrist through the middle knuckle and lands a little over one palm length past it, so tilting the hand aims it.
const handSpots={fingertip:null,knuckle:p=>p[5],center:p=>mean([0,5,9,13,17].map(i=>p[i])),ray:p=>({x:p[9].x+(p[9].x-p[0].x)*1.2,y:p[9].y+(p[9].y-p[0].y)*1.2})};
const mean=a=>({x:a.reduce((n,q)=>n+q.x,0)/a.length,y:a.reduce((n,q)=>n+q.y,0)/a.length});
export const isHandSpot=name=>Object.hasOwn(handSpots,name);
// A cursor moved to that spot. The hand's own fingertip and landmarks are measured in the same way, so the difference between them carries over.
export function atHandSpot(c,name) {
  const find=handSpots[name],p=c.landmarks;
  if(!find||p?.length!==21||!Number.isFinite(c.point?.x))return c;
  const tip=p[c.fingertip??8],q=find(p),x=c.point.x+q.x-tip.x,y=c.point.y+q.y-tip.y;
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

// Display only, for the same pages: between two camera readings the drawn hand and cursor travel along a curve from the
// last reading to the new one, so they move on every screen picture. The page is told each reading at once, so nothing
// it does waits for this; the picture itself is never more than one reading, or maxMs, behind.
export function createHandGlide({maxMs=70,quietMs=260}={}) {
  const tracks=new Map();
  const blend=(o,a,b,w)=>w[0]*a+w[1]*(a-o)+w[2]*b+w[3]*(b-a);
  function place(o,a,b,w) {
    if(!a||!b)return b;
    const q={...b};
    for(const k of ["x","y","z"])if(Number.isFinite(a[k])&&Number.isFinite(b[k]))q[k]=blend(Number.isFinite(o?.[k])?o[k]:a[k],a[k],b[k],w);
    return q;
  }
  const places=(o,a,b,w)=>a?.length&&a.length===b?.length?b.map((p,i)=>place(o?.[i],a[i],p,w)):b;
  function at(h) {
    const i=Math.ceil(h.at),b=h.list[i],a=h.list[i-1];
    if(!a||h.at>=i)return b.row;
    const o=h.list[i-2]??a,t=h.at-i+1,t2=t*t,t3=t2*t,w=[2*t3-3*t2+1,(t3-2*t2+t)*b.turn,3*t2-2*t3,t3-t2],row={...b.row};
    for(const k of ["point","visualPoint"])if(b.row[k])row[k]=place(o.row[k],a.row[k],b.row[k],w);
    for(const k of ["landmarks","joints"])if(b.row[k])row[k]=places(o.row[k],a.row[k],b.row[k],w);
    return row;
  }
  return {
    clear() { tracks.clear(); },
    get moving() { for(const h of tracks.values())if(h.at<h.list.length-1)return true;return false; },
    // rows: the hands of one reading. size: the screen, so a turn is measured in screen distance.
    reading(rows,wall,size) {
      for(const id of [...tracks.keys()])if(!rows.some(c=>c.pointerId===id))tracks.delete(id);
      for(const row of rows) {
        const h=tracks.get(row.pointerId),last=h?.list.at(-1),far=(p,q)=>Math.hypot((p.x-q.x)*size.width,(p.y-q.y)*size.height);
        if(!last||wall-last.wall>quietMs||wall<=last.wall){tracks.set(row.pointerId,{at:0,rate:0,wall,list:[{row,wall,step:0,gap:0,turn:0}]});continue;}
        h.at=Math.min(h.list.length-1,h.at+h.rate*Math.max(0,wall-h.wall)); // the picture drawn with this reading moves too
        const gap=Math.max(8,Math.min(maxMs,wall-last.wall)),step=far(row.point,last.row.point);
        h.list.push({row,wall,step,gap,turn:Math.min(1,gap/(last.gap||gap),step/(last.step||1))});
        h.rate=(h.list.length-1-h.at)/gap;h.wall=wall;
        while(h.list.length>5&&h.at>=2){h.list.shift();h.at--;}
      }
    },
    rows(wall) { return [...tracks.values()].map(h=>{h.at=Math.min(h.list.length-1,h.at+h.rate*Math.max(0,wall-h.wall));h.wall=wall;return at(h);}); }
  };
}
