// P5-R8: receiver-only adapter. No query parameter registers a receiver.
// What an app needs from the shell is written in its own row of apps.json, never looked up here by its name:
//   controls      which list of pressable controls it has ("drawing-editor" below). Without it: any ordinary button.
//   avoid         more places the bar and the camera window keep clear of.
//   drawing       {canvas, pencil, ready}: where it draws, what shows its pencil is picked, what shows it is ready.
//   twoHandPinch  two presses at once are its own zoom, so they arrive one after the other.
//   carryStroke   a line goes on when the hand vanishes for a moment.
//   wholeScreen, ownBackground, cameraView ("settings" or, without it, the small window), startTitle, previewLayout, positions.
const rows=new Map(), rowOf=id=>rows.get(id)??{};
const editor=id=>rowOf(id).controls==="drawing-editor";
/** The app that opens when none is asked for: the first row not marked "more". Set when the app list is read. */
export let primaryReceiver;
export const receiverPositions={};
const genericControls='button,[role="button"],label,input,select,summary,a[href],[data-tab]';
export const observedControls = id => editor(id) ? stockControlSelector : genericControls;
export const avoidedControls = id => editor(id) ? receiverAvoidance :
  [rowOf(id).avoid,genericControls].filter(Boolean).join(",");
export const previewClass = id => rowOf(id).previewLayout ?? "normal";
// The site's own touch pages, filled in by site/build.py and empty in the plain whiteboard.
// Each is {id,label,detail,url}. Only a page of this same site is valid.
const localReceivers=[];
// Each app's own picture for the start screen, by id: {gif,png,back,alt}. Filled in the same way.
export const startPictures={"fluid": {"gif": "img/start/fluid.gif", "png": "img/start/fluid.png", "back": "#081932", "alt": "A hand sweeps across the screen and bright color flows behind it."}};
const localPage=/^(?:\.\.\/)?[\w-]+\/index\.html$/;
export const selectPad=(doc,selector)=>doc?.querySelector(selector);
// Every app is a row in apps.json; the site build adds its own rows. A row is all an app needs: {id,label,detail,url,icon}.
// A row that can't open stops the page with its name and the reason. No other app ever opens in its place.
export function readReceivers(apps,refuseReceiver) {
  const testers=new Map(), urls=new Set(), list=[...Array.isArray(apps)?apps:[],...localReceivers];
  const own=path=>/^apps\/[\w.+-]+(?:\/[\w.+-]+)*\.html$/.test(path)&&!path.split("/").includes("..");
  const refuse=(row,why)=>refuseReceiver(`The app "${typeof row?.id==="string"?row.id:"without a name"}" can't open: ${why}`);
  for(const r of [...list.filter(r=>!r?.more),...list.filter(r=>r?.more)]) {
    if(!r||typeof r.id!=="string"||!/^[a-z][a-z0-9_-]*$/.test(r.id))refuse(r,"its id must be small letters, numbers, - or _.");
    if(testers.has(r.id))refuse(r,"it is in the app list twice.");
    if(typeof r.label!=="string"||!r.label.trim())refuse(r,"it has no label.");
    if(typeof r.url!=="string"||!(localPage.test(r.url)||own(r.url)))refuse(r,"its address must be a page of this site, such as ../my-app/index.html or apps/my-app/index.html.");
    if(urls.has(r.url))refuse(r,"another app already uses its page.");
    if(r.mouseTab||r.input!==void 0&&r.input!=="touch")refuse(r,"it is not a touch app.");
    if(r.controls!==void 0&&r.controls!=="drawing-editor")refuse(r,`"${r.controls}" is not a list of controls this page knows.`);
    urls.add(r.url);testers.set(r.id,r);rows.set(r.id,r);
    if(r.positions)receiverPositions[r.id]=r.positions;
  }
  primaryReceiver=[...testers.values()].find(r=>!r.more)?.id;
  if(!primaryReceiver)refuseReceiver("The app list is empty.");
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
    if (!editor(cfg.tester)) return intro.hidden ? pageControl(boardHit(hit,iframe,x,y)) : null;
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
// The camera view on the site's own pages. One part for every page, with no code of its own in any page:
// the small window finds a spot clear of every control and every line of text, the full view goes behind the page,
// and the choice is remembered on this device. A page may mark a drawn reading with data-keep-clear.
const viewKey='posepointer.view.v1', pageViews=['mirror','pip','none'];
function savedViews() { try { return JSON.parse(localStorage.getItem(viewKey)||'{}'); } catch { return {}; } }
export function recallView(app, fallback) {
  const saved=savedViews()[app];
  return pageViews.includes(saved) ? saved : rowOf(app).cameraView==='settings' ? fallback : 'pip';
}
export function rememberView(app, view) {
  try { localStorage.setItem(viewKey, JSON.stringify({...savedViews(), [app]:view})); } catch {}
}
export function seeThroughPage(frame, app, view) {
  const doc=frame.contentDocument, on=!rowOf(app).ownBackground && view==='mirror';
  frame.style.colorScheme=on ? 'dark' : '';
  if(!doc?.head)return;
  let style=doc.getElementById('camera-behind');
  if(on && !style) {
    style=doc.createElement('style'); style.id='camera-behind';
    style.textContent='html,body{background:transparent!important}';
    doc.head.append(style);
  } else if(!on) style?.remove();
}
const kept='button,a[href],input,select,textarea,summary,label,meter,progress,img,[role="button"],[data-keep-clear]';
function keepClear(frame3) {
  const bounds=frame3.getBoundingClientRect(), doc=frame3.contentDocument, view=doc?.defaultView, boxes=[];
  if(!doc?.body||!view||!bounds.width||!bounds.height)return boxes;
  const sx=bounds.width/Math.max(1,view.innerWidth), sy=bounds.height/Math.max(1,view.innerHeight);
  const add=r=>{
    const left=Math.max(0,r.left*sx), top=Math.max(0,r.top*sy), right=Math.min(bounds.width,r.right*sx), bottom=Math.min(bounds.height,r.bottom*sy);
    if(right-left>1&&bottom-top>1)boxes.push({left:bounds.x+left,top:bounds.y+top,right:bounds.x+right,bottom:bounds.y+bottom});
  };
  const range=doc.createRange();
  for(const el of doc.body.querySelectorAll('*')) {
    if(!el.checkVisibility?.({opacityProperty:true,visibilityProperty:true}))continue;
    if(el.matches(kept))add(el.getBoundingClientRect());
    else for(const node of el.childNodes) if(node.nodeType===3&&node.textContent.trim()) { range.selectNodeContents(node); add(range.getBoundingClientRect()); }
  }
  return boxes;
}
export function stockControlBoxes(frame3, app) {
  const bounds = frame3.getBoundingClientRect(), doc = frame3.contentDocument, view = doc?.defaultView;
  if (!doc || !view || !bounds.width || !bounds.height) return { known: false, boxes: [] };
  // Other pages may put a button anywhere. The bar can be dragged, and the page is lifted clear of it.
  if (!editor(app)) return { known: true, boxes: [], keep: keepClear(frame3) };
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

// For a page whose row says "hand":"move": every tracked hand, whatever its shape, moves over the page like a mouse
// with no button down. Nothing here presses; holding still on a real button does that, in the shell's own hold clock.
// The camera often loses a moving hand for a few readings. Until quietMs (shell-look.json "handGapMs") has passed the hand counts as
// still there: its last place is told again, so the page goes on with the same pointer and the first move after the gap is one
// straight line. Such a move has detail 1 (a real one has 0), so a page can tell where a hand is from where it was. A new number
// may be another hand, so it never ends the missing one. width and height are the length of the hand's palm across and down the page,
// steady and with its tilt taken out: a movement divided by them is the same near the camera and far from it. 1 until it is known.
// Meanwhile it is over the page but over nothing on it, so no button takes a lost hand for one that holds still.
export function createHandMoves(frame,now=()=>performance.now(),quietMs=250) {
  const hands=new Map();
  let quiet=0;
  const chain=e=>{const all=[];for(;e;e=e.parentElement)all.push(e);return all;};
  function tell(h,type,target,bubbles,related=null,detail=0) {
    if(!target?.isConnected)return;
    const view=target.ownerDocument.defaultView;
    if(view)target.dispatchEvent(new view.PointerEvent(type,{bubbles,cancelable:bubbles,composed:true,view,pointerId:h.pointerId,pointerType:"mouse",
      isPrimary:h.primary,clientX:h.x,clientY:h.y,button:-1,buttons:0,pressure:0,relatedTarget:related,detail,
      ...(h.palm&&{width:h.palm.x*view.innerWidth/h.wide,height:h.palm.y*view.innerHeight/h.tall})}));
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
        h.x=x;h.y=y;h.seen=t;h.palm=p.palm;h.wide=box.width;h.tall=box.height;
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
const handSpots={fingertip:null,middle:p=>p[12],knuckle:p=>p[5],wrist:p=>p[0],center:p=>mean([0,5,9,13,17].map(i=>p[i])),ray:p=>({x:p[9].x+(p[9].x-p[0].x)*1.2,y:p[9].y+(p[9].y-p[0].y)*1.2})};
const mean=a=>({x:a.reduce((n,q)=>n+q.x,0)/a.length,y:a.reduce((n,q)=>n+q.y,0)/a.length});
const clamp01=v=>Math.min(1,Math.max(0,v));
export const isHandSpot=name=>Object.hasOwn(handSpots,name);
// room: how far the camera's picture reaches past the screen's edges, in parts of the screen. A spot out there is still seen, so it rests on
// the edge like a fingertip does. Without it a leading wrist would be lost in the lower corners, where the picture ends just below it.
// A cursor moved to that spot. The hand's own fingertip and landmarks are measured in the same way, so the difference between them carries over.
export function atHandSpot(c,name,room) {
  const find=handSpots[name],p=c.landmarks;
  if(!find||p?.length!==21||!Number.isFinite(c.point?.x))return c;
  const tip=p[c.fingertip??8],q=find(p),at=k=>{
    // Past the used part of the picture a fingertip rests on the screen's edge; the rest of the hand has not stopped there.
    const v=c.point[k],from=v>=0&&v<=1?clamp01(tip[k]):tip[k],to=v+q[k]-from;
    return v>=0&&v<=1&&from!==tip[k]?clamp01(to):to;
  },seen=(k,v)=>room&&v>=-room[k][0]&&v<=1+room[k][1]?clamp01(v):v,x=seen("x",at("x")),y=seen("y",at("y"));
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
