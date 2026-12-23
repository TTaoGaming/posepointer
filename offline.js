// Every app loads this. It has the browser keep the whole site for use without a network (sw.js), and says so once that is true.
const root = new URL('./', import.meta.url), workers = navigator.serviceWorker;
async function keep() {
  const all = await workers.register(new URL('sw.js', root), {scope: root.pathname, updateViaCache: 'none'});
  const ready = async () => {
    if (!all.active) return;
    const status = document.getElementById('pwa-status'); if (status) status.textContent = 'Works offline';
    document.documentElement.dataset.offline = 'ready';
    // The whiteboard once had a worker of its own. With this one ready it is not needed any more.
    const own = (await workers.getRegistrations()).find(r => r.scope === new URL('whiteboard/', root).href);
    if (own) await own.unregister(); else if (!all.waiting && !all.installing) all.active.postMessage('posepointer-tidy');
  };
  const watch = w => w?.addEventListener('statechange', () => { if (w.state === 'activated') ready(); });
  watch(all.installing); all.addEventListener('updatefound', () => watch(all.installing));
  await ready();
}
// Not for an app inside another page, which has this already, and not for someone who has asked their browser to save data.
if (window.top === window && isSecureContext && workers && !navigator.connection?.saveData) {
  const go = () => keep().catch(error => console.warn('Not kept for offline use:', error));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, {once: true});
}
