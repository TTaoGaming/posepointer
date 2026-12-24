'use strict';
// Keeps the whole site on this device, so that after one visit every app opens and follows a hand with no network.
// One release is one cache, named by the hash of its list (offline.json). Every file is checked against that list before it is kept.
// A page never gets files of two releases:
//   online, a page that is opened asks which release the site has (offline.txt). The same as here: all its files come from here.
//   Another one: all of its files come from the site, and this copy is not touched ("live" below).
//   offline: all its files come from here.
// The next release is fetched beside this one, and used once every page of this one is closed.
// site/build.py puts the same worker at sw.js and at whiteboard/sw.js. The second one takes over from the older worker there, which
// people have from a visit before 2027. Both use one cache.
const LIST = 'e94cc117db0ee18acec773e303c04b61e5d62a1fa6ca2e71a328c0d878584c3e';
const ROOT = new URL(self.location.pathname.endsWith('/whiteboard/sw.js') ? '../' : './', self.location.href);
const at = name => new URL(name, ROOT).href;
const KEPT = 'posepointer-site::', BEFORE = 'posepointer-static-v1::', CACHE = KEPT + LIST, LISTING = at('offline.json'), RELEASE = at('offline.txt'), LIVE = 'posepointer-live';
const sum = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), x => x.toString(16).padStart(2, '0')).join('');
const pause = ms => new Promise(done => setTimeout(done, ms));

// One file from the site, only if it is the one in the list.
async function get(url, hash) {
  for (let tries = 0; ; tries++) {
    let answer, bytes;
    try {
      answer = await fetch(url, {cache: tries ? 'reload' : 'default', credentials: 'omit', redirect: 'error'});
      bytes = await answer.arrayBuffer();
    } catch (error) { if (tries > 2) throw error; await pause(500 << tries); continue; }
    if (answer.status === 200 && await sum(bytes) === hash) return new Response(bytes, {headers: {'Content-Type': answer.headers.get('Content-Type') ?? 'application/octet-stream', 'Content-Length': String(bytes.byteLength)}});
    if (tries > 2 || answer.status === 404) throw new Error(`${url} is not the file of this release`);
    await pause(500 << tries);
  }
}
let listed;
const files = () => listed ??= (async () => {
  const answer = await (await caches.open(CACHE)).match(LISTING) ?? await get(LISTING, LIST);
  return new Map(Object.entries(await answer.json()).map(([name, hash]) => [new URL(name, ROOT).pathname, hash]));
})().catch(error => { listed = null; throw error; });

// Files that an older copy has already are taken from there. What an interrupted visit has fetched stays for the next try. The list goes in last.
const prepare = () => navigator.locks.request('posepointer-offline', async () => {
  const mine = await caches.open(CACHE);
  if (await mine.match(LISTING)) return;
  const list = await get(LISTING, LIST), names = Object.entries(await list.clone().json()).map(([name, hash]) => [at(name), hash]), have = new Map();
  for (const key of await caches.keys()) if (key !== CACHE && (key.startsWith(KEPT) || key.startsWith(BEFORE))) {
    const cache = await caches.open(key), base = key.startsWith(BEFORE) ? at('whiteboard/') : ROOT.href, its = await cache.match(key.startsWith(BEFORE) ? base + 'offline-assets.json' : LISTING);
    if (!its) continue;
    const rows = await its.json();
    for (const [name, hash] of Array.isArray(rows) ? rows : Object.entries(rows)) have.set(hash, [cache, new URL(name, base).href]);
  }
  const there = new Set((await mine.keys()).map(r => r.url));
  const one = async ([url, hash]) => {
    if (there.has(url)) return;
    const [cache, name] = have.get(hash) ?? [], old = cache && await cache.match(name);
    await mine.put(url, old && await sum(await old.clone().arrayBuffer()) === hash ? old : await get(url, hash));
  };
  await Promise.all(Array.from({length: 6}, async () => { while (names.length) await one(names.shift()); }));
  await mine.put(LISTING, list);
});
self.addEventListener('install', event => event.waitUntil(prepare()));

