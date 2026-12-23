// anatomy/ and range/ are the app itself, which the shell shows in a frame. Opened by their own address they go to the shell, so that
// everyone gets the app's start screen with its own loop, then Start camera, and the shared bar.
// They stay on their own page where the shell could open the wrong thing: a visitor from before this release still has the
// whiteboard's old copy, which knows no other app. offline.js replaces that copy, so the next visit goes to the shell.
// ?own always stays: for a check of the page by itself.
(() => {
  const name = location.pathname.split('/').at(-2);
  if (window.top !== window || new URLSearchParams(location.search).has('own')) return;
  const page = document.documentElement, stay = () => { page.style.visibility = ''; };
  const go = () => location.replace(`/whiteboard/?tester=${name}`);
  if (!navigator.serviceWorker) return go();
  page.style.visibility = 'hidden'; // until it is known, so that no half page flashes by
  const late = setTimeout(() => { settled = true; stay(); }, 1500); let settled = false;
  navigator.serviceWorker.getRegistration('/whiteboard/').then(copy => {
    if (settled) return;
    clearTimeout(late);
    if (copy && new URL(copy.scope).pathname === '/whiteboard/') stay(); else go();
  }, () => { clearTimeout(late); stay(); });
})();
