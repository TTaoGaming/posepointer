// Big buttons a hand can hold still on, for SculptGL. It only calls SculptGL's own controls.
// No hand or finger math here: the shared PosePointer core sends ordinary pointer presses.
// Layout borrowed from Nomad Sculpt: clay fills the screen and one tool box. The one button sits at the top,
// because a hand's fingertip can't be seen low in the camera picture while the rest of the hand is under it.
addEventListener('load', async () => {
  const app = window.sculptApp;
  if (!app) return;
  // Sizes, colours, tools and timings all come from the one settings file of the page around this app.
  const cfg = (await (await fetch('../whiteboard/shell-look.json')).json()).appSettings.sculpt;
  const fit = () => {
    const use = { ...cfg.css, ...(innerHeight <= 640 ? cfg.cssShort : {}), ...(innerWidth >= 1600 ? cfg.cssBig : {}) };
    for (const [k, v] of Object.entries(use)) document.documentElement.style.setProperty('--' + k, v);
  };
  fit(); addEventListener('resize', fit);
  const sm = app.getSculptManager(), tool = () => sm.getCurrentTool();
  const panels = on => { app.getGui()._guiMain.setVisibility(on); app.onCanvasResize(); app.render(); };
  // SculptGL's tool numbers: 0 brush, 1 inflate, 3 smooth, 4 flatten, 6 crease, 9 move
  const TOOLS = cfg.tools.map(t => [t.n, t.label, t.icon]), SIZES = cfg.sizes, POWERS = cfg.strengths;
  let armed = 0, shown = false, at = 'main';
  const page = parent !== window ? parent.document : null;
  const el = (tag, cls, parentEl = document.body) => {
    const e = document.createElement(tag);
    e.className = cls;
    parentEl.append(e);
    return e;
  };
  const button = (parentEl, cls, act, label, icon, run) => {
    const b = el('button', cls, parentEl);
    b.type = 'button'; b.dataset.act = act;
    el('i', 'icon', b).style.setProperty('--icon', `url("icons/${icon}.svg")`);
    el('span', 'word', b).textContent = label;
    if (act === 'menu') el('span', 'now', b);
    b.addEventListener('click', () => { run(b); paint(); });
    return b;
  };
  // One button on the screen: Menu. Everything else is inside it.
  const chip = button(document.body, 'hand-chip', 'menu', 'Menu', 'list', () => open(tray.hidden ? 'main' : null));
  const tray = el('div', 'hand-tray');
  // The camera window can sit over the menu, so it steps aside while the menu is open.
  const open = name => {
    tray.hidden = !name; if (name) at = name;
    if (name) page?.documentElement.classList.remove('sculpt-shared');
    for (const p of tray.children) p.hidden = p.dataset.page !== at;
    page?.documentElement.classList.toggle('sculpt-tray', !!name);
  };
  const near = (list, v) => list.reduce((best, x, i) => Math.abs(x - v) < Math.abs(list[best] - v) ? i : best, 0);
  const move = (list, read, write, d) => write(list[Math.min(list.length - 1, Math.max(0, near(list, read()) + d))]);
  const size = d => move(SIZES, () => tool()._radius || 50, v => { tool()._radius = v; app.getPicking().updateLocalAndWorldRadius2(); }, d);
  const power = d => move(POWERS, () => tool()._intensity ?? 0.55, v => { if ('_intensity' in tool()) tool()._intensity = v; }, d);
  // Every thing a menu page can list. The settings file says which go on which page, and in what order.
  const ITEMS = {
    undo: ['Undo', 'arrow-u-up-left', () => app.getStateManager().undo()],
    redo: ['Redo', 'arrow-u-up-right', () => app.getStateManager().redo()],
    brush: ['Brush', 'sliders-horizontal', () => open('brush')],
    more: ['More', 'dots-three', () => open('more')],
    close: ['Close', 'x', () => open(null)],
    back: ['Back', 'arrow-left', () => open('main')],
    bigger: ['Bigger', 'plus-circle', () => size(1)],
    smaller: ['Smaller', 'minus-circle', () => size(-1)],
    harder: ['Harder', 'plus', () => power(1)],
    softer: ['Softer', 'minus', () => power(-1)],
    add: ['Add', 'plus', () => { tool()._negative = false; }],
    carve: ['Carve', 'minus', () => { tool()._negative = true; }],
    fit: ['Centre', 'crosshair', () => { frame(); open(null); }],
    mirror: ['Mirror', 'flip-horizontal', () => { sm._symmetry = !sm._symmetry; app.render(); }],
    new: ['Start over', 'trash', b => {
      const word = b.querySelector('.word');
      if (Date.now() - armed < 4000) { armed = 0; app.clearScene(); app.addSphere(); head(); word.textContent = 'Start over'; open(null); app.render(); return; }
      armed = Date.now(); word.textContent = 'Again?';
      setTimeout(() => { word.textContent = 'Start over'; }, 4000);
    }],
    panels: ['All tools', 'wrench', () => { shown = !shown; panels(shown); document.body.classList.toggle('full', shown); open(null); }],
    // The camera and view settings belong to the whiteboard around this app. This brings its bar up to where a hand
    // can reach it; the person presses its Menu themselves.
    settings: ['Camera', 'gear', () => { open(null); page?.documentElement.classList.add('sculpt-shared'); }]
  };
  TOOLS.forEach(([n, label, icon]) => {
    ITEMS['t' + n] = [label, icon, () => { app.getGui()._ctrlSculpting._ctrlSculpt.setValue(n); open(null); }];
  });
  for (const [name, ids] of Object.entries(cfg.pages)) {
    const p = el('div', 'page', tray);
    p.dataset.page = name;
    for (const id of name === 'main' ? [...TOOLS.map(t => 't' + t[0]), ...ids] : ids)
      if (ITEMS[id]) button(p, 'item', id, ITEMS[id][0], ITEMS[id][1], ITEMS[id][2]);
  }
  open(null);
  // Start from a plain head on a neck, not a bare ball, so the first stroke looks like something.
  function head() {
    const mesh = app.getMesh(), v = mesh.getVertices(), n = mesh.getNbVertices() * 3;
    let R = 0;
    for (let i = 0; i < n; i += 3) R = Math.max(R, Math.hypot(v[i], v[i + 1], v[i + 2]));
    const spot = (x, y, z, a, b, c, w) => Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / (w * w));
    for (let i = 0; i < n; i += 3) {
      let x = v[i] / R, y = v[i + 1] / R, z = v[i + 2] / R;
      const eyes = spot(x, y, z, .34, .16, .92, .16) + spot(x, y, z, -.34, .16, .92, .16);
      const nose = spot(x, y, z, 0, -.1, .99, .14), jaw = Math.max(0, -y) ** 2;
      const neck = Math.min(1, Math.max(0, (-y - .72) / .2)), out = Math.hypot(x, z) || 1e-6;
      const k = 1 - .09 * eyes + .17 * nose;
      x *= k * (.9 - .16 * jaw); y *= k * 1.08; z *= k * (.92 - .06 * jaw);
      if (neck) {
        const wide = Math.hypot(x, z) || 1e-6, to = Math.max(wide, .42 * Math.min(1, out / .35));
        x *= 1 + neck * (to / wide - 1); z *= 1 + neck * (to / wide - 1); y -= .42 * neck;
      }
      v[i] = x * R; v[i + 1] = y * R; v[i + 2] = z * R;
    }
    mesh.updateGeometry(); mesh.updateGeometryBuffers();
    frame();
  }
  // Centre the clay and bring it close: a tall screen has room for a much bigger head than SculptGL's own framing.
  function frame() {
    app.resetCameraMeshes();
    const c = app.getCamera();
    c._trans[2] *= innerHeight > innerWidth ? cfg.zoomTall : cfg.zoomWide;
    c.updateView(); app.render();
  }
  function paint() {
    const n = sm.getToolIndex(), now = TOOLS.find(t => t[0] === n), carving = n === 0 && !!tool()._negative;
    chip.querySelector('.now').textContent = now ? (carving ? 'Carve' : now[1]) : '';
    for (const b of tray.querySelectorAll('button')) {
      const a = b.dataset.act;
      if (a === 'add' || a === 'carve') b.hidden = n !== 0;
      if (/^t\d/.test(a) || a === 'add' || a === 'carve' || a === 'mirror' || a === 'panels')
        b.setAttribute('aria-pressed', a === 't' + n || (a === 'carve' && carving) || (a === 'add' && !carving) ||
          (a === 'mirror' && !!sm._symmetry) || (a === 'panels' && shown));
    }
  }
  // While a hand presses on the clay, everything else gets out of the way. It comes back once the press has ended
  // and the hand has been open a moment.
  const down = new Set();
  let back = 0;
  const hide = on => { document.body.classList.toggle('pressing', on); page?.documentElement.classList.toggle('sculpt-pressing', on); };
  addEventListener('pointerdown', e => {
    if (e.target.tagName !== 'CANVAS') return;
    clearTimeout(back); down.add(e.pointerId); open(null); page?.documentElement.classList.remove('sculpt-shared'); hide(true);
  }, true);
  for (const type of ['pointerup', 'pointercancel'])
    addEventListener(type, e => {
      if (down.delete(e.pointerId) && !down.size) { clearTimeout(back); back = setTimeout(() => hide(false), cfg.comeBackMs); }
    }, true);
  // The drawn hand is faint here so the clay shows through it, and the strip under the hand bar is the app's own dark.
  // Both are looks only, on the page around this one, and are taken back off when this app closes.
  if (page) {
    const look = page.createElement('style');
    look.textContent = `[data-touch-scene]{opacity:${cfg.handOpacity}}` + 'html,body{background:#393939!important}' +
      'html:not(.sculpt-shared) #pill{visibility:hidden!important}.sculpt-shared #pill{translate:0 ' + cfg.sharedBarLift + '}' +
      '#touch-picture{transition:opacity .2s}.sculpt-pressing #touch-picture{opacity:' + cfg.fadedOpacity + '!important}' +
      '.sculpt-tray #touch-picture,.sculpt-tray .preview-handle{visibility:hidden!important}';
    page.head.append(look);
    const title = page.title;
    page.title = '3D sculpt | PosePointer';
    addEventListener('pagehide', () => { look.remove(); hide(false); open(null); page.title = title; });
  }
  // SculptGL's own buttons that send the model to another company's site are taken out.
  function noUploads() {
    const gui = app.getGui();
    gui.exportSketchfab = gui.exportSculpteo = gui.exportMaterialise = () => {};
    for (const el of document.querySelectorAll('li, button, label'))
      if (/sketchfab|sculpteo|materialise|print it/i.test(el.textContent) && !el.querySelector('li')) (el.closest('li') || el).remove();
  }
  setTimeout(() => { noUploads(); panels(false); app._showGrid = cfg.floorGrid; app._mouseX = app._mouseY = -1000; head(); paint(); }, 0);
});
