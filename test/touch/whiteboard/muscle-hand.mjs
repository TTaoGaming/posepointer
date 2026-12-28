// Made from core/hand-model/muscle/file.ts by scripts/one-hand/bundle.mjs. Do not edit here.
// flagship/whiteboard/shell-look.json
var shell_look_default = { handModel: { bones: { usual: { thumb: 1, index: 0.88, middle: 1, ring: 0.93, little: 0.76 }, over: 1.2, most: 1.4, shortest: 0.95, longest: 1.2, learnPerS: 0.09, rememberMs: 1e3 }, cue: { point: { indexMax: 30, outerMin: 44, keepIndexMax: 42, keepOuterMin: 31 }, open: { indexMax: 30, outerMax: 23, keepMax: 39 }, fist: { min: 70, keepMin: 55 }, press: { closeSpeedMin: 70, indexSpeedMax: 65, indexSpeedBeforeMax: 85, indexLookAheadS: 0.05, indexMax: 35, jumpCurlMin: 55, jumpSpeedMin: 140, jumpReopenSpeedMax: 650 }, lift: { indexMax: 30, outerMax: 38, openSpeedMin: 75 } }, shapes: { pointReach: 1.15, armPointReach: 1.25, foldReach: 1.15, palmThumbGap: 0.065, palmFingerReach: 0.07, palmThumbGapOfHand: 0.36, palmFingerReachOfHand: 0.39, thumbBendMax: 45, thumbUpright: 0.65, nearlyStraight: 39 }, stroke: { indexMax: 42, outerMin: 44, indexChangeMax: 25, outerChangeMax: 55, sizeMin: 0.75, sizeMax: 1.33, jumpHandSizes: 2, shapeSlack: 0.6, carryMs: 100, farShare: 0.5 }, learn: { steady: 0.03, openMax: 0.02, pointMin: 0.09, spanMin: 0.05, downShare: 0.72, raiseMax: 0.02, keep: 9, forgetMs: 150 }, ownFold: { steady: 0.05, steadyMs: 90, spanMin: 0.45, apartMax: 0.35, down: 0.55, lift: 0.3, paceMin: 0.3, keep: 12, forgetMs: 1e3 }, range: { leadMs: 50, leadMaxMs: 75, horizonMs: 33, horizonMaxMs: 50, aligned: 0.9, finishStepMax: 0.15, previewOfHand: 0.5 }, cursor: { restSpeed: 0.0225, rampSpeed: 0.0525, speedMax: 3, straight: 0.76, hoverMaxMs: 33, forgetMs: 140, holdMs: 120, glideFps: 15, moveMinPx: 1.5, quietMaxPx: 1.5, quietBasePx: 0.65, noiseStartPx: 0.75, noiseShare: 0.15, holdBackPx: 0.72, rampBasePx: 2, rampQuiet: 2 }, drawn: { minCutoff: 1, beta: 10, alpha: 0.5, leadMs: 40, maxLead: 0.08 }, ahead: { desp: { alpha: 0.5, maxLead: 0.08 }, mass: { memoryMs: 60, maxLead: 0.08 }, kalman: { accelNoise: 2e-8, measureNoise: 2e-5, maxLead: 0.08 }, rapier: { alpha: 0.75, maxLead: 0.08, dampingPerS: 1, accelMs: 15, speedGate: 0.08, brakeGain: 5, stepMs: 8 } }, reading: { scoreMin: 0.5, settle: 0.5, backwardDeg: -40 }, clinical: { on: true, moves: false, study: { name: "Gu 2026, 59 people, 118 hands, hand goniometer", link: "https://doi.org/10.1177/00368504261460247", within: 10, from: "published" }, spreads: 1.64, fullBarAt: 0.6, cantTellOver: 40, rough: { over: 20, reach: 1.96, words: "Rough guess, wide range" }, steepest: 2.8, leastNearer: 2, mostWorse: 0.5, leastMovement: 0.9, view: { front: 0.87, edge: 0.5, turnedTimes: 2 }, fist: { knuckle: { from: 30, to: 60 }, middle: { from: 50, to: 80 }, half: 45 }, joints: { "thumb.mcp": { straight: { miss: -1.18, spread: 2.88 }, bent: { miss: -0.22, spread: 2.98 }, reach: 50, leastStraight: 10, leastBent: 20, low: -40, high: 90 }, "thumb.ip": { straight: { miss: -3.07, spread: 3.78 }, bent: { miss: -2.44, spread: 4.29 }, reach: 80, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "index.mcp": { straight: { miss: 1.71, spread: 2.17 }, bent: { miss: -12, spread: 10.64 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "index.pip": { straight: { miss: 1.46, spread: 2.42 }, bent: { miss: 14.28, spread: 16.44 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "index.dip": { straight: { miss: -0.98, spread: 3.12 }, bent: { miss: -3.66, spread: 11.07 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "middle.mcp": { straight: { miss: 1.4, spread: 1.56 }, bent: { miss: -12.98, spread: 11.91 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "middle.pip": { straight: { miss: 1.83, spread: 2.92 }, bent: { miss: 17.68, spread: 15.57 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "middle.dip": { straight: { miss: -1.15, spread: 3.05 }, bent: { miss: -6.04, spread: 11.73 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "ring.mcp": { straight: { miss: 1.3, spread: 2 }, bent: { miss: -10.17, spread: 11.45 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "ring.pip": { straight: { miss: 1.45, spread: 3.25 }, bent: { miss: 26.99, spread: 17.48 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "ring.dip": { straight: { miss: -3.17, spread: 3.39 }, bent: { miss: -2.33, spread: 15.32 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "little.mcp": { straight: { miss: 1.57, spread: 2.35 }, bent: { miss: -17.79, spread: 16.72 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "little.pip": { straight: { miss: -3.21, spread: 3.5 }, bent: { miss: 36.95, spread: 22.41 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "little.dip": { straight: { miss: -5.08, spread: 4.22 }, bent: { miss: 2.64, spread: 17.75 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 } } }, repeat: { closedAt: 0.6, openAt: 0.4, fingers: 3, cantTellOver: 40 }, path: { carryOnLostLine: true, endAtRest: { stillPx: 6, stepPx: 20, restMs: 60, leastMs: 30, waitMs: 90 }, steadyPress: false, betweenPoints: false, boundedHand: false } } };

// core/hand-model/settings.ts
var written = shell_look_default.handModel;
var tune = JSON.parse(JSON.stringify(written));

// core/hand-model/bone-hold.ts
var FINGERS = [1, 5, 9, 13, 17];
var NAMES = ["thumb", "index", "middle", "ring", "little"];
var KNUCKLES = [5, 9, 13, 17];
var INDEX = 5;
var whole = (hand) => hand.length === 21 && hand.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
var shorter = (hand, shares) => hand.map((p, i) => {
  const finger = FINGERS.findIndex((first) => i > first && i < first + 4), share = shares[finger] ?? 1, base = hand[FINGERS[finger] ?? 0];
  if (share === 1) return p;
  const to = (a, b) => a + (b - a) * share;
  return { ...p, x: to(base.x, p.x), y: to(base.y, p.y), ...p.z === void 0 ? {} : { z: to(base.z ?? 0, p.z) } };
});
function createBoneHold() {
  let known = /* @__PURE__ */ new Map(), previous = known;
  function shares(name, t, aspect, hand) {
    const { usual, over, most, longest, shortest, learnPerS, rememberMs } = tune.bones;
    const far = (a, b, deep) => {
      const p = hand[a], q = hand[b];
      return Math.hypot((p.x - q.x) * aspect, p.y - q.y, deep * ((p.z ?? 0) - (q.z ?? 0)) * aspect);
    };
    const kept = known.get(name);
    const mine = !kept || t < kept.last || t - kept.last > rememberMs ? { looks: [], own: FINGERS.map(() => 1), last: t } : kept;
    const passed = (t - mine.last) / 1e3, learned = [...mine.own];
    const before = mine.looks.filter((look) => t - look.t <= rememberMs), palmNow = KNUCKLES.reduce((sum, k) => sum + far(0, k, 1), 0) / KNUCKLES.length;
    const seenTwice = (sizes) => {
      const [first = 0, second = first] = [...sizes].sort((a, b) => b - a);
      return second;
    };
    const palm = Math.max(palmNow, seenTwice(before.map((look) => look.palm))), best = FINGERS.map((_, i) => seenTwice(before.map((look) => look.fingers[i])));
    const long = FINGERS.map((k, i) => (far(k, k + 1, 0) + far(k + 1, k + 2, 0) + far(k + 2, k + 3, 0)) / usual[NAMES[i]]);
    const keep = long.map((length, i) => {
      const others = long.map((now, k) => Math.max(now, best[k])).filter((_, k) => k !== i && k > 0).sort((a, b) => b - a)[1] ?? 0, size = Math.max(palm, others);
      if (!(size > 0)) return 1;
      const ratio = length / size, own = mine.own[i], limit = Math.max(Math.min(most, own * over) * size, best[i]);
      if (ratio <= most) learned[i] = Math.min(longest, Math.max(shortest, own + learnPerS * passed * (ratio > own ? 0.95 : -0.05)));
      return length > limit ? limit / length : 1;
    });
    known.set(name, { looks: [...before, { t, palm: palmNow, fingers: long.map((length, i) => length * keep[i]) }], own: learned, last: t });
    const thrown = far(INDEX + 2, INDEX + 3, 0) > far(INDEX, INDEX + 1, 0) + far(INDEX + 1, INDEX + 2, 0);
    return thrown ? keep.map((share, i) => FINGERS[i] === INDEX ? 1 : share) : keep;
  }
  const hold = (frame) => {
    previous = known;
    known = new Map(known);
    const { t, hands, imageSize, handedness, worldLandmarks } = frame, aspect = imageSize ? imageSize.width / imageSize.height : 16 / 9;
    if (!hands) return frame;
    const names = hands.map((_, i) => String(handedness?.[i] ?? ""));
    const keep = hands.map((hand, i) => {
      const name = names[i];
      return whole(hand) ? shares(names.indexOf(name) === i ? name : `${name} ${i}`, t, aspect, hand) : FINGERS.map(() => 1);
    });
    if (keep.every((hand) => hand.every((share) => share === 1))) return frame;
    return {
      ...frame,
      hands: hands.map((hand, i) => shorter(hand, keep[i])),
      ...worldLandmarks ? { worldLandmarks: worldLandmarks.map((world, i) => world?.length === 21 ? shorter(world, keep[i]) : world) } : {}
    };
  };
  return Object.assign(hold, { undo: () => {
    known = previous;
  } });
}

// scripts/muscle-hand/simple/filters.ts
function createOneEuro2D({ minCutoff, beta, dCutoff = 1 }) {
  const alpha = (hz, dt) => 1 / (1 + 1 / (2 * Math.PI * Math.max(hz, 1e-6)) / dt);
  const axis = () => {
    let x = 0, dx = 0, raw = 0, before = null;
    return (v, t) => {
      if (before === null) {
        x = v;
        raw = v;
        before = t;
        return v;
      }
      const dt = t > before ? (t - before) / 1e3 : 1 / 60, aD = alpha(dCutoff, dt);
      dx = aD * ((v - raw) / dt) + (1 - aD) * dx;
      const a = alpha(minCutoff + beta * Math.abs(dx), dt);
      x = a * v + (1 - a) * x;
      raw = v;
      before = t;
      return x;
    };
  };
  const ax = axis(), ay = axis();
  return { filter: (p, t) => ({ x: ax(p.x, t), y: ay(p.y, t) }) };
}
function createDesp({ alpha }) {
  let s1 = null, s2 = { x: 0, y: 0 }, before = 0, lag1 = 0, lag2 = 0;
  return (t, p) => {
    if (!s1) {
      s1 = { ...p };
      s2 = { ...p };
      before = t;
      return { x: p.x, y: p.y, vx: 0, vy: 0 };
    }
    const dt = Math.max(t - before, 1), keep = Math.pow(1 - alpha, dt / (1e3 / 60)), a = 1 - keep;
    s1 = { x: a * p.x + keep * s1.x, y: a * p.y + keep * s1.y };
    s2 = { x: a * s1.x + keep * s2.x, y: a * s1.y + keep * s2.y };
    lag1 = keep * (dt / 1e3 + lag1);
    lag2 = a * lag1 + keep * (dt / 1e3 + lag2);
    const span = lag2 - lag1, vx = span > 1e-9 ? (s1.x - s2.x) / span : 0, vy = span > 1e-9 ? (s1.y - s2.y) / span : 0;
    before = t;
    return { x: s1.x + vx * lag1, y: s1.y + vy * lag1, vx, vy };
  };
}

// scripts/muscle-hand/simple/core.ts
var DEFAULTS = {
  leadMs: 100,
  coverMs: 200,
  forgetMs: 500,
  euroHz: 8,
  euroBeta: 8,
  wristBeta: 80,
  /** simple: the one euro on the camera's points. */
  cutoff: 8,
  beta: 30,
  /** simple: DESP smoothing, a picture. */
  alpha: 0.5,
  /** simple: how fast the muscles answer, rad/s. */
  pull: 25,
  /** simple: a speed v counts v^2 / (v^2 + gate^2) of itself, so a resting hand's jitter is not led. Picture heights or rad a second. 0: off. */
  gate: 0,
  /** simple: 0 off; else the look-ahead shrinks as the wrist's jitter rises against its travel in the last 200 ms. */
  shake: 3,
  /** simple: 0 off; else the look-ahead also shrinks as the newest wrist speed falls under the window's, to this power. */
  brake: 1,
  /** simple: every muscle's strength, 0 to 1. */
  strength: 1,
  /** simple: 1 leads the finger joints too, 0 only the wrist. */
  fingers: 0
};
var CHAINS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
var DOFS = 2 + CHAINS.length * 4;
var MOST = (i) => i < 2 ? 60 : 800;
var wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function angles(p) {
  const q = [p[0].x, p[0].y], bone = [];
  for (const chain of CHAINS) {
    let from = p[0], was = 0;
    bone.push(chain.map((k) => {
      const to = p[k], a = Math.atan2(to.y - from.y, to.x - from.x), len = Math.hypot(to.x - from.x, to.y - from.y);
      q.push(wrap(a - was));
      was = a;
      from = to;
      return len;
    }));
  }
  return { q, bone };
}
function points(q, bone, like) {
  const out = like.map((p) => ({ ...p }));
  out[0] = { x: q[0], y: q[1], z: like[0].z };
  CHAINS.forEach((chain, f) => {
    let at = out[0], a = 0;
    chain.forEach((k, s) => {
      a += q[2 + f * 4 + s];
      at = { x: at.x + Math.cos(a) * bone[f][s], y: at.y + Math.sin(a) * bone[f][s], z: like[k].z };
      out[k] = at;
    });
  });
  return out;
}
function handsOn(RAPIER, kind, given = {}, makeOld, flat = false) {
  if (kind === "old" && !makeOld) throw new Error("The old method is handed in by the race: the 12-14 copy was taken off the branch after its race; see commit 446b073e");
  const settings = { ...DEFAULTS, ...given };
  const world = new RAPIER.World(flat ? { x: 0, y: 0, z: 0 } : { x: 0, y: 0 });
  const xy = (x, y) => flat ? { x, y, z: 0 } : { x, y }, about = (a) => flat ? { x: 0, y: 0, z: a } : a;
  const still = flat ? { x: 0, y: 0, z: 0, w: 1 } : 0;
  const spin = (b) => flat ? b.angvel().z : b.angvel(), give = (b) => flat ? b.effectiveWorldInvInertia().m33 : b.effectiveWorldInvInertia();
  const make = () => {
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setCanSleep(false));
    world.createCollider(RAPIER.ColliderDesc.ball(0.5).setDensity(1).setCollisionGroups(0), b);
    return b;
  };
  const bodies = Array.from({ length: DOFS - 1 }, make), wrist = bodies[0], joints = bodies.slice(1);
  function move(q, v, place, speed, ms) {
    const steps = Math.max(1, Math.ceil(ms / 8)), dt = ms / steps / 1e3, w = Math.min(settings.pull, 1 / Math.max(1e-4, dt));
    if (ms <= 0) return;
    world.timestep = dt;
    wrist.setTranslation(xy(q[0], q[1]), true);
    wrist.setLinvel(xy(v[0], v[1]), true);
    joints.forEach((b, i) => {
      b.setRotation(still, true);
      b.setAngvel(about(v[i + 2]), true);
    });
    for (let k = 1; k <= steps; k++) {
      const s = Math.max(0, Math.min(1, settings.strength));
      const pull = (i, at2, vel2) => {
        const to = place[i] + speed[i] * dt * k, gap = i < 2 ? to - at2 : wrap(to - at2), want = w * w * gap + 2 * w * (speed[i] - vel2);
        const flexor = Math.min(1, Math.max(0, want / MOST(i))) * s, extensor = Math.min(1, Math.max(0, -want / MOST(i))) * s;
        return (flexor - extensor) * MOST(i);
      };
      const at = wrist.translation(), vel = wrist.linvel(), mass = wrist.mass();
      wrist.resetForces(true);
      wrist.addForce(xy(pull(0, at.x, vel.x) * mass, pull(1, at.y, vel.y) * mass), true);
      joints.forEach((b, i) => {
        b.resetTorques(true);
        b.addTorque(about(pull(i + 2, q[i + 2], spin(b)) / give(b)), true);
      });
      world.step();
      joints.forEach((b, i) => {
        q[i + 2] = q[i + 2] + spin(b) * dt;
      });
      const end = wrist.translation(), ev = wrist.linvel();
      q[0] = end.x;
      q[1] = end.y;
      v[0] = ev.x;
      v[1] = ev.y;
      joints.forEach((b, i) => {
        v[i + 2] = spin(b);
      });
    }
  }
  const one = () => {
    let t = -1, arrived = 0, hand, side = null, aspect = 4 / 3, raw = [], shown = [], bone = [], count = 0;
    const path = [];
    let holdBones = createBoneHold();
    let filters = raw.map(() => null), desps = [], q = new Float64Array(DOFS), v = new Float64Array(DOFS), last = [];
    const place = new Float64Array(DOFS), speed = new Float64Array(DOFS);
    let stage = null;
    const reset = () => {
      path.length = 0;
      t = -1;
      filters = [];
      desps = [];
      last = [];
      count = 0;
      holdBones = createBoneHold();
      stage?.reset();
      stage = null;
    };
    const trust = () => {
      if (path.length < 4) return 0;
      const a = path[0], b = path[path.length - 1], net = Math.hypot(b.x - a.x, b.y - a.y);
      const bends = path.slice(2).map((p, i) => Math.hypot(p.x - 2 * path[i + 1].x + path[i].x, p.y - 2 * path[i + 1].y + path[i].y)).sort((x, y) => x - y);
      const was = path[path.length - 3], newest = Math.hypot(b.x - was.x, b.y - was.y) / (b.t - was.t);
      const braking = settings.brake > 0 && net > 0 ? Math.min(1, newest / (net / (b.t - a.t))) ** settings.brake : 1;
      return net > 0 ? braking * net ** 2 / (net ** 2 + (settings.shake * bends[bends.length >> 1]) ** 2) : 0;
    };
    const answer = (now) => {
      if (t < 0 || now - t > settings.forgetMs) return [];
      let out = shown, ahead = 0;
      if (kind === "simple") {
        ahead = Math.max(0, Math.min(now + settings.leadMs - t, settings.coverMs));
        const to = Float64Array.from(q), vel = Float64Array.from(v), end = new Float64Array(DOFS), pace = new Float64Array(DOFS);
        for (let i = 0; i < DOFS; i++) {
          const lead = i < 2 || settings.fingers ? speed[i] : 0;
          pace[i] = lead;
          end[i] = place[i];
        }
        move(to, vel, end, pace, ahead);
        const g = settings.shake > 0 ? trust() : 1;
        if (g < 1) for (let i = 0; i < DOFS; i++) to[i] = q[i] + g * (to[i] - q[i]);
        out = points(to, bone, shown);
      }
      const back = (p) => ({ x: p.x / aspect, y: p.y, z: p.z / aspect }), led = out.map(back), seen = raw.map(back);
      return [{
        id: 1,
        hand,
        side,
        points: led,
        bent: seen,
        sigma: out.map(() => 4e-3),
        muscles: {},
        angles: {},
        angleSigma: {},
        aheadMs: ahead,
        at: t + ahead,
        atReading: { points: shown.map(back), bent: seen, muscles: {}, angles: {} }
      }];
    };
    const read = (r) => {
      const gap = t < 0 ? Infinity : r.tTaken - t;
      if (gap <= 0) return;
      if (gap > settings.forgetMs) reset();
      aspect = r.aspect;
      hand = r.hand;
      side = r.side ?? side;
      const seenPoints = holdBones({ t: r.tTaken, imageSize: { width: aspect, height: 1 }, hands: [r.points], handedness: [side ?? ""] }).hands[0];
      raw = seenPoints.map((p) => ({ x: p.x * aspect, y: p.y, z: (p.z ?? 0) * aspect }));
      t = r.tTaken;
      arrived = r.tArrived;
      count++;
      if (kind === "plain") {
        shown = raw;
        return;
      }
      if (kind === "old") {
        stage ??= makeOld(RAPIER, settings.leadMs);
        const got = stage.update({ t, hands: [r.points.map((p) => ({ x: p.x, y: p.y, z: p.z ?? 0 }))] }).hands[0];
        shown = got.map((p) => ({ x: p.x * aspect, y: p.y, z: (p.z ?? 0) * aspect }));
        return;
      }
      const calm = raw.map((p, k) => {
        filters[k] ??= createOneEuro2D({ minCutoff: settings.cutoff, beta: settings.beta });
        return { ...p, ...filters[k].filter(p, t) };
      });
      const seen = angles(calm);
      bone = seen.bone;
      const whole2 = seen.q.map((a, i) => i < 2 || !last.length ? a : last[i] + wrap(a - last[i]));
      last = whole2;
      path.push({ t, x: raw[0].x, y: raw[0].y });
      while (path.length && t - path[0].t > 200) path.shift();
      for (let i = 0; i < DOFS; i += 2) {
        desps[i] ??= createDesp({ alpha: settings.alpha });
        const d = desps[i](t, { x: whole2[i], y: whole2[i + 1] });
        const first = count === 1;
        place[i] = first ? whole2[i] : d.x;
        place[i + 1] = first ? whole2[i + 1] : d.y;
        const vx = first ? 0 : d.vx, vy = first ? 0 : d.vy, fast = vx * vx + vy * vy;
        const newest = fast > 0 && Number.isFinite(gap) ? Math.max(0, Math.min(1, ((whole2[i] - q[i]) * vx + (whole2[i + 1] - q[i + 1]) * vy) / (gap / 1e3) / fast)) : 0;
        const g = settings.gate, much = newest * (g > 0 ? fast * newest * newest / (fast * newest * newest + g * g) : 1);
        speed[i] = vx * much;
        speed[i + 1] = vy * much;
      }
      if (count === 1) {
        q = Float64Array.from(whole2);
        v = new Float64Array(DOFS);
      } else move(q, v, place, speed, gap);
      shown = points(q, bone, calm);
    };
    return {
      settings,
      read,
      at: answer,
      reset,
      dispose: reset,
      peek(r, now) {
        read(r);
        return answer(now);
      },
      fit: () => void 0,
      pose: () => [],
      name: kind,
      body: { dispose() {
      } },
      newest: () => arrived,
      taken: () => t
    };
  };
  return () => {
    const hands = /* @__PURE__ */ new Map(), first = one();
    const reset = () => {
      hands.clear();
    };
    return {
      ...first,
      reset,
      dispose: reset,
      read(r) {
        const h = hands.get(r.hand) ?? one();
        hands.set(r.hand, h);
        h.read(r);
        for (const [key, other] of hands) if (r.tTaken - other.taken() > settings.forgetMs) hands.delete(key);
      },
      at(now) {
        return [...hands.values()].flatMap((h) => h.at(now));
      },
      peek(r, now) {
        this.read(r);
        return this.at(now);
      }
    };
  };
}

// core/hand-model/muscle/file.ts
function startMuscleHands(needs) {
  if (!needs.rapier || typeof needs.rapier.World !== "function") throw new Error("[DEGRADED] muscle hand: 3D Rapier was not handed in. No other predictor is used.");
  const make = handsOn(needs.rapier, "simple", needs.settings, void 0, true);
  return () => make();
}
export {
  startMuscleHands
};
