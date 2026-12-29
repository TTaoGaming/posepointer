"use strict";
(() => {
  // core/see/fast-tracker.ts
  var FAST = { keep: 30, backPx: 3, straysAt: 0.5, driftsAt: 1, minPoints: 8, minLike: 0.2, longestMs: 400, sigma: 3e-3, drift: 1e-3, budgetMs: 12, over: 30 };
  function createFastTracker(flow, width, height, given = {}, clock = () => performance.now()) {
    const set = { ...FAST, ...given };
    const kept = [];
    let chains = [];
    let spent = [], off = false;
    function timed(work, isPicture) {
      if (off) return [];
      const from = clock(), out = work(), took = clock() - from;
      if (isPicture) spent.push(took);
      else if (spent.length) spent[spent.length - 1] = spent[spent.length - 1] + took;
      if (spent.length > set.over) spent.shift();
      if (set.budgetMs > 0 && spent.length >= set.over && [...spent].sort((a, b) => a - b)[spent.length >> 1] > set.budgetMs) {
        off = true;
        chains = [];
        console.warn(`[DEGRADED] fast tracker off: more than ${set.budgetMs} ms a picture on this device. The hand carries on with the slow tracker alone.`);
        return [];
      }
      return out;
    }
    function look2(grey2, x, y) {
      const out = new Float32Array(25);
      let k = 0, sum = 0, square = 0;
      for (let v = -4; v <= 4; v += 2) for (let u = -4; u <= 4; u += 2) {
        const at = grey2[Math.min(height - 1, Math.max(0, Math.round(y) + v)) * width + Math.min(width - 1, Math.max(0, Math.round(x) + u))] ?? 0;
        out[k++] = at;
        sum += at;
        square += at * at;
      }
      const mean = sum / k, size = Math.sqrt(Math.max(1e-6, square - sum * mean));
      return out.map((v) => (v - mean) / size);
    }
    const alike = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
    function step(c, a, b) {
      if (b.t - c.from > set.longestMs) return null;
      const there = flow.find(a.picture, b.picture, c.points), back = flow.find(b.picture, a.picture, there.points);
      const at = (p, i) => p[i] ?? NaN, good = [];
      for (let i = 0; i < 21; i++)
        if (c.there[i] && there.seen[i] && back.seen[i] && Math.hypot(at(back.points, 2 * i) - at(c.points, 2 * i), at(back.points, 2 * i + 1) - at(c.points, 2 * i + 1)) < set.backPx) {
          const first = c.looks[i];
          if (!first || alike(first, look2(b.grey, at(there.points, 2 * i), at(there.points, 2 * i + 1))) >= set.minLike) good.push(i);
        }
      const middle = (axis) => good.map((i) => at(there.points, 2 * i + axis) - at(c.points, 2 * i + axis)).sort((x, y) => x - y)[good.length >> 1] ?? 0;
      const mx = middle(0), my = middle(1), palm = Math.hypot(at(c.points, 18) - at(c.points, 0), at(c.points, 19) - at(c.points, 1));
      const sure = new Set(good.filter((i) => Math.hypot(at(there.points, 2 * i) - at(c.points, 2 * i) - mx, at(there.points, 2 * i + 1) - at(c.points, 2 * i + 1) - my) <= set.straysAt * palm));
      const since = (i, axis) => at(there.points, 2 * i + axis) - at(c.start, 2 * i + axis);
      const whole = (axis) => [...sure].map((i) => since(i, axis)).sort((x, y) => x - y)[sure.size >> 1] ?? 0, wx = whole(0), wy = whole(1);
      for (const i of [...sure]) if (Math.hypot(since(i, 0) - wx, since(i, 1) - wy) > set.driftsAt * palm) sure.delete(i);
      if (sure.size < set.minPoints) return null;
      for (let i = 0; i < 21; i++) {
        const found = sure.has(i);
        c.points[2 * i] = found ? at(there.points, 2 * i) : at(c.points, 2 * i) + mx;
        c.points[2 * i + 1] = found ? at(there.points, 2 * i + 1) : at(c.points, 2 * i + 1) + my;
        c.there[i] = found;
      }
      c.steps++;
      const sigma = set.sigma + set.drift * c.steps;
      return { hand: c.hand, t: b.t, points: c.there.map((ok, i) => ok ? { x: at(c.points, 2 * i) / width, y: at(c.points, 2 * i + 1) / height, sigma } : null) };
    }
    const along = (from) => {
      const out = [];
      for (let k = from + 1; k < kept.length; k++) {
        const a = kept[k - 1], b = kept[k];
        chains = chains.filter((c) => {
          const got = step(c, a, b);
          if (got) out.push(got);
          return got !== null;
        });
      }
      return out;
    };
    return {
      /** A new camera picture, small and grey, taken at `t` ms. Gives every followed hand in it. */
      picture(t, grey2) {
        return timed(() => {
          const last = kept.at(-1);
          if (last && t <= last.t) return [];
          kept.push({ t, picture: flow.ready(grey2), grey: grey2 });
          if (kept.length > set.keep) {
            const old = kept.shift();
            if (old) flow.done?.(old.picture);
          }
          return last ? along(kept.length - 2) : [];
        }, true);
      },
      /** The slow tracker's answer about the picture taken at `t`. Gives every step from that picture to the newest. */
      reading(t, hands) {
        return timed(() => {
          const from = kept.findIndex((k) => k.t === t);
          chains = from < 0 ? [] : hands.map((joints, hand) => ({ hand, from: t, steps: 0, there: joints.map(() => true), looks: joints.map(() => null), points: Float32Array.from(joints.flatMap((p) => [p.x * width, p.y * height])), start: Float32Array.from(joints.flatMap((p) => [p.x * width, p.y * height])) })).filter((c) => c.points.length === 42 && c.points.every(Number.isFinite));
          if (set.minLike > -1) for (const c of chains) for (let i = 0; i < 21; i++) c.looks[i] = look2(kept[from].grey, c.points[2 * i], c.points[2 * i + 1]);
          return from < 0 ? [] : along(from);
        }, false);
      },
      /** True when this device could not afford the fast tracker. */
      off: () => off,
      reset() {
        for (const k of kept.splice(0)) flow.done?.(k.picture);
        chains = [];
        spent = [];
        off = false;
      }
    };
  }

  // core/see/fast-part.ts
  var FAST_PART = { on: true, still: 0.05, take: 0.85, rigid: true, palmOnly: false, brake: 1, movingAt: 0.15 };
  function createFastPart(flow, width, height, given = {}, tracking = {}) {
    const set = { ...FAST_PART, ...given };
    const tracker = createFastTracker(flow, width, height, tracking);
    let broken = false;
    let followed = [], sent = /* @__PURE__ */ new Map(), newest = -Infinity;
    let gone = false;
    const wrists = /* @__PURE__ */ new Map();
    function slowing(t, hands) {
      let most = 0;
      for (const h of hands) {
        const at = h.points[0], path = (wrists.get(h.id) ?? []).filter((p) => t - p.t <= 200);
        path.push({ t, x: at.x, y: at.y * height / width });
        wrists.set(h.id, path);
        const now = path[path.length - 1];
        let i = path.length - 2;
        while (i >= 0 && now.t - (path[i]?.t ?? 0) < 25) i--;
        const mid = path[i], first = path[0];
        if (!mid || !first || mid.t - first.t < 25) continue;
        const fresh = Math.hypot(now.x - mid.x, now.y - mid.y) / (now.t - mid.t) * 1e3, before = Math.hypot(mid.x - first.x, mid.y - first.y) / (mid.t - first.t) * 1e3;
        if (before > set.movingAt) most = Math.max(most, 1 - Math.min(1, fresh / before));
      }
      return Math.min(1, most * set.brake);
    }
    function held(had, points) {
      if (!(set.still > 0) || !had) return points;
      const tall = height / width, far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * tall);
      const palm = Math.max(1e-6, far(points[9], points[0]));
      return points.map((p, i) => {
        const q = had[i], share = Math.min(1, far(p, q) / (set.still * palm)) ** 2;
        return { x: q.x + (p.x - q.x) * share, y: q.y + (p.y - q.y) * share, z: p.z };
      });
    }
    function whole(from, seen) {
      const all = seen.points.flatMap((p, i) => {
        const q = from.points[i];
        return p ? [{ i, by: [p.x - q.x, p.y - q.y] }] : [];
      });
      const palm = set.palmOnly ? all.filter((m) => [0, 5, 9, 13, 17].includes(m.i)) : [], moved = (palm.length >= 3 ? palm : all).map((m) => m.by);
      const middle = (axis) => moved.map((m) => m[axis]).sort((a, b) => a - b)[moved.length >> 1] ?? 0, dx = middle(0), dy = middle(1);
      return from.points.map((q, i) => {
        const p = set.rigid ? null : seen.points[i];
        return { x: q.x + (p ? p.x - q.x : dx) * set.take, y: q.y + (p ? p.y - q.y : dy) * set.take, z: q.z };
      });
    }
    function frame(t, steps) {
      const followedTo = [];
      const hands = followed.map((hand, i) => {
        const seen = steps.find((s) => s.hand === i), had = sent.get(hand.id), to = seen ? whole(hand, seen) : null;
        if (to) followedTo.push({ id: hand.id, points: to });
        const points = to ? held(had, to) : had ?? hand.points;
        return { id: hand.id, points };
      });
      sent = new Map(hands.map((h) => [h.id, h.points]));
      newest = t;
      return set.brake > 0 ? { t, hands, slowing: slowing(t, followedTo) } : { t, hands };
    }
    return {
      /** A new camera picture, small and grey. A frame, or null when there is nothing new to hand on. */
      picture(t, grey2) {
        if (!set.on || broken) return null;
        let steps;
        try {
          steps = tracker.picture(t, grey2);
        } catch {
          broken = true;
          return null;
        }
        if (gone && t > newest) {
          gone = false;
          return frame(t, []);
        }
        return steps.length && t > newest ? frame(t, steps) : null;
      },
      /** The slow tracker's late answer about the picture taken at `t`. A frame, or null when it brings nothing the core can still use. */
      slow(t, hands) {
        if (!set.on || broken) return { t, hands };
        let steps;
        try {
          steps = tracker.reading(t, hands.map((h) => h.points));
        } catch {
          broken = true;
          return { t, hands };
        }
        followed = hands;
        gone = false;
        if (!hands.length) {
          if (t <= newest) {
            gone = true;
            return null;
          }
          return frame(t, []);
        }
        const last = /* @__PURE__ */ new Map();
        for (const s of steps) last.set(s.hand, s);
        const at = Math.max(t, ...[...last.values()].map((s) => s.t));
        if (at < newest) return null;
        const here = [...last.values()].filter((s) => s.t === at);
        const lost = hands.flatMap((h, i) => here.some((s) => s.hand === i) ? [] : [{ hand: i, t: at, points: h.points.map((p) => ({ x: p.x, y: p.y, sigma: 0 })) }]);
        return at > newest ? frame(at, [...here, ...lost]) : null;
      },
      off: () => broken || tracker.off(),
      reset() {
        tracker.reset();
        followed = [];
        sent = /* @__PURE__ */ new Map();
        wrists.clear();
        gone = false;
        newest = -Infinity;
      }
    };
  }

  // scripts/see/flow-opencv.mjs
  function opencvFlow(cv, width, height, { windowPx = 15, levels = 2, rounds = 10, stopPx = 0.03, minCorner = 1e-4 } = {}) {
    const spare = [], size = new cv.Size(windowPx, windowPx), until = new cv.TermCriteria(cv.TERM_CRITERIA_COUNT + cv.TERM_CRITERIA_EPS, rounds, stopPx);
    return {
      ready(grey2) {
        const picture = spare.pop() ?? new cv.Mat(height, width, cv.CV_8UC1);
        picture.data.set(grey2);
        return picture;
      },
      find(a, b, points) {
        const n = points.length / 2;
        if (!n) return { points: new Float32Array(0), seen: new Uint8Array(0) };
        const from = cv.matFromArray(n, 1, cv.CV_32FC2, points), to = new cv.Mat(), seen = new cv.Mat(), error = new cv.Mat();
        try {
          cv.calcOpticalFlowPyrLK(a, b, from, to, seen, error, size, levels, until, 0, minCorner);
          return { points: Float32Array.from(to.data32F), seen: Uint8Array.from(seen.data) };
        } finally {
          from.delete();
          to.delete();
          seen.delete();
          error.delete();
        }
      },
      done(picture) {
        spare.push(picture);
      }
    };
  }

  // plug/src/sources/fast-worker.ts
  var scope = self;
  var times = [];
  var KEEP = 90;
  var LONGEST_MS = 2e3;
  var part = null;
  var eye = null;
  var grey = new Uint8Array(0);
  function load() {
    scope.importScripts("opencv.js");
    const cv = scope.cv;
    if (!cv) throw new Error("OpenCV.js gave nothing");
    if (cv.Mat) scope.postMessage({ loaded: true });
    else cv.onRuntimeInitialized = () => scope.postMessage({ loaded: true });
  }
  function look(bitmap, t) {
    const { width, height } = bitmap;
    if (!part) {
      eye = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
      grey = new Uint8Array(width * height);
      part = createFastPart(opencvFlow(scope.cv, width, height), width, height, {}, { budgetMs: 0, keep: KEEP, longestMs: LONGEST_MS });
    }
    if (!eye) throw new Error("no canvas here");
    eye.drawImage(bitmap, 0, 0);
    bitmap.close();
    const rgba = eye.getImageData(0, 0, width, height).data;
    for (let i = 0; i < grey.length; i++) grey[i] = rgba[i * 4] * 77 + rgba[i * 4 + 1] * 150 + rgba[i * 4 + 2] * 29 >> 8;
    times.push(t);
    if (times.length > KEEP) times.shift();
    const frame = part.picture(t, grey.slice());
    scope.postMessage({ seen: true, t, hands: frame?.hands.map((h) => h.points) ?? [], broken: part.off() });
  }
  scope.onmessage = ({ data }) => {
    try {
      if ("load" in data) load();
      else if ("picture" in data) look(data.picture, data.t);
      else if (part) {
        const near = times.reduce((best, t) => Math.abs(t - data.t) < Math.abs(best - data.t) ? t : best, Infinity);
        if (Math.abs(near - data.t) <= 20) part.slow(near, data.hands.map((points, id) => ({ id, points })));
      }
    } catch (error) {
      scope.postMessage({ error: error instanceof Error ? error.message : String(error) });
    }
  };
})();
