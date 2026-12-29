// core/see/look-ahead.json
var look_ahead_default = {
  about: "How far the fused cursor (slow MediaPipe + fast flow) looks ahead. More lead costs more overshoot; none is wrong. Smoothing and look-ahead are on in all three. Picked on 8 recorded IPN people, not yet checked on fresh ones (scripts/neglag/README.md). For createReplayFilter's settings.",
  steady: { leadMs: 0, easeMs: 1e9 },
  even: { leadMs: 20, easeMs: 1e9 },
  ahead: { leadMs: 90, easeMs: 1e9 }
};

// core/see/points-now.mjs
var DEFAULTS = {
  q: 122e-5,
  // how fast a point's speed may change, screen pixels and ms
  noise: 5.6,
  // how far off a slow (detector) reading may be, screen pixels
  fast: 13.6,
  // and a fast (optical flow) one
  leadMs: 0,
  // look this much further than now
  maxMs: 250,
  // never carry a point further than this past its last picture
  missMs: 420,
  gate: 280,
  // screen pixels: the points' middle jumping further than this is another thing, begun again
  width: 1920,
  height: 1080
};
var KEPT = 40;
function createPointsNow(settings = {}) {
  const s = { ...DEFAULTS, ...settings };
  let base = null, window = [], state;
  const flat = (points) => points.flatMap((p) => [(p?.x ?? NaN) * s.width, (p?.y ?? NaN) * s.height, (p?.z ?? NaN) * s.width]);
  const middle = (x) => [0, 1].map((axis) => {
    let sum = 0, n = 0;
    for (let i = axis; i < x.length; i += 3) if (Number.isFinite(x[i])) {
      sum += x[i];
      n++;
    }
    return n ? sum / n : 0;
  });
  function step(k, { t, z, slow }) {
    const r = (slow ? s.noise : s.fast) ** 2;
    const far = k && Math.hypot(...middle(z).map((v, i) => v - middle(k.x)[i])) > s.gate;
    if (!k || slow && (z.length !== k.x.length || t - k.t > s.missMs || far)) {
      return slow ? { t, slowT: t, x: z.map((v) => Number.isFinite(v) ? v : 0), u: z.map(() => 0), a: r, b: 0, c: 1 } : k;
    }
    if (z.length !== k.x.length || far) return k;
    const dt = t - k.t;
    let { a, b, c } = k;
    a += 2 * dt * b + dt * dt * c + s.q * dt ** 3 / 3;
    b += dt * c + s.q * dt * dt / 2;
    c += s.q * dt;
    const ka = a / (a + r), kb = b / (a + r), x = [], u = [];
    for (let i = 0; i < z.length; i++) {
      const to = k.x[i] + dt * k.u[i], off = Number.isFinite(z[i]) ? z[i] - to : 0;
      x[i] = to + ka * off;
      u[i] = k.u[i] + kb * off;
    }
    return { t, slowT: slow ? t : k.slowT, x, u, a: a - ka * a, b: b - ka * b, c: c - kb * b };
  }
  return {
    add(t, points, kind = "slow") {
      if (!points?.length || !points.some((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y))) return;
      const slow = kind === "slow";
      if (base && t <= base.t) return;
      let i = window.length;
      while (i && window[i - 1].t > t) i--;
      for (let j = i - 1; j >= 0 && window[j].t === t; j--) if (window[j].slow === slow) return;
      window.splice(i, 0, { t, z: flat(points), slow });
      if (window.length > KEPT) base = step(base, window.shift());
      state = void 0;
    },
    at(now) {
      if (state === void 0) state = window.reduce(step, base);
      const k = state;
      if (!k || now - k.slowT > s.missMs) return null;
      const ahead = Math.max(0, Math.min(now - k.t + s.leadMs, s.maxMs));
      const out = [];
      for (let i = 0; i < k.x.length; i += 3) {
        out.push({ x: (k.x[i] + ahead * k.u[i]) / s.width, y: (k.x[i + 1] + ahead * k.u[i + 1]) / s.height, z: (k.x[i + 2] + ahead * k.u[i + 2]) / s.width });
      }
      return out;
    },
    reset() {
      base = null;
      window = [];
      state = void 0;
    }
  };
}

