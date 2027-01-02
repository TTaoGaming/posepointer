// What a booth calls: the shots of one picture go in, the same number of shots come out, in the look or, if that fails or takes too long,
// just as they were. So a look can never cost a guest the picture. Nothing is loaded until a look is asked for (or open() is called).
//   const looks = glamLooks({ files });                                         once
//   looks.open();                                                               early, on the first screen: the models are 20 MB
//   looks.see(shot);                                                            as each shot is taken: a strip is searched during its counts
//   const { shots: dressed, why } = await looks.make(shots, { style: 'gold' });  why: null, or why these are the plain shots
//   looks.forget();                                                             when the guest leaves or retakes
/* global Worker, createImageBitmap, OffscreenCanvas, URL, clearTimeout, setTimeout, document */

/** For the whole picture, a strip's four shots and the first loading included. The touch booth gives up on a picture after 15 s. */
export const LIMIT = 9000;

/** `files`: addresses of { vision: vision_bundle.mjs, wasm: its folder, face: face_landmarker.task, people: selfie_multiclass_256x256.tflite }.
 *  Style null or 'none' gives the plain shots at once, and starts nothing. */
export function glamLooks({ files, limit = LIMIT }) {
  const full = Object.fromEntries(Object.entries(files).map(([name, path]) => [name, new URL(path, document.baseURI).href])); // (the worker lies in another folder)
  const waiting = new Map(), ids = new WeakMap();
  let worker = null, number = 0, sent = new Set(); // sent: the shots this worker has
  const stop = (why) => { worker?.terminate(); worker = null; sent = new Set(); for (const { no } of waiting.values()) no(new Error(why)); waiting.clear(); };
  const ask = (job, rest = {}, moved = []) => new Promise((yes, no) => {
    if (!worker) {
      const mine = worker = new Worker(new URL('./worker.js', import.meta.url));
      mine.onmessage = ({ data }) => { const one = waiting.get(data.job); waiting.delete(data.job); if (data.wrong) one?.no(new Error(data.wrong)); else one?.yes(data.made); };
      mine.onerror = (event) => { event.preventDefault(); if (worker === mine) stop(event.message || 'the worker did not start'); };
    }
    waiting.set(number, { yes, no });
    worker.postMessage({ job, number, files: full, ...rest }, moved);
    number++;
  });
  const named = (shot) => { if (!ids.has(shot)) ids.set(shot, number++); return ids.get(shot); };
  /** The shots as a worker gets them: a copy of each, or only its number if it has been sent before. */
  const copied = (shots) => Promise.all(shots.map(async (shot) => {
    const id = named(shot);
    if (sent.has(id)) return { id };
    sent.add(id);
    return { id, picture: await createImageBitmap(shot) };
  }));
  const pictures = (shots) => shots.flatMap(({ picture }) => picture ?? []);
  let last = Promise.resolve(); // so that what was asked first is sent first
  const send = (job, shots, rest) => {
    const go = last.then(async () => { const copies = await copied(shots); return { answer: ask(job, { shots: copies, ...rest }, pictures(copies)) }; });
    last = go.catch(() => {});
    return go.then(({ answer }) => answer);
  };
  return {
    see(shot) { send('see', [shot]).catch(() => {}); },
    open: () => ask('open').then(() => true, () => { stop('not loaded'); return false; }),
    async make(shots, { style = null, tone = 'color', strength = 'medium', backdrop = null } = {}) {
      if (!style || style === 'none') return { shots, why: null };
      let late;
      try {
        const made = await Promise.race([send('make', shots, { how: { style, tone, strength, backdrop }, end: Date.now() + 0.85 * limit }), new Promise((_, no) => { late = setTimeout(() => no(new Error(`not there after ${limit} ms`)), limit); })]);
        return { why: null, shots: made.map((picture) => { const canvas = new OffscreenCanvas(picture.width, picture.height); canvas.getContext('2d').drawImage(picture, 0, 0); picture.close(); return canvas; }) };
      } catch (error) {
        stop('stopped'); // what hangs or has failed is not asked again; the next picture starts a new one
        return { shots, why: error.message };
      } finally { clearTimeout(late); }
    },
    forget() { last = last.then(() => { sent = new Set(); if (worker) ask('forget').catch(() => {}); }); },
    close: () => stop('closed'),
  };
}
