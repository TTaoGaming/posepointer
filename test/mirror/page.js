// The phone mirror: camera, four modes, countdown, photo, save. Nothing leaves the phone.
// Hands, hold and touch are the PosePointer package (../../plug/); smoothing and prediction are core/see/points-now.ts; the
// AR mirror is ../modes/ar-mirror/. This file reads no hand: a hold of 800 ms presses an ordinary button.
import { posePointer, camera } from './posepointer/index.js';
import { createPointsNow } from './points-now.js';
import arMirror from './ar-mirror/mode.js';
import { createCursors, cursorSize, loadPack } from './cursors.js';

const HOLD_MS = 800, SHOWN_MS = 30000, KEEP_MS = 400, GONE_MS = 1200, COUNTS = [3, 5, 10], PLAY_MS = 5000, SHOTS = 3, CLIP_MS = 2500, STALL_MS = 1000;
const asked = new URLSearchParams(location.search), here = (path) => new URL(path, import.meta.url).href;
const $ = (id) => document.getElementById(id);
const say = (words) => { $('say').textContent = words; };
// What a tester's phone did, for them to copy. Nothing here is sent anywhere.
const trail = [], began = performance.now();
const note = (words) => { if (words) trail.push(`${((performance.now() - began) / 1000).toFixed(1)} s ${words}`); if (trail.length > 8) trail.shift(); };
addEventListener('error', (e) => note(`error: ${e.message}`));
addEventListener('unhandledrejection', (e) => note(`error: ${e.reason?.message ?? e.reason}`));
let seen = { at: began, readings: 0 };
function facts() {
  const d = document.documentElement.dataset, now = performance.now(), readings = Number(d.handReadings ?? 0);
  const rate = (readings - seen.readings) * 1000 / Math.max(1, now - seen.at);
  seen = { at: now, readings };
  return [
    navigator.userAgent,
    `screen ${innerWidth}x${innerHeight}, ${navigator.hardwareConcurrency ?? '?'} processor cores`,
    `camera ${video ? `${video.videoWidth}x${video.videoHeight}` : 'not started'}`,
    `hand tracker on ${d.handDelegate ?? 'not started'}, ${d.handReadMs ?? '?'} ms a reading, ${rate.toFixed(1)} readings a second, ${readings} in all`,
    ...trail,
  ].join('\n');
}
$('happened').addEventListener('toggle', () => { if ($('happened').open) $('facts').textContent = facts(); });
setInterval(() => { if ($('happened').open) $('facts').textContent = facts(); }, 2000);
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('facts').textContent); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Press and hold the words to copy'; }
});
// Seconds counted down before a photo: 5 unless the guest chose another, which the phone remembers.
const kept = () => { try { return Number(localStorage.getItem('mirror-count')); } catch { return 0; } };
let seconds = COUNTS.includes(kept()) ? kept() : 5;
const showSeconds = () => { $('timer').querySelector('span').textContent = `Timer ${seconds} s`; };

// The tracker is offered a sharp picture: it reads a small copy of it, and the photo keeps the whole one.
const open = navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices);
if (open) navigator.mediaDevices.getUserMedia = (wanted) => open({ ...wanted, video: { ...wanted.video, width: { ideal: 1280 }, height: { ideal: 720 } } });

const live = $('live'), paint = live.getContext('2d');
const points = createPointsNow();
let palms = [];
let video = null, hand = null, wear = null, mode = null, state = 'front';
let found = { faceLandmarks: [] }, faceSeen = -Infinity, handSeen = -Infinity, busy = true, ready = false, faces = null;
let facesFailed = false, lost = false, quietUntil = 0, run = 0;
let count = null, timer = 0, url = '', drawnAt = -1, fresh = performance.now(), askedAt = 0;

