// Big buttons a hand can hold still on, for SculptGL. It only calls SculptGL's own controls.
// No hand or finger math here: the shared PosePointer core sends ordinary pointer presses.
addEventListener('load', () => {
  const app = window.sculptApp;
  if (!app) return;
  const sm = app.getSculptManager(), tool = () => sm.getCurrentTool();
  const panels = on => { app.getGui()._guiMain.setVisibility(on); app.onCanvasResize(); app.render(); };
  const bar = (side, rows) => {
    const el = document.createElement('div');
    el.className = 'hand-bar ' + side;
    for (const [id, label, act] of rows) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.act = id; b.textContent = label;
      b.addEventListener('click', () => { act(b); paint(); });
      el.append(b);
    }
    document.body.append(el);
    return el;
  };
  const pick = n => () => app.getGui()._ctrlSculpting._ctrlSculpt.setValue(n);
  const size = f => () => {
    tool()._radius = Math.round(Math.min(200, Math.max(10, (tool()._radius || 50) * f)));
    app.getPicking().updateLocalAndWorldRadius2();
  };
  const power = d => () => { if ('_intensity' in tool()) tool()._intensity = Math.min(1, Math.max(0.05, tool()._intensity + d)); };
  let armed = 0, shown = false;
  // SculptGL's tool numbers: 0 brush, 1 inflate, 3 smooth, 4 flatten, 6 crease, 9 move
  bar('left', [
    ['t0', 'Clay', pick(0)], ['t9', 'Pull', pick(9)], ['t3', 'Smooth', pick(3)],
    ['t1', 'Puff', pick(1)], ['t4', 'Flat', pick(4)], ['t6', 'Line', pick(6)]]);
  bar('right', [
    ['bigger', 'Bigger', size(1.4)], ['smaller', 'Smaller', size(1 / 1.4)],
    ['stronger', 'Harder', power(0.15)], ['softer', 'Softer', power(-0.15)],
    ['carve', 'Carve', () => { if ('_negative' in tool()) tool()._negative = !tool()._negative; }],
    ['mirror', 'Mirror', () => { sm._symmetry = !sm._symmetry; app.render(); }],
    ['undo', 'Undo', () => app.getStateManager().undo()],
    ['redo', 'Redo', () => app.getStateManager().redo()],
    ['fit', 'Centre', () => app.resetCameraMeshes()],
    ['new', 'Start over', b => {
      if (Date.now() - armed < 4000) { armed = 0; app.clearScene(); app.addSphere(); head(); b.textContent = 'Start over'; app.render(); return; }
      armed = Date.now(); b.textContent = 'Again?';
      setTimeout(() => { b.textContent = 'Start over'; }, 4000);
    }],
    ['panels', 'All tools', () => { shown = !shown; panels(shown); document.body.classList.toggle('full', shown); }]]);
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
    app.resetCameraMeshes();
  }
  function paint() {
    for (const b of document.querySelectorAll('.hand-bar button')) {
      const a = b.dataset.act;
      const on = a === 't' + sm.getToolIndex() || (a === 'carve' && !!tool()._negative) ||
        (a === 'mirror' && sm._symmetry) || (a === 'panels' && shown);
      b.setAttribute('aria-pressed', on);
    }
  }
  // The drawn hand is faint here so the clay shows through it, and the strip under the hand bar is the app's own dark.
  // Both are looks only, on the page around this one, and are taken back off when this app closes.
  if (parent !== window) {
    const look = parent.document.createElement('style');
    look.textContent = '[data-touch-scene]{opacity:.3}html,body{background:#393939!important}';
    parent.document.head.append(look);
    addEventListener('pagehide', () => look.remove());
  }
  // SculptGL's own buttons that send the model to another company's site are taken out.
  function noUploads() {
    const gui = app.getGui();
    gui.exportSketchfab = gui.exportSculpteo = gui.exportMaterialise = () => {};
    for (const el of document.querySelectorAll('li, button, label'))
      if (/sketchfab|sculpteo|materialise|print it/i.test(el.textContent) && !el.querySelector('li')) (el.closest('li') || el).remove();
  }
  setTimeout(() => { noUploads(); panels(false); head(); paint(); }, 0);
});
