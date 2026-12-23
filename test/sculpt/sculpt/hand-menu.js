// Big buttons a hand can hold still on, for SculptGL. It only calls SculptGL's own controls.
// No hand or finger math here: the shared PosePointer core sends ordinary pointer presses.
// Layout borrowed from Nomad Sculpt: clay fills the screen, one tool box, Undo along the bottom.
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
  let armed = 0, shown = false;
  const el = (tag, cls, parentEl = document.body) => {
    const e = document.createElement(tag);
    e.className = cls;
    parentEl.append(e);
    return e;
  };
  const button = (parentEl, cls, act, label, icon, run) => {
    const b = el('button', cls, parentEl);
    b.type = 'button'; b.dataset.act = act;
    if (icon) el('i', 'icon', b).style.setProperty('--icon', `url("icons/${icon}.svg")`);
    el('span', 'word', b).textContent = label;
    b.addEventListener('click', () => { run(b); paint(); });
    return b;
  };
  const chip = button(document.body, 'hand-chip', 'tools', 'Clay', 'hand-tap', () => open(tray.hidden));
  const undo = button(document.body, 'hand-undo', 'undo', 'Undo', 'arrow-u-up-left', () => app.getStateManager().undo());
  const tray = el('div', 'hand-tray'), main = el('div', 'page', tray), more = el('div', 'page', tray);
  // The camera window sits over the top right corner, so it steps aside while the tray is open.
  const open = on => {
    tray.hidden = !on; main.hidden = false; more.hidden = true;
    if (parent !== window) parent.document.documentElement.classList.toggle('sculpt-tray', on);
  };
  const grid = el('div', 'tools', main);
  for (const [n, label, icon] of TOOLS)
    button(grid, 'pick', 't' + n, label, icon, () => { app.getGui()._ctrlSculpting._ctrlSculpt.setValue(n); open(false); });
  const near = (list, v) => list.reduce((best, x, i) => Math.abs(x - v) < Math.abs(list[best] - v) ? i : best, 0);
  const step = (name, list, read, write) => {
    const row = el('div', 'step', main);
    const move = d => () => write(list[Math.min(list.length - 1, Math.max(0, near(list, read()) + d))]);
    button(row, 'minus', name + '-', '\u2212', null, move(-1));
    const show = el('div', 'level', row);
    el('span', 'word', show).textContent = name === 'size' ? 'Size' : 'Strength';
    const dots = el('div', 'dots', show);
    for (const _ of list) el('b', '', dots);
    button(row, 'plus', name + '+', '+', null, move(1));
    return () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i <= near(list, read())));
  };
  const sizeDots = step('size', SIZES, () => tool()._radius || 50,
    v => { tool()._radius = v; app.getPicking().updateLocalAndWorldRadius2(); });
  const powerDots = step('power', POWERS, () => tool()._intensity ?? 0.55, v => { if ('_intensity' in tool()) tool()._intensity = v; });
  const way = el('div', 'way', main);
  button(way, 'add', 'add', 'Add', null, () => { tool()._negative = false; });
  button(way, 'carve', 'carve', 'Carve', null, () => { tool()._negative = true; });
  button(main, 'wide', 'more', 'More', null, () => { main.hidden = true; more.hidden = false; });
  button(more, 'wide', 'back', 'Back', null, () => open(true));
  const RARE = {
    redo: ['Redo', () => app.getStateManager().redo()],
    fit: ['Centre', () => { frame(); open(false); }],
    mirror: ['Mirror', () => { sm._symmetry = !sm._symmetry; app.render(); }],
    new: ['Start over', b => {
      const word = b.querySelector('.word');
      if (Date.now() - armed < 4000) { armed = 0; app.clearScene(); app.addSphere(); head(); word.textContent = 'Start over'; open(false); app.render(); return; }
      armed = Date.now(); word.textContent = 'Again?';
      setTimeout(() => { word.textContent = 'Start over'; }, 4000);
    }],
    panels: ['All tools', () => { shown = !shown; panels(shown); document.body.classList.toggle('full', shown); open(false); }]
  };
  for (const id of cfg.more) if (RARE[id]) button(more, 'wide', id, RARE[id][0], null, RARE[id][1]);
  open(false);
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
    chip.querySelector('.word').textContent = now ? (carving ? 'Carve' : now[1]) : 'Tool';
    if (now) chip.querySelector('.icon').style.setProperty('--icon', `url("icons/${now[2]}.svg")`);
    way.hidden = n !== 0;
    sizeDots(); powerDots();
    for (const b of tray.querySelectorAll('button')) {
      const a = b.dataset.act;
      if (/^t\d/.test(a) || a === 'add' || a === 'carve' || a === 'mirror' || a === 'panels')
        b.setAttribute('aria-pressed', a === 't' + n || (a === 'carve' && carving) || (a === 'add' && !carving) ||
          (a === 'mirror' && !!sm._symmetry) || (a === 'panels' && shown));
    }
  }
  // While a hand presses on the clay, everything else gets out of the way. It comes back once the press has ended
  // and the hand has been open a moment.
  const page = parent !== window ? parent.document : null;
  const down = new Set();
  let back = 0;
  const hide = on => { document.body.classList.toggle('pressing', on); page?.documentElement.classList.toggle('sculpt-pressing', on); };
  addEventListener('pointerdown', e => {
    if (e.target.tagName !== 'CANVAS') return;
    clearTimeout(back); down.add(e.pointerId); open(false); hide(true);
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
      '#dock,#touch-picture{transition:opacity .2s}.sculpt-pressing #dock,.sculpt-pressing #touch-picture{opacity:' + cfg.fadedOpacity + '!important}' +
      '.sculpt-tray #touch-picture,.sculpt-tray .preview-handle{visibility:hidden!important}';
    page.head.append(look);
    const title = page.title;
    page.title = '3D sculpt | PosePointer';
    addEventListener('pagehide', () => { look.remove(); hide(false); open(false); page.title = title; });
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