function startFaces() {
  if (faces) return;
  faces = new Worker(here('vendor/face-worker.js'));
  faces.onmessage = ({ data }) => {
    busy = false;
    if ('ready' in data) { ready = data.ready; if (!ready) { facesFailed = true; say('Costumes could not load. The other modes work.'); } return; }
    const some = data.found.faceLandmarks.length;
    if (!some && data.at - faceSeen < KEEP_MS) return;
    points.see('faces', data.found.faceLandmarks, data.at);
    found = data.found;
    if (some) faceSeen = data.at;
    reads++;
  };
  faces.onerror = () => { ready = false; facesFailed = true; say('Costumes could not load. The other modes work.'); };
  faces.postMessage({ faces: 3, wasm: here('vendor/wasm'), model: here('vendor/face_landmarker.task') });
}

/** The part of the camera picture the screen shows, so the photo is what the guest saw. */
function view() {
  const vw = video.videoWidth, vh = video.videoHeight, shape = innerWidth / innerHeight;
  let w = vw, h = vh;
  if (vw / vh > shape) w = Math.round(vh * shape); else h = Math.round(vw / shape);
  return { x: Math.round((vw - w) / 2), y: Math.round((vh - h) / 2), w, h, vw, vh };
}

const glam = () => {
  const { width: w, height: h } = live;
  paint.save();
  paint.filter = 'grayscale(1) contrast(1.18) brightness(1.08)'; paint.drawImage(live, 0, 0);
  paint.globalCompositeOperation = 'screen'; paint.globalAlpha = 0.18; paint.filter = `blur(${w / 130}px)`; paint.drawImage(live, 0, 0);
  paint.restore();
  const edge = paint.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.45, w / 2, h * 0.45, Math.max(w, h) * 0.68);
  edge.addColorStop(0, 'transparent'); edge.addColorStop(1, 'rgba(0,0,0,0.55)');
  paint.fillStyle = edge; paint.fillRect(0, 0, w, h);
};

let pictures = 0, looks = 0, reads = 0, since = performance.now();
function draw() {
  requestAnimationFrame(draw);
  // A camera that was taken away does not come back by itself: say so and offer a fresh start.
  if (!lost && video?.srcObject?.getVideoTracks()[0]?.readyState === 'ended') cameraLost();
  if (lost || !video || video.readyState < 2 || !video.videoWidth) return;
  const now = performance.now(), v = view();
  // Only a new camera picture is drawn. One that stops coming blurs the mirror and ends any countdown.
  const stalled = now - fresh > STALL_MS;
  live.style.filter = stalled ? 'blur(24px)' : '';
  if (stalled && state !== 'front' && state !== 'result') front('The camera stopped. Choose again.');
  if (video.currentTime === drawnAt && live.width === v.w && live.height === v.h) return;
  drawnAt = video.currentTime; fresh = now;
  if (live.width !== v.w || live.height !== v.h) {
    live.width = v.w; live.height = v.h;
    // The phone was turned: points of the old shape mean nothing on the new one, and a photo half one shape and half
    // the other is spoiled.
    points.reset(); found = { faceLandmarks: [] };
    if (state === 'count' || state === 'recording') front('The phone was turned. Choose again.');
  }
  if (ready && !busy && (mode === 'ar' || now - askedAt > 500)) {
    busy = true; askedAt = now;
    createImageBitmap(video, v.x, v.y, v.w, v.h).then((bitmap) => faces.postMessage({ picture: bitmap, at: now }, [bitmap]), () => { busy = false; });
  }
  paint.drawImage(video, v.x, v.y, v.w, v.h, 0, 0, v.w, v.h);
  if (mode === 'glam') glam();
  if (mode === 'ar' && wear) {
    const all = points.now(performance.now());
    const shown = { ...found, faceLandmarks: all.faces.slice(0, found.faceLandmarks.length).map((g) => g.points) };
    wear(paint, shown, v.w, v.h, () => [0, 0], {
      count, now, video,
      hands: all.hands.map((g) => g.points),
      palms: all.palms.map((p) => ({ x: p.x * v.w, y: p.y * v.h })),
    });
  }
  pictures++;
  if (now - since < 2000) return;
  const rate = (n) => +(n * 1000 / (now - since)).toFixed(1);
  window.mirror = { pictures: rate(pictures), handReads: rate(looks), faceReads: rate(reads), state, mode, width: v.w, height: v.h };
  $('readout').textContent = `${rate(pictures)} pictures a second, hands ${rate(looks)}, ${innerWidth}x${innerHeight}`;
  $('readout').hidden = !asked.has('readout');
  pictures = looks = reads = 0;
  since = now;
}

