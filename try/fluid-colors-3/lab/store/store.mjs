// @ts-check
// The one place where every app keeps things on this device. Nothing here sends anything.
// store.json lists what each app may keep, field by field. Anything that is not listed is refused, so a hand point, a picture
// or a video can't be kept by mistake: there is no field for one. A new kind of record is a new entry there.
// Drawings stay where the whiteboard keeps them (site/board-mount.js); "export everything" and "delete my data" cover them too.
// Times are kept in UTC (…Z). local(time) shows one in the reader's own time zone.
const DB = 'posepointer', RECORDS = 'records', BOARD = 'posepointer.board', V = 1;

/** @typedef {{app: string, kind: string, id: string, v: number, savedAt: string, [field: string]: any}} Saved */
/** @typedef {{limits: {text: number, list: number}, kinds: Record<string, Record<string, any>>, settings: Record<string, string|number|boolean>}} Rules */

const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
/** A clean copy with only the listed fields, or an error that names the field. @param {any} value @param {any} shape @param {string} at @param {Rules['limits']} limits @returns {any} */
export function fit(value, shape, at, limits) {
  /** @param {string} why @returns {never} */
  const no = why => { throw new TypeError(`${at} ${why}, so nothing was saved`); };
  if (Array.isArray(shape)) {
    if (!Array.isArray(value)) no('must be a list');
    if (value.length > limits.list) no(`has more than ${limits.list} entries`);
    return value.map((/** @type {any} */ v, /** @type {number} */ i) => fit(v, shape[0], `${at}[${i}]`, limits));
  }
  if (typeof shape === 'object') {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) no('must be a record');
    for (const k of Object.keys(value)) if (!Object.hasOwn(shape, k) || k[0] === '_') no(`has a field that may not be kept: ${k}`);
    return Object.fromEntries(Object.entries(shape).filter(([k]) => k[0] !== '_').map(([k, s]) => [k, fit(value[k], s, `${at}.${k}`, limits)]));
  }
  if (shape.endsWith('?')) { if (value === null || value === undefined) return null; shape = shape.slice(0, -1); }
  if (shape === 'number') return Number.isFinite(value) ? value : no('must be a number');
  if (shape === 'flag') return typeof value === 'boolean' ? value : no('must be true or false');
  if (typeof value !== 'string') no('must be text');
  if (shape === 'time') return TIME.test(value) && !Number.isNaN(Date.parse(value)) ? value : no('must be a UTC time such as 2026-12-23T19:05:02Z');
  if (value.length > limits.text) no(`is longer than ${limits.text} letters`);
  if (/^data:|^blob:/i.test(value)) no('is a file, not text');
  return value;
}

/** @param {string} time a UTC time @param {Intl.DateTimeFormatOptions} [how] @returns {string} the same moment, in the reader's time zone */
export const local = (time, how = {dateStyle: 'medium', timeStyle: 'short'}) => new Date(time).toLocaleString(undefined, how);

/** @template T @param {IDBRequest<T>} ask @returns {Promise<T>} */
const answer = ask => new Promise((done, fail) => { ask.onsuccess = () => done(ask.result); ask.onerror = () => fail(ask.error); });

