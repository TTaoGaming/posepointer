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
const localReceivers=[{"id": "anatomy", "label": "Hand anatomy", "detail": "Name every part", "icon": "bone-fill", "url": "../anatomy/index.html"}, {"id": "range", "label": "Hand range", "detail": "How far knuckles bend", "icon": "angle-fill", "url": "../range/index.html"}, {"id": "sculpt", "label": "3D sculpt", "detail": "Shape clay by hand", "icon": "hand-tap-fill", "url": "../sculpt/index.html"}];
// Each app's own picture for the start screen, by id: {gif,png,back,alt}. Filled in the same way.
export const startPictures={"excalidraw": {"gif": "../img/start/whiteboard.gif", "png": "../img/start/whiteboard.png", "back": "#fefefe", "alt": "An open hand turns to a point, draws a line, then opens to lift."}, "anatomy": {"gif": "../img/start/anatomy.gif", "png": "../img/start/anatomy.png", "back": "#0b1120", "alt": "Two hands open, point and close, first in natural colors, then in teaching colors."}, "sculpt": {"gif": "../img/start/sculpt.gif", "png": "../img/start/sculpt.png", "back": "#393939", "alt": "A drawn hand points and draws a line of clay across a head."}};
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