/** The picture as the guest saw it: flipped. */
function still() {
  const shot = Object.assign(document.createElement('canvas'), { width: live.width, height: live.height }), to = shot.getContext('2d');
  to.translate(live.width, 0); to.scale(-1, 1); to.drawImage(live, 0, 0);
  return shot;
}
/** Somebody is there: a face or a hand seen just now. With no face tracking (yet) that can't be told, so the photo goes ahead. */
const here_ = () => !ready || performance.now() - Math.max(faceSeen, handSeen) < GONE_MS;

function front(words = '') {
  clearTimeout(timer);
  run++;
  state = 'front'; mode = null; count = null;
  $('count').textContent = '';
  $('result').hidden = true;
  $('photo').removeAttribute('src'); $('clip').removeAttribute('src'); $('save').removeAttribute('href');
  if (url) URL.revokeObjectURL(url);
  url = '';
  $('modes').hidden = false;
  say(words);
}

/** 3, 2, 1. Gives false, and goes back to the buttons, when the guest has walked away. */
function countdown() {
  return new Promise((done) => {
    const step = (left) => {
      if (!here_()) { front('Nobody there. Choose again when you are ready.'); return done(false); }
      count = left || null;
      $('count').textContent = left || '';
      if (left) timer = setTimeout(step, 1000, left - 1);
      else requestAnimationFrame(() => requestAnimationFrame(() => done(true)));
    };
    step(seconds);
  });
}

function show(blob, moving) {
  state = 'result'; count = null;
  url = URL.createObjectURL(blob);
  const el = $(moving ? 'clip' : 'photo'), other = $(moving ? 'photo' : 'clip');
  other.hidden = true; el.hidden = false; el.src = url;
  $('save').href = url;
  $('save').download = `ar-mirror-${mode}.${moving ? (blob.type.includes('mp4') ? 'mp4' : 'webm') : 'jpg'}`;
  $('result').hidden = false;
  say('');
  timer = setTimeout(front, SHOWN_MS);
}
const jpeg = (canvas) => new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.92));

/** A strip's frames are square at tallest, cut around the faces, so a strip from an upright phone is not a ribbon. */
function squared(shot) {
  const { width: w, height: h } = shot;
  if (h <= w) return shot;
  const faces = points.now(performance.now()).faces;
  const middle = faces.length ? faces.reduce((sum, g) => sum + g.points[1].y, 0) / faces.length : 0.35;
  const cut = Object.assign(document.createElement('canvas'), { width: w, height: w });
  cut.getContext('2d').drawImage(shot, 0, Math.max(0, Math.min(h - w, middle * h - w * 0.5)), w, w, 0, 0, w, w);
  return cut;
}

function strip(shots) {
  const { width: w, height: h } = shots[0], edge = Math.round(w * 0.06), foot = Math.round(w * 0.2);
  const sheet = Object.assign(document.createElement('canvas'), { width: w + 2 * edge, height: shots.length * (h + edge) + edge + foot }), to = sheet.getContext('2d');
  to.fillStyle = '#12161d'; to.fillRect(0, 0, sheet.width, sheet.height);
  shots.forEach((shot, i) => to.drawImage(shot, edge, edge + i * (h + edge)));
  to.fillStyle = '#ffb02e'; to.textAlign = 'center'; to.textBaseline = 'middle'; to.font = `800 ${Math.round(foot * 0.34)}px system-ui, sans-serif`;
  to.fillText(new Date().toLocaleDateString(undefined, { dateStyle: 'medium' }), sheet.width / 2, sheet.height - foot / 2);
  return sheet;
}

function cameraLost() {
  lost = true;
  front();
  $('front').hidden = false;
  $('start').disabled = false;
  $('start').lastChild.textContent = 'Try again';
  $('start').onclick = () => location.reload();
  say('The camera stopped.');
}