/** @type {Promise<IDBDatabase>|null} */ let opened = null;
function open() {
  opened ??= new Promise((done, fail) => {
    const ask = indexedDB.open(DB, 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore(RECORDS, {keyPath: ['app', 'kind', 'id']});
    ask.onsuccess = () => { ask.result.onversionchange = () => { ask.result.close(); opened = null; }; done(ask.result); };
    ask.onerror = ask.onblocked = () => fail(ask.error ?? new Error("the browser's storage is busy"));
  });
  opened.catch(() => { opened = null; });
  return opened;
}
/** Runs one step, and answers only once the browser has written it. @template T @param {IDBTransactionMode} mode @param {(s: IDBObjectStore) => Promise<T>|T} run @returns {Promise<T>} */
async function step(mode, run) {
  const work = (await open()).transaction(RECORDS, mode), over = new Promise((done, fail) => { work.oncomplete = done; work.onabort = work.onerror = () => fail(work.error ?? new Error('nothing was saved')); });
  over.catch(() => {});
  let got;
  try { got = await run(work.objectStore(RECORDS)); } catch (error) { try { work.abort(); } catch { /* over already */ } throw error; }
  await over;
  return got;
}

/** @type {Promise<Rules>|null} */ let ruled = null;
const rules = () => { ruled ??= fetch(new URL('store.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('store.json is missing'); return r.json(); }); ruled.catch(() => { ruled = null; }); return ruled; };
const SETTING = {app: 'core', kind: 'settings'};

/** What the person chose, or what store.json starts with. @param {string} name @returns {Promise<any>} */
export async function setting(name) {
  const {settings} = await rules();
  if (!Object.hasOwn(settings, name)) throw new TypeError(`${name} is not a setting in store.json`);
  const row = await step('readonly', s => answer(s.get([SETTING.app, SETTING.kind, name])));
  return row && typeof row.value === typeof settings[name] ? row.value : settings[name];
}
/** @param {string} name @param {string|number|boolean} value */
export async function choose(name, value) {
  const {settings} = await rules();
  if (!Object.hasOwn(settings, name) || typeof value !== typeof settings[name]) throw new TypeError(`${name} can't be set to ${value}`);
  await step('readwrite', s => answer(s.put({...SETTING, id: name, v: V, savedAt: new Date().toISOString(), value})));
}

/** One app's records. @param {string} app its id in site/apps.json */
export function keep(app) {
  /** @param {string} kind */
  const shape = async kind => { const all = await rules(), s = all.kinds[app]; if (!s || !Object.hasOwn(s, kind)) throw new TypeError(`${app}.${kind} is not in store.json`); return {shape: s[kind], limits: all.limits}; };
  return {
    /** Saves a record, or writes over the one with this id. Answers with it as kept, or null when its switch is off and nothing was kept.
     * @param {string} kind @param {Record<string, any>} record @param {string} [id] @returns {Promise<Saved|null>} */
    async save(kind, record, id = crypto.randomUUID()) {
      const {shape: s, limits} = await shape(kind), clean = fit(record, s, `${app}.${kind}`, limits);
      if (s._switch && (await setting(s._switch)) !== true) return null;
      const row = {...clean, app, kind, id: String(id), v: V, savedAt: new Date().toISOString()};
      await step('readwrite', st => answer(st.put(row)));
      return row;
    },
    /** Newest first. @param {string} kind @returns {Promise<Saved[]>} */
    async list(kind) {
      await shape(kind);
      const rows = await step('readonly', s => answer(s.getAll(IDBKeyRange.bound([app, kind], [app, kind, []]))));
      return rows.sort((a, b) => a.savedAt < b.savedAt ? 1 : a.savedAt > b.savedAt ? -1 : 0);
    },
    /** @param {string} kind @param {string} id */
    async remove(kind, id) { await shape(kind); await step('readwrite', s => answer(s.delete([app, kind, String(id)]))); }
  };
}

/** The whiteboard's own storage, only if it is there: opening a missing one would make an empty one the board can't use.
 * @template T @param {IDBTransactionMode} mode @param {(s: IDBObjectStore) => Promise<T>} run @returns {Promise<T|null>} */
async function board(mode, run) {
  const ask = indexedDB.open(BOARD);
  ask.onupgradeneeded = () => ask.transaction?.abort();
  let db; try { db = await answer(ask); } catch (error) { if (/** @type {any} */ (error)?.name === 'AbortError') return null; throw error; }
  try {
    const work = db.transaction('board', mode), over = new Promise((done, fail) => { work.oncomplete = done; work.onabort = work.onerror = () => fail(work.error); });
    over.catch(() => {});
    const got = await run(work.objectStore('board')); await over; return got;
  } finally { db.close(); }
}

/** Everything kept on this device, as one file's text. The drawing in it is a file that Excalidraw opens by itself. @returns {Promise<string>} */
export async function exportEverything() {
  const records = await step('readonly', s => answer(s.getAll()));
  const drawing = await board('readonly', async s => { const [now, files] = await Promise.all([answer(s.get('now')), answer(s.get('files'))]); return now && {type: 'excalidraw', version: 2, source: location.origin, elements: now.elements, appState: now.view ?? {}, files: files ?? {}}; });
  const settings = Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  return JSON.stringify({format: 'posepointer-my-data', version: 1, exportedAt: new Date().toISOString(), records, drawing: drawing ?? null, settings}, null, 1);
}

// What an app keeps in a place of its own, because it is a picture and the records take none: the logo or words of Fluid colors.
const OWN = [['fluid-logo', 'logo']];
/** Empties it, and makes nothing where nothing was kept. @param {string} db @param {string} name @returns {Promise<void>} */
const emptied = (db, name) => new Promise((done, failed) => {
  const ask = indexedDB.open(db); let none = false;
  ask.onupgradeneeded = () => { none = true; ask.transaction?.abort(); };
  ask.onerror = () => none ? done() : failed(ask.error);
  ask.onsuccess = () => {
    const work = ask.result.transaction(name, 'readwrite');
    work.objectStore(name).clear();
    work.oncomplete = () => { ask.result.close(); done(); };
    work.onabort = () => { ask.result.close(); failed(work.error); };
  };
});
/** Deletes all of it: records, settings and the drawing. A board that is open anywhere is emptied too, or it would keep its drawing again. */
export async function deleteMyData() {
  const news = new BroadcastChannel(BOARD);
  try {
    // An open board answers once it has let go of its drawing. With none open nobody answers, so this waits only a moment.
    await new Promise(done => { news.onmessage = ({data}) => { if (data === 'forgotten') done(0); }; news.postMessage('forget'); setTimeout(done, 1000, 0); });
    await step('readwrite', s => answer(s.clear()));
    await board('readwrite', s => answer(s.clear()));
    for (const [db, name] of OWN) await emptied(db, name);
    localStorage.clear(); sessionStorage.clear();
  } finally { news.close(); }
}