// Older copies go once no page can still need them: a page that this worker does not serve may be one of theirs.
async function tidy() {
  const all = await clients.matchAll({type: 'window', includeUncontrolled: true}), mine = new Set((await clients.matchAll({type: 'window'})).map(c => c.id));
  if (all.some(c => !mine.has(c.id))) return;
  for (const key of await caches.keys()) if (key !== CACHE && (key.startsWith(KEPT) || key.startsWith(BEFORE))) await caches.delete(key);
}
self.addEventListener('activate', event => event.waitUntil(tidy()));
self.addEventListener('message', event => { if (event.data === 'posepointer-tidy') event.waitUntil(tidy()); });

// The pages that get everything from the site. The browser may stop this worker at any time and start it again, so they are written down.
let marks;
const live = () => marks ??= caches.open(LIVE).then(c => c.keys()).then(keys => new Set(keys.map(r => new URL(r.url).searchParams.get('page'))));
const mark = id => at('offline.txt') + '?page=' + id;
async function isLive(id) {
  const all = await live();
  if (!all.size || !id || all.has(id)) return all.has(id);
  const client = await clients.get(id);
  return !!client && client.type !== 'window'; // a helper that a live page has started
}
async function follow(id) {
  const all = await live(), notes = await caches.open(LIVE);
  for (const old of [...all]) if (!await clients.get(old)) { all.delete(old); await notes.delete(mark(old)); }
  all.add(id); await notes.put(mark(id), new Response(''));
}
// 'same', 'other', or 'offline'
const release = () => fetch(RELEASE, {cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(2500)})
  .then(async r => r.ok ? (await r.text()).trim() === LIST ? 'same' : 'other' : r.status === 404 ? 'other' : 'offline').catch(() => 'offline');

const sorry = (text, status = 503) => new Response(text, {status, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
async function kept(path, range) {
  const url = new URL(path, ROOT).href, cache = await caches.open(CACHE);
  let answer = await cache.match(url);
  if (!answer) { // the browser has thrown it away
    try { answer = await get(url, (await files()).get(path)); } catch { return sorry('This part of PosePointer is not on this device. Connect to the internet once and open it again.'); }
    cache.put(url, answer.clone()).catch(() => {});
  }
  const part = range && /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!part || !part[1] && !part[2]) return answer;
  const bytes = await answer.arrayBuffer(), size = bytes.byteLength, from = part[1] ? +part[1] : Math.max(0, size - part[2]), to = part[1] && part[2] ? Math.min(+part[2], size - 1) : size - 1;
  if (from > to) return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${size}`}});
  return new Response(bytes.slice(from, to + 1), {status: 206, headers: {'Content-Type': answer.headers.get('Content-Type') ?? '', 'Content-Range': `bytes ${from}-${to}/${size}`, 'Accept-Ranges': 'bytes'}});
}
async function open(event, path) {
  const now = await release();
  if (now === 'other') { await follow(event.resultingClientId); return fetch(event.request.url, {cache: 'no-cache', credentials: 'omit'}); }
  // An app inside a page that came from the site: this copy may be of another release.
  if (now === 'offline' && event.request.destination !== 'document' && (await live()).size) {
    for (const id of await live()) if (await clients.get(id)) return sorry('PosePointer is being updated. Connect to the internet and open it again.');
  }
  return kept(path);
}
self.addEventListener('fetch', event => {
  const {request} = event, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname) || url.href === RELEASE) return;
  const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname, page = request.mode === 'navigate';
  event.respondWith((async () => {
    const all = await files().catch(() => null);
    if (all && page && !all.has(path) && all.has(path + '/index.html')) return Response.redirect(url.pathname + '/' + url.search, 302);
    if (!all?.has(path)) return fetch(request); // the press kit, the test pages: not part of this
    if (page) return open(event, path);
    if (await isLive(event.clientId)) return fetch(request, {cache: 'no-cache'});
    return kept(path, request.headers.get('Range'));
  })());
});