async function moving() {
  const mine = run;
  const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find((t) => window.MediaRecorder?.isTypeSupported(t));
  if (!type) { front('This browser cannot record a moving photo.'); return; }
  const film = Object.assign(document.createElement('canvas'), { width: live.width, height: live.height }), to = film.getContext('2d');
  const stream = film.captureStream(30), recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4_000_000 }), parts = [];
  recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const stopped = new Promise((done) => { recorder.onstop = done; });
  state = 'recording';
  const until = performance.now() + CLIP_MS;
  const frame = () => {
    to.setTransform(-1, 0, 0, 1, film.width, 0); to.drawImage(live, 0, 0, film.width, film.height);
    if (mine === run && performance.now() < until) requestAnimationFrame(frame); else recorder.stop();
  };
  $('count').textContent = '●';
  recorder.start();
  frame();
  await stopped;
  stream.getTracks().forEach((t) => t.stop());
  if (mine !== run) return;
  $('count').textContent = '';
  show(new Blob(parts, { type: recorder.mimeType }), true);
}

async function choose(id) {
  // The second tap of a double tap on Done must not choose what lies under it.
  if (state !== 'front' || performance.now() < quietUntil) return;
  if (id === 'ar' && !(ready && wear)) { say(facesFailed ? 'Costumes could not load. Try another mode.' : 'Costumes are still loading. Try again in a moment.'); return; }
  state = 'count'; mode = id;
  $('modes').hidden = true;
  say('');
  if (id === 'strip') {
    const shots = [];
    for (let i = 0; i < SHOTS; i++) {
      say(`Photo ${i + 1} of ${SHOTS}`);
      if (!await countdown()) return;
      shots.push(squared(still()));
      count = null;
    }
    show(await jpeg(strip(shots)), false);
    return;
  }
  if (id === 'ar') {
    // Time to see the costume and rest a hand on the size slider before the count.
    say('Try the costume. Hold the slider for bigger or smaller.');
    await new Promise((done) => { timer = setTimeout(done, PLAY_MS); });
    say('');
  }
  if (!await countdown()) return;
  if (id === 'moving') { await moving(); return; }
  show(await jpeg(still()), false);
}

async function start() {
  $('start').disabled = true;
  say('Loading. The first time takes a while.');
  hand = posePointer({
    source: camera({ watch: (v) => { video = v; } }),
    // Every hand has a cursor; a hold presses; no pointing, no guessed press. reach 'none': the cursor sits on the hand. The
    // ring is the booth's: the same look-ahead, and the fast tracker filling in between the hand readings.
    settings: { hold: 'on', holdMs: HOLD_MS, hands: 4, cursor: 'centre', point: 'off', earlyPress: 'off', lookAhead: 'on', reach: 'none', scroll: 'off', fastTracker: 'on' },
  });
  hand.on('points', (frame) => {
    looks++;
    const v = video && view();
    if (!v) return;
    if (frame.hands.length) handSeen = performance.now();
    // Each palm on the screen, which shows the camera flipped: its middle, and how long it is (wrist to middle knuckle, or
    // across the knuckles when the hand is tipped toward the camera).
    palms = frame.hands.map((h) => {
      const at = h.landmarks.map((p) => ({ x: (1 - (p.x * v.vw - v.x) / v.w) * innerWidth, y: (p.y * v.vh - v.y) / v.h * innerHeight }));
      const span = (a, b) => Math.hypot(at[a].x - at[b].x, at[a].y - at[b].y), middle = (k) => [0, 5, 9, 13, 17].reduce((s, i) => s + at[i][k] / 5, 0);
      return { x: middle('x'), y: middle('y'), size: Math.max(span(0, 9), span(5, 17) * 1.2) };
    });
    // Into the picture that is shown.
    points.see('hands', frame.hands.map((h) => h.landmarks.map((p) => ({ x: (p.x * v.vw - v.x) / v.w, y: (p.y * v.vh - v.y) / v.h, z: (p.z ?? 0) * v.vw / v.w }))), frame.capturedMs ?? frame.timestampMs);
  });
  let failed = '';
  // The fast tracker is a helper: when it can't follow, the ring goes on without it and the guest has nothing to do about that.
  hand.on('trouble', (words) => { console.warn('[mirror]', words); note(words); if (!words.startsWith('Fast tracker')) { failed = words; say(words); } });
  try { await hand.start(); } catch (error) { failed = error.message; note(`start failed: ${error.message}`); }
  if (!video) {
    await hand.stop().catch(() => {});
    $('start').disabled = false;
    $('start').lastChild.textContent = 'Try again';
    say(failed || 'The camera could not be started.');
    return;
  }
  $('front').hidden = true;
  navigator.wakeLock?.request('screen').catch(() => {});
  startFaces();
  arMirror({ base: here('ar-mirror/') }).then((made) => { wear = made; }, (error) => { console.warn('[mirror] no costumes:', error.message); say('Costumes could not load.'); });
  front();
}

