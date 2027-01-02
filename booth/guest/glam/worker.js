// Runs the looks beside the page, so that the page never stands still. Only ./look.js talks to it. A classic worker, because MediaPipe
// brings in its wasm with importScripts, which a module worker refuses. It holds the shots of one picture, until the next or "forget".
/* global self, performance, URL, createImageBitmap, OffscreenCanvas */
// Only this site can be asked from here: MediaPipe would send usage figures to Google otherwise, and a worker has no policy from the page.
(() => {
  const ask = self.fetch.bind(self);
  self.fetch = (what, how) => (new URL(what.url ?? what, self.location.href).origin === self.location.origin ? ask(what, how) : Promise.reject(new TypeError('Only this site can be asked from here')));
  for (const name of ['XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport']) Reflect.deleteProperty(self, name);
})();
let tools = null;
const held = new Map(); // number of a shot -> { canvas, found }: another look on the same shot needs no second search

const open = (files) => (tools ??= (async () => {
  const [{ glam }, { photoFinder }, vision] = await Promise.all([import('./glam.js'), import('./finder.js'), import(files.vision)]);
  const finder = await photoFinder({ vision, wasm: files.wasm, face: files.face, people: files.people });
  finder.warm();
  return { glam, finder };
})());

/** Finds the faces and people in a shot, once. `picture` is missing if this worker has had the shot already. */
const seen = (finder, { id, picture }, ms) => {
  if (picture && !held.has(id)) {
    const canvas = new OffscreenCanvas(picture.width, picture.height);
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(picture, 0, 0);
    held.set(id, { canvas, found: finder.find(canvas, performance.now() + ms) });
  }
  picture?.close();
  if (!held.has(id)) throw new Error('that shot was forgotten');
  return held.get(id);
};
const SEE_MS = 3000; // a shot of a strip is searched while the next one's count runs
const jobs = {
  open: async ({ files }) => { await open(files); return []; },
  see: async ({ files, shots }) => { const { finder } = await open(files); for (const shot of shots) seen(finder, shot, SEE_MS); return []; },
  forget: async () => { held.clear(); return []; },
  make: async ({ files, shots, how, end }) => {
    const { glam, finder } = await open(files), wanted = new Set(shots.map(({ id }) => id)), made = [];
    for (const id of held.keys()) if (!wanted.has(id)) held.delete(id);
    let left = shots.length;
    for (const shot of shots) {
      const { canvas, found } = seen(finder, shot, (end - Date.now()) / left--);
      made.push(await createImageBitmap(glam(canvas, { ...how, ...found, backdrop: found.person ? how.backdrop : null })));
    }
    return made;
  },
};
self.onmessage = async ({ data }) => {
  try { const made = await jobs[data.job](data); self.postMessage({ job: data.number, made }, made); } catch (error) { self.postMessage({ job: data.number, wrong: String(error?.message ?? error) }); }
};