// core/see/points-now.ts
var PARTS = { head: 0, leftElbow: 13, rightElbow: 14, leftKnee: 25, rightKnee: 26, leftFoot: 31, rightFoot: 32 };
var SETTINGS = { leadMs: look_ahead_default.steady.leadMs, aheadMs: 250, keepMs: 400, jump: 0.2 };
var HEAVY = 0.4;
var STEP = 100;
var mean = (list) => {
  let x = 0, y = 0;
  for (const p of list) {
    x += p.x;
    y += p.y;
  }
  return { x: x / list.length, y: y / list.length };
};
function createPointsNow2(changes = {}) {
  const set = { ...SETTINGS, ...changes };
  const tracks = { hands: [], faces: [], bodies: [] };
  let ids = 0;
  function see(kind, groups, at) {
    const before = tracks[kind].filter((t) => at - t.at <= set.keepMs), free = new Set(before);
    const made = [];
    for (const list of groups) {
      if (!list.length) continue;
      const centre2 = mean(list);
      let best = null, near = set.jump;
      for (const t of free) {
        if (t.state.length !== list.length || at <= t.at) continue;
        const dt2 = (at - t.at) / 1e3, was = mean(t.state);
        let vx = 0, vy = 0;
        for (const s of t.state) {
          vx += s.vx / t.state.length;
          vy += s.vy / t.state.length;
        }
        const far = Math.hypot(was.x + vx * dt2 - centre2.x, was.y + vy * dt2 - centre2.y);
        if (far < near) {
          near = far;
          best = t;
        }
      }
      if (best) free.delete(best);
      const track = best ?? { id: ++ids, at, seen: 0, filter: createPointsNow({ leadMs: set.leadMs, maxMs: set.aheadMs + STEP, missMs: Infinity, gate: Infinity }), state: [] };
      const dt = best ? (at - track.at) / 1e3 : 0.1;
      track.filter.add(at, list);
      const here = track.filter.at(at), then = track.filter.at(at + STEP);
      if (!here || !then) continue;
      track.state = list.map((p, i) => {
        const was = track.state[i], { x, y, z } = here[i];
        const vx = (then[i].x - x) * (1e3 / STEP), vy = (then[i].y - y) * (1e3 / STEP);
        const ax = was && track.seen > 1 ? was.ax + HEAVY * ((vx - was.vx) / dt - was.ax) : 0;
        const ay = was && track.seen > 1 ? was.ay + HEAVY * ((vy - was.vy) / dt - was.ay) : 0;
        return { x, y, z, vx, vy, ax, ay, real: p };
      });
      track.at = at;
      track.seen++;
      made.push(track);
    }
    tracks[kind] = [...made, ...free];
  }
  function group(t, when) {
    const age = Math.max(0, when - t.at), ahead = Math.min(set.aheadMs, age) / 1e3;
    return { id: t.id, age, predicted: age > 0, seen: t.seen, points: t.state.map((s) => ({ ...s, x: s.x + s.vx * ahead, y: s.y + s.vy * ahead })) };
  }
  const centre = (g, which) => {
    const list = which.map((i) => g.points[i]).filter((p) => !!p);
    if (list.length !== which.length) return [];
    const of = (k) => list.reduce((sum, p) => sum + p[k], 0) / list.length;
    return [{ id: g.id, predicted: g.predicted, seen: g.seen, x: of("x"), y: of("y"), z: of("z"), vx: of("vx"), vy: of("vy"), ax: of("ax"), ay: of("ay"), real: mean(list.map((p) => p.real)) }];
  };
  function now(when) {
    const [hands, faces, bodies] = ["hands", "faces", "bodies"].map((k) => tracks[k].filter((t) => k !== "hands" || when - t.at <= set.keepMs).map((t) => group(t, when)));
    return {
      hands,
      faces,
      bodies,
      // Hand points: 0 wrist, 5 9 13 17 the knuckles. Body points: 11 12 shoulders, 15 16 wrists, 23 24 hips.
      palms: hands.flatMap((g) => centre(g, [0, 5, 9, 13, 17])),
      wrists: [...hands.flatMap((g) => centre(g, [0])), ...bodies.flatMap((g) => [...centre(g, [15]), ...centre(g, [16])])],
      shoulders: bodies.flatMap((g) => centre(g, [11, 12])),
      centres: bodies.flatMap((g) => centre(g, [11, 12, 23, 24]))
    };
  }
  return { see, now, reset() {
    tracks.hands = [];
    tracks.faces = [];
    tracks.bodies = [];
  } };
}
var NEAR_WRIST = 0.15;
function cursorsOf(now, parts = ["hand"]) {
  const out = [];
  for (const part of parts) {
    if (part === "hand") {
      for (const palm of now.palms) {
        let person = null, near = NEAR_WRIST;
        for (const body of now.bodies) {
          for (const wrist of [body.points[15], body.points[16]]) {
            const far = wrist ? Math.hypot(wrist.x - palm.x, wrist.y - palm.y) : near;
            if (far < near) {
              near = far;
              person = body.id;
            }
          }
        }
        out.push({ ...palm, part, person });
      }
    } else if (part === "centre") {
      out.push(...now.centres.map((c) => ({ ...c, part, person: c.id })));
    } else {
      for (const body of now.bodies) {
        const p = body.points[PARTS[part]];
        if (p) out.push({ ...p, id: body.id, predicted: body.predicted, seen: body.seen, part, person: body.id });
      }
    }
  }
  return out;
}
export {
  PARTS,
  SETTINGS,
  createPointsNow2 as createPointsNow,
  cursorsOf
};