$('timer').addEventListener('click', () => {
  if (performance.now() < quietUntil) return;
  seconds = COUNTS[(COUNTS.indexOf(seconds) + 1) % COUNTS.length];
  try { localStorage.setItem('mirror-count', String(seconds)); } catch { /* private window: it holds until the page closes */ }
  showSeconds();
});
showSeconds();
$('start').addEventListener('click', () => { if (!lost) start(); });
$('done').addEventListener('click', () => { quietUntil = performance.now() + 700; front(); });
for (const button of document.querySelectorAll('#modes button[data-mode]')) button.addEventListener('click', () => choose(button.dataset.mode));
requestAnimationFrame(draw);

// A held button fills. The package draws the hold on the ring at the hand; this copies that --held to the button under it.
// Nothing is pressed or decided here.
let lit = new Set();
// The cursor Tao picked, drawn from its own pack. The package's ring says where each hand is and how far its hold has got.
let cursor = null, pack = null;
loadPack(here('cursors/melt')).then((made) => { pack = made; cursor = createCursors(made, document); }, (error) => { note(`cursor did not load: ${error.message}`); document.body.dataset.plainRing = ''; });
const sized = new WeakMap();
let ids = 0;
function drawCursor() {
  if (!cursor) return;
  const hands = [];
  for (const host of document.querySelectorAll('posepointer-cursor')) for (const ring of host.shadowRoot?.querySelectorAll('div') ?? []) {
    const box = ring.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + box.height / 2;
    let kept = sized.get(ring);
    if (!kept) sized.set(ring, kept = { id: ++ids, palm: 0 });
    // The palm this ring is on, for the size; the last one seen holds through a missed reading.
    const near = palms.reduce((best, p) => (!best || Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y) ? p : best), null);
    if (near && Math.hypot(near.x - x, near.y - y) < innerWidth / 3) kept.palm = near.size;
    const el = document.elementFromPoint(x, y)?.closest('button, #save'), r = el?.getBoundingClientRect();
    hands.push({
      id: kept.id, hand: hands.length % 2, x, y, size: cursorSize(kept.palm, innerHeight, pack.size),
      held: Number(ring.style.getPropertyValue('--held')) || 0, pressed: ring.dataset.touching === 'yes',
      target: el ? { el, x: r.x, y: r.y, w: r.width, h: r.height, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 } : null,
    });
  }
  cursor.draw(hands, performance.now());
}
(function light() {
  drawCursor();
  const now = new Map();
  for (const host of document.querySelectorAll('posepointer-cursor')) for (const ring of host.shadowRoot?.querySelectorAll('[style*="--held"]') ?? []) {
    const part = Number(ring.style.getPropertyValue('--held')), box = ring.getBoundingClientRect();
    const button = part > 0 && document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('button');
    if (button) now.set(button, Math.max(part, now.get(button) ?? 0));
  }
  for (const button of lit) if (!now.has(button)) button.style.removeProperty('--held');
  for (const [button, part] of now) button.style.setProperty('--held', String(part));
  lit = new Set(now.keys());
  requestAnimationFrame(light);
})();
