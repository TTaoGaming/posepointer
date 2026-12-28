const base = new URL('./', import.meta.url);
const status = document.getElementById('pwa-status');
if (window.isSecureContext && 'serviceWorker' in navigator && status) {
  const workerURL = new URL('sw.js', base);
  const show = value => { status.textContent = value; };
  function ask() {
    const controller = navigator.serviceWorker.controller;
    if (controller?.scriptURL === workerURL.href) controller.postMessage('posepointer-offline-status');
  }
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.source !== navigator.serviceWorker.controller || event.source?.scriptURL !== workerURL.href) return;
    if (event.data?.type === 'posepointer-offline-status') show(event.data.ready ? 'Offline files ready' : 'Offline files are not ready');
  });
  navigator.serviceWorker.addEventListener('controllerchange', ask);
  navigator.serviceWorker.register(workerURL, {scope:base.href, updateViaCache:'none'}).then(reg => {
    const watch = w => w?.addEventListener('statechange', () => {
      if (w.state === 'redundant' && !reg.active) show('Offline files are not ready');
      if (w.state === 'activated' && !navigator.serviceWorker.controller) show('Reload to check offline files');
      ask();
    });
    watch(reg.installing);
    reg.addEventListener('updatefound', () => watch(reg.installing));
    if (!navigator.serviceWorker.controller) show(reg.active ? 'Reload to check offline files' : 'Preparing offline files');
    ask();
  }).catch(() => show('Offline files are not ready'));
} else if (status) status.textContent = 'Offline preparation is unavailable here';
