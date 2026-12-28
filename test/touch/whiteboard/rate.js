// Small readout of camera pictures read per second, at the left edge so it covers no control.
(() => {
  let count = 0;
  globalThis.__ppReading = () => { count++; };
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:0;top:50%;z-index:2147483647;pointer-events:none;background:#111a;color:#fff;font:11px/1.6 system-ui;padding:1px 5px;border-radius:0 6px 6px 0';
  box.hidden = true; document.body.appendChild(box);
  setInterval(() => { if (count) box.hidden = false; box.textContent = count + '/s'; count = 0; }, 1000);
})();
