// Made from core/hand-model by scripts/one-hand/bundle.mjs. Do not edit here.
// flagship/whiteboard/shell-look.json
var shell_look_default = { handModel: { cue: { point: { indexMax: 30, outerMin: 44, keepIndexMax: 42, keepOuterMin: 31 }, open: { indexMax: 30, outerMax: 23, keepMax: 39 }, fist: { min: 70, keepMin: 55 }, press: { closeSpeedMin: 70, indexSpeedMax: 65, indexSpeedBeforeMax: 85, indexLookAheadS: 0.05, indexMax: 35, jumpCurlMin: 55, jumpSpeedMin: 140, jumpReopenSpeedMax: 650 }, lift: { indexMax: 30, outerMax: 38, openSpeedMin: 75 } }, shapes: { pointReach: 1.15, armPointReach: 1.25, foldReach: 1.15, palmThumbGap: 0.065, palmFingerReach: 0.07, palmThumbGapOfHand: 0.36, palmFingerReachOfHand: 0.39, thumbBendMax: 45, thumbUpright: 0.65, nearlyStraight: 39 }, stroke: { indexMax: 42, outerMin: 44, indexChangeMax: 25, outerChangeMax: 55, sizeMin: 0.75, sizeMax: 1.33, jumpHandSizes: 2, shapeSlack: 0.6, carryMs: 100, farShare: 0.5, steadyPx: 1.4 }, learn: { steady: 0.03, openMax: 0.02, pointMin: 0.09, spanMin: 0.05, downShare: 0.72, raiseMax: 0.02, keep: 9, forgetMs: 150 }, range: { leadMs: 50, leadMaxMs: 75, horizonMs: 33, horizonMaxMs: 50, aligned: 0.9, finishStepMax: 0.15, previewOfHand: 0.5 }, cursor: { restSpeed: 0.0225, rampSpeed: 0.0525, speedMax: 3, straight: 0.76, hoverMaxMs: 33, forgetMs: 140, holdMs: 120, glideFps: 15, moveMinPx: 1.5, quietMaxPx: 1.5, quietBasePx: 0.65, noiseStartPx: 0.75, noiseShare: 0.15, holdBackPx: 0.72, rampBasePx: 2, rampQuiet: 2 }, drawn: { minCutoff: 1, beta: 10, alpha: 0.5, leadMs: 40, maxLead: 0.08 }, ahead: { desp: { alpha: 0.5, maxLead: 0.08 }, mass: { memoryMs: 60, maxLead: 0.08 }, kalman: { accelNoise: 2e-8, measureNoise: 2e-5, maxLead: 0.08 }, rapier: { alpha: 0.75, maxLead: 0.08, dampingPerS: 1, accelMs: 15, speedGate: 0.08, brakeGain: 5, stepMs: 8 } }, reading: { scoreMin: 0.5, settle: 0.5, backwardDeg: -40 }, clinical: { on: false, study: { name: "", link: "", within: 10 }, spreads: 1.64, fullBarAt: 0.6, cantTellOver: 40, rough: { over: 20, reach: 1.96, words: "Rough guess, wide range" }, steepest: 2.8, leastNearer: 2, mostWorse: 0.5, leastMovement: 0.9, view: { front: 0.87, edge: 0.5, turnedTimes: 2 }, fist: { knuckle: { from: 30, to: 60 }, middle: { from: 50, to: 80 }, half: 45 }, joints: { "thumb.mcp": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 50, leastStraight: 10, leastBent: 20, low: -40, high: 90 }, "thumb.ip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 80, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "index.mcp": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "index.pip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "index.dip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "middle.mcp": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "middle.pip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "middle.dip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "ring.mcp": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "ring.pip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "ring.dip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 }, "little.mcp": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 90, leastStraight: 10, leastBent: 20, low: -45, high: 110 }, "little.pip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 100, leastStraight: 10, leastBent: 25, low: -60, high: 130 }, "little.dip": { straight: { miss: 0, spread: 0 }, bent: { miss: 0, spread: 0 }, reach: 70, leastStraight: 10, leastBent: 20, low: -60, high: 100 } } }, path: { carryOnLostLine: true, steadyPress: false, betweenPoints: false, drawSmoothed: false, boundedHand: false } } };

// core/hand-model/settings.ts
var written = shell_look_default.handModel;
var tune = JSON.parse(JSON.stringify(written));
function useHandSettings(next) {
  const check = (want, got, path2) => {
    if (typeof got !== "object" || !got) throw new Error(`Setting ${path2} is missing`);
    for (const key of Object.keys(got)) if (!Object.hasOwn(want, key)) throw new Error(`Setting ${path2}.${key} is not known`);
    for (const [key, v] of Object.entries(want)) {
      const has = got[key];
      if (typeof v === "object") check(v, has, `${path2}.${key}`);
      else if (typeof has !== typeof v || typeof has === "number" && !Number.isFinite(has)) throw new Error(`Setting ${path2}.${key} is missing or not a ${typeof v}`);
    }
  };
  check(written, next, "handModel");
  const copy = (to, from) => {
    for (const [key, v] of Object.entries(from)) if (typeof v === "object") copy(to[key], v);
    else to[key] = v;
  };
  copy(tune, next);
}
var path = () => tune.path;

// core/hand-model/reading.ts
var FINGERS = ["thumb", "index", "middle", "ring", "little"];
var n = (a, i) => a[i];
var sub = (a, b) => [n(a, 0) - n(b, 0), n(a, 1) - n(b, 1), n(a, 2) - n(b, 2)];
var add = (a, b, k = 1) => [n(a, 0) + k * n(b, 0), n(a, 1) + k * n(b, 1), n(a, 2) + k * n(b, 2)];
var dot = (a, b) => n(a, 0) * n(b, 0) + n(a, 1) * n(b, 1) + n(a, 2) * n(b, 2);
var len = (a) => Math.hypot(...a);
var unit = (a) => {
  const l = len(a) || 1;
  return [n(a, 0) / l, n(a, 1) / l, n(a, 2) / l];
};
var cross = (a, b) => [n(a, 1) * n(b, 2) - n(a, 2) * n(b, 1), n(a, 2) * n(b, 0) - n(a, 0) * n(b, 2), n(a, 0) * n(b, 1) - n(a, 1) * n(b, 0)];
var DEG = 180 / Math.PI;
var RAD = Math.PI / 180;
var between = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * DEG;
var blank = () => Object.fromEntries(FINGERS.map((f, i) => [f, i ? { mcp: null, pip: null, dip: null } : { mcp: null, ip: null }]));
function palmNormal(p, label) {
  const [wrist, index, little] = [p?.[0], p?.[5], p?.[17]];
  if (!wrist || !index || !little || label !== "Left" && label !== "Right") return null;
  const c = cross(sub(index, wrist), sub(little, wrist));
  return len(c) > 0 ? unit(label === "Right" ? c : [-n(c, 0), -n(c, 1), -n(c, 2)]) : null;
}
function oneHandModel(input = {}) {
  const { label, mirroredInput, score = 1, image, world } = input;
  const side = label === "Left" || label === "Right" ? mirroredInput ? label === "Left" ? "Right" : "Left" : label : null, angles2 = blank();
  const read = { side, angles: angles2, image: image ?? null, world: world ?? null };
  if (!world?.length || !image?.length || score < tune.reading.scoreMin) return read;
  const p = world.map((q, i) => {
    const s = image[i];
    return q && s && [q.x, q.y, q.z].every(Number.isFinite) && s.x >= 0 && s.x <= 1 && s.y >= 0 && s.y <= 1 ? [q.x, q.y, q.z] : null;
  });
  const palm2 = palmNormal(p, label);
  FINGERS.forEach((f, i) => {
    const ids = i ? [0, 4 * i + 1, 4 * i + 2, 4 * i + 3, 4 * i + 4] : [1, 2, 3, 4];
    Object.keys(angles2[f]).forEach((name, k) => {
      const [a, j, b] = ids.slice(k, k + 3).map((id) => p[id]);
      if (!a || !j || !b || !palm2) return;
      const u0 = unit(sub(j, a)), u = unit(sub(b, j));
      if (i && !k) {
        const along = unit(add(u0, palm2, -dot(u0, palm2))), out = dot(u, palm2), flat = add(u, palm2, -out);
        angles2[f][name] = Math.atan2(out, len(flat) * (dot(flat, along) < 0 ? -1 : 1)) * DEG;
        return;
      }
      let axis;
      if (i) {
        const mcp = p[4 * i + 1], wrist = p[0];
        if (!mcp || !wrist) return;
        axis = cross(unit(add(sub(mcp, wrist), palm2, -dot(sub(mcp, wrist), palm2))), palm2);
      } else {
        const little = p[17];
        if (!little) return;
        axis = cross(u0, unit(add(palm2, unit(sub(little, j)))));
      }
      const signed = (v) => between(u0, v) * (dot(cross(u0, v), axis) < 0 ? -1 : 1), bend2 = signed(u);
      const turned = name === "dip" && bend2 < tune.reading.backwardDeg ? signed([n(u, 0), n(u, 1), -n(u, 2)]) : bend2;
      angles2[f][name] = turned > 0 ? turned : bend2;
    });
  });
  return read;
}
function settle(shown, angles2) {
  return Object.fromEntries(FINGERS.map((f) => [f, Object.fromEntries(Object.entries(angles2[f]).map(([j, v]) => {
    const was = shown?.[f]?.[j];
    return [j, v === null ? null : was == null ? v : was + (v - was) * tune.reading.settle];
  }))]));
}
var START = { index: 5, middle: 9, ring: 13, little: 17 };
function curl(points, finger2, aspect) {
  const k = START[finger2], at5 = (i) => {
    const q = points[i];
    return [q.x * aspect, q.y, (q.z ?? 0) * aspect];
  };
  const bone2 = (i) => sub(at5(k + i + 1), at5(k + i));
  const turn = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) * 180 / Math.PI;
  return turn(bone2(0), bone2(1)) + turn(bone2(1), bone2(2));
}
var rotate = (v, k, a) => add(add(add([0, 0, 0], v, Math.cos(a)), cross(k, v), Math.sin(a)), k, dot(k, v) * (1 - Math.cos(a)));
var INSIDE = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
var asWorld = (points) => points.map(([x, y, z]) => ({ x, y, z }));
var restAngles = (rest, side) => oneHandModel({ label: side, mirroredInput: false, image: INSIDE, world: asWorld(Array.from({ length: 21 }, (_, i) => rest[i])) }).angles;
function posed(rest, side, angles2) {
  const r = (i) => rest[i];
  const p = Array.from({ length: 21 }, (_, i) => [...r(i)]);
  if (!angles2) return p;
  const at5 = (i) => p[i], base = restAngles(rest, side);
  const bend2 = (f, j) => (angles2[f]?.[j] ?? base[f][j]) * RAD;
  const palm2 = palmNormal(p, side);
  FINGERS.forEach((f, i) => {
    if (!i) return;
    const k = 4 * i + 1, d = sub(r(k + 1), r(k)), flat = unit(add(d, palm2, -dot(d, palm2)));
    let a = 0;
    ["mcp", "pip", "dip"].forEach((j, m) => {
      a += bend2(f, j);
      p[k + m + 1] = add(at5(k + m), add(add([0, 0, 0], flat, Math.cos(a)), palm2, Math.sin(a)), len(sub(r(k + m + 1), r(k + m))));
    });
  });
  let u = unit(sub(r(2), r(1)));
  [["mcp", 2], ["ip", 3]].forEach(([j, k]) => {
    const toward = unit(add(palm2, unit(sub(r(17), at5(k)))));
    u = rotate(u, unit(cross(u, toward)), bend2("thumb", j));
    p[k + 1] = add(at5(k), u, len(sub(r(k + 1), r(k))));
  });
  return p;
}

// core/hand-model/curl.ts
var delta = (a, b, aspect) => [(b.x - a.x) * aspect, b.y - a.y, ((b.z ?? 0) - (a.z ?? 0)) * aspect];
var length = (v) => Math.hypot(...v);
var angle = (a, b) => {
  const cosine = (0 + a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (length(a) * length(b));
  return Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
};
var validPoint = (p) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z ?? 0);
var bone = (hand, i, j, aspect) => delta(hand[i], hand[j], aspect);
var bones = (hand, k, aspect) => [bone(hand, k, k + 1, aspect), bone(hand, k + 1, k + 2, aspect), bone(hand, k + 2, k + 3, aspect)];
var fingerBend = (hand, knuckle, aspect) => {
  const [a, b, c] = bones(hand, knuckle, aspect);
  return angle(a, b) + angle(b, c);
};
function fingerCurl(hand, k, scale3, useWorld) {
  for (let i = k; i < k + 4; i++) if (!validPoint(hand[i]) || useWorld && !Number.isFinite(hand[i].z)) return NaN;
  const [a, b, c] = bones(hand, k, scale3);
  if ([a, b, c].some((v) => length(v) <= 1e-9)) return NaN;
  return useWorld ? angle(a, b) + angle(b, c) : length(bone(hand, k, k + 3, scale3)) / (length(a) + length(b) + length(c));
}
function thumbDirection(hand, aspect) {
  const [a, b, c] = bones(hand, 1, aspect), axis = bone(hand, 1, 4, aspect);
  if (angle(a, b) + angle(b, c) > tune.shapes.thumbBendMax || ![a, b, c].every((v) => length(v) > 1e-9) || Math.abs(axis[1]) < tune.shapes.thumbUpright * length(axis)) return null;
  return axis[1] < 0 ? "up" : "down";
}
var timeTo = (distance2, speed) => Math.max(0, distance2) * 1e3 / speed;
function createCurlSignal(config) {
  const ring = new Array(config.samples), at5 = (i) => ring[i % ring.length];
  let count = 0, next = 0;
  const moving = { index: false, outer: false };
  const reset = () => {
    count = next = 0;
    moving.index = moving.outer = false;
  };
  function push(sample) {
    const before = count ? at5(next + ring.length - 1) : void 0, earlier = count >= 2 ? at5(next + ring.length - 2) : void 0;
    const gap3 = before ? sample.t - before.t : Infinity;
    if (!Number.isFinite(sample.t) || gap3 <= 0 || gap3 > config.maxGapMs) reset();
    ring[next] = sample;
    next = (next + 1) % ring.length;
    count = Math.min(count + 1, ring.length);
    const oldest = at5(next + ring.length - count), continuous = count === ring.length;
    const motion = (key) => {
      const slope = continuous ? (sample[key] - oldest[key]) * 1e3 / (sample.t - oldest.t) : 0;
      const tail = before && gap3 > 0 && gap3 <= config.maxGapMs ? (sample[key] - before[key]) * 1e3 / gap3 : 0;
      const finished = continuous && moving[key] && Math.abs(slope) <= config.settleRate && Math.abs(tail) <= config.settleRate;
      const prior = before && earlier ? (before[key] - earlier[key]) * 1e3 / (before.t - earlier.t) : 0;
      const rate = slope * tail > 0 && tail * prior > 0 ? Math.sign(slope) * Math.min(Math.abs(slope), Math.abs(tail), Math.abs(prior)) : 0;
      if (finished) moving[key] = false;
      else if (Math.abs(rate) >= config.minRate) moving[key] = true;
      return { level: sample[key], rate, recentRate: tail, finished };
    };
    return { index: motion("index"), outer: motion("outer"), continuous };
  }
  return { push, reset };
}
var KNUCKLES = [5, 9, 13, 17];
var OTHERS = [1, 2, 3];
function createJointAngleCue(maxGapMs) {
  let last, prior, pose = null;
  const reset = () => {
    last = prior = void 0;
    pose = null;
  };
  function push(hand, aspect, t) {
    const bends2 = KNUCKLES.map((k) => fingerBend(hand, k, aspect));
    if (!Number.isFinite(t) || !bends2.every(Number.isFinite)) {
      reset();
      return null;
    }
    const dt = last ? t - last.t : 0;
    if (last && (!(dt > 0) || dt > maxGapMs)) reset();
    const slope = (a, b) => a.bends.map((x, i) => (x - b.bends[i]) * 1e3 / (a.t - b.t));
    const now = { t, bends: bends2 }, v = last ? slope(now, last) : null, pv = prior && last ? slope(last, prior) : null;
    const { point, open, fist, press, lift: raise } = tune.cue, ix = bends2[0], outer = bends2.slice(1);
    if (pose === "point" && (ix > point.keepIndexMax || !outer.every((x) => x >= point.keepOuterMin))) pose = null;
    if (pose === "open" && (ix > open.keepMax || !outer.every((x) => x <= open.keepMax))) pose = null;
    if (pose === "fist" && !bends2.every((x) => x >= fist.keepMin)) pose = null;
    if (bends2.every((x) => x >= fist.min)) pose = "fist";
    else if (ix <= open.indexMax && outer.every((x) => x <= open.outerMax)) pose = "open";
    else if (ix <= point.indexMax && outer.every((x) => x >= point.outerMin)) pose = "point";
    let commit = false, lift = false;
    if (v && pv && last) {
      const fast = (sign, min) => OTHERS.every((i) => sign * v[i] >= min && sign * pv[i] >= min / 2), was = last.bends.slice(1);
      const quietIndex = v[0] <= press.indexSpeedMax && pv[0] <= press.indexSpeedBeforeMax && ix + Math.max(0, v[0]) * press.indexLookAheadS <= press.indexMax;
      const entered = was.every((x) => x >= press.jumpCurlMin) && pv.slice(1).every((x) => x >= press.jumpSpeedMin);
      const holdsPoint = outer.every((x) => x >= press.jumpCurlMin) && v.slice(1).every((x) => x >= -press.jumpReopenSpeedMax);
      commit = pose === "point" && quietIndex && (fast(1, press.closeSpeedMin) && was.every((x) => x >= point.outerMin) || entered && holdsPoint);
      lift = ix <= raise.indexMax && outer.every((x) => x <= raise.outerMax) && fast(-1, raise.openSpeedMin);
    }
    prior = last;
    last = now;
    return { pose, commit, lift };
  }
  return { push, reset };
}

// core/hand-model/hand-readings.ts
var CURLS = ["index", "middle", "ring", "little"];
var readHands = (hands, aspect) => hands.flatMap(({ label, score, image, world, predicted = false }) => {
  const read = (points) => oneHandModel({ label, mirroredInput: false, score, image, world: points });
  const first = read(world), flat = read(image.map((q) => ({ x: q.x * aspect, y: q.y, z: q.z * aspect })));
  if (!first?.angles || !flat?.angles) return [];
  const { side, angles: angles2 } = first, palm2 = palmNormal(world.map((q) => [q.x, q.y, q.z]), label), wrist = image[0], middle7 = image[9];
  const size4 = Math.hypot((middle7.x - wrist.x) * aspect, middle7.y - wrist.y);
  const bends2 = CURLS.map((f, i) => {
    const k = 4 * i + 5, bend2 = image.slice(k, k + 4).every(validPoint) ? fingerBend(image, k, aspect) : NaN;
    return [f, Number.isFinite(bend2) ? bend2 : null];
  });
  return [{
    side,
    predicted,
    angles: angles2,
    flat: flat.angles,
    curl: Object.fromEntries(bends2),
    square: palm2 ? Math.abs(palm2[2]) : 1,
    share: size4,
    at: { x: (wrist.x + middle7.x) / 2 * aspect, y: (wrist.y + middle7.y) / 2, size: size4 },
    image
  }];
});

// core/hand-model/openxr.ts
var OPENXR_JOINTS = [
  "PALM",
  "WRIST",
  "THUMB_METACARPAL",
  "THUMB_PROXIMAL",
  "THUMB_DISTAL",
  "THUMB_TIP",
  ...["INDEX", "MIDDLE", "RING", "LITTLE"].flatMap((f) => ["METACARPAL", "PROXIMAL", "INTERMEDIATE", "DISTAL", "TIP"].map((j) => `${f}_${j}`))
];
var SOURCE = [null, 0, 1, 2, 3, 4, null, 5, 6, 7, 8, null, 9, 10, 11, 12, null, 13, 14, 15, 16, null, 17, 18, 19, 20];
var RADIUS_RATIO = [0.3, 0.22, 0.15, 0.14, 0.12, 0.1, 0.15, 0.115, 0.1, 0.09, 0.085, 0.15, 0.115, 0.1, 0.09, 0.085, 0.14, 0.11, 0.095, 0.085, 0.08, 0.13, 0.1, 0.09, 0.08, 0.075];
var FINGERS2 = [{ mcp: 5, along: 0.22 }, { mcp: 9, along: 0.18 }, { mcp: 13, along: 0.2 }, { mcp: 17, along: 0.25 }];
var sub2 = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
var add2 = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
var mul = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
var dot2 = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
var cross2 = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
var len2 = (a) => Math.hypot(a.x, a.y, a.z);
var lerp = (a, b, t) => add2(a, mul(sub2(b, a), t));
var unit2 = (a) => {
  const l = len2(a);
  return l > 1e-9 ? mul(a, 1 / l) : null;
};
function quatFromAxes(x, y, z) {
  const tr = x.x + y.y + z.z;
  let q;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    q = { w: 0.25 * s, x: (y.z - z.y) / s, y: (z.x - x.z) / s, z: (x.y - y.x) / s };
  } else if (x.x > y.y && x.x > z.z) {
    const s = Math.sqrt(1 + x.x - y.y - z.z) * 2;
    q = { w: (y.z - z.y) / s, x: 0.25 * s, y: (y.x + x.y) / s, z: (z.x + x.z) / s };
  } else if (y.y > z.z) {
    const s = Math.sqrt(1 + y.y - x.x - z.z) * 2;
    q = { w: (z.x - x.z) / s, x: (y.x + x.y) / s, y: 0.25 * s, z: (z.y + y.z) / s };
  } else {
    const s = Math.sqrt(1 + z.z - x.x - y.y) * 2;
    q = { w: (x.y - y.x) / s, x: (z.x + x.z) / s, y: (z.y + y.z) / s, z: 0.25 * s };
  }
  const n2 = Math.hypot(q.x, q.y, q.z, q.w);
  return { x: q.x / n2, y: q.y / n2, z: q.z / n2, w: q.w / n2 };
}
function imageToMetric(points, o) {
  if (points.length !== 21) return null;
  const raw = points.map((p) => ({ x: (o.mirrored ? -1 : 1) * (p.x - 0.5) * o.aspect, y: -(p.y - 0.5), z: -(p.z ?? 0) * (o.depthScale ?? 1) * o.aspect }));
  const w = raw[0], m = raw[9];
  if (!w || !m) return null;
  const size4 = len2(sub2(m, w));
  if (!(size4 > 1e-6)) return null;
  const k = (o.handSizeMeters ?? 0.095) / size4;
  return raw.map((p) => mul(p, k));
}
function adaptHand(points, o) {
  const no = (reason) => ({ ok: false, reason });
  if (points.length !== 21) return no("needs 21 points");
  if (!points.every((q) => Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z))) return no("non-finite point");
  const p = (i) => points[i];
  const wrist = p(0), handSize = len2(sub2(p(9), wrist));
  if (!(handSize > 1e-6)) return no("hand has no size (wrist and middle knuckle coincide)");
  const sign = o.handedness === "Right" ? 1 : -1;
  const palmNormal2 = unit2(mul(cross2(sub2(p(5), wrist), sub2(p(17), wrist)), sign));
  if (!palmNormal2) return no("palm is degenerate (wrist, index and little knuckles are collinear)");
  const lateral = unit2(sub2(p(5), p(17)));
  if (!lateral) return no("knuckle line is degenerate");
  const knuckleMean = mul(add2(add2(p(5), p(9)), add2(p(13), p(17))), 0.25);
  const pos = SOURCE.map((s, j) => {
    if (s !== null) return p(s);
    const f = j ? FINGERS2[(j - 6) / 5] : void 0;
    return f ? lerp(wrist, p(f.mcp), f.along) : lerp(wrist, knuckleMean, 0.5);
  });
  const at5 = (j) => pos[j];
  const next = (a, b) => unit2(sub2(at5(b), at5(a)));
  const dir = [next(0, 12), next(1, 0), next(2, 3), next(3, 4), next(4, 5), next(4, 5)];
  for (let b = 6; b < 26; b += 5) dir.push(next(b, b + 1), next(b + 1, b + 2), next(b + 2, b + 3), next(b + 3, b + 4), next(b + 3, b + 4));
  if (dir.some((d) => d === null)) return no("zero-length bone (two landmarks coincide)");
  const way = (j) => dir[j];
  const outOfPalm = (d, finger2) => {
    let out = palmNormal2;
    if (finger2 >= 0) {
      const b = 6 + finger2 * 5, axis = cross2(way(b + 1), way(b + 3)), s = len2(axis);
      if (s > 0.08) {
        let lat = mul(axis, 1 / s);
        if (dot2(lat, lateral) < 0) lat = mul(lat, -1);
        out = mul(cross2(lat, d), sign);
      }
    }
    return unit2(sub2(out, mul(d, dot2(out, d)))) ?? palmNormal2;
  };
  const joints = pos.map((position, j) => {
    const d = way(j), z = mul(d, -1), y = mul(outOfPalm(d, j >= 6 ? Math.floor((j - 6) / 5) : -1), -1);
    const yo = unit2(sub2(y, mul(z, dot2(y, z)))) ?? y;
    return {
      name: OPENXR_JOINTS[j],
      index: j,
      position,
      orientation: quatFromAxes(cross2(yo, z), yo, z),
      radius: RADIUS_RATIO[j] * handSize,
      origin: SOURCE[j] === null ? "estimated" : "tracked"
    };
  });
  return { ok: true, hand: { handedness: o.handedness, handSize, joints } };
}

// core/hand-model/bones.ts
var sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var mul2 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
var dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var len3 = (a) => Math.hypot(a[0], a[1], a[2]);
var norm = (a) => {
  const l = len3(a);
  return l > 1e-12 ? mul2(a, 1 / l) : [0, 0, 0];
};
var finite = (p) => Array.isArray(p) && p.length >= 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
var get = (a, i) => a[i];
var SEGMENTS = [
  { id: "palm", a: 0, b: 9, anchor: "a", ref: "lat", stretch: false },
  { id: "mc1", a: 1, b: 2, anchor: "b", ref: "nrm", stretch: true },
  { id: "pp1", a: 2, b: 3, anchor: "a", ref: "nrm", stretch: true },
  { id: "dp1", a: 3, b: 4, anchor: "a", ref: "nrm", stretch: true },
  ...[5, 9, 13, 17].flatMap((k, i) => [
    { id: `mc${i + 2}`, a: 0, b: k, anchor: "b", ref: "lat", stretch: false },
    { id: `pp${i + 2}`, a: k, b: k + 1, anchor: "a", ref: "lat", stretch: true },
    { id: `mp${i + 2}`, a: k + 1, b: k + 2, anchor: "a", ref: "lat", stretch: true },
    { id: `dp${i + 2}`, a: k + 2, b: k + 3, anchor: "a", ref: "lat", stretch: true }
  ]),
  { id: "forearm", a: "elbow", b: 0, anchor: "b", ref: "lat", stretch: true },
  { id: "upperarm", a: "shoulder", b: "elbow", anchor: "b", ref: "arm", stretch: true }
];
var SEGMENT_INDEX = Object.fromEntries(SEGMENTS.map((s, i) => [s.id, i]));
var STRETCH = [0.7, 1.4];
var ARM_STRETCH = [0.75, 1.25];
function apply(M, v) {
  const m = (i) => M[i];
  return [m(0) * v[0] + m(1) * v[1] + m(2) * v[2] + m(9), m(3) * v[0] + m(4) * v[1] + m(5) * v[2] + m(10), m(6) * v[0] + m(7) * v[1] + m(8) * v[2] + m(11)];
}
function refAxes(J) {
  return { lat: norm(sub3(get(J, 5), get(J, 17))), nrm: norm(cross3(sub3(get(J, 5), get(J, 0)), sub3(get(J, 17), get(J, 0)))) };
}
function frame(d, r, fallback) {
  let e = sub3(r, mul2(d, dot3(r, d)));
  if (len3(e) < 0.2) e = sub3(fallback, mul2(d, dot3(fallback, d)));
  e = norm(e);
  return [d, e, cross3(d, e)];
}
function palmSize(J) {
  const to = (a, b) => len3(sub3(get(J, a), get(J, b)));
  return to(0, 5) + to(0, 17) + to(5, 17) + to(0, 9);
}
function segmentMatrix(R0, R, s, k) {
  const F0 = frame(...R0), F = frame(...R), Lm = [], AX = [0, 1, 2];
  for (const r of AX) for (const c of AX) Lm.push(F[0][r] * F0[0][c] + F[1][r] * F0[1][c] + F[2][r] * F0[2][c]);
  const d0 = R0[0], out = new Float64Array(12);
  for (const r of AX) for (const c of AX) {
    let v = 0;
    for (const m of AX) v += get(Lm, r * 3 + m) * ((m === c ? 1 : 0) + (k - 1) * d0[m] * d0[c]);
    out[r * 3 + c] = s * v;
  }
  return out;
}
function pin(M, from, to) {
  const w = apply(M, from);
  M[9] = get(M, 9) + (to[0] - w[0]);
  M[10] = get(M, 10) + (to[1] - w[1]);
  M[11] = get(M, 11) + (to[2] - w[2]);
  return M;
}
function poseChains(rest, cmc, H, s, A0, A, fitted) {
  const rot = segmentMatrix([norm(sub3(get(rest, 9), get(rest, 0))), A0.lat, A0.nrm], [norm(sub3(get(H, 9), get(H, 0))), A.lat, A.nrm], s, 1);
  pin(rot, get(rest, 0), get(H, 0));
  const points = H.slice(), roots = {};
  const at5 = (a, b, length2, fallback) => {
    const v = sub3(b, a), d = len3(v);
    return add3(a, mul2(d > 1e-8 ? mul2(v, 1 / d) : fallback, length2));
  };
  for (let finger2 = 0; finger2 < 5; finger2++) {
    const start = 1 + finger2 * 4, end = start + 3, c0 = get(cmc, finger2), c = apply(rot, c0);
    roots[start] = c;
    if (fitted) continue;
    if (finger2 === 0) points[start] = c;
    else {
      const base = len3(sub3(get(rest, start), c0)) * s, observed2 = len3(sub3(get(H, start), c));
      const limit = Math.min(base * 1.12, Math.max(base * 0.88, observed2));
      points[start] = at5(c, get(H, start), limit, norm(sub3(apply(rot, get(rest, start)), c)));
    }
    const lengths = {}, directions = {};
    let sum = 0, observed = 0;
    for (let j = start; j < end; j++) {
      const r = len3(sub3(get(rest, j + 1), get(rest, j))) * s, v = sub3(get(H, j + 1), j === start ? get(points, start) : get(H, j));
      lengths[j] = r;
      sum += r;
      observed += len3(v);
      directions[j] = len3(v) > 1e-8 ? norm(v) : norm(sub3(apply(rot, get(rest, j + 1)), apply(rot, get(rest, j))));
    }
    const proportion = Math.max(0.8, Math.min(1.1, observed / sum)), root = get(points, start), tip = get(H, end);
    for (let j = start; j < end; j++) lengths[j] = get(lengths, j) * proportion;
    if (len3(sub3(tip, root)) >= sum * proportion) {
      const axis = norm(sub3(tip, root));
      for (let j = start; j < end; j++) points[j + 1] = add3(get(points, j), mul2(axis, get(lengths, j)));
    } else for (let pass = 0; pass < 9; pass++) {
      points[end] = tip;
      for (let j = end - 1; j >= start; j--) points[j] = at5(get(points, j + 1), get(points, j), get(lengths, j), mul2(get(directions, j), -1));
      points[start] = root;
      for (let j = start; j < end; j++) points[j + 1] = at5(get(points, j), get(points, j + 1), get(lengths, j), get(directions, j));
      if (len3(sub3(get(points, end), tip)) < sum * 1e-3) break;
    }
  }
  return { points, roots };
}
function solve(rest, live) {
  const stretchY = live?.stretchY && live.stretchY > 0 ? live.stretchY : 1;
  const H = stretchY === 1 ? live?.hand : live?.hand?.map((p) => [p[0], p[1] / stretchY, p[2]]);
  if (!live || !Array.isArray(H) || H.length < 21 || !H.slice(0, 21).every(finite)) return null;
  const hand = H, s = palmSize(hand) / palmSize(rest);
  if (!(s > 1e-6) || !Number.isFinite(s)) return null;
  const A0 = refAxes(rest), A = refAxes(hand), mats = new Float64Array(SEGMENTS.length * 12);
  const elbow = finite(live.elbow) ? live.elbow : null, shoulder = elbow && finite(live.shoulder) ? live.shoulder : null;
  const has = { forearm: !!elbow, upperarm: !!shoulder };
  const chain = rest.cmc ? poseChains(rest, rest.cmc, hand, s, A0, A, live.fitted) : null;
  const J = { ...chain?.points ?? hand, elbow, shoulder };
  const of = (from, k) => from[k];
  SEGMENTS.forEach((seg, i) => {
    let M;
    if (seg.id === "forearm" && !has.forearm || seg.id === "upperarm" && !has.upperarm) {
      const from = SEGMENT_INDEX[seg.id === "forearm" ? "palm" : "forearm"] * 12;
      M = mats.slice(from, from + 12);
    } else {
      const mc = chain && seg.id.startsWith("mc") && seg.a === 0, b1 = seg.b;
      const a0 = mc ? get(rest.cmc, (b1 - 1) / 4) : of(rest, seg.a), b0 = of(rest, seg.b);
      const a = mc ? get(chain.roots, b1) : of(J, seg.a), b = seg.id === "palm" ? get(hand, 9) : of(J, seg.b);
      const d0 = norm(sub3(b0, a0)), d = norm(sub3(b, a));
      let r0, r;
      if (seg.ref === "arm") {
        r0 = cross3(d0, norm(sub3(get(rest, 0), of(rest, "elbow"))));
        r = cross3(d, norm(sub3(get(hand, 0), elbow)));
        if (len3(r) < 0.15 || len3(r0) < 0.15) {
          r0 = A0.nrm;
          r = A.nrm;
        }
      } else {
        r0 = A0[seg.ref];
        r = A[seg.ref];
      }
      const other = seg.ref === "lat" ? "nrm" : "lat", lim = seg.id === "forearm" || seg.id === "upperarm" ? ARM_STRETCH : STRETCH;
      const k = mc || seg.stretch ? Math.max(lim[0], Math.min(lim[1], len3(sub3(b, a)) / (s * len3(sub3(b0, a0)) || 1))) : 1;
      M = segmentMatrix([d0, r0, A0[other]], [d, r, A[other]], s, k);
      M[9] = M[10] = M[11] = 0;
      if (seg.anchor === "a") pin(M, a0, a);
      else pin(M, b0, b);
    }
    mats.set(M, i * 12);
    if (seg.id === "palm") J[1] = apply(M, get(rest, 1));
  });
  if (stretchY !== 1) for (let o = 0; o < mats.length; o += 12) for (const i of [3, 4, 5, 10]) mats[o + i] = get(mats, o + i) * stretchY;
  return mats.every(Number.isFinite) ? { mats, scale: s, has } : null;
}

// core/hand-model/bone-motion.ts
var at = (a, i) => a[i];
var THREE = [0, 1, 2];
var digits = Object.freeze(["thumb", "index", "middle", "ring", "little"]);
var starts = [1, 5, 9, 13, 17];
var normalRange = [[0, 1.5708], [0, 1.5708], [0, 1.5708]];
var thumbRange = [[-0.785, 0.785], [-0.524, 1.047], [-0.349, 1.396]];
var rangeOf = (digit, joint) => at(digit ? normalRange : thumbRange, joint);
var diff = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var dp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross4 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var scale = (a, v) => [a[0] * v, a[1] * v, a[2] * v];
var size = (a) => Math.sqrt(dp(a, a));
var unit3 = (a) => size(a) > 1e-7 ? scale(a, 1 / size(a)) : null;
var reject = (v, n2) => diff(v, scale(n2, dp(v, n2)));
var clamp = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
var wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
var bounded = (digit, i, v) => clamp(v, rangeOf(digit, i));
var validId = (id) => typeof id === "number" && Number.isSafeInteger(id) && id >= 0 || typeof id === "string" && id.length > 0 && id.length <= 96;
function measurements(hand, aspect, mirrored) {
  const { landmarks: l, handedness: side } = hand;
  if (!["Right", "Left"].includes(side) || !Array.isArray(l) || l.length !== 21) return null;
  const p = [];
  for (const v of l) {
    if (![v?.x, v?.y, v?.z].every(Number.isFinite) || Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > 4) return null;
    p.push([v.x, v.y / aspect, v.z]);
  }
  const axis = diff(at(p, 9), at(p, 0)), width = diff(at(p, 5), at(p, 17));
  const span = size(axis), plane = unit3(cross4(axis, width));
  if (!plane || span < 4e-3 || size(width) < 0.12 * span || size(cross4(axis, width)) < 0.08 * span * size(width)) return null;
  const normal = scale(plane, (side === "Right" ? 1 : -1) * (mirrored ? 1 : -1));
  const obs = [];
  for (let d = 0; d < 5; d++) {
    const k = at(starts, d), bone2 = (i) => diff(at(p, k + i + 1), at(p, k + i)), bones2 = [bone2(0), bone2(1), bone2(2)];
    const lengths = [size(bones2[0]), size(bones2[1]), size(bones2[2])];
    if (lengths.some((v) => v < 8e-3 * span || v > 2 * span)) return null;
    let x, y;
    if (d === 0) {
      x = unit3(diff(at(p, 1), at(p, 0)));
      if (!x) return null;
      y = unit3(reject(diff(at(p, 17), at(p, 1)), x)) ?? unit3(reject(normal, x));
    } else {
      const tangent = reject(bones2[0], normal);
      x = unit3(size(tangent) > 0.16 * lengths[0] ? tangent : reject(diff(at(p, k), at(p, 0)), normal));
      y = normal;
    }
    if (!x || !y) return null;
    const target = [0, 0, 0];
    let last = 0, clipped = 0;
    for (const j of THREE) {
      const u = dp(bones2[j], x), v = dp(bones2[j], y);
      if (Math.hypot(u, v) < 0.025 * lengths[j]) return null;
      const a = Math.atan2(v, u), raw = wrap(a - last);
      target[j] = bounded(d, j, raw);
      clipped += Number(Math.abs(raw - target[j]) > 1e-6);
      last = a;
    }
    obs.push({ x, y, root: at(p, k), lengths, target, clipped });
  }
  return obs;
}
function build(R, sample) {
  const world = new R.World({ x: 0, y: 0 });
  world.numSolverIterations = 6;
  const palm2 = world.createRigidBody(R.RigidBodyDesc.fixed());
  const chains = digits.map((_, d) => {
    let parent = palm2, x = 0, y = d * 3, angle2 = 0, prevLength = 0;
    const bodies = [], joints = [];
    for (const j of THREE) {
      const len4 = [1, 0.67, 0.47][j];
      angle2 += at(sample, d).target[j];
      const dx = Math.cos(angle2) * len4 / 2, dy = Math.sin(angle2) * len4 / 2;
      const b = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x + dx, y + dy).setRotation(angle2).setAngularDamping(1.8).setCanSleep(false));
      world.createCollider(R.ColliderDesc.cuboid(len4 / 2, 0.04).setMass(len4).setSensor(true), b);
      const hinge = world.createImpulseJoint(R.JointData.revolute(j ? { x: prevLength / 2, y: 0 } : { x, y }, { x: -len4 / 2, y: 0 }), parent, b, true);
      hinge.setLimits(...rangeOf(d, j));
      hinge.configureMotorModel(R.MotorModel.ForceBased);
      hinge.setMotorMaxForce([6e3, 3e3, 1500][j]);
      parent = b;
      prevLength = len4;
      x += 2 * dx;
      y += 2 * dy;
      bodies.push(b);
      joints.push(hinge);
    }
    return { bodies, joints };
  });
  function step(dt, obs, aspect, hand) {
    const n2 = dt ? Math.ceil(dt * 0.18 - 1e-8) : 1;
    world.timestep = dt ? dt / (1e3 * n2) : 1 / 180;
    const drive = {}, angles2 = {};
    let clamps = 0, inputClamps = 0, peakRawExcess = 0;
    for (let d = 0; d < 5; d++) {
      const motor = at(chains, d), q = at(obs, d).target;
      let prev = 0;
      inputClamps += at(obs, d).clipped;
      drive[at(digits, d)] = motor.bodies.map((body, i) => {
        const a = body.rotation(), error = at(q, i) - wrap(a - prev);
        prev = a;
        at(motor.joints, i).configureMotorPosition(at(q, i), 8e3, 350);
        return clamp(error * 4, [-1, 1]);
      });
    }
    for (let j = 0; j < n2; j++) world.step();
    const landmarks = hand.landmarks.map(({ x, y, z }) => ({ x, y, z }));
    for (let d = 0; d < 5; d++) {
      const { x, y, root, lengths } = at(obs, d), name = at(digits, d);
      let prev = 0, a = 0;
      const pos = [...root];
      angles2[name] = at(chains, d).bodies.map((b, i) => {
        const r = b.rotation();
        if (!Number.isFinite(r)) throw Error("nonfinite physics");
        const raw = wrap(r - prev), q = bounded(d, i, raw);
        prev = r;
        a += q;
        const excess = Math.abs(raw - q);
        clamps += Number(excess > 1e-6);
        peakRawExcess = Math.max(peakRawExcess, excess);
        for (const j of THREE) pos[j] += at(lengths, i) * (Math.cos(a) * x[j] + Math.sin(a) * y[j]);
        landmarks[at(starts, d) + i + 1] = { x: pos[0], y: pos[1] * aspect, z: pos[2] };
        return q;
      });
    }
    return {
      id: hand.id,
      handedness: hand.handedness,
      landmarks,
      angles: angles2,
      drive,
      inputClamps,
      clamps,
      peakRawExcess,
      substeps: n2,
      joints: world.impulseJoints.len(),
      fresh: !dt
    };
  }
  return { step, dispose: () => world.free() };
}
function createSolver(R) {
  if (R.version() !== "0.21.0") throw Error("Initialize pinned Rapier2D 0.21.0 first");
  const slots = /* @__PURE__ */ new Map();
  let last = -Infinity, closed = false;
  function drop(id) {
    slots.get(id)?.rig.dispose();
    slots.delete(id);
  }
  function reset() {
    for (const id of slots.keys()) drop(id);
    last = -Infinity;
  }
  function update({ t = NaN, aspect = 1, hands = [], mirrored = true } = {}) {
    if (closed) throw Error("disposed");
    const out = { t, hands: [], actionable: false };
    if (!Number.isFinite(t) || t < 0 || t <= last || !Number.isFinite(aspect) || aspect <= 0 || aspect > 16 || typeof mirrored !== "boolean" || !Array.isArray(hands) || hands.length > 2 || !hands.every((h) => validId(h?.id)) || new Set(hands.map((h) => h.id)).size !== hands.length) {
      for (const id of slots.keys()) drop(id);
      return out;
    }
    last = t;
    for (const id of slots.keys()) if (!hands.some((h) => h.id === id)) drop(id);
    for (const hand of hands) {
      const sample = measurements(hand, aspect, mirrored);
      if (!sample) {
        drop(hand.id);
        continue;
      }
      let s = slots.get(hand.id);
      if (s && (s.side !== hand.handedness || s.aspect !== aspect || s.mirror !== mirrored || t - s.t > 150)) {
        drop(hand.id);
        s = void 0;
      }
      if (!s) {
        s = { side: hand.handedness, aspect, mirror: mirrored, t, rig: build(R, sample) };
        slots.set(hand.id, s);
      }
      try {
        out.hands.push(s.rig.step(t - s.t, sample, aspect, hand));
        s.t = t;
      } catch (e) {
        drop(hand.id);
        throw e;
      }
    }
    return out;
  }
  return { update, reset, dispose() {
    reset();
    closed = true;
  } };
}

// core/hand-model/bone-fit.ts
var at2 = (a, i) => a[i];
function fitHandIK(hand, referenceLengths, motorAngles, stats) {
  const finite3 = (p) => Array.isArray(p) && p.length >= 3 && p.slice(0, 3).every(Number.isFinite);
  if (!Array.isArray(hand) || hand.length !== 21 || !hand.every(finite3)) return hand;
  const out = hand.map((p) => [...p]);
  const sub7 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot9 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add6 = (a, b, x) => [a[0] + x * b[0], a[1] + x * b[1], a[2] + x * b[2]];
  const mul4 = (a, x) => [x * a[0], x * a[1], x * a[2]];
  const len4 = (a) => Math.sqrt(dot9(a, a));
  const unit7 = (v) => mul4(v, 1 / len4(v));
  const reject2 = (a, b) => add6(a, b, -dot9(a, b));
  const clamp5 = (n2, lo, hi) => Math.max(lo, Math.min(hi, n2));
  const angle2 = (a, b) => Math.acos(clamp5(dot9(unit7(a), unit7(b)), -1, 1));
  const mark = (key) => {
    if (stats) stats[key] = (stats[key] ?? 0) + 1;
  };
  const lateral = sub7(at2(hand, 5), at2(hand, 17));
  const names = ["thumb", "index", "middle", "ring", "little"];
  function finger2(i) {
    const k = 1 + i * 4, root = at2(hand, k), tip = at2(hand, k + 3), ray = sub7(tip, root);
    const link = (j) => sub7(at2(hand, k + j + 1), at2(hand, k + j)), links = [link(0), link(1), link(2)];
    const dist = len4(ray), ref = referenceLengths?.[i];
    if (!finite3(ref) || !ref.slice(0, 3).every((x) => x > 0)) return false;
    const [a, b, c] = ref, total = a + b + c;
    if (!(dist > total * 0.01 && dist <= total * 1.25)) return false;
    const axis = unit7(ray);
    const plausible = links.map(len4).every((v, j) => v > 0.48 * at2(ref, j) && v < 1.6 * at2(ref, j));
    const maxP = i ? Math.PI / 2 : Math.PI / 4, maxD = i ? Math.PI / 2 : Math.PI * 5 / 12;
    const p = plausible ? angle2(links[0], links[1]) : 0;
    const d = plausible ? angle2(links[1], links[2]) : 0;
    let split = plausible && p + d > 0.07 ? clamp5(d / (p + d), 0.15, 0.85) : i ? 0.4 : 0.55;
    const motor = motorAngles?.[at2(names, i)];
    let guided = false;
    if (finite3(motor)) {
      const u2 = clamp5(motor[1], 0, maxP), v = clamp5(motor[2], 0, maxD);
      if (u2 + v > 0.07) {
        const weight = plausible ? 0.18 : 0.45;
        split += weight * (clamp5(v / (u2 + v), 0.15, 0.85) - split);
        guided = true;
      }
    }
    function chord(q2, r2) {
      return Math.sqrt(Math.max(0, a * a + b * b + c * c + 2 * (a * b * Math.cos(q2) + b * c * Math.cos(r2) + a * c * Math.cos(q2 + r2))));
    }
    const shortest = chord(maxP, maxD);
    if (dist < shortest * 0.86) return false;
    const across = reject2(lateral, axis);
    const lat = i && len4(across) > 0.25 * len4(lateral) ? unit7(across) : null;
    const hinge = (v) => lat ? add6(v, lat, -0.85 * dot9(v, lat)) : v;
    const arc = links.reduce((sum, v) => sum + len4(hinge(v)), 0);
    const u = clamp5((arc / dist - 1 - 0.02) / 0.1, 0, 1);
    const blend = u * u * (3 - 2 * u);
    const desired = 1 - (1 - blend) * Math.max(0, 1 - arc / total);
    if (desired < 0.86 && arc / dist < 1.02) return false;
    const scale3 = clamp5(desired, Math.max(0.86, dist / total), Math.min(1.25, dist / shortest));
    const goal = dist / scale3;
    if (goal >= total * (1 - 1e-8)) {
      out[k + 1] = add6(root, ray, a / total);
      out[k + 2] = add6(root, ray, (a + b) / total);
      return true;
    }
    const h1 = reject2(sub7(at2(hand, k + 1), root), axis), h2 = reject2(sub7(at2(hand, k + 2), root), axis);
    const residual = hinge(add6(h1, h2, 1));
    if (len4(residual) < 1e-6 * total) return false;
    const pole = unit7(residual);
    let lo = 0, hi = maxP + maxD, q = 0, r = 0;
    for (let step = 0; step < 19; step++) {
      const t = (lo + hi) / 2;
      r = clamp5(t * split, Math.max(0, t - maxP), Math.min(t, maxD));
      q = t - r;
      if (chord(q, r) > goal) lo = t;
      else hi = t;
    }
    const phi = Math.atan2(b * Math.sin(q) + c * Math.sin(q + r), a + b * Math.cos(q) + c * Math.cos(q + r));
    const point = (l, x, origin) => add6(add6(origin, axis, l * Math.cos(x)), pole, l * Math.sin(x));
    out[k + 1] = point(scale3 * a, phi, root);
    out[k + 2] = point(scale3 * b, phi - q, at2(out, k + 1));
    return guided ? "guided" : true;
  }
  const span = len4(sub7(at2(hand, 9), at2(hand, 0)));
  for (let i = 0; i < 5; i++) {
    const k = 1 + 4 * i, ray = sub7(at2(hand, k + 3), at2(hand, k));
    const candidate = finger2(i), ref = referenceLengths?.[i];
    if (!candidate || !ref || !(span > 0)) {
      mark("skipped");
      continue;
    }
    const axis = unit7(ray), across = reject2(lateral, axis);
    const hinge = i && len4(across) > 0.55 * len4(lateral) ? unit7(across) : null;
    let corrected = 0;
    for (let j = 1; j <= 2; j++) {
      const point = at2(hand, k + j), delta2 = sub7(at2(out, k + j), point), dist = len4(delta2);
      out[k + j] = [...point];
      if (dist < 1e-8 * span) continue;
      const a = sub7(point, at2(hand, k + j - 1)), b = sub7(at2(hand, k + j + 1), point);
      const link = Math.min(at2(ref, j - 1), at2(ref, j));
      const turn = len4(a) > 0 && len4(b) > 0 ? angle2(a, b) : 0;
      const kink = Math.max(0, turn - (Math.PI / 2 + 0.12)) * link;
      let lateralError = 0;
      if (hinge) {
        const off = dot9(sub7(point, at2(hand, k)), hinge);
        const adjacent = dot9(sub7(at2(hand, k + 3 - j), at2(hand, k)), hinge);
        if (off * dot9(delta2, hinge) < 0) {
          lateralError = Math.max(0, Math.abs(off) - Math.abs(adjacent) - 0.14 * link);
        }
      }
      const evidence = Math.max(lateralError, kink);
      if (!evidence) continue;
      const lateralSpike = hinge ? Math.max(0, -dot9(a, hinge) * dot9(b, hinge)) : 0;
      const excessLength = Math.max(0, len4(a) + len4(b) - 1.15 * (at2(ref, j - 1) + at2(ref, j)));
      const severe = Math.max(Math.min(lateralError, Math.sqrt(lateralSpike)), Math.min(kink, excessLength));
      const u = clamp5((severe / link - 0.26) / 0.42, 0, 1);
      const trust = u * u * (3 - 2 * u);
      const mild = Math.min(0.04 * span, 0.78 * evidence, 0.65 * dist);
      const move = mild + trust * (Math.min(0.68 * span, dist) - mild);
      out[k + j] = add6(point, delta2, move / dist);
      corrected++;
    }
    if (corrected && candidate === "guided") mark("motor");
    mark(corrected ? "fit" : "skipped");
  }
  return out;
}

// core/hand-model/drawn.ts
function observations(cursors, w) {
  const rows = /* @__PURE__ */ new Map();
  for (const c of cursors) {
    const id = c.pointerId, side = c.meshSide ?? c.handedness, points = c.landmarks;
    if (!Number.isSafeInteger(id) || id < 0 || c.absent || c.ignored || c.inCrop === false || side !== "Right" && side !== "Left" || !Array.isArray(points) || points.length !== 21) continue;
    if (rows.has(id)) {
      rows.set(id, null);
      continue;
    }
    const stretch = c.stretchY ?? 1, seen2 = points;
    if (!Number.isFinite(stretch) || stretch <= 0 || !seen2.every((p) => [p?.x, p?.y, p?.z].every(Number.isFinite))) continue;
    rows.set(id, { id, stretch, handedness: side, sourceSide: c.handedness, inactive: c.armed === false || c.dwellOff === true, landmarks: seen2.map((p) => ({ x: p.x, y: p.y, z: -p.z / w })) });
  }
  return [...rows.values()].filter((r) => r !== null).sort((a, b) => a.id - b.id).slice(0, 2);
}
function createDrawnHand(R, rest, counts = () => void 0, fit = fitHandIK) {
  const solver = createSolver(R), base = palmSize(rest);
  const length2 = (a, b) => {
    const p = rest[a], q = rest[b];
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  };
  const refs = [1, 5, 9, 13, 17].map((k) => [length2(k, k + 1) / base, length2(k + 1, k + 2) / base, length2(k + 2, k + 3) / base]);
  let previous = -Infinity, lastSolved = [], lastKey = "";
  function update({ t, cursors, size: { width: w, height: h } }) {
    const output = [], stats = { fit: 0, skipped: 0, motor: 0 }, rows = observations(cursors, w), first = rows[0];
    const key = rows.map((r) => r.id + ":" + r.handedness).join(",");
    if (!first || !Number.isFinite(t) || t < 0 || t < previous || t === previous && key !== lastKey) {
      solver.reset();
      lastSolved = [];
      previous = -Infinity;
    }
    if (first && Number.isFinite(t) && t >= 0) {
      if (t !== previous) {
        lastSolved = solver.update({ t, hands: rows, aspect: w * first.stretch / h, mirrored: false }).hands;
        previous = t;
        lastKey = key;
      }
      for (const row of rows) {
        const solved = lastSolved.find((s) => s.id === row.id), wrist = row.landmarks[0];
        if (!solved || !wrist) continue;
        const { landmarks, stretch } = row, sign = row.handedness === "Right" ? 1 : -1;
        const observed = landmarks.map((p) => [sign * (p.x - wrist.x) * w, (wrist.y - p.y) * h / stretch, (wrist.z - p.z) * w]);
        const scale3 = Math.hypot(...observed[9]) / 82;
        if (!(scale3 > 0)) continue;
        for (const p of observed) {
          p[0] /= scale3;
          p[1] /= scale3;
          p[2] /= scale3;
        }
        const span = palmSize(observed);
        const hand = fit(observed, refs.map((r) => [span * r[0], span * r[1], span * r[2]]), solved.angles, stats);
        output.push({ ...row, solved, hand, scale: scale3, sign });
      }
    }
    counts(stats.fit + "/" + stats.skipped + "/" + stats.motor);
    return output;
  }
  return { update, dispose() {
    solver.dispose();
    lastSolved = [];
  } };
}
function createDrawnPoints(R, rest, counts) {
  const drawn = createDrawnHand(R, rest, counts);
  return {
    dispose: drawn.dispose,
    update(frame3) {
      const { width: w, height: h } = frame3.size, hands = /* @__PURE__ */ new Map();
      for (const { id, hand, sign, stretch, scale: scale3, landmarks } of drawn.update(frame3)) {
        const wrist = landmarks[0];
        hands.set(id, hand.map(([x, y, z]) => [wrist.x * w + sign * x * scale3, (1 - wrist.y) * h + y * scale3 * stretch, z * scale3 - wrist.z * w]));
      }
      return hands;
    }
  };
}

// core/hand-model/motion.ts
var FALLBACK_DT_S = 1 / 60;
var alphaFor = (cutoffHz, dtS) => 1 / (1 + 1 / (2 * Math.PI * Math.max(cutoffHz, 1e-6)) / dtS);
function oneEuro({ minCutoff = 1, beta = 0, dCutoff = 1 } = {}) {
  let s = null;
  return {
    filter(value, tMs) {
      const v = Number(value);
      if (!Number.isFinite(v)) return s ? s.x : v;
      const t = Number.isFinite(tMs) ? tMs : s ? s.t + FALLBACK_DT_S * 1e3 : 0;
      if (!s) {
        s = { x: v, dx: 0, raw: v, t };
        return v;
      }
      let dt = (t - s.t) / 1e3;
      if (!(dt > 0)) dt = FALLBACK_DT_S;
      const aD = alphaFor(dCutoff, dt), dx = aD * ((v - s.raw) / dt) + (1 - aD) * s.dx;
      const a = alphaFor(minCutoff + beta * Math.abs(dx), dt), x = a * v + (1 - a) * s.x;
      s = { x, dx, raw: v, t };
      return x;
    },
    reset() {
      s = null;
    }
  };
}
function oneEuro2D(options = {}) {
  const fx = oneEuro(options), fy = oneEuro(options);
  return { filter: (p, tMs) => ({ x: fx.filter(p.x, tMs), y: fy.filter(p.y, tMs) }), reset() {
    fx.reset();
    fy.reset();
  } };
}
var signal = (frame3, point = frame3.point, state = point ? "valid" : "lost", v = { x: 0, y: 0 }) => ({ t: frame3.t, x: point?.x ?? 0, y: point?.y ?? 0, vx: v.x, vy: v.y, state });
function desp({ alpha = tune.ahead.desp.alpha, predict_ms = 0, brake = true, max_lead = tune.ahead.desp.maxLead } = {}) {
  let s = null, lag1 = 0, lag2 = 0, short = { x: 0, y: 0 };
  return {
    update(frame3) {
      const p = frame3.point;
      if (!p) return signal(frame3);
      if (!s) {
        const first = { x: p.x, y: p.y };
        s = { s1: first, s2: first, p: first, t: frame3.t };
        return signal(frame3);
      }
      const dt = Math.max(frame3.t - s.t, 1), keep = Math.pow(1 - alpha, dt / (1e3 / 60)), a = 1 - keep, ba = 1 - Math.pow(0.3, dt / (1e3 / 60));
      short = { x: short.x + ba * ((p.x - s.p.x) / (dt / 1e3) - short.x), y: short.y + ba * ((p.y - s.p.y) / (dt / 1e3) - short.y) };
      const s1 = { x: a * p.x + keep * s.s1.x, y: a * p.y + keep * s.s1.y }, s2 = { x: a * s1.x + keep * s.s2.x, y: a * s1.y + keep * s.s2.y };
      lag1 = keep * (dt / 1e3 + lag1);
      lag2 = a * lag1 + keep * (dt / 1e3 + lag2);
      const span = lag2 - lag1, v = span > 1e-9 ? { x: (s1.x - s2.x) / span, y: (s1.y - s2.y) / span } : { x: 0, y: 0 };
      const pos = { x: s1.x + v.x * lag1, y: s1.y + v.y * lag1 };
      let pv = v;
      if (brake) {
        const speed = Math.hypot(v.x, v.y), along = speed > 1e-9 ? (short.x * v.x + short.y * v.y) / speed : 0;
        const k = along <= 0 ? 0 : Math.min(1, along / speed);
        pv = { x: v.x * k, y: v.y * k };
      }
      let lead = { x: pv.x * predict_ms / 1e3, y: pv.y * predict_ms / 1e3 };
      const n2 = Math.hypot(lead.x, lead.y);
      if (n2 > max_lead) lead = { x: lead.x * max_lead / n2, y: lead.y * max_lead / n2 };
      s = { s1, s2, p: { x: p.x, y: p.y }, t: frame3.t };
      return signal(frame3, { x: pos.x + lead.x, y: pos.y + lead.y }, "valid", v);
    },
    reset() {
      s = null;
      lag1 = lag2 = 0;
      short = { x: 0, y: 0 };
    }
  };
}
function pointSmoother({ leadMs = tune.drawn.leadMs } = {}) {
  return (n2) => {
    const one = () => oneEuro({ minCutoff: tune.drawn.minCutoff, beta: tune.drawn.beta });
    const make = () => Array.from({ length: n2 }, () => ({ x: one(), y: one(), z: one(), lead: desp({ alpha: tune.drawn.alpha, predict_ms: leadMs, max_lead: tune.drawn.maxLead, brake: true }) }));
    let filters = make();
    return {
      update(points, t) {
        return points.map((p, i) => {
          const f = filters[i], x = f.x.filter(p.x, t), y = f.y.filter(p.y, t), z = f.z.filter(p.z || 0, t);
          const q = f.lead.update({ t, point: { x, y } });
          return { ...p, x: q.x, y: q.y, z };
        });
      },
      reset() {
        filters = make();
      }
    };
  };
}
var depth = (p) => Number.isFinite(p.z) ? p.z : 0;
var seen = (p) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y);
var capped = (p, q, maxLead) => {
  const dx = q.x - p.x, dy = q.y - p.y, n2 = Math.hypot(dx, dy);
  return n2 > maxLead ? { x: p.x + dx * maxLead / n2, y: p.y + dy * maxLead / n2, z: q.z } : q;
};
function leadEveryPoint(makePoint) {
  return (options = {}) => {
    const horizonMs = options.horizonMs ?? 0;
    let slots = [], key = null, lastId = null, lastOut = null;
    return {
      update(frame3) {
        const hands = frame3?.hands;
        if (!Array.isArray(hands) || !hands.length) {
          if (hands) {
            slots = [];
            key = null;
          }
          return frame3;
        }
        const list = hands, id = frame3.signalId ?? frame3.signalT ?? frame3.t;
        if (id === lastId && lastOut) return { ...frame3, hands: lastOut };
        const k = `${list.length}:${(frame3.handedness || []).join()}`;
        if (k !== key) {
          slots = [];
          key = k;
        }
        const t = frame3.signalT ?? frame3.t;
        const out = list.map((hand, h) => {
          const slot = slots[h] ??= hand.map(() => makePoint(options));
          return hand.map((p, i) => seen(p) ? { ...p, ...slot[i](p, t, horizonMs) } : p);
        });
        lastId = id;
        lastOut = out;
        return { ...frame3, hands: out };
      },
      reset() {
        slots = [];
        key = null;
        lastId = null;
        lastOut = null;
      }
    };
  };
}
var despLead = (o) => {
  const d = desp({ alpha: o.alpha ?? tune.ahead.desp.alpha, predict_ms: o.horizonMs ?? 0, brake: o.brake !== false, max_lead: o.maxLead ?? tune.ahead.desp.maxLead });
  let last = null, vz = 0;
  return (p, t) => {
    const s = d.update({ t, point: { x: p.x, y: p.y } }), z = depth(p);
    if (last && t > last.t) vz += 0.5 * ((z - last.z) / (t - last.t) - vz);
    last = { z, t };
    return { x: s.x, y: s.y, z: z + vz * (o.horizonMs ?? 0) };
  };
};
var massLead = (o) => {
  const memoryMs = o.memoryMs ?? tune.ahead.mass.memoryMs, maxLead = o.maxLead ?? tune.ahead.mass.maxLead;
  let s = null, last = 0;
  return (p, t, H) => {
    const m = { x: p.x, y: p.y, z: depth(p) };
    if (!s) {
      s = { x: { p: m.x, v: 0, a: 0 }, y: { p: m.y, v: 0, a: 0 }, z: { p: m.z, v: 0, a: 0 } };
      last = t;
      return m;
    }
    const dt = Math.max(1, t - last);
    last = t;
    const th = Math.exp(-dt / memoryMs), ka = 1 - th ** 3, kb = 1.5 * (1 - th * th) * (1 - th) / dt, kg = 2 * 0.5 * (1 - th) ** 3 / (dt * dt);
    for (const c of ["x", "y", "z"]) {
      const st = s[c], pp = st.p + st.v * dt + 0.5 * st.a * dt * dt, pv = st.v + st.a * dt, r = m[c] - pp;
      st.p = pp + ka * r;
      st.v = pv + kb * r;
      st.a += kg * r;
    }
    const { x, y, z } = s, sp = Math.hypot(x.v, y.v), along = sp > 1e-12 ? (x.a * x.v + y.a * y.v) / sp : 0;
    const brake = along < 0 ? -along : 0, tau = brake > 0 ? Math.min(H, sp / brake) : H;
    const go = (c) => c.p + c.v * tau - (brake > 0 && sp > 0 ? 0.5 * brake * tau * tau * c.v / sp : 0);
    return capped({ x: x.p, y: y.p }, { x: go(x), y: go(y), z: z.p + z.v * tau }, maxLead);
  };
};
var steadySpeed = (q, r) => {
  let x = null, v = 0, a = 1, b = 0, d = 1;
  return (m, dt) => {
    if (x === null) {
      x = m;
      a = r;
      b = 0;
      d = 1e-4;
      return [x, v];
    }
    x += v * dt;
    const q11 = q * dt ** 3 / 3, q12 = q * dt ** 2 / 2, q22 = q * dt;
    const p00 = a + 2 * dt * b + dt * dt * d + q11, p01 = b + dt * d + q12, p10 = b + dt * d + q12, p11 = d + q22;
    const S = p00 + r, k0 = p00 / S, k1 = p10 / S, y = m - x;
    x += k0 * y;
    v += k1 * y;
    a = (1 - k0) * p00;
    b = (1 - k0) * p01;
    d = p11 - k1 * p01;
    return [x, v];
  };
};
var kalmanLead = (o) => {
  const q = o.accelNoise ?? tune.ahead.kalman.accelNoise, r = o.measureNoise ?? tune.ahead.kalman.measureNoise, maxLead = o.maxLead ?? tune.ahead.kalman.maxLead;
  const fx = steadySpeed(q, r), fy = steadySpeed(q, r), fz = steadySpeed(q, r);
  let last = null;
  return (p, t, H) => {
    const dt = last === null ? 33 : Math.max(1, t - last);
    last = t;
    const [x, vx] = fx(p.x, dt), [y, vy] = fy(p.y, dt), [z, vz] = fz(depth(p), dt);
    return capped({ x, y }, { x: x + vx * H, y: y + vy * H, z: z + vz * H }, maxLead);
  };
};

// core/hand-model/rapier-lead.ts
var UNITS = 1e3;
var GHOST = 1;
var WALL = 2;
var groups = (member, filter) => (member & 65535) << 16 | filter & 65535;
function rapierLead(RAPIER, createDesp, options = {}) {
  if (!RAPIER || typeof RAPIER.World !== "function") throw new Error("[DEGRADED] rapier-desp: Rapier is not loaded. Await RAPIER.init() first. No fallback predictor is used.");
  try {
    new RAPIER.World({ x: 0, y: 0 }).free();
  } catch (e) {
    throw new Error(`[DEGRADED] rapier-desp: Rapier WASM is not initialised (${String(e?.message ?? e)}). Await RAPIER.init() first. No fallback predictor is used.`);
  }
  const units = options.unitsPerPicture ?? UNITS;
  const H0 = Math.max(0, options.horizonMs ?? 0), ts = options.fromTimestamps ?? null, tsScale = ts?.scale ?? 1, tsOff = ts?.offsetMs ?? 0, tsMax = ts?.maxMs ?? 300;
  let H = H0, usedTs = 0, usedFixed = 0;
  const alpha = options.alpha ?? tune.ahead.rapier.alpha, maxLead = options.maxLead ?? tune.ahead.rapier.maxLead, damping = options.dampingPerS ?? tune.ahead.rapier.dampingPerS, brakeGain = options.brakeGain ?? tune.ahead.rapier.brakeGain;
  const accelMs = options.accelMs ?? tune.ahead.rapier.accelMs, gate = options.speedGate ?? tune.ahead.rapier.speedGate, stepMs = Math.max(2, options.stepMs ?? tune.ahead.rapier.stepMs), obstacles = options.obstacles ?? [];
  const B = options.bounds ?? { x0: 0, y0: 0, x1: 1, y1: 1 }, rad = 2 / UNITS;
  let world = null, slots = [], key = null, lastId = null, lastOut = null;
  const build2 = () => {
    world?.free();
    const made = world = new RAPIER.World({ x: 0, y: 0 });
    slots = [];
    const wall = (cx2, cy2, hx, hy) => {
      const b = made.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(cx2 * units, cy2 * units));
      made.createCollider(RAPIER.ColliderDesc.cuboid(hx * units, hy * units).setCollisionGroups(groups(WALL, GHOST)).setRestitution(0).setFriction(0), b);
    };
    const T = 0.5, w = B.x1 - B.x0, h = B.y1 - B.y0, cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2;
    wall(B.x0 - T, cy, T, h / 2 + 2 * T);
    wall(B.x1 + T, cy, T, h / 2 + 2 * T);
    wall(cx, B.y0 - T, w / 2 + 2 * T, T);
    wall(cx, B.y1 + T, w / 2 + 2 * T, T);
    for (const o of obstacles) wall(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
    return made;
  };
  const slotIn = (home) => {
    const body = home.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setLinearDamping(damping).setCcdEnabled(true).setGravityScale(0));
    home.createCollider(RAPIER.ColliderDesc.ball(rad * units).setDensity(1).setCollisionGroups(groups(GHOST, WALL)).setRestitution(0).setFriction(0), body);
    return { body, desp: createDesp({ alpha, predict_ms: 0, brake: false, max_lead: maxLead }), vx: 0, vy: 0, ax: 0, ay: 0, vz: 0, lastT: null, lastZ: 0 };
  };
  function aim(s, p, t, active) {
    const z = Number.isFinite(p.z) ? p.z : 0, d = s.desp.update({ t, point: { x: p.x, y: p.y } });
    if (s.lastT !== null) {
      const dt = Math.max(1, t - s.lastT), k = 1 - Math.exp(-dt / accelMs);
      s.ax += k * ((d.vx - s.vx) / (dt / 1e3) - s.ax);
      s.ay += k * ((d.vy - s.vy) / (dt / 1e3) - s.ay);
      s.vz += 0.5 * ((z - s.lastZ) / dt - s.vz);
    }
    s.vx = d.vx;
    s.vy = d.vy;
    s.lastT = t;
    s.lastZ = z;
    const q = { x: d.x, y: d.y, z };
    if (H <= 0) return q;
    const speed = Math.hypot(d.vx, d.vy);
    if (!(speed > gate * 0.5)) return q;
    const gain = Math.min(1, Math.max(0, (speed - gate * 0.5) / (gate * 0.5)));
    const ux = d.vx / speed, uy = d.vy / speed, along = s.ax * ux + s.ay * uy, brake = along < 0 ? -along * brakeGain : 0;
    const sx = Math.min(B.x1 - rad, Math.max(B.x0 + rad, d.x)), sy = Math.min(B.y1 - rad, Math.max(B.y0 + rad, d.y));
    s.body.setTranslation({ x: sx * units, y: sy * units }, true);
    s.body.setLinvel({ x: d.vx * units, y: d.vy * units }, true);
    s.body.resetForces(true);
    active.push({ slot: s, q, gain, ux, uy, brake, speed, sx, sy });
    return q;
  }
  function run(home, active) {
    const vmax = active.reduce((m, a) => Math.max(m, a.speed * units), 0);
    const n2 = Math.min(160, Math.max(1, Math.round(H / stepMs), Math.ceil(H / 1e3 * vmax / 2.5))), dtS = H / n2 / 1e3;
    home.timestep = dtS;
    for (let k = 0; k < n2; k++) {
      for (const { slot: { body }, ux, uy, brake } of active) {
        const v = body.linvel(), along = v.x * ux + v.y * uy;
        body.resetForces(true);
        if (brake > 0 && along > 0) {
          const F = Math.min(brake * units, along / dtS) * body.mass();
          body.addForce({ x: -ux * F, y: -uy * F }, true);
        }
      }
      home.step();
      for (const { slot: { body }, ux, uy } of active) {
        const v = body.linvel();
        if (v.x * ux + v.y * uy < 0) body.setLinvel({ x: 0, y: 0 }, true);
      }
    }
    for (const { slot, q, gain, sx, sy } of active) {
      const p = slot.body.translation();
      let lx = (p.x / units - sx) * gain, ly = (p.y / units - sy) * gain;
      const ln = Math.hypot(lx, ly);
      if (ln > maxLead) {
        lx *= maxLead / ln;
        ly *= maxLead / ln;
      }
      if (options.reportLead === true) q.visualForecastDelta = { x: lx, y: ly };
      q.x += lx;
      q.y += ly;
      q.z += slot.vz * H * gain;
    }
  }
  function update(frame3) {
    const hands = frame3?.hands;
    if (!Array.isArray(hands) || !hands.length) {
      if (hands) {
        key = null;
        slots = [];
      }
      return frame3;
    }
    const list = hands, id = frame3.signalId ?? frame3.signalT ?? frame3.t;
    if (id === lastId && lastOut) return { ...frame3, hands: lastOut };
    const k = `${list.length}:${list.map((h) => h.length).join(",")}`, home = k !== key || !world ? build2() : world;
    key = k;
    const rows = list.map((hand, h) => slots[h] ??= hand.map(() => slotIn(home))), t = frame3.signalT ?? frame3.t;
    if (ts) {
      const lat = Number.isFinite(frame3.latencyMs) ? frame3.latencyMs : Number.isFinite(frame3.displayT) ? frame3.displayT - t : NaN;
      if (Number.isFinite(lat)) {
        H = Math.min(tsMax, Math.max(0, tsScale * lat + tsOff));
        usedTs++;
      } else {
        H = H0;
        usedFixed++;
      }
    }
    const active = [], out = list.map((hand, h) => hand.map((p, i) => seen(p) ? aim(rows[h][i], p, t, active) : p));
    if (H > 0) run(home, active);
    lastId = id;
    lastOut = out;
    return { ...frame3, hands: out };
  }
  let between2;
  function bracket(a, b) {
    const elapsed = b.t - a.t;
    if (!(elapsed > stepMs && elapsed <= 100)) return [];
    const n2 = Math.ceil(elapsed / stepMs), dx = b.x - a.x, dy = b.y - a.y, den = dx * dx + dy * dy;
    if (!Number.isFinite(den) || den === 0) return [];
    if (!between2) {
      const w = new RAPIER.World({ x: 0, y: 0 }), body = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setLinearDamping(0).setCanSleep(false));
      w.createCollider(RAPIER.ColliderDesc.ball(1e-3).setSensor(true).setMass(1), body);
      between2 = { world: w, body };
    }
    between2.body.setTranslation({ x: 0, y: 0 }, true);
    between2.body.setLinvel({ x: dx * 1e3 / elapsed, y: dy * 1e3 / elapsed }, true);
    between2.world.timestep = elapsed / (1e3 * n2);
    const result = [];
    let previous = 0;
    for (let k = 1; k < n2; k++) {
      between2.world.step();
      const q = between2.body.translation(), u = (q.x * dx + q.y * dy) / den;
      if (!(u > previous && u < 1)) return [];
      result.push({ ...b, x: a.x + u * dx, y: a.y + u * dy, interpolated: true, sourceSubstepT: a.t + elapsed * k / n2 });
      previous = u;
    }
    return result;
  }
  return {
    update,
    bracket,
    stats: () => ({ horizonMs: H, framesFromTimestamps: usedTs, framesFallback: usedFixed }),
    reset() {
      between2?.world.free();
      between2 = void 0;
      world?.free();
      world = null;
      slots = [];
      key = null;
      lastId = null;
      lastOut = null;
    }
  };
}

// core/hand-model/cursor.ts
var FORECAST_STEP_MS = 25;
var valid = (p) => Number.isFinite(p?.x) && Number.isFinite(p?.y);
var clip = (v) => Math.max(0, Math.min(1, v));
var clamp2 = (v) => Math.min(1, Math.max(0, v));
var dot4 = (a, b) => a.x * b.x + a.y * b.y;
var mag = (v) => Math.hypot(v.x, v.y);
var sub4 = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
var add4 = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
var scale2 = (a, s) => ({ x: a.x * s, y: a.y * s });
var over = (p, q, dt) => ({ x: (p.x - q.x) / dt, y: (p.y - q.y) / dt });
var middle = (a) => a.sort((x, y) => x - y)[2];
var bulkOf = (now, was, move) => {
  const shifts = now.map((q, i) => move(q, was[i]));
  return { x: middle(shifts.map((d) => d.x)), y: middle(shifts.map((d) => d.y)) };
};
var isId = (id) => Number.isSafeInteger(id) || typeof id === "string" && !!id;
function visualLead(makeFilter, makePredictor, gapMs, { capPx }) {
  let previous, direction, latest, good = 0, repeated = false, heard;
  let model, filter;
  function reset() {
    model?.reset?.();
    filter?.reset?.();
    previous = direction = latest = heard = void 0;
    good = 0;
    repeated = false;
  }
  return {
    reset,
    sample(t, raw, size4) {
      if (!raw || ![t, raw.x, raw.y, size4.x, size4.y].every(Number.isFinite)) {
        reset();
        return void 0;
      }
      if (previous?.t === t) return latest;
      const dt = previous ? t - previous.t : 0, dx = previous ? (raw.x - previous.x) * size4.x : 0, dy = previous ? (raw.y - previous.y) * size4.y : 0;
      const span = Math.hypot(dx, dy), speed = dt > 0 ? span / dt : 0, unit7 = span > 0 ? { x: dx / span, y: dy / span } : null;
      if (direction && !repeated && span < 1 && dt > 0 && dt <= gapMs) {
        repeated = true;
        heard = t;
        return latest;
      }
      const going = previous && dt > 0 && t - (heard ?? previous.t) <= gapMs && span >= 1 && speed <= tune.cursor.speedMax && unit7 && (!direction || unit7.x * direction.x + unit7.y * direction.y >= tune.cursor.straight) ? unit7 : void 0;
      if (!going) reset();
      previous = { t, x: raw.x, y: raw.y };
      repeated = false;
      heard = void 0;
      direction = going;
      if (!going) return void 0;
      filter ??= makeFilter();
      model ??= makePredictor();
      const smooth = filter.update({ t, hands: [[raw]] }).hands?.[0]?.[0];
      if (!smooth) {
        reset();
        return void 0;
      }
      const forecast = model.update({ t, hands: [[smooth]] }).hands?.[0]?.[0];
      latest = void 0;
      if (++good < 2 || !forecast) return void 0;
      const delta2 = forecast.visualForecastDelta, forward = delta2 ? delta2.x * size4.x * going.x + delta2.y * size4.y * going.y : 0;
      const lead = Math.max(0, Math.min(capPx, speed * FORECAST_STEP_MS, forward));
      latest = { x: clamp2(raw.x + going.x * lead / size4.x), y: clamp2(raw.y + going.y * lead / size4.y) };
      return latest;
    }
  };
}
function hoverLead(options = {}, ahead) {
  const most = tune.cursor.hoverMaxMs, asked2 = options.horizonMs ?? most, horizon = ahead.on !== false && Number.isFinite(asked2) ? Math.max(0, Math.min(most, asked2)) : 0, tracks = /* @__PURE__ */ new Map();
  const cut = (id) => {
    tracks.delete(id);
  }, reset = () => {
    tracks.clear();
  };
  function sample({ id, t, side, tip, palm: palm2, forecast, confirmed, inside: inside2, allowed, geometry: g2 } = {}) {
    const hold = (reason) => ({ point: valid(tip) ? { x: tip.x, y: tip.y } : null, dx: 0, dy: 0, leadMs: 0, offsetPx: 0, reason });
    if (t === void 0 || !Number.isFinite(t) || t < 0 || !isId(id)) {
      reset();
      return hold("invalid");
    }
    if (!horizon || confirmed !== true || allowed !== true || inside2 !== true || !valid(tip) || !g2?.inside(tip, true)) {
      cut(id);
      return hold(!horizon ? "disabled" : "ineligible");
    }
    for (const [k, q] of tracks) if (t - q.t > tune.cursor.forgetMs) cut(k);
    const p = tracks.get(id), now = { side, t, g: g2, xy: g2.screen(tip) };
    if (Array.isArray(palm2) && palm2.length === 5 && palm2.every(valid)) now.palm = palm2.map((q) => g2.screen(q));
    tracks.set(id, now);
    if (!p || p.side !== side || p.g !== g2 || t <= p.t || t - p.t > tune.cursor.forgetMs) return hold("reset");
    const dt = t - p.t, v = now.v = over(now.xy, p.xy, dt), speed = mag(v);
    if (speed <= tune.cursor.restSpeed) return hold("rest");
    if (speed > tune.cursor.speedMax || dt < 1) {
      cut(id);
      return hold("jump");
    }
    const prior = p.v ? mag(p.v) : 0;
    let gain = clip((speed - tune.cursor.restSpeed) / tune.cursor.rampSpeed);
    if (p.v && prior > tune.cursor.restSpeed) {
      const cosine = dot4(v, p.v) / (speed * prior);
      if (cosine <= 0) return hold("reversal");
      gain *= Math.min(1, cosine * 2) * Math.min(1, speed / prior);
    }
    if (now.palm && p.palm) {
      const bulk = bulkOf(now.palm, p.palm, (a, b) => over(a, b, dt));
      if (mag(bulk) > tune.cursor.restSpeed && dot4(v, bulk) <= 0) return hold("conflict");
    }
    const leadMs = Math.min(Math.min(horizon, dt) * gain, ahead.capPx / speed);
    const aim = valid(forecast) ? over(g2.screen(forecast), now.xy, FORECAST_STEP_MS) : v, delta2 = scale2(aim, leadMs);
    const point = g2.inverse(add4(now.xy, delta2));
    if (!g2.inside(point, true)) return hold("edge");
    return { point, dx: point.x - tip.x, dy: point.y - tip.y, leadMs, offsetPx: mag(delta2), reason: leadMs < Math.min(dt, horizon) ? "bounded" : "lead" };
  }
  return { sample, cut, reset };
}
function fluidLead({ on = true, horizonMs, capPx: cap, slowPxS = 0, fastPxS = 0 }) {
  const tracks = /* @__PURE__ */ new Map();
  const cut = (id) => {
    tracks.delete(id);
  }, reset = () => {
    tracks.clear();
  };
  function paint(id, wall) {
    const q = tracks.get(id), age = q ? wall - q.wall : NaN;
    if (!q || !Number.isFinite(wall) || age < 0 || wall - (q.heard?.wall ?? q.wall) >= tune.cursor.holdMs) {
      cut(id);
      return null;
    }
    const ms = q.late + Math.min(age, q.duration), d = add4(q.bias, scale2(q.step, ms)), n2 = mag(d), k = n2 > cap ? cap / n2 : 1;
    const point = q.g.inverse(add4(q.xy, scale2(d, k)));
    if (!q.g.inside(point, true)) return { point: { ...q.tip }, offsetPx: 0, leadMs: 0, reason: "edge" };
    return { point, offsetPx: n2 * k, leadMs: ms * q.gain * k, reason: q.reason };
  }
  function sample({ id, side, tip, palm: palm2, forecast, confirmed, inside: inside2, allowed, geometry: g2, t, wall, capturedAt } = {}) {
    if (t === void 0 || !Number.isFinite(t) || t < 0 || wall === void 0 || !Number.isFinite(wall) || !isId(id)) {
      reset();
      return null;
    }
    if (confirmed !== true || inside2 !== true || allowed !== true || !valid(tip) || !g2?.inside(tip, true)) {
      cut(id);
      return null;
    }
    for (const [k, h] of tracks) if (wall - (h.heard ?? h).wall >= tune.cursor.holdMs || t - (h.heard ?? h).t > tune.cursor.forgetMs) cut(k);
    const p = tracks.get(id), xy = g2.screen(tip);
    const late = capturedAt !== void 0 && Number.isFinite(capturedAt) ? horizonMs : 0;
    const q = { tip: { x: tip.x, y: tip.y }, g: g2, side, t, wall, xy, noise: tune.cursor.noiseStartPx, step: { x: 0, y: 0 }, bias: { x: 0, y: 0 }, gain: 0, duration: 0, late, reason: "fresh" };
    if (Array.isArray(palm2) && palm2.length === 5 && palm2.every(valid)) q.palm = palm2.map((x) => g2.screen(x));
    tracks.set(id, q);
    if (!p) return paint(id, wall);
    const dt = t - p.t;
    if (side !== p.side || g2 !== p.g || wall < p.wall || dt < 1 || t - (p.heard ?? p).t > tune.cursor.forgetMs) return paint(id, wall);
    if (p.reason === "motion" && !p.repeated && mag(sub4(xy, p.xy)) < 1) {
      p.repeated = true;
      p.heard = { t, wall };
      tracks.set(id, p);
      return paint(id, wall);
    }
    const v = scale2(sub4(xy, p.xy), 1 / dt), speed = mag(v);
    if (speed > tune.cursor.speedMax) {
      q.reason = "jump";
      return paint(id, wall);
    }
    q.v = v;
    q.noise = p.noise;
    const prior = p.v ? mag(p.v) : 0, travel = speed * (1e3 / tune.cursor.glideFps), quiet = Math.min(tune.cursor.quietMaxPx, tune.cursor.quietBasePx + p.noise);
    if (p.v && prior > tune.cursor.restSpeed && dot4(v, p.v) <= 0) {
      q.reason = "turn";
      return paint(id, wall);
    }
    if (travel <= tune.cursor.moveMinPx) {
      q.noise = p.noise + tune.cursor.noiseShare * (travel - p.noise);
      if (prior <= tune.cursor.restSpeed) {
        const error = sub4(add4(p.xy, p.bias), xy);
        q.bias = scale2(error, Math.min(tune.cursor.holdBackPx, quiet / Math.max(1e-3, mag(error))));
      }
      q.reason = "rest";
      return paint(id, wall);
    }
    if (q.palm && p.palm) {
      const bulk = bulkOf(q.palm, p.palm, sub4);
      if (mag(bulk) > tune.cursor.restSpeed * dt && dot4(v, bulk) <= 0) {
        q.reason = "conflict";
        return paint(id, wall);
      }
    }
    let gain = clamp2((travel - tune.cursor.moveMinPx) / (tune.cursor.rampBasePx + tune.cursor.rampQuiet * quiet));
    if (p.v && prior > tune.cursor.restSpeed) gain *= clamp2(2 * dot4(v, p.v) / (speed * prior)) * clamp2(speed / prior);
    q.step = scale2(valid(forecast) ? scale2(sub4(g2.screen(forecast), xy), 1 / FORECAST_STEP_MS) : v, on ? gain : 0);
    q.duration = Math.min(dt, 1e3 / tune.cursor.glideFps);
    q.gain = on ? gain : 0;
    q.reason = "motion";
    if (fastPxS > slowPxS) q.late *= clamp2((speed * 1e3 - slowPxS) / (fastPxS - slowPxS));
    return paint(id, wall);
  }
  return { sample, paint, cut, reset, cap };
}

// core/hand-model/rapier-start.ts
var VERSION = "0.21.0";
var TRIES = 2;
var starting = /* @__PURE__ */ new WeakMap();
var ready = (R) => {
  try {
    return R.version() === VERSION;
  } catch {
    return false;
  }
};
async function startRapier(R) {
  for (let left = TRIES; !ready(R); ) {
    let start = starting.get(R);
    if (!start) {
      start = Promise.resolve().then(() => R.init()).finally(() => starting.delete(R));
      starting.set(R, start);
    }
    try {
      await start;
      return;
    } catch (e) {
      if (--left <= 0) throw e;
    }
  }
}

// core/hand-model/shapes.ts
var valid2 = (h) => Array.isArray(h) && h.length === 21 && h.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
var gap = (h, i, j) => {
  const a = h[i], b = h[j];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
var OUTER = [[12, 10], [16, 14], [20, 18]];
var ALL = [[8, 6], ...OUTER];
function isPointing(h, reach = tune.shapes.pointReach) {
  if (!valid2(h)) return false;
  const out = (tip, pip, k = tune.shapes.foldReach) => gap(h, tip, 0) > gap(h, pip, 0) * k;
  const curled = OUTER.filter(([tip, pip]) => !out(tip, pip)).length;
  return out(8, 6, reach) && curled >= 2;
}
var isPointingToArm = (h) => isPointing(h, tune.shapes.armPointReach);
var spread = (h, thumb, reach) => gap(h, 4, 8) > thumb && ALL.every(([tip, pip]) => gap(h, tip, 0) > gap(h, pip, 0) + reach);
function isOpenPalm(h) {
  return valid2(h) && spread(h, tune.shapes.palmThumbGap, tune.shapes.palmFingerReach);
}
function isOpenPalmScaled(h) {
  if (!valid2(h)) return false;
  const s = gap(h, 0, 5);
  return s > 0 && spread(h, tune.shapes.palmThumbGapOfHand * s, tune.shapes.palmFingerReachOfHand * s);
}
function isFist(h) {
  return valid2(h) && ALL.every(([tip, pip]) => gap(h, tip, 0) < gap(h, pip, 0));
}

// core/hand-model/own-range.ts
var isSide = (v) => v === "Left" || v === "Right";
var middle2 = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
var steady = (a) => a.length === 3 && Math.max(...a) - Math.min(...a) <= tune.learn.steady;
function createLearn(tuning = {}) {
  const maxRaise = Number.isFinite(tuning.maxRaise) ? Math.max(0, Math.min(tune.learn.raiseMax, tuning.maxRaise)) : 0;
  let side = null, last = -Infinity, phase = "", window = [], rest = [], point = [], collect = false;
  const reset = () => {
    side = null;
    last = -Infinity;
    phase = "";
    window = [];
    rest = [];
    point = [];
    collect = false;
  };
  function observe(v) {
    if (!v || v.inside !== true || !isSide(v.side) || !Number.isFinite(v.t) || v.t < 0 || !Number.isFinite(v.outerLevel) || v.outerLevel < 0 || v.outerLevel > 1) {
      reset();
      return;
    }
    if (v.side !== side || v.t <= last || v.t - last > tune.learn.forgetMs) reset();
    side = v.side;
    last = v.t;
    const clear = v.indexStraight === true && v.fist === false && v.victoryFlash === false;
    const kind = !clear ? "" : v.fullOpen === true && v.outerLevel <= tune.learn.openMax ? "rest" : v.fullOpen === false && v.canPoint === true && v.outerLevel >= tune.learn.pointMin ? "point" : "";
    if (!kind || phase !== kind) {
      window = [];
      phase = kind;
    }
    if (!kind) return;
    window.push(v.outerLevel);
    if (window.length > 3) window.shift();
    if (!steady(window)) return;
    if (kind === "rest" && !collect) {
      rest.push(middle2(window));
      collect = true;
    } else if (kind === "point" && collect) {
      point.push(middle2(window));
      collect = false;
    }
    if (rest.length > tune.learn.keep) rest.shift();
    if (point.length > tune.learn.keep) point.shift();
  }
  function limits(fixedDown, fixedLift) {
    const low = rest.length ? middle2(rest) : null, high = point.length ? middle2(point) : null;
    const span = low !== null && high !== null && high - low >= tune.learn.spanMin ? high - low : null, candidate = span !== null && low !== null ? low + tune.learn.downShare * span : fixedDown;
    return { down: Math.max(fixedDown, Math.min(fixedDown + maxRaise, candidate)), lift: fixedLift, ready: span !== null, open: low, point: high, pairs: point.length, span };
  }
  return { observe, limits, reset };
}
var BOUNDS = [1.65, 2.05, 1.4];
var ARMS = [0.5, 0.3, 0.14];
var LENGTHS = [1, 0.67, 0.47];
var FORCE = [6e3, 3e3, 1500];
var PALM = [0, 5, 9, 13, 17];
var KNUCKLES2 = [5, 9, 13, 17];
var clamp3 = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
var upTo = (v, fallback, most) => Number.isFinite(v) ? clamp3(v, 0, most) : fallback;
var minus = (x, y) => x.map((v, i) => v - y[i]);
var mag2 = (v) => Math.hypot(...v);
var dot5 = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
var angles = (v) => [v[1], v[2], v[3]];
var none = () => ({ ready: false, creditMs: 0, dx: 0, dy: 0, span: 0, observations: 0, modeled: false, braking: false, pairs: 0, excursion: null, angularReady: false, completion: 0, closing: false });
function bends(points) {
  const p = (i) => points[i];
  const fingers = KNUCKLES2.map((k) => {
    const bones2 = [minus(p(k), p(0)), ...[1, 2, 3].map((j) => minus(p(k + j), p(k + j - 1)))];
    return BOUNDS.map((bound, j) => {
      const a = bones2[j], b = bones2[j + 1], d = mag2(a) * mag2(b);
      return d > 1e-10 ? clamp3(Math.acos(clamp3(dot5(a, b) / d, -1, 1)), 0, bound) : NaN;
    });
  });
  if (!fingers.flat().every(Number.isFinite)) return null;
  return [fingers[0], BOUNDS.map((_, i) => middle2(fingers.slice(1).map((q) => q[i])))];
}
function createRange(R, settings = {}) {
  const lead = upTo(settings.leadMs, tune.range.leadMs, tune.range.leadMaxMs), horizon = upTo(settings.horizonMs, tune.range.horizonMs, tune.range.horizonMaxMs);
  const physical = settings.biomechanics !== false, angular = settings.angular !== false, slots = /* @__PURE__ */ new Map();
  let closed = false;
  function cut(id) {
    slots.get(id)?.world?.free();
    slots.delete(id);
  }
  function reset() {
    for (const id of slots.keys()) cut(id);
  }
  function dispose() {
    reset();
    closed = true;
  }
  function setup(E, s, q) {
    const world = s.world = new E.World({ x: 0, y: 0 });
    world.numSolverIterations = 6;
    const base = world.createRigidBody(E.RigidBodyDesc.fixed());
    s.chains = q.map((bend2, d) => {
      let x = 0, y = d * 3, parent = base, a = 0;
      return bend2.map((v, i) => {
        const l = LENGTHS[i];
        a += v;
        const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
        const b = world.createRigidBody(E.RigidBodyDesc.dynamic().setTranslation(x + dx, y + dy).setRotation(a).setAngularDamping(1.8).setCanSleep(false));
        world.createCollider(E.ColliderDesc.cuboid(l / 2, 0.04).setSensor(true).setMass(l), b);
        const joint = world.createImpulseJoint(E.JointData.revolute(i ? { x: LENGTHS[i - 1] / 2, y: 0 } : { x, y }, { x: -l / 2, y: 0 }), parent, b, true);
        joint.setLimits(0, BOUNDS[i]);
        joint.configureMotorModel(E.MotorModel.ForceBased);
        joint.setMotorMaxForce(FORCE[i]);
        parent = b;
        x += 2 * dx;
        y += 2 * dy;
        return { b, joint };
      });
    });
    return world;
  }
  function step(E, s, q, dt) {
    const world = s.world ?? setup(E, s, q), n2 = Math.max(1, Math.ceil(dt * 0.18)), drive = [0, 0], chains = s.chains;
    world.timestep = dt ? dt / (1e3 * n2) : 1 / 180;
    const read = (chain) => chain.map(({ b }, i) => {
      const a = b.rotation() - (i ? chain[i - 1].b.rotation() : 0);
      return Math.atan2(Math.sin(a), Math.cos(a));
    });
    for (const [d, chain] of chains.entries()) {
      const want = q[d], demand = dot5(minus(want, read(chain)), ARMS) * 12, push = drive[d] = clamp3(demand) - clamp3(-demand);
      for (const { b } of chain) b.resetTorques(true);
      for (const [i, { b, joint }] of chain.entries()) {
        joint.configureMotorPosition(want[i], 8e3, 350);
        const torque = ARMS[i] * push * 45;
        b.addTorque(torque, true);
        if (i) chain[i - 1].b.addTorque(-torque, true);
      }
    }
    for (let k = 0; k < n2; k++) world.step();
    const state = chains.map((c) => dot5(read(c), ARMS)), d0 = drive[0], index = dot5(q[0], ARMS);
    if (!state.every(Number.isFinite)) throw Error("Invalid model");
    const change = state[0] - (s.model?.[0] ?? state[0]);
    const opposed = change * d0 < 0 || change * (index - (s.index ?? index)) < 0 || d0 * (s.drive?.[0] ?? 0) < 0;
    s.model = state;
    s.index = index;
    s.drive = drive;
    return opposed;
  }
  function collect(s, v, signal2, bend2) {
    const value = v.outerLevel;
    const phase = !signal2 || v.fist === true ? "" : v.open === true && value <= tune.learn.openMax ? "open" : v.point === true && v.armed === true && value >= tune.learn.pointMin ? "point" : "";
    if (!phase || s.phase !== phase) s.group = [];
    s.phase = phase;
    if (!phase) return phase;
    s.group.push([value, ...bend2]);
    if (s.group.length > 3) s.group.shift();
    if (!steady(s.group.map((a) => a[0]))) return phase;
    const center = [0, 1, 2, 3].map((i) => middle2(s.group.map((a) => a[i])));
    if (phase === "open") {
      if (s.pending && s.open && s.pending[0] - s.open[0] >= tune.learn.spanMin) {
        s.pairs.push(minus(s.pending, s.open));
        if (s.pairs.length > tune.learn.keep) s.pairs.shift();
      }
      s.open = center;
      s.pending = null;
    } else if (s.open && !s.pending) s.pending = center;
    return phase;
  }
  function progressOf(s, now, value, signal2, dt) {
    const span = s.pairs.length ? middle2(s.pairs.map((q) => q[0])) : 0, ready2 = span >= tune.learn.spanMin, open = s.open;
    const excursion = ready2 ? BOUNDS.map((_, i) => middle2(s.pairs.map((q) => q[i + 1]))) : null;
    const basis = excursion ? excursion.map((q) => q >= Math.PI / 36 ? q : 0) : [0, 0, 0], energy = excursion ? dot5(basis, basis) : 0;
    const angularReady = angular && ready2 && energy > 0, was = angularReady ? s.priorBend : void 0, moved2 = was ? dot5(minus(now, was), basis) : 0;
    const from = (q) => minus(q, angles(open)), done = (q) => clamp3(dot5(from(q), basis) / energy);
    const completion = angularReady ? done(now) : 0, closing = moved2 > 0, opening = moved2 < 0 && value < s.priorValue;
    const scalar = ready2 && signal2 ? clamp3((value - open[0]) / span) : 0;
    const progress = angularReady ? opening ? 0 : closing ? completion : Math.min(completion, scalar) : scalar;
    const aligned = angularReady && dot5(from(now), basis) >= tune.range.aligned * mag2(from(now)) * Math.sqrt(energy), prev = was ? done(was) : completion;
    const expected = dt > 0 && dt <= tune.learn.forgetMs ? clamp3(completion + Math.min(tune.range.finishStepMax, Math.max(0, completion - prev) * Math.min(1, horizon / dt))) : completion;
    s.priorBend = now;
    s.priorValue = value;
    return { span, ready: ready2, excursion, angularReady, completion, closing, progress, aligned, expected };
  }
  function observe(v) {
    const { id, side, t, aspect, landmarks: h } = v ?? {};
    if (closed) return none();
    if (!Number.isSafeInteger(id) && !(typeof id === "string" && id.length) || !Number.isFinite(t) || t < 0) {
      reset();
      return none();
    }
    if (!isSide(side) || v.confirmed !== true || v.inside !== true || !(aspect > 0 && aspect < 16) || !Array.isArray(h) || h.length !== 21 || !h.every((p) => [p?.x, p?.y, p?.z].every((n2) => Number.isFinite(n2) && Math.abs(n2) < 4))) {
      cut(id);
      return none();
    }
    try {
      if (physical && R?.version?.() !== "0.21.0") {
        cut(id);
        return none();
      }
      for (const [key, s2] of slots) if (t - s2.t > tune.learn.forgetMs || key !== id && s2.side === side) cut(key);
      let s = slots.get(id);
      if (s && (s.side !== side || s.aspect !== aspect || t <= s.t)) {
        cut(id);
        s = void 0;
      }
      if (!s) {
        s = { side, aspect, n: 0, t: NaN, group: [], pairs: [], phase: "", last: null };
        slots.set(id, s);
      }
      const dt = s.n ? t - s.t : 0, p = h.map((q) => [q.x, q.y / aspect, q.z]), bend2 = bends(p);
      const flat = (i) => {
        const q = p[i];
        return [q[0], q[1]];
      }, palm2 = PALM.map(flat), tip = flat(8), size4 = mag2(minus(palm2[2], palm2[0]));
      if (!bend2 || size4 < 4e-3) {
        cut(id);
        return none();
      }
      const opposed = physical && step(R, s, bend2, dt), value = v.outerLevel, signal2 = Number.isFinite(value) && value >= 0 && value <= 1;
      const phase = collect(s, v, signal2, bend2[1]), { progress, ...far } = progressOf(s, bend2[1], value, signal2, dt);
      const creditMs = far.ready && phase === "point" ? Math.round(lead * progress) : 0;
      let dx = 0, dy = 0, braking = false;
      if (dt > 0 && s.last && horizon > 0 && !v.fist) {
        const was = s.last, speed = (a, b) => {
          const q = minus(a, b);
          return [q[0] / dt, q[1] / dt];
        }, diff2 = palm2.map((q, i) => speed(q, was.palm[i]));
        const bulk = [middle2(diff2.map((q) => q[0])), middle2(diff2.map((q) => q[1]))], noise = middle2(diff2.map((q) => mag2(minus(q, bulk)))), local = minus(speed(tip, was.tip), bulk);
        const trust = s.bulk && dot5(s.bulk, bulk) < 0 ? 0 : clamp3(mag2(bulk) / Math.max(noise, 1e-9)), frac = s.local ? clamp3(dot5(s.local, local) / Math.max(dot5(local, local), 1e-12)) : 0;
        braking = opposed && frac > 0;
        const ahead = (i) => (bulk[i] * trust + (braking ? 0 : local[i] * frac)) * Math.min(dt, horizon), d = [ahead(0), ahead(1)];
        const gain = clamp3(tune.range.previewOfHand * size4 / Math.max(mag2(d), 1e-9));
        dx = d[0] * gain;
        dy = d[1] * gain * aspect;
        s.bulk = bulk;
        s.local = local;
      } else {
        s.bulk = null;
        s.local = null;
      }
      s.n++;
      s.last = v.fist ? null : { palm: palm2, tip };
      s.t = t;
      return { creditMs, dx, dy, observations: s.n, modeled: physical, braking, pairs: s.pairs.length, ...far };
    } catch {
      cut(id);
      return none();
    }
  }
  return { observe, cut, reset, dispose };
}

// core/hand-model/person-range.ts
var SIDES = ["Left", "Right"];
var rangeJoints = (f) => f === "thumb" ? ["mcp", "ip"] : ["mcp", "pip", "dip"];
var LIMITS = { mcp: [-30, 100], pip: [-40, 120], dip: [-20, 90], ip: [-60, 100] };
var furthest = (joint) => LIMITS[joint][1];
var least = (joint) => LIMITS[joint][0];
var within = (joint, v) => Number.isFinite(v) ? Math.max(least(joint), Math.min(furthest(joint), v)) : v;
var possible = (joint, v) => Number.isFinite(v) && v >= least(joint) && v <= furthest(joint);
var share = (a, p) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? Math.round(s[Math.round(p * (s.length - 1))]) : null;
};
var at3 = (a, finger2, joint) => a?.[finger2]?.[joint];
function bendNow(hand, finger2, joint) {
  const deep = at3(hand.angles, finger2, joint), flat = at3(hand.flat, finger2, joint), curl2 = hand.curl?.[finger2];
  if (finger2 === "thumb" || !Number.isFinite(flat) || !Number.isFinite(curl2) || !Number.isFinite(deep)) return deep;
  const k = Math.max(0, Math.min(1, (curl2 - 40) / 70)), w = k * k * (3 - 2 * k);
  return flat * (1 - w) + deep * w;
}
var totalNow = (hand, finger2) => {
  const v = rangeJoints(finger2).map((j) => within(j, bendNow(hand, finger2, j)));
  return v.every(Number.isFinite) ? v.reduce((x, y) => x + y, 0) : null;
};
var depth2 = (hand, finger2) => {
  const v = rangeJoints(finger2).map((j) => bendNow(hand, finger2, j)), c = v.reduce((x, y) => x + y, 0);
  return v.every(Number.isFinite) && c >= -60 && c <= 320 ? c : totalNow(hand, finger2);
};
var edgeOn = (hand) => hand.square < 0.34;
var MOVED = 25;
var FLAT = 60;
var NEAR = { open: 0.08, closed: 0.15 };
var FEWEST = 3;
var GAP = 300;
var middle3 = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
function createPersonRange({ most = Infinity } = {}) {
  const hands = { Left: [], Right: [] }, edge = { Left: 0, Right: 0 };
  let heard = -Infinity, guessed = 0;
  function steady2(side, finger2) {
    const all = hands[side].map((f) => ({ ...f, c: depth2(f.hand, finger2) })).filter((f) => f.c !== null);
    return all.filter((f, i) => {
      const near = all.slice(Math.max(0, i - 2), i + 3).filter((q) => Math.abs(q.t - f.t) <= GAP);
      return near.length < 5 || Math.abs(f.c - middle3(near.map((q) => q.c))) <= MOVED;
    });
  }
  function ends(side, finger2, all = steady2(side, finger2)) {
    if (all.length < FEWEST) return { open: [], closed: [] };
    const v = all.map((f) => f.c), lo = share(v, 0.05), hi = share(v, 0.95), far = hi - lo;
    if (far < MOVED) return hi < FLAT ? { open: all, closed: [] } : { open: [], closed: [] };
    return { open: all.filter((f) => f.c <= lo + far * NEAR.open), closed: all.filter((f) => f.c >= hi - far * NEAR.closed) };
  }
  const gap3 = (side) => {
    const a = hands[side], steps = a.slice(1).map((f, i) => f.t - a[i].t);
    return Math.max(GAP, 1.5 * (middle3(steps) ?? 0));
  };
  return {
    /** list: every hand in this frame. A frame counts once. */
    feed(t, list) {
      if (!list || t <= heard) return;
      heard = t;
      const seen2 = list.filter((h) => h.predicted === false);
      guessed += list.length - seen2.length;
      for (const side of SIDES) {
        const mine = seen2.filter((h2) => h2.side === side), h = mine[0];
        if (!h || mine.length !== 1) continue;
        if (edgeOn(h)) {
          edge[side]++;
          continue;
        }
        const { angles: angles2, flat, curl: curl2, square, share: size4 } = h, kept2 = hands[side];
        kept2.push({ t, hand: { side, predicted: false, angles: angles2, flat, curl: curl2, square, share: size4 } });
        if (kept2.length >= most * 1.1) kept2.splice(0, kept2.length - most);
      }
    },
    /** Every reading kept of this hand, oldest first. */
    of: (side) => hands[side],
    count: (side) => hands[side].length,
    /** Hands left out because they were predicted, or did not say that they were measured. */
    guessed: () => guessed,
    /** Seen, but mostly edge on: its numbers would be few or none, and the person can do something about it. */
    turned: (side) => edge[side] >= FEWEST && edge[side] > hands[side].length,
    steady: steady2,
    ends,
    visits(side, list) {
      const longest = gap3(side);
      return list.reduce((out, f) => {
        const was = out.at(-1);
        if (was && f.t - was.at(-1).t < longest) was.push(f);
        else out.push([f]);
        return out;
      }, []);
    },
    reset() {
      for (const s of SIDES) {
        hands[s] = [];
        edge[s] = 0;
      }
      heard = -Infinity;
      guessed = 0;
    }
  };
}

// core/hand-model/same-hand.ts
var PALM2 = [0, 5, 9, 13, 17];
var KNUCKLES3 = [5, 9, 13, 17];
var at4 = (h, i) => h[i];
var gap2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var dot6 = (a, b) => a.x * b.x + a.y * b.y;
var unit4 = ({ x, y }) => {
  const n2 = Math.hypot(x, y);
  return n2 ? { x: x / n2, y: y / n2 } : void 0;
};
function palm(hand) {
  const x = PALM2.reduce((sum, i) => sum + at4(hand, i).x, 0) / PALM2.length, y = PALM2.reduce((sum, i) => sum + at4(hand, i).y, 0) / PALM2.length;
  return { x, y, size: Math.hypot(at4(hand, 5).x - at4(hand, 0).x, at4(hand, 5).y - at4(hand, 0).y) };
}
function matchElapsedMs(elapsed, missedFrames, returnFrameMs) {
  if (returnFrameMs === void 0 || missedFrames === 0) return elapsed;
  return missedFrames === 1 ? Math.min(elapsed, returnFrameMs) : 0;
}
function matchesHandReturn(last, next, missedFrames, returnFrameMs, reach) {
  return returnFrameMs === void 0 || missedFrames < 2 || last.every((p, i) => gap2(at4(next, i), p) <= reach);
}
function matchesMovingReturn(last, next, velocity, elapsed, frameMs, slack) {
  const speedSquared = velocity ? velocity.x ** 2 + velocity.y ** 2 : 0;
  if (!velocity || speedSquared === 0) return false;
  const wristX = at4(next, 0).x - at4(last, 0).x, wristY = at4(next, 0).y - at4(last, 0).y, along = (wristX * velocity.x + wristY * velocity.y) / speedSquared;
  const ahead = Math.min(elapsed, 2 * frameMs, Math.max(frameMs, along)), dx = velocity.x * ahead, dy = velocity.y * ahead;
  return last.every((p, i) => Math.hypot(at4(next, i).x - p.x - dx, at4(next, i).y - p.y - dy) <= slack);
}
function continuesStroke(last, hand, t, aspect, safety, far) {
  const limit = tune.stroke, a = last.hand, bends2 = KNUCKLES3.map((k) => [fingerBend(a, k, aspect), fingerBend(hand, k, aspect)]);
  const [index, ...outer] = bends2;
  if (!(Math.max(...index) <= limit.indexMax) || !outer.every((b) => Math.min(...b) >= limit.outerMin) || Math.abs(index[0] - index[1]) > limit.indexChangeMax || outer.filter(([x, y]) => Math.abs(x - y) <= limit.outerChangeMax).length < 2) return false;
  const p = palm(hand), q = last.palm, ratio = p.size / q.size;
  if (!(ratio >= limit.sizeMin && ratio <= limit.sizeMax)) return false;
  const dt = t - last.t, v = last.strokeVelocity, dx = p.x - q.x, dy = p.y - q.y, size4 = Math.max(q.size, p.size), dist = Math.hypot(dx, dy);
  if (Math.hypot(at4(hand, 8).x - at4(a, 8).x, (at4(hand, 8).y - at4(a, 8).y) / aspect) > safety.maxContactCameraWidthsPerSecond * dt / 1e3 || dist > limit.jumpHandSizes * size4 || ![0, 5, 8, 9, 13, 17].every((k) => Math.hypot(at4(hand, k).x - at4(a, k).x - dx, at4(hand, k).y - at4(a, k).y - dy) <= limit.shapeSlack * size4)) return false;
  const horizon = Math.min(dt, limit.carryMs), residual = Math.hypot(dx - v.x * horizon, dy - v.y * horizon);
  return far ? residual <= safety.matchSlackHandSizes * size4 && residual < dist * limit.farShare : dist <= size4 || residual <= size4 && dx * v.x + dy * v.y > 0;
}
var mostlyOpen = (hand, aspect) => {
  const out = (k) => fingerBend(hand, k, aspect) <= tune.shapes.nearlyStraight;
  return out(5) && [9, 13, 17].filter(out).length >= 2;
};
function describePalm(hand) {
  const centre = PALM2.reduce((sum, i) => ({ x: sum.x + at4(hand, i).x / PALM2.length, y: sum.y + at4(hand, i).y / PALM2.length }), { x: 0, y: 0 });
  return {
    hand,
    centre,
    size: Math.max(gap2(at4(hand, 0), at4(hand, 5)), 1e-6),
    direction: unit4({ x: at4(hand, 17).x - at4(hand, 5).x, y: at4(hand, 17).y - at4(hand, 5).y }),
    forward: unit4({ x: centre.x - at4(hand, 0).x, y: centre.y - at4(hand, 0).y })
  };
}
var palmJoint = ({ hand, size: size4 }, axis, i) => {
  const w = at4(hand, 0), j = at4(hand, i), off = { x: j.x - w.x, y: j.y - w.y };
  return { along: dot6(off, axis) / size4, across: (off.y * axis.x - off.x * axis.y) / size4, depth: ((j.z ?? 0) - (w.z ?? 0)) / size4 };
};
function reversedPalm(a, b, minimumCosine) {
  const axisA = a.forward, axisB = b.forward;
  if (!a.direction || !b.direction || !axisA || !axisB || dot6(a.direction, b.direction) > minimumCosine || dot6(axisA, axisB) < -minimumCosine) return false;
  const slack = Math.sqrt(2 + 2 * minimumCosine);
  return [1, 2, ...KNUCKLES3].every((i) => {
    const u = palmJoint(a, axisA, i), v = palmJoint(b, axisB, i);
    return Math.hypot(u.along - v.along, u.across + v.across, u.depth - v.depth) <= slack;
  });
}
function steadyTouch(projection, measured, filtered) {
  if (!filtered) return measured;
  const size4 = projection.pixel({ x: 1, y: 1 }), dx = filtered.x - measured.x, dy = filtered.y - measured.y;
  const keep = Math.min(1, tune.stroke.steadyPx / Math.max(1e-9, Math.hypot(dx * size4.x, dy * size4.y)));
  return { ...measured, x: measured.x + dx * keep, y: measured.y + dy * keep };
}

// core/hand-model/ruler.ts
var PALM3 = [0, 5, 9, 13, 17];
var RULER = { settle: 5, followMs: 200, mostPerS: 3, leastShare: 0.35, forgetMs: 1500 };
var middle4 = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
var spread2 = (p, deep) => {
  const mid = [0, 1, 2].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length);
  return Math.sqrt(p.reduce((s, q) => s + (q[0] - mid[0]) ** 2 + (q[1] - mid[1]) ** 2 + (deep ? (q[2] - mid[2]) ** 2 : 0), 0));
};
var finite2 = (p) => !!p && [p.x, p.y, p.z ?? 0].every(Number.isFinite);
function readPalm(image, world, aspect) {
  const all = PALM3.map((i) => image[i]);
  if (!all.every(finite2)) return null;
  const seen2 = all.map((p) => [p.x * aspect, p.y, (p.z ?? 0) * aspect]), solid = PALM3.map((i) => world?.[i]);
  const body = solid.every(finite2) ? solid.map((p) => [p.x, p.y, p.z ?? 0]) : seen2;
  const inside2 = all.map((p) => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1), there = (p) => p.filter((_, k) => inside2[k]);
  if (inside2.filter(Boolean).length < PALM3.length - 1) return null;
  const facing = spread2(there(body), false), whole2 = spread2(there(body), true), [wrist, ...knuckles] = body;
  const palm2 = knuckles.reduce((s, k) => s + Math.hypot(k[0] - wrist[0], k[1] - wrist[1], k[2] - wrist[2]), 0) / knuckles.length;
  const length2 = spread2(there(seen2), false) * palm2 / facing;
  return facing > 0 && Number.isFinite(length2) && length2 > 0 ? { length: length2, share: facing / whole2 } : null;
}
function createHandRuler(settings = {}) {
  const { settle: settle2, followMs, mostPerS, leastShare, forgetMs } = { ...RULER, ...settings };
  const hands = /* @__PURE__ */ new Map();
  return {
    measure(id, t, image, world, aspect) {
      let hand = hands.get(id);
      if (!hand || t < hand.t || t - hand.t > forgetMs) hands.set(id, hand = { t, size: null, last: [] });
      const seen2 = readPalm(image, world, aspect), dt = t - hand.t;
      if (!seen2 || seen2.share < leastShare) return hand.size;
      hand.t = t;
      hand.last.push(seen2.length);
      if (hand.size === null) {
        if (hand.last.length >= settle2) hand.size = middle4(hand.last);
      } else {
        hand.last = hand.last.slice(-3);
        const most = mostPerS * dt / 1e3, step = Math.log(middle4(hand.last) / hand.size) * (1 - Math.exp(-dt / followMs));
        hand.size *= Math.exp(Math.min(most, Math.max(-most, step)));
      }
      return hand.size;
    },
    keep(t) {
      for (const [id, hand] of hands) if (t - hand.t > forgetMs) hands.delete(id);
    },
    clear() {
      hands.clear();
    }
  };
}

// core/hand-model/solver.ts
var DEG2 = 180 / Math.PI;
var g = (a, i) => a[i];
var dot7 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var sub5 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var add5 = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
var cross5 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var size2 = (a) => Math.sqrt(dot7(a, a));
var unit5 = (a) => {
  const n2 = size2(a) || 1;
  return [a[0] / n2, a[1] / n2, a[2] / n2];
};
var at32 = (a, i) => [g(a, 3 * i), g(a, 3 * i + 1), g(a, 3 * i + 2)];
var times = (m, v) => [g(m, 0) * v[0] + g(m, 1) * v[1] + g(m, 2) * v[2], g(m, 3) * v[0] + g(m, 4) * v[1] + g(m, 5) * v[2], g(m, 6) * v[0] + g(m, 7) * v[1] + g(m, 8) * v[2]];
function mul3(a, b) {
  const r = new Float64Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[3 * i + j] = g(a, 3 * i) * g(b, j) + g(a, 3 * i + 1) * g(b, 3 + j) + g(a, 3 * i + 2) * g(b, 6 + j);
  return r;
}
function spin(k, a) {
  const c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = k;
  return Float64Array.of(t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c);
}
function frame2(a, b, c) {
  const x = unit5(sub5(b, a)), z = unit5(cross5(x, sub5(c, a))), y = cross5(z, x);
  return Float64Array.of(x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]);
}
var flip = (m) => Float64Array.of(g(m, 0), g(m, 3), g(m, 6), g(m, 1), g(m, 4), g(m, 7), g(m, 2), g(m, 5), g(m, 8));
function solveInPlace(m, b, n2) {
  for (let j = 0; j < n2; j++) {
    for (let i = j; i < n2; i++) {
      let s = g(m, i * n2 + j);
      for (let k = 0; k < j; k++) s -= g(m, i * n2 + k) * g(m, j * n2 + k);
      if (i === j) {
        if (!(s > 1e-12)) return false;
        m[j * n2 + j] = Math.sqrt(s);
      } else m[i * n2 + j] = s / g(m, j * n2 + j);
    }
  }
  for (let i = 0; i < n2; i++) {
    let s = g(b, i);
    for (let k = 0; k < i; k++) s -= g(m, i * n2 + k) * g(b, k);
    b[i] = s / g(m, i * n2 + i);
  }
  for (let i = n2 - 1; i >= 0; i--) {
    let s = g(b, i);
    for (let k = i + 1; k < n2; k++) s -= g(m, k * n2 + i) * g(b, k);
    b[i] = s / g(m, i * n2 + i);
  }
  return true;
}
var PLACE = 7;
var STEPS = 25;
function createBody(skeleton, rest) {
  const { joints, root } = skeleton, count = rest.length, r = (i) => rest[i];
  const index = new Map(joints.map((j, i) => [j.name, i]));
  const parent = joints.map((j) => {
    const i = j.parent === null ? -1 : index.get(j.parent) ?? -2;
    if (i < -1) throw new Error("unknown parent " + j.parent);
    return i;
  });
  if (parent.some((p, i) => p >= i)) throw new Error("a joint must come after the one it hangs from");
  const owner = new Int16Array(count).fill(-2);
  for (const p of skeleton.rigid) owner[p] = -1;
  joints.forEach((j, i) => {
    owner[j.end] = i;
  });
  if (owner.some((o) => o === -2)) throw new Error("a point belongs to no bone");
  const first = [], dofs = joints.flatMap((j, i) => {
    first[i] = first.length ? g(first, i - 1) + joints[i - 1].dofs.length : 0;
    const along = unit5(sub5(r(j.end), r(j.pivot)));
    const lean = j.toward === void 0 ? unit5(j.front) : unit5(add5(unit5(j.front), unit5(sub5(r(j.toward), r(j.pivot)))));
    const front = unit5(add5(lean, along, -dot7(lean, along))), axes = { bend: cross5(along, front), spread: front, twist: along };
    return j.dofs.map((d) => ({ joint: i, key: j.name + "." + d.name, axis: axes[d.about], low: d.min / DEG2, high: d.max / DEG2, pull: d.rest ? DEG2 / d.rest : 0 }));
  });
  const ties = (skeleton.links ?? []).map((l) => {
    if (!(l.spread > 0)) throw new Error("a link needs a spread above zero");
    return { rest: l.rest / DEG2, pull: DEG2 / l.spread, terms: l.terms.map(([name, share2]) => {
      const k = dofs.findIndex((d) => d.key === name);
      if (k < 0) throw new Error("unknown angle in a link: " + name);
      return [k, share2];
    }) };
  });
  const n2 = PLACE + dofs.length, dofAt = (k) => dofs[k];
  const moves = Array.from({ length: count }, (_, p) => {
    const list = [];
    for (let j = g(owner, p); j >= 0; j = g(parent, j)) dofs.forEach((d, k) => {
      if (d.joint === j) list.push(k);
    });
    return list;
  });
  const [f0, f1, f2] = skeleton.face, restFace = flip(frame2(r(f0), r(f1), r(f2)));
  function forward(pose, out, axes, pivots) {
    const turns = [];
    const put = (p, base, m, from) => {
      const v = add5(base, times(m, sub5(r(p), r(from))), pose.scale);
      out[3 * p] = v[0];
      out[3 * p + 1] = v[1];
      out[3 * p + 2] = v[2];
    };
    const home = [g(pose.move, 0), g(pose.move, 1), g(pose.move, 2)];
    for (const p of skeleton.rigid) put(p, home, pose.turn, root);
    joints.forEach((j, i) => {
      const up = g(parent, i);
      let m = up < 0 ? pose.turn : turns[up];
      const pivot = at32(out, j.pivot);
      j.dofs.forEach((_, d) => {
        const k = g(first, i) + d, axis = times(m, dofAt(k).axis);
        if (axes && pivots) for (let c = 0; c < 3; c++) {
          axes[3 * k + c] = axis[c];
          pivots[3 * k + c] = pivot[c];
        }
        m = mul3(m, spin(dofAt(k).axis, g(pose.q, k)));
      });
      turns[i] = m;
      put(j.end, pivot, m, j.pivot);
    });
  }
  function aim(seen2) {
    const s = (i) => seen2[i], turn = mul3(frame2(s(f0), s(f1), s(f2)), restFace);
    let far = 0, near = 0;
    for (const p of skeleton.rigid) {
      far += size2(sub5(s(p), s(root)));
      near += size2(sub5(r(p), r(root)));
    }
    const q = new Float64Array(dofs.length), turns = [];
    joints.forEach((j, i) => {
      const up = g(parent, i);
      let m = up < 0 ? turn : turns[up];
      const want = unit5(sub5(s(j.end), s(j.pivot))), along = unit5(sub5(r(j.end), r(j.pivot)));
      j.dofs.forEach((_, d) => {
        const k = g(first, i) + d, t = dofAt(k), a = times(m, t.axis), u = times(m, along);
        const au = dot7(a, u), aw = dot7(a, want), y = dot7(a, cross5(u, want)), x = dot7(u, want) - au * aw;
        const angle2 = Math.hypot(x, y) > 0.1 ? Math.atan2(y, x) : 0;
        q[k] = Math.min(t.high, Math.max(t.low, angle2));
        m = mul3(m, spin(t.axis, g(q, k)));
      });
      turns[i] = m;
    });
    return { turn, move: Float64Array.from(s(root)), scale: near > 0 && far > 0 ? far / near : 1, q };
  }
  function descend(start, seen2, weight, was, hold, stray) {
    const axes = new Float64Array(3 * dofs.length), pivots = new Float64Array(3 * dofs.length), H = new Float64Array(n2 * n2), M = new Float64Array(n2 * n2), G = new Float64Array(n2), step = new Float64Array(n2);
    const col = new Float64Array(3 * n2), held = new Uint8Array(n2);
    const costOf = (pose2, points2) => {
      let c = 0;
      for (let p = 0; p < count; p++) {
        const s = seen2[p];
        let far = 0;
        for (let k = 0; k < 3; k++) {
          const e = (g(points2, 3 * p + k) - s[k]) * weight[k];
          far += e * e;
        }
        c += stray ? stray * stray * Math.log1p(far / (stray * stray)) : far;
      }
      for (const t of ties) {
        let e = -t.rest;
        for (const [k, share2] of t.terms) e += share2 * g(pose2.q, k);
        e *= t.pull;
        c += e * e;
      }
      for (let k = 0; k < dofs.length; k++) {
        const e = g(pose2.q, k) * dofAt(k).pull;
        c += e * e;
        if (was) {
          const h = (g(pose2.q, k) - g(was, k)) * hold;
          c += h * h;
        }
      }
      return c;
    };
    let pose = start, points = new Float64Array(3 * count), damp = 1e-3;
    forward(pose, points, axes, pivots);
    let cost = costOf(pose, points);
    for (let round = 0; round < STEPS; round++) {
      H.fill(0);
      G.fill(0);
      const home = [g(pose.move, 0), g(pose.move, 1), g(pose.move, 2)];
      for (let p = 0; p < count; p++) {
        const x = at32(points, p), s = seen2[p], d = sub5(x, home), list = moves[p];
        const set = (i, v) => {
          for (let k = 0; k < 3; k++) col[3 * i + k] = v[k] * weight[k];
        };
        set(0, [0, -d[2], d[1]]);
        set(1, [d[2], 0, -d[0]]);
        set(2, [-d[1], d[0], 0]);
        set(3, [1, 0, 0]);
        set(4, [0, 1, 0]);
        set(5, [0, 0, 1]);
        set(6, d);
        const used = [0, 1, 2, 3, 4, 5, 6];
        for (const k of list) {
          set(PLACE + k, cross5(at32(axes, k), sub5(x, at32(pivots, k))));
          used.push(PLACE + k);
        }
        const e = [0, 1, 2].map((k) => (x[k] - s[k]) * weight[k]);
        const heed = stray ? 1 / (1 + dot7(e, e) / (stray * stray)) : 1;
        for (const i of used) {
          const a = g(col, 3 * i) * heed, b = g(col, 3 * i + 1) * heed, c = g(col, 3 * i + 2) * heed;
          G[i] = g(G, i) - a * g(e, 0) - b * g(e, 1) - c * g(e, 2);
          for (const j of used) if (j <= i) H[i * n2 + j] = g(H, i * n2 + j) + a * g(col, 3 * j) + b * g(col, 3 * j + 1) + c * g(col, 3 * j + 2);
        }
      }
      for (let k = 0; k < dofs.length; k++) {
        const t = dofAt(k), i = PLACE + k;
        H[i * n2 + i] = g(H, i * n2 + i) + t.pull * t.pull;
        G[i] = g(G, i) - g(pose.q, k) * t.pull * t.pull;
        if (was) {
          H[i * n2 + i] = g(H, i * n2 + i) + hold * hold;
          G[i] = g(G, i) - (g(pose.q, k) - g(was, k)) * hold * hold;
        }
      }
      for (const t of ties) {
        let e = -t.rest;
        for (const [k, share2] of t.terms) e += share2 * g(pose.q, k);
        for (const [a, sa] of t.terms) {
          G[PLACE + a] = g(G, PLACE + a) - e * sa * t.pull * t.pull;
          for (const [b, sb] of t.terms) if (b <= a) H[(PLACE + a) * n2 + PLACE + b] = g(H, (PLACE + a) * n2 + PLACE + b) + sa * sb * t.pull * t.pull;
        }
      }
      for (let k = 0; k < dofs.length; k++) {
        const t = dofAt(k), v = g(pose.q, k), b = g(G, PLACE + k);
        held[PLACE + k] = Number(v <= t.low && b < 0 || v >= t.high && b > 0);
      }
      let better = false, small = false;
      while (damp < 1e7) {
        for (let i = 0; i < n2; i++) {
          step[i] = held[i] ? 0 : g(G, i);
          for (let j = 0; j <= i; j++) M[i * n2 + j] = held[i] || held[j] ? Number(i === j) : i === j ? g(H, i * n2 + i) * (1 + damp) + 1e-9 : g(H, i * n2 + j);
        }
        if (!solveInPlace(M, step, n2)) {
          damp *= 10;
          continue;
        }
        const w = [g(step, 0), g(step, 1), g(step, 2)], a = size2(w), q = new Float64Array(dofs.length);
        for (let k = 0; k < dofs.length; k++) {
          const t = dofAt(k);
          q[k] = Math.min(t.high, Math.max(t.low, g(pose.q, k) + g(step, PLACE + k)));
        }
        const next = { turn: a > 1e-12 ? mul3(spin(unit5(w), a), pose.turn) : pose.turn, move: Float64Array.from([0, 1, 2], (k) => g(pose.move, k) + g(step, 3 + k)), scale: pose.scale * Math.exp(Math.max(-1, Math.min(1, g(step, 6)))), q };
        const tried = new Float64Array(3 * count);
        forward(next, tried);
        const c = costOf(next, tried);
        if (c < cost) {
          small = cost - c < 1e-5 * cost;
          pose = next;
          points = tried;
          cost = c;
          damp = Math.max(1e-7, damp / 5);
          better = true;
          break;
        }
        damp *= 5;
      }
      if (!better || small) break;
      forward(pose, points, axes, pivots);
    }
    return { pose, points, cost };
  }
  return {
    /** Points for a pose. Used by tests and drawings. */
    points(pose) {
      const out = new Float64Array(3 * count);
      forward(pose, out);
      return Array.from({ length: count }, (_, i) => at32(out, i));
    },
    /** Angle names in the order of `q`. */
    names: dofs.map((d) => d.key),
    /**
     * One set of points in, one pose out. `noise` is how far off the points tend to be on each axis, in the points' own units.
     * `before` is the last pose. `reach` is how far a joint can plausibly have turned since then, in degrees. It is weighed
     * against the points like any other evidence: where the picture shows a joint clearly the picture wins, and where
     * only rough depth tells, the joint keeps closer to where it was. Without `reach` the last pose is only a second start.
     * `stray`, in units of the noise, is where a point starts to count less because it is too far off to be believed. Without it
     * every point counts in full.
     */
    solve(seen2, noise, before, reach, stray = 0) {
      if (seen2.length !== count || !seen2.every((p) => p.every(Number.isFinite))) return null;
      const weight = [1 / noise[0], 1 / noise[1], 1 / noise[2]];
      const was = before && reach ? before.q : null, hold = reach ? DEG2 / reach : 0;
      let best = descend(aim(seen2), seen2, weight, was, hold, stray);
      if (before) {
        const again = descend({ ...before, move: Float64Array.from(seen2[root]) }, seen2, weight, was, hold, stray);
        if (again.cost <= best.cost * 1.02) best = again;
      }
      if (!Number.isFinite(best.cost)) return null;
      const q = best.pose.q, near = 1e-6;
      return {
        ...best,
        angles: Object.fromEntries(dofs.map((d, k) => [d.key, g(q, k) * DEG2])),
        atStop: dofs.filter((d, k) => g(q, k) <= d.low + near || g(q, k) >= d.high - near).map((d) => d.key)
      };
    }
  };
}

// core/hand-model/hand-skeleton.ts
var bend = ([min, max]) => ({ name: "bend", about: "bend", min, max });
var OUT = [0, 0, 1];
var LITTLE = 17;
var swing = (name, about, [min, max], rest) => ({ name, about, min, max, rest });
var finger = (name, k, limits, pulls, parent = null) => [
  { name: name + ".mcp", parent, pivot: k, end: k + 1, front: OUT, dofs: [swing("spread", "spread", limits.spread, pulls.fingerSpread), bend(limits.mcp)] },
  { name: name + ".pip", parent: name + ".mcp", pivot: k + 1, end: k + 2, front: OUT, dofs: [bend(limits.pip)] },
  { name: name + ".dip", parent: name + ".pip", pivot: k + 2, end: k + 3, front: OUT, dofs: [bend(limits.dip)] }
];
var thumbJoints = ({ thumb }, pulls) => [
  { name: "thumb.cmc", parent: null, pivot: 1, end: 2, front: OUT, toward: LITTLE, dofs: [swing("spread", "spread", thumb.spread, pulls.thumbSpread), bend(thumb.cmc), swing("roll", "twist", thumb.roll, pulls.thumbRoll)] },
  { name: "thumb.mcp", parent: "thumb.cmc", pivot: 2, end: 3, front: OUT, toward: LITTLE, dofs: [swing("spread", "spread", thumb.mcpSpread, pulls.thumbMcpSpread), bend(thumb.mcp)] },
  { name: "thumb.ip", parent: "thumb.mcp", pivot: 3, end: 4, front: OUT, toward: LITTLE, dofs: [bend(thumb.ip)] }
];
var PALM4 = [0, 1, 5, 9, 13, 17];
var handSkeleton = (limits, pulls, links, palm2) => {
  const gives = palm2.ring > 0 && palm2.little > 0;
  const bone2 = (name, k, most) => ({ name: name + ".palm", parent: null, pivot: 0, end: k, front: OUT, dofs: [{ name: "bend", about: "bend", min: -most / 4, max: most, rest: palm2.pull }] });
  return {
    root: 0,
    rigid: gives ? [0, 1, 5, 9] : PALM4,
    face: [0, 5, LITTLE],
    links,
    joints: [
      ...thumbJoints(limits, pulls),
      ...finger("index", 5, limits, pulls),
      ...finger("middle", 9, limits, pulls),
      ...gives ? [bone2("ring", 13, palm2.ring), bone2("little", LITTLE, palm2.little)] : [],
      ...finger("ring", 13, limits, pulls, gives ? "ring.palm" : null),
      ...finger("little", LITTLE, limits, pulls, gives ? "little.palm" : null)
    ]
  };
};

// core/hand-model/fitted.ts
var SHAPE = {
  noise: { across: 0, depth: 0, depth3D: 0 },
  jointSpeed: 0,
  forgetAfterS: 0,
  stray: 0,
  depthFrom3D: 0,
  trust: { bendApart: 0 },
  palm: { ring: 0, little: 0, pull: 0 },
  usual: { own: 0 },
  learn: { frames: 0, flat: 0, bendInPicture: 0, bendWithDepth: 0, lean: 0 },
  depthShare: { frames: 0, min: 0, max: 0 },
  limits: { mcp: [0, 0], spread: [0, 0], pip: [0, 0], dip: [0, 0], thumb: { cmc: [0, 0], mcp: [0, 0], ip: [0, 0], spread: [0, 0], roll: [0, 0], mcpSpread: [0, 0] } },
  pulls: { fingerSpread: 0, thumbSpread: 0, thumbRoll: 0, thumbMcpSpread: 0 }
};
function checked(settings) {
  const walk = (want, got, path2) => {
    for (const [key, v] of Object.entries(want)) {
      const at5 = path2 + "." + key, has = got?.[key];
      if (typeof v === "object" && v) walk(v, has, at5);
      else if (typeof has !== "number" || !Number.isFinite(has)) throw new Error(`Setting ${at5} is missing or not a number`);
    }
  };
  walk(SHAPE, settings, "fittedHand");
  const s = settings;
  if (![0, 21].includes(s.usual.points?.length)) throw new Error("Setting fittedHand.usual.points must hold 21 points, or none");
  if (!Array.isArray(s.links)) throw new Error("Setting fittedHand.links is missing or not a list");
  for (const [name, pair] of Object.entries({ ...s.limits, ...s.limits.thumb })) if (Array.isArray(pair) && !(pair[0] < pair[1])) throw new Error(`Setting fittedHand.limits ${name} must run from low to high`);
  return s;
}
var FINGERS3 = { index: 5, middle: 9, ring: 13, little: 17 };
var dot8 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var sub6 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var cross6 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var size3 = (a) => Math.hypot(a[0], a[1], a[2]);
var times2 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
var unit6 = (a) => times2(a, 1 / (size3(a) || 1));
var median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
var bendOf = (a, b) => Math.atan2(size3(cross6(a, b)), dot8(a, b)) * DEG2;
function createRest(learn) {
  const palms = [], bones2 = [], thumbs = [];
  return {
    add(p) {
      const at5 = (i) => p[i], along = unit6(sub6(at5(9), at5(0)));
      const out = unit6(cross6(sub6(at5(5), at5(0)), sub6(at5(17), at5(0)))), side = cross6(out, along);
      const long = Math.hypot(at5(9)[0] - at5(0)[0], at5(9)[1] - at5(0)[1]), deep = size3(sub6(at5(9), at5(0)));
      if (Math.abs(out[2]) < learn.flat || !(long > 0)) return;
      let deepBend = 0;
      const open = Object.values(FINGERS3).every((k) => {
        const [a, b, c] = [0, 1, 2].map((i) => sub6(at5(k + i + 1), at5(k + i)));
        const seen2 = (u, v) => bendOf([u[0], u[1], 0], [v[0], v[1], 0]);
        deepBend += (bendOf(a, b) + bendOf(b, c)) / 4;
        return seen2(a, b) + seen2(b, c) <= learn.bendInPicture && Math.abs(Math.asin(Math.max(-1, Math.min(1, dot8(unit6(a), out)))) * DEG2) <= learn.lean;
      });
      if (!open || deepBend > learn.bendWithDepth) return;
      const local = (v) => [dot8(v, along), dot8(v, side), dot8(v, out)];
      palms.push(PALM4.map((i) => times2(local(sub6(at5(i), at5(0))), 1 / deep)));
      bones2.push([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19].map((i) => {
        const v = sub6(at5(i + 1), at5(i));
        return i < 5 ? size3(v) / deep : Math.hypot(v[0], v[1]) / long;
      }));
      thumbs.push(local(unit6(sub6(at5(2), at5(1)))));
    },
    ready: () => palms.length >= learn.frames,
    /** Every joint straight. A finger's zero runs on from its palm bone, laid flat in the palm, the same zero the plain angles use. */
    build() {
      const mid = (rows) => [0, 1, 2].map((c) => median(rows.map((v) => v[c])));
      const p = Array.from({ length: 21 }, () => [0, 0, 0]);
      PALM4.forEach((i, k) => {
        p[i] = mid(palms.map((row) => row[k]));
      });
      const length2 = (i) => median(bones2.map((row) => row[i]));
      const lay = (from, way, firstBone) => {
        for (let i = 0; i < 3; i++) {
          const a = p[from + i], l = length2(firstBone + i);
          p[from + i + 1] = [a[0] + way[0] * l, a[1] + way[1] * l, a[2] + way[2] * l];
        }
      };
      lay(1, unit6(mid(thumbs)), 0);
      Object.values(FINGERS3).forEach((k, i) => {
        const v = p[k];
        lay(k, unit6([v[0], v[1], 0]), 3 * i + 3);
      });
      return p;
    }
  };
}
function withDepth(flat, world) {
  if (world?.length !== flat.length || !world.every((p) => p && [p.x, p.y, p.z].every(Number.isFinite))) return null;
  const deep = world.map((p) => [p.x, p.y, p.z]);
  const spread3 = (a) => {
    const [x, y] = [0, 1].map((k2) => a.reduce((t, p) => t + p[k2], 0) / a.length);
    return Math.sqrt(a.reduce((t, p) => t + (p[0] - x) ** 2 + (p[1] - y) ** 2, 0));
  };
  const wide = spread3(deep), k = spread3(flat) / wide, wrist = deep[0][2];
  return wide > 0 ? flat.map((p, i) => [p[0], p[1], (deep[i][2] - wrist) * k]) : null;
}
var blank2 = (why, sized) => ({ points: null, angles: null, sized, why, atStop: [] });
function createFittedHand(settings) {
  const { noise, jointSpeed, forgetAfterS, learn, limits, pulls, links, stray, depthFrom3D, palm: give, usual } = checked(settings), skeleton = handSkeleton(limits, pulls, links, give);
  const stock = usual.points.length ? createBody(skeleton, usual.points) : null;
  let sides = {}, before = null, last = null, then = -Infinity;
  return {
    update({ t, label, image, world, aspect }) {
      const side = label === "Left" || label === "Right" ? label : null;
      if (!side || image?.length !== 21 || !(aspect > 0) || !image.every((p) => p && [p.x, p.y, p.z].every(Number.isFinite))) {
        before = null;
        return blank2("bad-points", !!(side && sides[side]?.body));
      }
      const turn = side === "Left" ? -1 : 1, flat = image.map((p) => [turn * p.x * aspect, p.y, p.z * aspect]), deep = depthFrom3D > 0 ? withDepth(flat, world) : null;
      const seen2 = deep && depthFrom3D < 1 ? deep.map((p, i) => [p[0], p[1], depthFrom3D * p[2] + (1 - depthFrom3D) * (flat[i][2] - flat[0][2])]) : deep ?? flat;
      const palm2 = Object.values(FINGERS3).reduce((s, k) => s + size3(sub6(seen2[k], seen2[0])), 0) / 4;
      const mine = sides[side] ??= { rest: createRest(learn), body: null };
      if (side !== last) before = null;
      last = side;
      if (!(palm2 > 1e-6)) {
        before = null;
        return blank2("bad-points", !!mine.body);
      }
      if (!mine.body) {
        mine.rest.add(seen2);
        if (mine.rest.ready()) {
          const own = mine.rest.build(), k = usual.own;
          mine.body = createBody(skeleton, stock ? own.map((p, i) => {
            const u = usual.points[i];
            return [k * p[0] + (1 - k) * u[0], k * p[1] + (1 - k) * u[1], k * p[2] + (1 - k) * u[2]];
          }) : own);
        } else if (!stock) return blank2("not-sized", false);
      }
      const body = mine.body ?? stock;
      const passed = (t - then) / 1e3;
      if (!(passed > 0 && passed < forgetAfterS)) before = null;
      then = t;
      const across = noise.across * palm2, solved = body.solve(seen2, [across, across, (deep ? noise.depth3D : noise.depth) * palm2], before, jointSpeed * passed, stray);
      if (!solved) {
        before = null;
        return blank2("bad-points", !!mine.body);
      }
      before = solved.pose;
      const a = (key) => solved.angles[key];
      const finger2 = (f) => ({ mcp: a(f + ".mcp.bend"), spread: a(f + ".mcp.spread"), pip: a(f + ".pip.bend"), dip: a(f + ".dip.bend") });
      const atStop = solved.atStop.filter((k) => k.endsWith(".bend")).map((k) => k.slice(0, -5));
      return {
        points: seen2.map((_, i) => ({ x: turn * solved.points[3 * i] / aspect, y: solved.points[3 * i + 1], z: solved.points[3 * i + 2] / aspect })),
        angles: { thumb: { cmc: a("thumb.cmc.bend"), mcp: a("thumb.mcp.bend"), ip: a("thumb.ip.bend") }, index: finger2("index"), middle: finger2("middle"), ring: finger2("ring"), little: finger2("little") },
        sized: !!mine.body,
        why: atStop.length ? "at-limit" : "ok",
        atStop
      };
    },
    reset() {
      sides = {};
      before = null;
      last = null;
      then = -Infinity;
    }
  };
}

// core/hand-model/whole-hand.ts
function createWholeHandStage(makeRefinery, makePredictor, anchor, maxGap, counts) {
  const filter = makeRefinery(), tip = makePredictor(), other = makePredictor();
  let previous, velocity;
  let signal2, time, edgeKey, output, stepReady = false;
  function clean() {
    filter.reset();
    tip.reset();
    other.reset();
    previous = velocity = signal2 = time = edgeKey = output = void 0;
    stepReady = false;
    counts.resets++;
  }
  function update(frame3, hand, edge, down, active) {
    const now = frame3.signalT ?? frame3.t, id = frame3.signalId ?? now;
    stepReady = false;
    if (output && id === signal2 && (!edge || edge === edgeKey)) return output;
    if (hand.length !== 21 || !hand.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))) {
      clean();
      throw Error("Invalid whole hand");
    }
    const raw = hand[anchor];
    const delta2 = previous && { x: raw.x - previous.x, y: raw.y - previous.y };
    const priorOutput = output?.[anchor];
    const gap3 = time !== void 0 && (now <= time || now - time > maxGap);
    const turn = !!(down && velocity && delta2 && velocity.x * delta2.x + velocity.y * delta2.y <= 0 && (delta2.x || delta2.y));
    if (edge || turn || gap3) {
      clean();
      if (edge) counts.boundaries++;
      if (turn) counts.reversals++;
    }
    if (down && delta2 && !edge && !turn && !gap3 && (delta2.x || delta2.y)) velocity = delta2;
    if (!down) velocity = void 0;
    stepReady = !!(down && previous && !edge && !turn && !gap3 && active && id !== signal2);
    previous = down ? { x: raw.x, y: raw.y } : void 0;
    const refined = filter.update({ t: now, hands: [hand] }).hands[0];
    if (refined.length !== 21) {
      clean();
      throw Error("Incomplete filter");
    }
    const tipPoint = tip.update({ ...frame3, hands: [[refined[anchor]]] }).hands[0]?.[0];
    const rest = other.update({ ...frame3, hands: [refined.filter((_, i) => i !== anchor)] }).hands[0];
    if (!tipPoint || rest.length !== 20) {
      clean();
      throw Error("Incomplete Rapier forecast");
    }
    const combined = rest.slice();
    combined.splice(anchor, 0, tipPoint);
    output = combined.map((q, i) => {
      const p = hand[i];
      if (!Number.isFinite(q?.x) || !Number.isFinite(q?.y)) {
        clean();
        throw Error("Invalid forecast");
      }
      if (edge || turn || gap3) {
        counts.seeded++;
        return { ...p };
      }
      if (i === anchor && down) {
        if (delta2 && !delta2.x && !delta2.y && priorOutput) {
          stepReady = false;
          return { ...p, x: priorOutput.x, y: priorOutput.y };
        }
        const a = priorOutput ?? refined[i], dx = p.x - a.x, dy = p.y - a.y, den = dx * dx + dy * dy;
        if (delta2 && delta2.x * dx + delta2.y * dy <= 0) {
          stepReady = false;
          return { ...p, x: a.x, y: a.y };
        }
        const u = den ? Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / den)) : 1;
        counts.bounded++;
        return { ...p, x: a.x + dx * u, y: a.y + dy * u };
      }
      return { ...p, x: q.x, y: q.y };
    });
    counts.hands++;
    counts.points += 21;
    counts.predictions += 21;
    counts.transformed += output.filter((q, i) => q.x !== hand[i]?.x || q.y !== hand[i]?.y).length;
    signal2 = id;
    time = now;
    edgeKey = edge;
    return output;
  }
  return { update, reset: clean, canBridge: () => stepReady, bracket: (a, b) => stepReady ? tip.bracket?.(a, b) ?? [] : [] };
}

// core/hand-model/door.ts
var median2 = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
var middle5 = (p) => ({ x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length, z: p.reduce((s, q) => s + (q.z ?? 0), 0) / p.length });
function outerBend(p, knuckle, wide) {
  const bone2 = (i) => {
    const a2 = p[i], b2 = p[i + 1];
    return [(b2.x - a2.x) * wide, b2.y - a2.y, ((b2.z ?? 0) - (a2.z ?? 0)) * wide];
  };
  const turn = (u, v) => {
    const long = Math.hypot(...u) * Math.hypot(...v);
    return long > 1e-12 ? Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / long))) * 180 / Math.PI : 0;
  };
  const [a, b, c] = [bone2(knuckle), bone2(knuckle + 1), bone2(knuckle + 2)];
  return turn(a, b) + turn(b, c);
}
function createSide(settings) {
  const hand = createFittedHand(settings), { frames, min, max } = settings.depthShare;
  const shares = [], palms = [];
  let share2 = null, palm2 = null;
  return (one, t, aspect) => {
    const { label = null, image = null, world = null } = one, fit = hand.update({ t, label, image, world, aspect });
    if (!fit.points || !image) return null;
    const points = fit.points, deep = world?.length === points.length ? world : null;
    if ([5, 9, 13, 17].some((k2) => outerBend(deep ?? image, k2, deep ? 1 : aspect) - outerBend(points, k2, aspect) > settings.trust.bendApart)) return null;
    if (!deep) return { image: points, world: null, fit, raw: one };
    const wrist = points[0];
    if (share2 === null) {
      const a = middle5(points).z, b = middle5(image).z, dot9 = points.reduce((s, p, i) => s + (p.z - a) * ((image[i].z ?? 0) - b), 0), own = points.reduce((s, p) => s + (p.z - a) ** 2, 0);
      if (own > 0) shares.push(Math.min(max, Math.max(min, dot9 / own)));
      if (shares.length >= frames) share2 = median2(shares);
    }
    const k = share2 ?? (shares.length ? median2(shares) : 1), home = middle5(points), was = middle5(deep);
    const span = (p, sx) => {
      const c = middle5(p);
      return Math.sqrt(p.reduce((s, q) => s + ((q.x - c.x) * sx) ** 2 + (q.y - c.y) ** 2, 0));
    };
    const mid = points[9], long = Math.hypot((mid.x - wrist.x) * aspect, mid.y - wrist.y, ((mid.z ?? 0) - (wrist.z ?? 0)) * aspect);
    if (palm2 === null) {
      palms.push(long * span(deep, 1) / span(points, aspect));
      if (palms.length >= frames) palm2 = median2(palms);
    }
    const metric = (palm2 ?? median2(palms)) / long;
    return {
      image: points.map((p) => ({ x: p.x, y: p.y, z: (image[0].z ?? 0) + (p.z - (wrist.z ?? 0)) * k })),
      world: points.map((p) => ({ x: was.x + (p.x - home.x) * aspect * metric, y: was.y + (p.y - home.y) * metric, z: was.z + (p.z - home.z) * aspect * metric })),
      fit,
      raw: one
    };
  };
}
function createHandDoor({ on, settings }) {
  let sides = {};
  const list = (hands, t, aspect) => hands.map((one) => {
    if (!on || !one.label || hands.filter((h) => h.label === one.label).length > 1) return null;
    return (sides[one.label] ??= createSide(settings))(one, t, aspect);
  });
  return {
    list,
    /**
     * The whiteboard's camera frame. Its picture points are turned round for the screen (`mirrored`), its names and 3D points are not.
     * They are turned back for the fit and turned again after it: a hand solved as its own mirror image bends the wrong way.
     */
    frame(frame3) {
      const { hands, handedness, worldLandmarks, imageSize } = frame3;
      const turned = (points) => frame3.mirrored ? points.map((p) => ({ ...p, x: 1 - p.x })) : points;
      if (!on || !hands?.length || !imageSize || !(imageSize.height > 0)) return frame3;
      const got = list(hands.map((h, i) => ({ label: handedness?.[i] ?? null, image: turned(h), world: worldLandmarks?.[i] ?? null })), frame3.t, imageSize.width / imageSize.height);
      return got.some(Boolean) ? { ...frame3, hands: hands.map((h, i) => got[i] ? turned(got[i].image) : h), ...worldLandmarks ? { worldLandmarks: worldLandmarks.map((w, i) => got[i]?.world ?? w) } : {}, rawHands: hands, rawWorld: worldLandmarks, fits: got.map((x) => x?.fit ?? null) } : frame3;
    },
    reset() {
      sides = {};
    }
  };
}
var EACH = ["hands", "handedness", "gestures", "worldLandmarks", "handScores", "rawHands", "rawWorld", "predicted"];
var letIn = /* @__PURE__ */ new WeakMap();
var numbers = (points) => points.flatMap((p) => [p.x, p.y, p.z ?? 0]);
function asSeen(points) {
  const then = points ? letIn.get(points) : void 0;
  return !!points && !!then && then.length === points.length * 3 && numbers(points).every((v, i) => Object.is(v, then[i]));
}
function readFrame(frame3) {
  if (frame3.read || !frame3.hands) return frame3;
  const read = frame3.hands.map((image, i) => {
    const score = frame3.handScores?.[i], label = frame3.handedness?.[i];
    const hand = oneHandModel({ image, world: frame3.worldLandmarks?.[i] ?? null, ...label ? { label } : {}, ...score === void 0 ? {} : { score } });
    return hand?.image ? hand : null;
  });
  const kept2 = read.flatMap((hand, i) => hand ? [i] : []), out = { ...frame3, read: kept2.map((i) => read[i]) };
  if (kept2.length < read.length) for (const name of EACH) {
    const list = out[name];
    if (Array.isArray(list)) out[name] = kept2.map((i) => list[i]);
  }
  out.hands = kept2.map((i) => read[i].image);
  if (frame3.worldLandmarks) out.worldLandmarks = kept2.map((i) => read[i].world ?? void 0);
  kept2.forEach((i, k) => {
    if (out.predicted?.[k]) return;
    for (const points of [read[i]?.image, read[i]?.world]) if (points) letIn.set(points, numbers(points));
  });
  return out;
}

// core/hand-model/press-rules.ts
function createPressRules(config) {
  return {
    /** One shape means both "on" and "off" here. */
    sharedShape: (c) => config.arm === config.disarm || !!(c.reading?.raw.arm && c.reading.raw.disarm),
    /** A hand already pointing as it turns on must stop pointing before it can press. */
    blockedAtArm: (c) => !!c.blocked || !!(c.reading?.raw.commit && (c.priorCommit || c.reading.raw.arm && config.arm === config.commit)),
    canArm: (c) => config.lease.enabled && !c.armBlocked && !c.shared,
    canDisarm: (c) => !!c.reading?.held.disarm && !c.shared,
    /** An early sign: the finger is on its way, and will arrive within leadMs. */
    ready(c, role, leadMs) {
      const { early, reading, pending, holds, t } = c;
      if (early?.role !== role || !reading || pending || c.edge || reading.held[role] || reading.raw.disarm) return false;
      if (role === "commit" && reading.leaving) return false;
      const start = holds[role];
      const remaining = Math.max(0, reading.readings[role]?.holdMs - (start ? t - start.t : 0));
      if (role === "commit" && (!reading.raw.commit || reading.fist || reading.raw.lift || (reading.learnedMs ?? 0) > 0)) return false;
      return (start?.frames ?? 1) >= config.hold[role].frames && early.eta + remaining <= leadMs();
    },
    pendingFor: (c, role) => ({ role, until: c.t + config.curl.early.confirmMs, sawShape: !!c.reading?.raw[role] }),
    /** Whether an early sign is taken back. */
    rejected(c, allowCommit) {
      const { pending, reading, t } = c;
      if (!pending) return false;
      const { role, until, sawShape } = pending;
      if (!reading?.curlSignal?.continuous || t > until || reading.raw.disarm || role === "commit" && (!allowCommit || reading.raw.lift) || role === "arm" && reading.raw.commit) return true;
      if (reading.held[role]) return false;
      return t >= until || sawShape && !reading.raw[role];
    }
  };
}

// core/hand-model/press-table.ts
function pressTable(config, canDisarm) {
  const lift = config.latch ? { guard: "heldLift", target: "armed", actions: "lift" } : { guard: "commitReleased", target: "armed", actions: "lift" };
  return {
    id: "hand-gesture",
    initial: "disarmed",
    on: {
      TICK: { actions: "tick" },
      OBSERVE: { actions: "observe" },
      HAND_LOST: { actions: "lost" },
      HAND_BACK: { actions: "observe" },
      SCREEN_DISARM: { target: ".disarmed", actions: "screenDisarm" },
      LEASE_END: { target: ".disarmed", actions: "leaseEnd" },
      CANCEL: { actions: "cut" }
    },
    states: {
      disarmed: {
        on: {
          ARM: { guard: "newArm", target: "armed", actions: "arm" },
          DISARM: { guard: "disarmScreenFromIdle", actions: "disarm" },
          SCREEN_ARM: { guard: "screenAdmission", target: "armed", actions: "screenArm" },
          SLOT_TAKEN: "ignored",
          SLOT_FREED: { guard: "leaseFree", target: "armed" }
        }
      },
      ignored: {
        on: {
          SLOT_FREED: [{ guard: "usesLease", target: "disarmed" }, { target: "armed" }],
          DISARM: { guard: "disarmScreenFromIdle", actions: "disarm" }
        }
      },
      armed: {
        tags: "slot",
        on: {
          ARM: { guard: "renewArm", actions: "renew" },
          DISARM: { guard: ({ context }) => config.lease.enabled && canDisarm(context), target: "disarmed", actions: "disarm" },
          COMMIT: { guard: "commit", target: "down", actions: "commit" },
          VERIFY: [{ guard: "rejectedArm", target: "disarmed", actions: "rejectArm" }, { actions: "verify" }],
          HAND_LOST: [{ guard: "lostArm", target: "disarmed", actions: "rejectArm" }, { actions: "lost" }]
        }
      },
      down: {
        tags: ["slot", "touching"],
        on: {
          ARM: { guard: "renewOnLift", actions: "renew" },
          DISARM: [
            { guard: ({ context }) => config.lease.enabled && canDisarm(context), target: "disarmed", actions: "disarm" },
            { guard: "disarm", target: "armed", actions: "disarm" }
          ],
          LIFT: lift,
          PREVIEW_LIFT: { guard: "previewLift", actions: "previewLift" },
          VERIFY: [{ guard: "rejectedDown", target: "armed", actions: "rejectDown" }, { actions: "verify" }],
          GEOMETRY_CANCEL: { guard: "geometryCancel", target: "armed", actions: "geometryCancel" },
          CANCEL: { target: "armed", actions: "cut" },
          HAND_LOST: [
            { guard: "contactExpired", target: "armed", actions: ["lost", "lostContact"] },
            { actions: "lost" }
          ]
        }
      }
    }
  };
}

// core/hand-model/press-hold.ts
var HOLD_KEPT_MS = 150;
function fillHold(previous, { fillMs }, t, matching, uncertain = false, slack = 1) {
  const dt = previous ? t - previous.t : 0;
  const retain = previous?.lastMatch !== void 0 && dt > 0 && t - previous.lastMatch <= HOLD_KEPT_MS * slack;
  if (!matching) {
    if (uncertain && retain) return { ...previous, t, matching: false, paused: true };
    return { level: 0, t, matching: false };
  }
  const level = retain ? previous.level + (previous.matching ? dt : 0) : 0;
  return { level: Math.min(level, fillMs), t, matching: true, lastMatch: t };
}

// core/hand-model/press-lease.ts
function createArmLease(s) {
  return {
    /** A new lease, or the same hand's lease started again. */
    start: (t) => ({ until: t + s.leaseMs, commitBy: t + (s.maxArmToPointMs ?? s.leaseMs), seen: t }),
    /** The same lease, with the hand seen now. */
    seen: (lease, t) => ({ ...lease, seen: t }),
    /** The hand has pointed, so the time it had to start pointing no longer counts. */
    pointed: (lease) => ({ ...lease, commitBy: Infinity }),
    /** Milliseconds left: 0 when there is no lease, when the hand was missed too long, or when the time is up. */
    left: (lease, t) => lease && t - lease.seen <= s.occlusionGraceMs ? Math.max(0, Math.min(lease.until, lease.commitBy) - t) : 0
  };
}

// core/hand-model/press-signs.ts
function handLeaving(previous, hand, t) {
  const palm2 = [0, 5, 9, 13, 17].map((i) => hand?.[i]);
  if (!palm2.every((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y))) return { leaving: false, seen: null };
  const seen2 = { t, x: palm2.reduce((n2, p) => n2 + p.x, 0) / 5, y: palm2.reduce((n2, p) => n2 + p.y, 0) / 5 };
  const dt = previous ? (t - previous.t) / 1e3 : 0;
  if (!previous || !(dt > 0 && dt <= 0.15)) return { leaving: false, seen: seen2 };
  const vx = (seen2.x - previous.x) / dt, vy = (seen2.y - previous.y) / dt;
  const out = (v, at5) => Math.abs(v) > 0.25 && (v < 0 ? at5 + v * 0.25 < 0 : at5 + v * 0.25 > 1);
  return { leaving: vy > 1 || palm2.some((p) => out(vx, p.x) || out(vy, p.y)), seen: seen2 };
}
var classes = {
  Pointing_Up: "point",
  Open_Palm: "open",
  Closed_Fist: "fist",
  Victory: "victory",
  Thumb_Up: "thumbs-up",
  Thumb_Down: "thumbs-down"
};
function detectorScores({ gestures }) {
  const scores = {};
  for (const { name, score } of gestures ?? []) {
    const shape = Object.hasOwn(classes, name) ? classes[name] : void 0;
    if (shape && Number.isFinite(score)) scores[shape] = Math.max(scores[shape] ?? 0, Math.min(1, score));
  }
  if (scores.fist !== void 0) scores["four-curled"] = scores.fist;
  return { scores };
}
function pinchSign({ close, open }) {
  let pinched = false;
  return ({ image, aspect }) => {
    const gap3 = length(delta(image[4], image[8], aspect)) / Math.max(1e-6, length(delta(image[0], image[9], aspect)));
    pinched = gap3 < (pinched ? open : close);
    return { scores: { pinch: Number(pinched), release: Number(!pinched) } };
  };
}
function geometricPalmSide(hand, mirrored, aspect) {
  if (!Number.isFinite(aspect) || aspect <= 0 || ![0, 2, 3, 4, 5, 17].every((i) => validPoint(hand?.[i]) && Number.isFinite((hand?.[i]).z))) return null;
  const at5 = (i) => hand[i];
  const w = at5(0);
  const a = delta(w, at5(5), aspect), b = delta(w, at5(17), aspect);
  const normal = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const area = length(normal), scale3 = Math.max(length(a), length(b));
  if (!(scale3 > 1e-6 && area >= 0.1 * scale3 * scale3)) return null;
  const offsets = [2, 3, 4].map((i) => {
    const q = delta(w, at5(i), aspect);
    return (q[0] * normal[0] + q[1] * normal[1] + q[2] * normal[2]) / (area * scale3);
  });
  const sign = Math.sign(offsets[2]);
  if (sign === 0 || sign * offsets[0] <= 0 || sign * offsets[1] < 0.12 || sign * offsets[2] < 0.12) return null;
  return sign < 0 === (mirrored === true) ? "Right" : "Left";
}
function facesCamera(hand, side, mirrored, cone, aspect) {
  if (cone === null) return true;
  if (!side) return false;
  const w = hand[0], a = hand[5], b = hand[17];
  const x = (a.x - w.x) * aspect, y = a.y - w.y, z = ((a.z ?? 0) - (w.z ?? 0)) * aspect;
  const u = (b.x - w.x) * aspect, v = b.y - w.y, s = ((b.z ?? 0) - (w.z ?? 0)) * aspect;
  const winding = x * v - y * u;
  const normal = Math.hypot(y * s - z * v, z * u - x * s, winding);
  return normal > 0 && Math.abs(winding) / normal >= Math.cos(cone * Math.PI / 180) && winding > 0 === (side === "Right" === mirrored);
}

// core/hand-model/press-curl.ts
function curlReader(config, page, readThumb = false) {
  const { profile: profileChoices, lead: effectiveGestureLead, preset: controlPreset } = page;
  const history2 = createCurlSignal(config.early);
  const angleCue = config.jointAngleCue ? createJointAngleCue(config.early.maxGapMs) : null;
  const learned = createLearn(profileChoices);
  let lastSide, seenAt = -Infinity, qualified = null;
  const resetMotion = () => {
    palmSeen = null;
    history2.reset();
    angleCue?.reset();
    learned.reset();
    qualified = null;
    lastSide = null;
    seenAt = -Infinity;
  };
  let palmSeen = null;
  const resetCalibration = () => {
    resetMotion();
  };
  const read = ({ image, world, aspect: aspect2, t, handedness: side, learnable, inCrop, id, sessionRange, rangeArmed }) => {
    const useWorld = config.measure === "bend-world";
    const hand = useWorld ? world : image;
    if (hand?.length !== 21) {
      resetMotion();
      return { scores: {} };
    }
    const scale3 = useWorld ? 1 : aspect2;
    const [index, middle7, ring2, little] = [5, 9, 13, 17].map((k) => fingerCurl(hand, k, scale3, useWorld));
    const others = [middle7, ring2, little];
    if (![index, ...others].every(Number.isFinite)) {
      resetMotion();
      return { scores: {} };
    }
    const { bend: bend2, straightness: imageLimits } = config;
    const mean = others.reduce((sum, n2) => sum + n2, 0) / others.length;
    const value = useWorld || imageLimits.combine === "mean" ? mean : [...others].sort((a, b) => b - a)[imageLimits.combine === "straightest" ? 0 : 1];
    const level = (n2) => useWorld ? n2 / 180 : 1 - n2;
    const indexLevel = level(index), outerLevel = level(value), outer = others.map(level);
    const curlSignal = history2.push({ t, index: indexLevel, outer: outerLevel });
    const fixedDown = level(useWorld ? bend2.commitMean : imageLimits.curled);
    const fixedLift = level(useWorld ? bend2.liftMean : imageLimits.relaxedOpenMin ?? imageLimits.straight);
    const straightLimit = level(useWorld ? bend2.liftMean : imageLimits.straight);
    const indexLimit = level(useWorld ? bend2.indexMax : imageLimits.indexStraight);
    let downLimit = fixedDown;
    const liftLimit = fixedLift;
    const inside2 = learnable === true && inCrop !== false && !useWorld && profileChoices.enabled && config.adaptation.enabled && config.early.enabled;
    if (!inside2 || lastSide !== side || t <= seenAt || t - seenAt > 150) {
      learned.reset();
      qualified = null;
    }
    ;
    seenAt = t;
    lastSide = side;
    const previous = learned.limits(fixedDown, fixedLift);
    if (inside2 && previous.ready && index >= imageLimits.indexStraight && others.every((n2) => n2 >= imageLimits.straight)) qualified = previous;
    const measured = qualified ?? { ready: false };
    if (inside2 && measured.ready) downLimit = measured.down;
    let learnedMs = inside2 && measured.ready ? Math.round(effectiveGestureLead() * Math.min(1, Math.max(0, (outerLevel - measured.open) / measured.span))) : 0;
    const straight = (n2) => useWorld ? n2 <= bend2.liftMean : n2 >= imageLimits.straight;
    const curled = (n2) => useWorld ? bend2.startMin === null || n2 >= bend2.startMin : imageLimits.startMaxStraightness === null || n2 <= imageLimits.startMaxStraightness;
    const indexStraight = useWorld ? index <= bend2.indexMax : index >= imageLimits.indexStraight;
    const indexCurled = useWorld ? index >= bend2.fistIndexMin : index <= imageLimits.fistIndex && (imageLimits.fistIndexBendMin === null || fingerBend(image, 5, aspect2) >= imageLimits.fistIndexBendMin);
    const groupCurled = outerLevel >= fixedDown;
    const canPoint = indexStraight && others.every(curled);
    const fist = indexCurled && groupCurled && others.every(curled);
    const fullOpen = indexStraight && others.every(straight);
    const { relaxedOpenMin } = imageLimits;
    const liftLevel = useWorld || relaxedOpenMin === null ? outerLevel : Math.max(...outer);
    const relaxedOpen = liftLevel <= liftLimit;
    const victory = indexStraight && straight(middle7) && curled(ring2) && curled(little);
    const victoryFlash = indexStraight && straight(middle7) && level(ring2) > straightLimit + 0.025 && level(little) > straightLimit + 0.025;
    learned.observe({ t, indexStraight, fullOpen, outerLevel, canPoint, fist, victoryFlash, inside: inside2, side });
    const sensorMargin = inCrop === false && learnable === true && image[8]?.x >= 0 && image[8]?.x <= 1 && image[8]?.y >= 0 && image[8]?.y <= 1;
    const from = sessionRange?.observe({
      t,
      id,
      side,
      landmarks: image,
      aspect: aspect2,
      inside: inCrop === true || sensorMargin,
      confirmed: inside2 || sensorMargin,
      armed: rangeArmed && inside2,
      open: fullOpen && inside2,
      point: inside2 && canPoint && outerLevel >= fixedDown,
      fist: fist || victoryFlash,
      outerLevel
    });
    if (from) {
      from.baseMs = learnedMs;
      from.appliedMs = 0;
      if (profileChoices.session.timing && inside2 && rangeArmed && from.ready && canPoint && outerLevel >= downLimit && !fist && !victoryFlash && curlSignal.continuous && Number.isFinite(from.creditMs)) {
        learnedMs = Math.max(0, Math.min(effectiveGestureLead(), Math.round(effectiveGestureLead() * from.creditMs / 75)));
        from.appliedMs = learnedMs;
        from.fast = profileChoices.session.fast && controlPreset().fast && from.angularReady && from.closing && from.aligned && from.completion >= 0.85 && from.expected >= 0.95 && effectiveGestureLead() > 0;
      }
    }
    const scores = {
      point: Number(canPoint && outerLevel >= downLimit),
      open: fullOpen ? 1 : relaxedOpen ? 0.75 : 0,
      fist: Number(fist),
      "four-curled": Number(!useWorld && [index, ...others].every((n2) => n2 <= imageLimits.fourCurledMax)),
      victory: Number(victory)
    };
    const earlyCandidates = {};
    if (config.early.enabled && curlSignal.continuous && !victoryFlash) {
      const { minRate, settleRate } = config.early, leadMs = effectiveGestureLead();
      const indexRate = curlSignal.index.rate, rate = curlSignal.outer.rate;
      const legacyRate = config.earlyRatePerSecond / (useWorld ? 180 : 1);
      const eta = timeTo;
      if (rate >= Math.max(minRate, legacyRate)) {
        const commit = eta(downLimit - outerLevel, rate);
        const indexClosing = Math.max(0, indexRate, curlSignal.index.recentRate);
        const indexProjected = indexLevel + indexClosing * leadMs / 1e3;
        if (canPoint && commit <= leadMs && indexProjected <= indexLimit) earlyCandidates.commit = commit;
        if (indexCurled || indexClosing > settleRate && indexProjected >= indexLimit - 0.015) earlyCandidates.disarm = 0;
      } else if (rate <= -minRate) {
        const opening = -rate;
        const armOuter = eta(Math.max(...outer) - straightLimit, opening);
        const armIndex = indexStraight ? 0 : indexRate < -settleRate ? eta(indexLevel - indexLimit, -indexRate) : Infinity;
        const arm = Math.max(armOuter, armIndex);
        const lift = Math.max(eta(liftLevel - liftLimit, opening), armIndex);
        if (arm <= leadMs) earlyCandidates.arm = arm;
        if (lift <= leadMs) earlyCandidates.lift = lift;
      }
    }
    const exit = handLeaving(palmSeen && palmSeen.t < t ? palmSeen : palmSeen?.before, image, t);
    if (exit.seen) palmSeen = { ...exit.seen, before: palmSeen && palmSeen.t < t ? { t: palmSeen.t, x: palmSeen.x, y: palmSeen.y } : palmSeen?.before };
    if (exit.leaving) learnedMs = 0;
    const thumb = readThumb && fist && [1, 2, 3, 4].every((i) => validPoint(image[i])) ? thumbDirection(image, aspect2) : null;
    const liftScore = void 0;
    return {
      closureSupport: !useWorld && index <= 0.96 && others.filter((n2) => n2 <= imageLimits.curled).length >= 2,
      scores: thumb ? { ...scores, [`thumbs-${thumb}`]: 1 } : scores,
      curl: value,
      from,
      learnedMs,
      personalReady: measured.ready,
      downLimit,
      leaving: exit.leaving,
      curlSignal,
      earlyCandidates,
      indexStraightness: useWorld ? void 0 : index,
      angleCue: angleCue?.push(hand, scale3, t),
      liftScore
    };
  };
  return Object.assign(read, { resetCalibration, resetMotion });
}

// core/hand-model/press-guards.ts
function observedPointRelease(context, config) {
  const r = context.reading;
  const signal2 = r?.curlSignal;
  return !!(config.curl.early.enabled && config.latch && config.commit === "point" && config.lift === "open" && !context.pending && !context.edge && !context.resuming && r?.raw.lift && !r.raw.commit && !r.raw.disarm && !r.fist && r.readings.lift?.shape === 1 && signal2?.continuous && signal2.outer.recentRate < 0 && signal2.outer.rate <= 0);
}
function a24StockPoint(config) {
  return config.a25GesturePreview === true && config.curl.early.enabled && !!config.latch && config.commit === "point" && config.lift === "open";
}
function a24PointMayCommit(context) {
  const r = context.reading;
  if (!r?.raw.commit || !r.facing || r.raw.disarm || r.raw.lift || r.fist || r.angleCue?.pose === "fist" || r.earlyCandidates?.disarm !== void 0) return false;
  return r.nativePoint >= 0.5 || !!r.angleCue?.commit || r.p6Edge === "pointerdown" || (context.holds.commit?.frames ?? 0) >= 2;
}
function a24CorroboratedRelease(context, config) {
  const r = context.reading, signal2 = r?.curlSignal;
  return !!(!context.pending && !context.edge && !context.resuming && context.priorCommit && r?.facing && r.nativeOpen >= 0.55 && !r.raw.commit && !r.raw.disarm && !r.fist && r.angleCue?.pose !== "fist" && signal2?.continuous && signal2.outer.rate <= 0 && signal2.outer.recentRate <= -config.curl.early.minRate && (r.raw.lift || r.earlyCandidates?.lift <= config.curl.early.leadMs));
}
function pressGuards(config, leadMs, rules) {
  const { sharedShape, canArm, canDisarm, rejected } = rules;
  const ready2 = (c, role) => rules.ready(c, role, leadMs);
  const a24 = a24StockPoint(config);
  const screen = () => config.lease.enabled && config.lease.scope === "screen";
  return {
    newArm: ({ context }) => canArm(context) && (!!context.reading?.held.arm || !config.timing && ready2(context, "arm")),
    renewArm: ({ context }) => canArm(context) && !sharedShape(context) && !!context.reading?.held.arm,
    renewOnLift: ({ context }) => {
      const reading = context.reading;
      return canArm(context) && !sharedShape(context) && !!reading && !!(reading.held.arm || config.arm === config.lift && reading.held.lift && reading.facing && (config.latch || !reading.raw.commit));
    },
    commit: ({ context }) => !context.edge && !context.pending && !!context.neutral && !context.blocked && !!context.reading?.raw.commit && !context.reading.raw.disarm && !context.reading.fist && (a24 ? !!context.reading?.held.commit && a24PointMayCommit(context) : !!context.reading?.held.commit || ready2(context, "commit")),
    heldLift: ({ context }) => context.pending?.role !== "commit" && !!context.liftNeutral && (!!context.reading?.held.lift || observedPointRelease(context, config) || a24 && a24CorroboratedRelease(context, config)),
    previewLift: ({ context }) => !!context.liftNeutral && ready2(context, "lift"),
    rejectedArm: ({ context, event }) => context.pending?.role === "arm" && event.type === "VERIFY" && rejected(context, event.allowCommit),
    rejectedDown: ({ context, event }) => context.pending?.role === "commit" && event.type === "VERIFY" && rejected(context, event.allowCommit),
    lostArm: ({ context }) => context.pending?.role === "arm",
    commitReleased: ({ context }) => !!context.reading && !context.reading.raw.commit,
    disarm: ({ context }) => canDisarm(context),
    disarmScreenFromIdle: ({ context }) => screen() && canDisarm(context) && !sharedShape(context),
    geometryCancel: ({ context }) => !!context.reading?.stopInk || config.cancel.enabled && !!context.reading?.fist,
    screenAdmission: ({ context }) => !context.armBlocked,
    contactExpired: ({ context, event }) => !!event.contactExpired || context.pending?.role === "commit",
    usesLease: () => config.lease.enabled,
    leaseFree: () => !config.lease.enabled
  };
}

// core/hand-model/press-reader.ts
var roles = ["arm", "commit", "lift", "disarm"];
function fingertipReader(config) {
  let extended = false, previousT;
  function reset() {
    extended = false;
    previousT = void 0;
  }
  function read(input) {
    const { image, aspect, t, fingertip, handedness, mirrored } = input;
    if (previousT !== void 0 && (t < previousT || t - previousT > config.curl.early.maxGapMs)) reset();
    if (Number.isFinite(t)) previousT = t;
    const bends2 = [1, 5, 9, 13, 17].map((k) => fingerBend(image, k, aspect));
    const i = [4, 8, 12, 16, 20].indexOf(fingertip);
    const valid3 = i >= 0 && bends2.every(Number.isFinite);
    const facing = facesCamera(image, handedness, mirrored, config.palmConeDeg, aspect);
    const enter = i === 0 ? 35 : 30;
    const exit = i === 0 ? 49 : 42;
    if (!valid3 || !facing) extended = false;
    else if (extended && bends2[i] >= exit) extended = false;
    else if (bends2[i] <= enter) extended = true;
    const fingers = bends2.slice(1);
    const open = valid3 && fingers.every((n2) => n2 <= 27) && (i !== 0 || bends2[0] <= enter);
    const fist = valid3 && fingers.every((n2) => n2 >= 58) && bends2[0] >= 34;
    const companion = bends2.some((n2, k) => k !== i && n2 >= (k === 0 ? 43 : 48));
    const raw = {
      arm: !!(facing && open),
      commit: !!(valid3 && facing && extended && companion && !open && !fist),
      lift: !!(facing && valid3 && !fist && (open || bends2[i] >= exit)),
      disarm: !!fist
    };
    const readings = Object.fromEntries(roles.map((role) => [role, {
      shape: Number(raw[role]),
      blend: Number(raw[role]),
      threshold: config.hold[role].score,
      holdMs: config.hold[role].holdMs
    }]));
    return {
      raw,
      readings,
      facing,
      nativeOpen: 0,
      nativePoint: 0,
      word: raw.commit ? "point" : open ? "open" : fist ? "fist" : "\u2013",
      earlyCandidates: {},
      fist
    };
  }
  return Object.assign(read, { resetMotion: reset, resetCalibration: reset });
}
function handSigns(config, page) {
  const readThumb = roles.some((role) => config[role]?.startsWith("thumbs-"));
  const curl2 = curlReader(config.curl, page, readThumb);
  let pinch = pinchSign(config.pinch);
  const weights = config.weights;
  const useDetector = a24StockPoint(config) || roles.some((role) => (config.hold[role].mediapipeWeight ?? weights.mediapipe) > 0);
  const read = (input) => {
    const shape = weights.curl ? curl2(input) : { scores: {} };
    const detector = useDetector ? detectorScores(input).scores : {};
    const pinches = weights.pinch ? pinch(input).scores : {};
    const facing = facesCamera(input.image, input.handedness, input.mirrored, config.palmConeDeg, input.aspect);
    const raw = {}, readings = {};
    for (const role of roles) {
      const name = config[role], hold = config.hold[role];
      const scoreFor = (scores) => name && Object.hasOwn(scores, name) ? scores[name] : 0;
      const score = role === "lift" && name === "open" ? shape.liftScore ?? scoreFor(shape.scores) : scoreFor(shape.scores);
      const { mediapipeWeight } = hold;
      const match = scoreFor(detector);
      const total = weights.curl + weights.mediapipe + weights.pinch;
      const blend = mediapipeWeight !== void 0 ? score : total ? (weights.curl * score + weights.mediapipe * match + weights.pinch * scoreFor(pinches)) / total : 0;
      const bucket = config.timing && (role === "arm" || role === "disarm");
      const holdMs = bucket ? hold.holdMs : hold.holdMs * (1 - (mediapipeWeight ?? 0) * match);
      const credit = role === "commit" && facing && shape.scores.point === 1 && !shape.scores.fist && shape.curlSignal?.continuous ? shape.learnedMs || 0 : 0;
      readings[role] = { shape: score, blend, threshold: hold.score, holdMs: Math.max(0, holdMs - credit) };
      raw[role] = blend > 0 && blend >= hold.score && (role !== "arm" || facing);
    }
    let uncertainHold = false;
    const stockHold = config.timing && config.disarm === "four-curled" && config.commit === "point";
    if (stockHold) {
      const sdkFist = (detector.fist ?? 0) >= 0.6;
      const closed = raw.disarm || shape.scores.fist === 1 || sdkFist && shape.closureSupport;
      if (closed && !raw.commit && !raw.arm && !raw.lift) {
        raw.disarm = true;
        readings.disarm = { ...readings.disarm, shape: 1, blend: 1 };
      }
      if (sdkFist) {
        raw.commit = false;
        raw.arm = false;
      }
      uncertainHold = !raw.arm && !raw.disarm && !raw.commit && !raw.lift && !(detector.point >= 0.55 || detector.open >= 0.55 || detector.victory >= 0.55);
    }
    const word = Object.entries({ ...detector, ...shape.scores, ...pinches }).filter(([, value]) => value >= 0.75).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "\u2013";
    return {
      readings,
      raw,
      facing,
      uncertainHold,
      stopInk: !!stockHold && (raw.disarm || detector.fist >= 0.6),
      nativeOpen: detector.open ?? 0,
      nativePoint: detector.point ?? 0,
      word,
      curl: shape.curl,
      from: shape.from,
      learnedMs: shape.learnedMs,
      personalReady: shape.personalReady,
      downLimit: shape.downLimit,
      leaving: shape.leaving,
      curlSignal: shape.curlSignal,
      earlyCandidates: shape.earlyCandidates,
      angleCue: shape.angleCue,
      indexStraightness: shape.indexStraightness,
      fist: shape.scores.fist === 1
    };
  };
  return Object.assign(read, {
    resetMotion() {
      curl2.resetMotion();
      pinch = pinchSign(config.pinch);
    },
    resetCalibration: curl2.resetCalibration
  });
}

// core/hand-model/press-coordinator.ts
function selectEarlyExit(table, candidates, facing) {
  if (!table || !candidates) return void 0;
  const possible2 = ["arm", "commit", "lift", "disarm"].filter((role2) => {
    if (candidates[role2] === void 0 || role2 === "arm" && !facing) return false;
    const entries = Reflect.get(table, role2.toUpperCase());
    return [entries].flat().some((rule) => typeof rule === "string" || !!rule && typeof rule === "object" && "target" in rule && !!rule.target);
  });
  const [role] = possible2;
  return possible2.length === 1 && role && role !== "disarm" ? { role, eta: candidates[role] } : void 0;
}
function pressCoordinator(config, { arming, range: sessionRange, states, spawn, reader: readerFor }) {
  const actors = /* @__PURE__ */ new Map();
  const readers = /* @__PURE__ */ new Map();
  const { scope, enabled } = config.lease;
  const screen = enabled && scope === "screen";
  let screenLease;
  const bent = /* @__PURE__ */ new Map();
  function endIfPointLost(id, actor, t) {
    const { indexBentMs, indexBentBelow } = config.cancel;
    const index = actor.getSnapshot().context.reading?.indexStraightness;
    if (!indexBentMs || !actor.getSnapshot().hasTag("touching") || !(index < indexBentBelow)) {
      bent.delete(id);
      return;
    }
    const seen2 = bent.get(id);
    const since = seen2 && t - seen2.last <= 150 ? seen2.since : t;
    bent.set(id, { since, last: t });
    if (t - since >= indexBentMs) {
      bent.delete(id);
      actor.send({ type: "CANCEL", reason: "index-bent" });
    }
  }
  function forget(id) {
    bent.delete(id);
    sessionRange?.cut(id);
    actors.get(id)?.stop();
    actors.delete(id);
    readers.delete(id);
  }
  const isDown = (id) => actors.get(id)?.getSnapshot().hasTag("touching") === true;
  const isArmed = (id) => actors.get(id)?.getSnapshot().hasTag("slot") === true;
  function earlyDeadline() {
    let earliest;
    for (const actor of actors.values()) {
      const pending = actor.getSnapshot().context.pending;
      if (pending?.role === "commit") earliest = Math.min(earliest ?? Infinity, pending.until);
    }
    return earliest;
  }
  function expireEarly(t) {
    const expired = /* @__PURE__ */ new Map();
    for (const [id, actor] of actors) {
      const pending = actor.getSnapshot().context.pending;
      if (pending?.role !== "commit" || t < pending.until) continue;
      actor.send({ type: "TICK", t, visible: false });
      actor.send({ type: "VERIFY", allowCommit: false });
      const edge = actor.getSnapshot().context.edge;
      if (edge?.type === "pointercancel") expired.set(id, edge);
    }
    return expired;
  }
  function cut(id, reason, preserve) {
    const actor = actors.get(id);
    const down = isDown(id);
    actor?.send(reason === "lost" ? { type: "HAND_LOST", contactExpired: true } : { type: "CANCEL", reason });
    sessionRange?.cut(id);
    readers.get(id)?.resetMotion();
    const edge = down ? actor?.getSnapshot().context.edge : void 0;
    if (!preserve) forget(id);
    return edge;
  }
  function update(inputs, t, allowCommit = true) {
    const live = new Set(inputs.map((input) => input.id));
    const previouslyDown = new Set([...actors.keys()].filter(isDown));
    const expired = /* @__PURE__ */ new Set();
    if (screen && !arming.left(screenLease, t)) screenLease = void 0;
    else if (screenLease && inputs.length) screenLease = arming.seen(screenLease, t);
    for (const [id, actor] of actors) {
      const previous = actor.getSnapshot().context.lease;
      actor.send({ type: "TICK", t, visible: live.has(id), screenLease });
      if (previous && (screen ? !screenLease : !arming.left(previous, t))) {
        actor.send({ type: "LEASE_END" });
        expired.add(id);
      }
      if (!live.has(id)) {
        actor.send({ type: "HAND_LOST", contactExpired: false });
        sessionRange?.cut(id);
        readers.get(id)?.resetMotion();
      }
    }
    const seen2 = inputs.map((input) => {
      const { id } = input;
      const actor = actors.get(id) ?? spawn();
      actors.set(id, actor);
      const reader = readers.get(id) ?? readerFor(input);
      readers.set(id, reader);
      const before = actor.getSnapshot(), reading = reader({ ...input, sessionRange, rangeArmed: isArmed(id) });
      const table = states[String(before.value)]?.on;
      const early = config.curl.early.enabled && selectEarlyExit(table, reading.earlyCandidates ?? void 0, reading.facing) || void 0;
      reading.earlyProposal = early?.role;
      const outsideStart = input.inCrop === false && !previouslyDown.has(id);
      actor.send({
        type: before.context.reading ? "OBSERVE" : "HAND_BACK",
        t,
        reading,
        allowCommit: allowCommit && !outsideStart,
        outsideStart,
        early
      });
      if (before.context.pending) actor.send({ type: "VERIFY", allowCommit });
      return { id, actor, outsideStart };
    });
    const disarmed = /* @__PURE__ */ new Set();
    for (const { id, actor } of seen2) {
      const previous = actor.getSnapshot().context.edge;
      actor.send({ type: "DISARM" });
      const edge = actor.getSnapshot().context.edge;
      if (edge !== previous && edge?.reason === config.disarm) disarmed.add(id);
    }
    if (screen && disarmed.size) {
      screenLease = void 0;
      for (const actor of actors.values()) actor.send({ type: "SCREEN_DISARM" });
    }
    const screenClear = !screen || !seen2.some(({ actor }) => actor.getSnapshot().context.reading?.raw.disarm);
    let slots = [...actors.values()].filter((actor) => actor.getSnapshot().hasTag("slot")).length;
    const armedByGesture = /* @__PURE__ */ new Set();
    for (const { id, actor, outsideStart } of seen2) {
      const before = actor.getSnapshot();
      if (before.context.edge?.type === "pointercancel" || expired.has(id)) continue;
      const heldSlot = before.hasTag("slot");
      if (!heldSlot) actor.send({ type: slots < config.maxArmed ? "SLOT_FREED" : "SLOT_TAKEN" });
      if (!outsideStart && screenClear && (heldSlot || slots < config.maxArmed)) {
        if (!heldSlot && screenLease) actor.send({ type: "SCREEN_ARM", lease: screenLease });
        actor.send({ type: "ARM", t });
        if (screen && actor.getSnapshot().context.lease !== before.context.lease) {
          screenLease = actor.getSnapshot().context.lease;
        }
      }
      if (!heldSlot && actor.getSnapshot().hasTag("slot")) {
        slots++;
        if (enabled) armedByGesture.add(id);
      }
    }
    if (screenClear && screenLease) for (const { id, actor } of seen2) {
      if (slots >= config.maxArmed) break;
      if (!actor.getSnapshot().matches("disarmed") || expired.has(id)) continue;
      actor.send({ type: "SCREEN_ARM", lease: screenLease });
      if (actor.getSnapshot().hasTag("slot")) {
        slots++;
        armedByGesture.add(id);
      }
    }
    const decisions = /* @__PURE__ */ new Map();
    for (const { id, actor } of seen2) {
      actor.send({ type: "GEOMETRY_CANCEL" });
      if (config.curl.early.enabled) actor.send({ type: "PREVIEW_LIFT" });
      actor.send({ type: "LIFT" });
      actor.send({ type: "COMMIT" });
      endIfPointLost(id, actor, t);
      const snapshot2 = actor.getSnapshot();
      const { context } = snapshot2;
      const armed = snapshot2.hasTag("slot"), edge = context.edge;
      if (screen && screenLease && edge?.type === "pointerdown") screenLease = arming.pointed(screenLease);
      const role = armed ? "disarm" : "arm", bucket = context.buckets[role];
      const holdTimer = config.timing && (bucket?.matching || bucket?.paused) && !snapshot2.matches("ignored") && !context.shared && (armed || !context.armBlocked) && bucket.level < config.timing[role].fillMs ? { action: armed ? "off" : "on", progress: bucket.level / config.timing[role].fillMs, confirmed: false } : void 0;
      decisions.set(id, {
        holdTimer,
        armed,
        down: snapshot2.hasTag("touching"),
        ignored: snapshot2.matches("ignored"),
        armProgress: !armed && !snapshot2.matches("ignored") ? (context.buckets.arm?.level ?? 0) / (config.timing?.arm.fillMs ?? 1) : 0,
        disarmProgress: armed ? context.progress : 0,
        disarmHolding: armed && (!!context.reading?.raw.disarm || !!config.timing && context.progress > 0),
        disarmedByGesture: disarmed.has(id),
        armedByGesture: armedByGesture.has(id),
        early: context.pending?.role,
        edge: edge?.type !== "pointercancel" || previouslyDown.has(id) ? edge : void 0,
        reading: context.reading
      });
    }
    const cancelled = (id) => previouslyDown.has(id) ? actors.get(id)?.getSnapshot().context.edge : void 0;
    return { decisions, cancelled };
  }
  return {
    update,
    isDown,
    isArmed,
    cut,
    forget,
    earlyDeadline,
    expireEarly,
    disposeRange: () => sessionRange?.dispose(),
    resetCalibration() {
      sessionRange?.reset();
      for (const reader of readers.values()) reader.resetCalibration();
    },
    remaining(t) {
      if (screen) return arming.left(screenLease, t);
      return Math.max(0, ...Array.from(actors.values(), (actor) => arming.left(actor.getSnapshot().context.lease, t)));
    },
    reset() {
      sessionRange?.reset();
      for (const id of actors.keys()) forget(id);
      screenLease = void 0;
    }
  };
}

// core/hand-model/press-actions.ts
function pressActions(config, { rules, arming, hold: updateBucket, p6 }) {
  const { sharedShape, blockedAtArm, pendingFor, rejected } = rules;
  const renew = arming.start;
  const cancel = (reason) => ({ type: "pointercancel", reason });
  const roles2 = ["arm", "commit", "lift", "disarm"];
  const fresh = () => ({
    holds: {},
    buckets: {},
    progress: 0,
    t: 0,
    neutral: !config.neutralBeforeCommit,
    priorCommit: false,
    blocked: false,
    armBlocked: false,
    shared: false,
    liftNeutral: true,
    resuming: false,
    lease: void 0,
    reading: void 0,
    early: void 0,
    pending: void 0
  });
  return {
    fresh,
    moves: {
      tick: ({ context, event }) => {
        const lease = context.lease && (event.screenLease ?? (event.visible ? arming.seen(context.lease, event.t) : context.lease));
        return { t: event.t, edge: void 0, lease };
      },
      observe: ({ context, event }) => {
        const { reading, t, allowCommit, early } = event;
        const holds = {}, held = {};
        const buckets = {};
        for (const role of roles2) {
          if (config.timing && (role === "arm" || role === "disarm")) {
            const timing = config.timing[role];
            const allowed = role !== "arm" || !event.outsideStart;
            const bucket = updateBucket(
              context.buckets[role],
              timing,
              t,
              allowed && reading.raw[role],
              allowed && !!reading.uncertainHold
            );
            buckets[role] = bucket;
            held[role] = bucket.matching && bucket.level >= timing.fillMs;
            continue;
          }
          const { frames } = config.hold[role];
          const { holdMs: holdMs2 } = reading.readings[role];
          if (reading.raw[role] && (role !== "commit" || allowCommit && !reading.leaving)) {
            const start4 = context.holds[role] ?? { t, frames: 0 };
            holds[role] = { t: start4.t, frames: start4.frames + 1 };
          }
          const start3 = holds[role];
          held[role] = !!start3 && start3.frames >= frames && t - start3.t >= holdMs2;
        }
        if (p6() && config.curl.early.enabled && config.commit === "point" && config.lift === "open" && reading.curlSignal?.continuous && !reading.raw.disarm && !reading.fist && !context.resuming && !context.edge) {
          const trend = reading.curlSignal.outer;
          if (allowCommit && !held.commit && !reading.leaving && reading.raw.commit && !reading.raw.lift && reading.earlyCandidates?.commit === 0 && reading.earlyCandidates?.disarm === void 0 && trend.rate >= config.curl.early.minRate && trend.recentRate > 0 && holds.commit?.frames >= config.hold.commit.frames) {
            held.commit = true;
            reading.p6Edge = "pointerdown";
          } else if (!held.lift && reading.raw.lift && !reading.raw.commit && (reading.earlyCandidates?.lift === 0 || reading.readings.lift.shape === 1 && trend.recentRate <= -config.curl.early.minRate) && holds.lift?.frames >= config.hold.lift.frames) {
            held.lift = true;
            reading.p6Edge = "pointerup";
          }
        }
        if (reading.from?.fast && !reading.leaving && allowCommit && reading.facing && reading.raw.commit && !reading.raw.lift && !reading.fist && !reading.raw.disarm && !context.resuming && !context.edge && !context.pending && !held.commit && holds.commit?.frames >= config.hold.commit.frames && reading.readings.commit.shape === 1 && reading.curlSignal?.continuous) {
          held.commit = true;
          reading.from.accepted = true;
        }
        const cue = reading.angleCue;
        if (cue && config.curl.early.enabled && !context.resuming && !context.edge && !context.pending && !reading.fist && !reading.raw.disarm && cue.pose !== "fist") {
          if (allowCommit && !reading.leaving && reading.facing && cue.commit && reading.raw.commit && !reading.raw.lift && !held.commit && holds.commit?.frames >= config.hold.commit.frames) {
            held.commit = true;
            reading.angleEdge = reading.p6Edge = "pointerdown";
          } else if (cue.lift && !reading.raw.commit && !held.lift && config.hold.lift.frames === 1) {
            held.lift = true;
            reading.angleEdge = reading.p6Edge = "pointerup";
          }
        }
        const start2 = holds.disarm, { holdMs } = reading.readings.disarm;
        const progress2 = config.timing ? buckets.disarm.level / config.timing.disarm.fillMs : start2 ? Math.min(
          1,
          start2.frames / config.hold.disarm.frames,
          holdMs ? (t - start2.t) / holdMs : 1
        ) : 0;
        return {
          reading: { ...reading, held },
          holds,
          buckets,
          progress: progress2,
          early: allowCommit || early?.role !== "commit" ? early : void 0,
          priorCommit: context.reading?.raw.commit ?? false,
          // A held point entering from outside cannot become a new press.
          blocked: reading.raw.commit && (context.blocked || context.resuming || event.outsideStart === true),
          neutral: context.neutral || !reading.raw.commit,
          armBlocked: context.armBlocked && reading.raw.arm,
          shared: context.shared && (reading.raw.arm || reading.raw.disarm),
          liftNeutral: context.liftNeutral || !reading.raw.lift,
          resuming: false
        };
      },
      arm: ({ context, event }) => {
        return {
          lease: renew(event.t),
          shared: sharedShape(context),
          blocked: blockedAtArm(context),
          pending: context.reading?.held.arm ? void 0 : pendingFor(context, "arm"),
          buckets: { arm: context.buckets.arm },
          progress: 0
        };
      },
      renew: ({ event }) => {
        return { lease: renew(event.t) };
      },
      screenArm: ({ context, event }) => {
        return { lease: event.lease, blocked: blockedAtArm(context), buckets: { arm: context.buckets.arm }, progress: 0 };
      },
      commit: ({ context }) => ({
        lease: context.lease && context.reading?.held.commit ? arming.pointed(context.lease) : context.lease,
        edge: { type: "pointerdown" },
        liftNeutral: !config.latch || config.commit !== config.lift,
        pending: context.reading?.held.commit ? void 0 : pendingFor(context, "commit")
      }),
      lift: ({ context }) => ({
        edge: { type: "pointerup" },
        blocked: !!context.reading?.raw.commit,
        pending: void 0
      }),
      previewLift: ({ context }) => ({ pending: pendingFor(context, "lift") }),
      verify: ({ context, event }) => {
        const { pending, reading } = context;
        if (!pending) return {};
        const { role } = pending;
        if (reading?.held[role] && !rejected(context, event.allowCommit)) {
          const lease = context.lease && role === "commit" ? arming.pointed(context.lease) : context.lease;
          return { pending: void 0, lease };
        }
        return { pending: rejected(context, event.allowCommit) ? void 0 : { ...pending, sawShape: pending.sawShape || !!reading?.raw[role] } };
      },
      rejectArm: () => ({ ...fresh(), edge: cancel("early-arm") }),
      rejectDown: ({ context }) => ({ ...fresh(), lease: context.lease, resuming: true, edge: cancel("early-commit") }),
      disarm: ({ context }) => ({
        lease: void 0,
        holds: {},
        buckets: {},
        progress: 0,
        pending: void 0,
        shared: sharedShape(context),
        armBlocked: sharedShape(context) ? context.armBlocked : !!context.reading?.raw.arm,
        edge: cancel(config.disarm ?? "disarm")
      }),
      screenDisarm: ({ context }) => ({
        lease: void 0,
        holds: {},
        buckets: {},
        progress: 0,
        pending: void 0,
        armBlocked: context.armBlocked || !!context.reading?.raw.arm,
        edge: cancel(config.disarm ?? "disarm")
      }),
      leaseEnd: () => ({ lease: void 0, buckets: {}, progress: 0, pending: void 0, edge: cancel("lease") }),
      geometryCancel: () => ({ pending: void 0, edge: cancel("fist-geometry") }),
      cut: ({ context, event }) => {
        return {
          ...fresh(),
          lease: context.lease,
          armBlocked: context.armBlocked,
          resuming: true,
          edge: cancel(event.reason)
        };
      },
      lost: ({ context }) => {
        const timing = config.timing;
        const buckets = timing ? {
          arm: updateBucket(context.buckets.arm, timing.arm, context.t, false, true),
          disarm: updateBucket(context.buckets.disarm, timing.disarm, context.t, false, true)
        } : {};
        return { reading: void 0, holds: {}, buckets, progress: 0, pending: void 0, early: void 0 };
      },
      // Decide the terminal edge once. An expired stock stroke ends at the
      // last admitted contact sample. No transport cancel precedes this lift.
      lostContact: () => ({ edge: config.finishOnLoss ? { type: "pointerup", reason: "lost" } : cancel("lost") })
    }
  };
}

// core/hand-model/track.ts
var number = (s, key) => {
  const v = s[key];
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`Setting core.${s.stage}.${s.part}.${key} is missing or not a number`);
  return v;
};
var isPoint = (p) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.z === void 0 || Number.isFinite(p.z));
var rapierEngine = (R) => ({
  name: "rapier",
  create(s) {
    const lead = rapierLead(R, desp, { horizonMs: number(s, "horizonMs"), alpha: number(s, "alpha"), maxLead: number(s, "maxLead"), dampingPerS: number(s, "dampingPerS"), brakeGain: number(s, "brakeGain"), accelMs: number(s, "accelMs"), speedGate: number(s, "speedGate"), stepMs: number(s, "stepMs") });
    return { step: ({ t, points }) => lead.update({ t, hands: [points] }).hands[0] ?? [], dispose: () => {
      lead.reset();
    } };
  },
  lookAhead: (createDesp, options) => rapierLead(R, createDesp, options)
});
var PARTS = {
  "ik/fittedHand": (_, { fittedHand }) => {
    if (!fittedHand) throw new Error("Setting fittedHand is missing");
    const hand = createFittedHand(fittedHand);
    return { run({ frame: frame3, points }) {
      if (frame3.source !== "hand") return `no bones known for ${frame3.source}`;
      if (points.length !== 21) return `needs 21 points, got ${points.length}`;
      const fit = hand.update({ t: frame3.t, label: frame3.label ?? null, image: points, world: frame3.world ?? null, aspect: frame3.aspect });
      return fit.points ? { points: fit.points, fit } : fit.why;
    } };
  },
  "smoothing/oneEuro": (s) => {
    const options = { minCutoff: number(s, "minCutoff"), beta: number(s, "beta") }, axes = [];
    return { run: ({ frame: frame3, points }) => ({ points: points.map((p, i) => {
      const [x, y, z] = axes[i] ??= [oneEuro(options), oneEuro(options), oneEuro(options)];
      return { x: x.filter(p.x, frame3.t), y: y.filter(p.y, frame3.t), ...p.z === void 0 ? {} : { z: z.filter(p.z, frame3.t) } };
    }) }) };
  },
  "prediction/desp": (s) => {
    const options = { alpha: number(s, "alpha"), predict_ms: number(s, "horizonMs"), max_lead: number(s, "maxLead") }, each = [];
    return { run: ({ frame: frame3, points }) => ({ ahead: points.map((p, i) => {
      const q = (each[i] ??= desp(options)).update({ t: frame3.t, point: p });
      return { ...p, x: q.x, y: q.y };
    }) }) };
  },
  "prediction/physics": (s, { engines = {} }) => {
    const name = String(s["engine"]), engine = Object.hasOwn(engines, name) ? engines[name] : void 0;
    if (!engine) throw new Error(`Physics engine "${name}" is not here. Available: ${Object.keys(engines).join(", ") || "none"}`);
    const body = engine.create(s);
    return {
      run({ frame: frame3, points }) {
        const ahead = body.step({ t: frame3.t, points });
        if (ahead.length !== points.length || !ahead.every(isPoint)) throw new Error(`Physics engine "${name}" gave back broken points`);
        return { ahead };
      },
      dispose: () => {
        body.dispose();
      }
    };
  }
};
function createPointRefinery(options = {}) {
  const banks = /* @__PURE__ */ new Map();
  const refine = (points, key, t) => Array.isArray(points) ? points.map((point, i) => {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    const id = `${key}:${i}`;
    let bank = banks.get(id);
    if (!bank) banks.set(id, bank = oneEuro2D(options));
    return { ...point, ...bank.filter(point, t) };
  }).filter((p) => p !== null) : [];
  return {
    update(frame3) {
      const t = Number.isFinite(frame3.t) ? frame3.t : 0;
      return { ...frame3, t, hands: (frame3.hands ?? []).map((h, i) => refine(h, `hand:${i}`, t)), pose: frame3.pose ? refine(frame3.pose, "pose", t) : frame3.pose, refined: true };
    },
    resetLandmark(index) {
      banks.delete("hand:0:" + index);
    },
    reset() {
      for (const filter of banks.values()) filter.reset();
      banks.clear();
    }
  };
}
function createCore(settings, tools = {}) {
  if (!Array.isArray(settings?.stages) || !Number.isFinite(settings.forgetAfterMs)) throw new Error("Setting core needs stages and forgetAfterMs");
  const stages = settings.stages.filter((s) => s.on), make = stages.map((s) => {
    const part = PARTS[`${s.stage}/${s.part}`];
    if (!part) throw new Error(`Setting core.stages names an unknown part "${s.stage}/${s.part}". Known: ${Object.keys(PARTS).join(", ")}`);
    return () => part(s, tools);
  });
  make.forEach((m) => m().dispose?.());
  const live = /* @__PURE__ */ new Map();
  const drop = (key) => {
    live.get(key)?.parts.forEach((p) => p.dispose?.());
    live.delete(key);
  };
  return {
    /** One frame of one finger, hand or body in; what was measured and what is expected out. Null when the frame can't be used. */
    update(frame3) {
      const key = frame3.source + ":" + frame3.id, points = frame3.points;
      if (!points?.length || !points.every(isPoint) || !Number.isFinite(frame3.t)) {
        drop(key);
        return null;
      }
      for (const [k, v] of live) if (k !== key && frame3.t - v.t > settings.forgetAfterMs) drop(k);
      const was = live.get(key);
      if (was && frame3.t === was.t) return null;
      if (was && (was.count !== points.length || frame3.t < was.t || frame3.t - was.t > settings.forgetAfterMs)) drop(key);
      let mine = live.get(key);
      if (!mine) live.set(key, mine = { parts: make.map((m) => m()), count: points.length, t: frame3.t });
      mine.t = frame3.t;
      let track = { frame: frame3, points, ahead: null, fit: null, notes: [] };
      mine.parts.forEach((part, i) => {
        const got = part.run(track), { stage, part: name } = stages[i];
        track = { ...track, ...typeof got === "string" ? {} : got, notes: [...track.notes, { stage, part: name, note: typeof got === "string" ? got : "ran" }] };
      });
      return track;
    },
    /** How long a hand stays armed, from the press scheme's lease settings. */
    armLease(s) {
      if (![s?.leaseMs, s?.occlusionGraceMs].every(Number.isFinite)) throw new Error("The arm lease needs leaseMs and occlusionGraceMs");
      return createArmLease(s);
    },
    /** The fill behind "hold this sign to turn the hand on or off". slack: how much longer than usual a gap may be, asked at each reading. */
    holdTimer(slack = () => 1) {
      return (previous, settings2, t, matching, uncertain) => fillHold(previous, settings2, t, matching, uncertain, slack());
    },
    /** The rules the press state machine asks, from the press scheme. */
    pressRules(s) {
      return createPressRules(s);
    },
    /** The checks that allow each move, from the press scheme. leadMs: how early a press may come, asked at each use. */
    pressGuards(s, leadMs, rules) {
      return pressGuards(s, leadMs, rules);
    },
    /** What each move does, from the press scheme, with the machine's own rules, lease and hold fill. */
    pressActions(s, parts) {
      return pressActions(s, parts);
    },
    /** All hands together: who may arm and what each hand's machine is told, in which order. */
    pressCoordinator(s, parts) {
      return pressCoordinator(s, parts);
    },
    /** What the fingers' bend says on each look, from the press scheme and what a person can change while running. */
    curlReader(s, page, readThumb = false) {
      return curlReader(s, page, readThumb);
    },
    /** The usual reader: each look at a hand as the four signs the press machine listens to. */
    handReader(s, page) {
      return handSigns(s, page);
    },
    /** The finger-grammar reader for one chosen fingertip. */
    fingertipReader(s) {
      return fingertipReader(s);
    },
    /** The press state machine's states and moves. */
    pressTable(s, canDisarm) {
      return pressTable(s, canDisarm);
    },
    /** A new smoother for one touching hand, from the settings file's touchSmoothing. */
    touchSmoother() {
      const s = settings.touchSmoothing;
      if (!s || !Number.isFinite(s.minCutoff) || !Number.isFinite(s.beta)) throw new Error("Setting core.touchSmoothing needs minCutoff and beta");
      return createPointRefinery(s);
    },
    /**
     * A new look-ahead for one hand. The settings file's prediction/physics entry names the engine; "on": false means none,
     * and then the points go through as they came.
     */
    lookAhead(createDesp, options) {
      const s = settings.stages.find((x) => x.stage === "prediction" && x.part === "physics");
      if (!s) throw new Error("Setting core.stages needs a prediction/physics entry");
      const name = String(s["engine"]), engine = tools.engines && Object.hasOwn(tools.engines, name) ? tools.engines[name] : void 0;
      if (!engine?.lookAhead) throw new Error(`Physics engine "${name}" has no look-ahead here`);
      return s.on ? engine.lookAhead(createDesp, options) : { update: (frame3) => frame3, reset() {
      } };
    },
    /** The bone hand a screen draws: its joints, placed by the model's fit, from the frame being shown. */
    drawnPoints(R, rest, counts) {
      return createDrawnPoints(R, rest, counts);
    },
    drop(source, id) {
      drop(source + ":" + id);
    },
    dispose() {
      [...live.keys()].forEach(drop);
    }
  };
}
function checkPhysicsEngine(engine, settings) {
  const wrong = [], horizon = number(settings, "horizonMs"), cap = number(settings, "maxLead");
  const play = (at5, s = settings) => {
    const body = engine.create(s), rows = [];
    for (let i = 0; i < 40; i++) {
      const now = at5(i * 33), kept2 = JSON.stringify(now), then = body.step({ t: i * 33, points: now });
      if (JSON.stringify(now) !== kept2) wrong.push("changes the points it was given");
      rows.push({ now, then });
    }
    body.dispose();
    return rows;
  };
  const gap3 = (a, b) => a && b ? Math.hypot(a.x - b.x, a.y - b.y) : NaN;
  for (const count of [1, 21, 33]) {
    const name = `${count} point${count > 1 ? "s" : ""}`, still = Array.from({ length: count }, (_, i) => ({ x: 0.3 + i / 100, y: 0.4, z: 0 }));
    const calm = play(() => still.map((p) => ({ ...p })));
    if (!calm.every((r) => r.then.length === count && r.then.every(isPoint))) {
      wrong.push(`${name}: gives back missing or broken points`);
      continue;
    }
    if (calm.some((r) => r.then.some((p, i) => gap3(p, r.now[i]) > 1e-3))) wrong.push(`${name}: moves a hand that is still`);
    const speed = 4e-4, moving = play((t) => still.map((p) => ({ ...p, x: p.x + speed * t * 0.6, y: p.y }))).slice(-10), lead = moving.map((r) => r.then[0].x - r.now[0].x), want = speed * 0.6 * horizon;
    if (lead.some((v) => v < want * 0.5 || v > want * 1.5)) wrong.push(`${name}: does not look ahead by about ${horizon} ms on a steady move`);
    if (play((t) => still.map((p) => ({ ...p, x: t < 660 ? p.x : p.x + 0.5 }))).some((r) => r.then.some((p, i) => gap3(p, r.now[i]) > cap * 1.5 + 1e-3))) wrong.push(`${name}: leaps past the allowed lead on a jump`);
  }
  if (play((t) => [{ x: 0.2 + t * 3e-4, y: 0.5 }], { ...settings, horizonMs: 0 }).slice(-10).some((r) => gap3(r.then[0], r.now[0]) > 2e-3)) wrong.push("still leads when told to look 0 ms ahead");
  return [...new Set(wrong)];
}

// core/hand-model/clinical.ts
var CLINICAL_CODE = "5";
var clamp4 = (v, low, high) => Math.max(low, Math.min(high, v));
var ramp = (v, from, to) => clamp4((v - from) / (to - from), 0, 1);
var mix = (a, b, share2) => a + (b - a) * share2;
var middle6 = (v) => {
  const s = v.filter((x) => typeof x === "number" && Number.isFinite(x)).sort((a, b) => a - b), h = s.length >> 1;
  return s.length ? s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2 : null;
};
var digest = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0");
};
var clinicalVersion = () => `clinical-${CLINICAL_CODE}-${digest(JSON.stringify(tune.clinical))}`;
var numbers2 = (finger2, joint) => {
  const found = tune.clinical.joints[`${finger2}.${joint}`];
  if (!found) throw new Error(`No clinical numbers for ${finger2} ${joint}`);
  return found;
};
var line = (n2) => {
  const gain = n2.reach / (n2.reach + n2.bent.miss - n2.straight.miss);
  return { gain, at: (camera) => (camera - n2.straight.miss) * gain };
};
var inside = (within2, spread3, off = 0) => {
  if (spread3 === 0) return Math.abs(off) <= within2 ? 1 : 0;
  const steps = 400, h = 2 * within2 / spread3 / steps;
  let sum = 0;
  for (let i = 0; i < steps; i++) sum += Math.exp(-(((i + 0.5) * h - (within2 + off) / spread3) ** 2) / 2);
  return Math.min(1, sum * h / Math.sqrt(2 * Math.PI));
};
var missSize = (off, spread3) => spread3 === 0 ? Math.abs(off) : spread3 * Math.sqrt(2 / Math.PI) * Math.exp(-((off / spread3) ** 2) / 2) + Math.abs(off) * (off ? inside(Math.abs(off), spread3) : 0);
var kindOf = (key) => key.startsWith("thumb.") ? key : key.slice(key.indexOf(".") + 1);
var kept = (n2) => Math.max(tune.clinical.leastMovement, line(n2).gain);
var moved = (n2, camera) => camera - (1 - kept(n2)) * Math.max(0, camera - tune.clinical.fullBarAt * n2.reach);
var asked = { version: "", kinds: /* @__PURE__ */ new Map() };
var mayMove = (key, version) => {
  const c = tune.clinical;
  if (asked.version !== version) asked = { version, kinds: /* @__PURE__ */ new Map() };
  const kind = kindOf(key), known = asked.kinds.get(kind);
  if (known !== void 0) return known;
  const nearer = Object.entries(c.joints).filter(([k]) => kindOf(k) === kind).flatMap(([, n2]) => {
    const gain = kept(n2);
    return [
      missSize(n2.straight.miss, n2.straight.spread) - missSize(moved(n2, n2.straight.miss), n2.straight.spread),
      missSize(n2.bent.miss, n2.bent.spread) - missSize(moved(n2, n2.reach + n2.bent.miss) - n2.reach, n2.bent.spread * gain)
    ];
  });
  const may = nearer.reduce((a, b) => a + b, 0) / nearer.length >= c.leastNearer && Math.min(...nearer) >= -c.mostWorse;
  asked.kinds.set(kind, may);
  return may;
};
var words = (share2, within2) => `about ${clamp4(Math.floor(share2 * 10 + 1e-9), 0, 9)} in 10 within ${within2} degrees`;
function clinicalHeld(readings, finger2, joint, movement, { side = null, corrections = [] } = {}) {
  if (readings.some((r) => r.predicted)) throw new Error("A predicted reading can not be used for a clinical number");
  const c = tune.clinical, n2 = numbers2(finger2, joint), version = clinicalVersion(), study = c.study;
  const raw = middle6(readings.map((r) => r.angles[finger2][joint]));
  const seen2 = readings.filter((r) => r.square >= c.view.edge), flat = (f, j) => middle6(seen2.map((r) => r.flat[f][j]));
  const model = flat(finger2, joint), source = { name: study.name, link: study.link, from: "published" };
  const base = { finger: finger2, joint, movement, raw, model, source, version, enough: false, cantTell: false, caution: "", sure: null };
  const none2 = (view2) => ({ ...base, value: null, low: null, high: null, view: view2 });
  if (!readings.length || raw === null) return none2("not read");
  const square = Math.min(...seen2.map((r) => r.square)), front = seen2.filter((r) => r.square >= c.view.front).length;
  const view = seen2.length * 2 <= readings.length ? "edge on" : front === seen2.length ? "front" : front ? "mixed" : "turned";
  if (!c.on) return { ...base, value: raw, low: null, high: null, view, source: { name: "Camera reading, not corrected", link: "", from: "camera" } };
  if (view === "edge on") return none2(view);
  if (model === null) return none2("not read");
  const { gain, at: at5 } = line(n2), bend2 = at5(model), bent = ramp(bend2, 0, c.fullBarAt * n2.reach);
  const width = (spread3, least2) => Math.max(least2, c.spreads * spread3 * gain);
  let half = mix(width(n2.straight.spread, n2.leastStraight), width(n2.bent.spread, n2.leastBent), bent);
  let hidden = 0;
  if (joint === "dip") {
    const knuckle = flat(finger2, "mcp"), mid = flat(finger2, "pip");
    hidden = Math.min(knuckle === null ? 1 : ramp(knuckle, c.fist.knuckle.from, c.fist.knuckle.to), mid === null ? 1 : ramp(mid, c.fist.middle.from, c.fist.middle.to));
    half = Math.max(half, mix(half, c.fist.half, hidden));
  }
  half *= mix(1, c.view.turnedTimes, ramp(-square, -c.view.front, -c.view.edge));
  const blind = hidden > 0 && half > c.cantTellOver;
  const bentKnuckle = flat(finger2, "mcp"), inFist = joint !== "pip" ? 1 : bentKnuckle === null ? 0 : ramp(bentKnuckle, c.fist.knuckle.from, c.fist.knuckle.to);
  const best = clamp4(bend2, n2.low, n2.high), ours = mayMove(`${finger2}.${joint}`, version) ? mix(model, moved(n2, model), inFist) : model;
  let value = clamp4(ours, n2.low, n2.high);
  const off = value - best;
  let low = Math.min(value, best - half + mix(Math.min(0, off), 0, inFist)), high = Math.max(value, best + half + mix(Math.max(0, off), 0, inFist)), from = source, own = false;
  const mine = corrections.find((k) => k.joint === joint && k.movement === movement && k.fingers.includes(`${side} ${finger2}`));
  const steep = mine ? 1 + mine.slope : 0, spare = c.steepest - steep;
  if (mine && steep > 0 && spare > 0) {
    const past = Math.max(0, mine.from_deg - raw, raw - mine.to_deg), theirs = raw + mine.offset_deg + mine.slope * raw;
    const give = (t, general, rate) => t + clamp4(general - t, -rate * past, rate * past);
    const met = give(theirs, value, Math.min(steep, spare)), lowEnd = give(theirs - mine.band_deg, low, spare), highEnd = give(theirs + mine.band_deg, high, spare);
    own = past === 0 || met !== value || lowEnd !== low || highEnd !== high;
    if (own && Math.abs(met - theirs) <= Math.abs(met - value)) from = { name: `This person's goniometer readings (${mine.version})`, link: "", from: "therapist" };
    value = clamp4(met, n2.low, n2.high);
    low = Math.min(value, lowEnd);
    high = Math.max(value, highEnd);
    half = (high - low) / 2;
  }
  const farEnd = (m) => Math.abs(m.miss) + c.rough.reach * m.spread;
  const rough = own ? half > c.rough.over : view !== "front" || hidden > 0 || mix(farEnd(n2.straight), farEnd(n2.bent), bent) > c.rough.over;
  const wide = half > c.cantTellOver, share2 = inside(study.within, (movement === "extension" && bent < 0.5 ? n2.straight.spread : Math.max(n2.bent.spread, n2.straight.spread)) * gain, value - best);
  const sure = view === "front" && !wide && hidden === 0 && !own ? { share: share2, within: study.within, words: words(share2, study.within), from: "worked out from the study's average and spread" } : null;
  return { ...base, value, low: Math.max(n2.low, low), high: Math.min(n2.high, high), view, cantTell: wide || blind, caution: rough && !wide && !blind ? c.rough.words : "", sure, source: from };
}
function clinicalTotal(joints) {
  const first = joints[0], want = first?.finger === "thumb" ? ["ip", "mcp"] : ["dip", "mcp", "pip"];
  if (!first || [...joints.map((j) => j.joint)].sort().join() !== want.join()) return null;
  if (joints.some((j) => j.finger !== first.finger || j.movement !== first.movement || j.version !== first.version || j.cantTell || j.value === null || j.low === null || j.high === null)) return null;
  const sum = (k) => joints.reduce((s, j) => s + j[k], 0);
  return { value: sum("value"), low: sum("low"), high: sum("high"), cantTell: false, caution: joints.find((j) => j.caution)?.caution ?? "", enough: joints.every((j) => j.enough), version: first.version };
}

// core/hand-model/joint-bends.ts
var jointBends = (hand, options = {}) => FINGERS.flatMap((finger2) => (finger2 === "thumb" ? ["mcp", "ip"] : ["mcp", "pip", "dip"]).map((joint) => {
  if (hand.predicted) return { finger: finger2, joint, bend: hand.flat[finger2][joint] ?? null, low: null, high: null, cantTell: false, predicted: true };
  const { value, low, high, cantTell } = clinicalHeld([hand], finger2, joint, "flexion", options);
  return { finger: finger2, joint, bend: value, low, high, cantTell, predicted: false };
}));

// core/hand-model/press-gate.ts
function mayStartPress(now) {
  return now.appAllows && !now.zoneNeedsArm && !now.cameraChanging && (!now.zoneEditing || now.stockInput);
}
function pictureTooOld(age, limitMs) {
  return !Number.isFinite(age) || age < 0 || age >= limitMs;
}
function createPictureClock(limitMs) {
  const KEPT = 24, ENOUGH = 6, SLOW_MS = 125, FAST_MS = 110, PAUSE_MS = 1e3, most = 2 * limitMs;
  let rows = [], limit = limitMs, tooSlow = false;
  return {
    reading(age, everyMs) {
      if (!(age >= 0 && everyMs >= 0)) return;
      if (everyMs > PAUSE_MS) {
        rows = [];
        return;
      }
      rows.push({ age, every: everyMs });
      if (rows.length > KEPT) rows.shift();
      if (rows.length < ENOUGH) return;
      const usual = (key) => rows.map((r) => r[key]).sort((a, b) => a - b)[rows.length >> 1];
      limit = Math.min(most, Math.max(limitMs, 2.5 * usual("age"), 3.5 * usual("every")));
      if (rows.length < KEPT) return;
      const every = rows.reduce((sum, r) => sum + r.every, 0) / KEPT, late = rows.filter((r) => r.age >= most).length;
      tooSlow = every > (tooSlow ? FAST_MS : SLOW_MS) || late >= KEPT / (tooSlow ? 6 : 3);
    },
    get limitMs() {
      return limit;
    },
    get slack() {
      return limit / limitMs;
    },
    get tooSlow() {
      return tooSlow;
    }
  };
}
function handPose(hand) {
  if (hand.inCrop === false || !hand.landmarks || hand.ignored) return "";
  const native = hand.gesture?.name;
  const matches = (role) => {
    const reading = hand.blend?.[role];
    return !!reading && reading.blend > 0 && reading.blend >= reading.threshold;
  };
  if (native === "Closed_Fist" || matches("disarm")) return "fist";
  if (hand.dwellPose === "point" || matches("commit")) return native === "Open_Palm" ? "" : "point";
  if (hand.dwellPose === "palm" || matches("arm") || matches("lift")) return native === "Pointing_Up" ? "" : "palm";
  return "";
}
function createZoneGate() {
  let needsPalm = false;
  return {
    get needsPalm() {
      return needsPalm;
    },
    changed() {
      needsPalm = true;
    },
    /** True on the reading that lifts the block. */
    seen(hands) {
      if (!needsPalm || !hands.some((hand) => hand.armed && handPose(hand) === "palm")) return false;
      needsPalm = false;
      return true;
    }
  };
}

// core/hand-model/hand-level.ts
function createHandLevel({ slowHz = 12, goodHz = 18, dark = 0.16, bright = 0.22, downMs = 1500, upMs = 4e3, switchHandMs = 500 } = {}) {
  let level = "full", start = 0, last, count = 0, light = 1, seen2 = false, dim = false;
  let since, keeper, keeperAt = 0;
  return {
    get level() {
      return level;
    },
    // Only darkness takes a hand away. Two hands still work on a slow camera, so slowness alone never does.
    get oneHand() {
      return level === "steady" && dim;
    },
    get bright() {
      return seen2 && light >= bright;
    },
    light(value) {
      if (!Number.isFinite(value)) return;
      light = value;
      seen2 = true;
      if (light < dark) dim = true;
      else if (light >= bright) dim = false;
    },
    frame(t) {
      if (!(t - (last ?? -Infinity) < 1600)) {
        start = t;
        count = 0;
        since = void 0;
      } else if (t <= last) return false;
      last = t;
      if (t === start) return false;
      count++;
      if (t - start < 1e3) return false;
      const hz = 1e3 * count / (t - start);
      start = t;
      count = 0;
      const due = level === "full" ? hz < slowHz || light < dark : hz >= goodHz && light >= bright;
      if (!due) {
        since = void 0;
        return false;
      }
      since ??= t;
      if (t - since < (level === "full" ? downMs : upMs) - 1e3) return false;
      level = level === "full" ? "steady" : "full";
      since = void 0;
      keeper = void 0;
      return true;
    },
    // Keep one hand: the one that is touching, or else the one that was kept before. The other hand simply leaves the
    // picture, so the engine ends its press the same way as for a real lost hand.
    limit(frame3, touchingSide) {
      const hands = frame3.hands;
      if (level === "full" || !hands?.length) return frame3;
      const wrist = (i) => hands[i]?.[0];
      let pick;
      const sides = frame3.handedness ?? [];
      if (!keeper && touchingSide && sides.filter((s) => s === touchingSide).length === 1) pick = sides.indexOf(touchingSide);
      else if (keeper) {
        const from = keeper;
        const [gap3, i] = hands.map((_, n2) => [Math.hypot(wrist(n2).x - from.x, wrist(n2).y - from.y), n2]).sort((a, b) => a[0] - b[0])[0];
        if (gap3 < 0.25) pick = i;
        else if (frame3.t - keeperAt < switchHandMs) pick = -1;
      }
      pick ??= hands.map((_, i) => [frame3.handScores?.[i] ?? 0, i]).sort((a, b) => b[0] - a[0])[0][1];
      if (pick >= 0) {
        keeper = { x: wrist(pick).x, y: wrist(pick).y };
        keeperAt = frame3.t;
      }
      const only = (list) => list?.filter((_, i) => i === pick);
      return {
        ...frame3,
        hands: only(hands),
        handedness: only(frame3.handedness),
        gestures: only(frame3.gestures),
        worldLandmarks: only(frame3.worldLandmarks),
        handScores: only(frame3.handScores)
      };
    }
  };
}

// core/hand-model/touch-identity.ts
var ROUNDING = Number.EPSILON * 8;
var PREDICT_MS = 100;
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var whole = (hand) => !!hand && hand.length === 21 && hand.every(validPoint);
var wristOf = (hand) => hand[0];
var chirality = (a) => a.direction && a.forward ? Math.sign(a.forward.x * a.direction.y - a.forward.y * a.direction.x) : 0;
var polarity = (a, b) => chirality(a) * chirality(b);
function createTouchIdentity(limit, unseenMs, safety) {
  const minPalmReversalDeg = safety.minPalmReversalDeg ?? 165;
  if (!Number.isFinite(minPalmReversalDeg) || minPalmReversalDeg < 90 || minPalmReversalDeg > 180) {
    throw new Error("safety.minPalmReversalDeg must be between 90 and 180 degrees");
  }
  const minimumCosine = Math.cos(minPalmReversalDeg * Math.PI / 180);
  const tracks = /* @__PURE__ */ new Map();
  const slots = Array.from({ length: limit }, (_, i) => i);
  let frame3 = 0;
  function update({ t = 0, hands = [], labels = [], sweepId } = {}, returnFrameMs, allowMovingReturn = false) {
    const previousFrame = frame3++;
    const freed = [];
    const done = () => freed.sort();
    for (const [id, track] of tracks) {
      if (t - track.seen <= unseenMs) continue;
      tracks.delete(id);
      freed.push(id);
    }
    const labelsByHand = new Map(hands.map((h, i) => [h, labels[i]]));
    const detections = hands.filter(whole).slice(0, limit).map((h) => ({ ...describePalm(h), label: labelsByHand.get(h) }));
    const trustedSide = (s) => (s === "Left" || s === "Right") && detections.filter((d) => d.label === s).length === 1;
    const sideUnique = (s) => trustedSide(s) && [...tracks.values()].filter((track) => track.label === s).length === 1;
    const [firstSeen, secondSeen] = detections;
    const [firstPair, secondPair] = tracks;
    const two = firstSeen && secondSeen && firstPair && secondPair && tracks.size === 2 && detections.length === 2 ? { seen: [firstSeen, secondSeen], pair: [firstPair, secondPair] } : void 0;
    const stalePair = two && two.pair.every(([, track]) => t - track.seen > PREDICT_MS && track.frame === previousFrame);
    const distinctOrientation = stalePair && polarity(...two.seen) < 0 && polarity(two.pair[0][1], two.pair[1][1]) < 0 && two.seen.every((d) => two.pair.filter(([, track]) => polarity(d, track) > 0).length === 1) && two.pair.every(([, track]) => two.seen.filter((d) => polarity(d, track) > 0).length === 1);
    const dropping = [...tracks.values()].filter((track) => track.frame === previousFrame).length > detections.length;
    const choices = detections.flatMap((detection, index) => [...tracks].flatMap(([id, track]) => {
      const size4 = Math.max(detection.size, track.size);
      const dt = Math.max(0, t - track.seen);
      const missedFrames = previousFrame - track.frame;
      const matchMs = matchElapsedMs(dt, missedFrames, returnFrameMs);
      const gate = safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * matchMs / 1e3;
      const displacement = distance(detection.centre, track.centre);
      if (id !== sweepId && displacement > gate * size4 && !(allowMovingReturn && missedFrames === 1 && returnFrameMs !== void 0 && displacement <= (safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * dt / 1e3) * size4 && matchesMovingReturn(track.hand, detection.hand, track.consecutive ? track.velocity : void 0, dt, returnFrameMs, safety.matchSlackHandSizes * size4))) return [];
      if (!matchesHandReturn(track.hand, detection.hand, missedFrames, returnFrameMs, gate * size4)) return [];
      const predicted = track.velocity && dt <= PREDICT_MS ? { x: track.centre.x + track.velocity.x * dt, y: track.centre.y + track.velocity.y * dt } : track.centre;
      const appearance = dropping && track.frame === previousFrame && detection.direction && track.direction ? gate * distance(detection.direction, track.direction) / 2 : 0;
      return [{
        id,
        index,
        detection,
        track,
        sameSide: !!stalePair && (distinctOrientation ? polarity(track, detection) > 0 : sideUnique(detection.label) && track.confirmedLabel === detection.label && track.label === detection.label),
        frame: track.frame,
        cost: distance(detection.centre, predicted) / size4 + appearance,
        reversed: reversedPalm(track, detection, minimumCosine)
      }];
    })).sort((a, b) => Number(b.sameSide) - Number(a.sameSide) || b.frame - a.frame || a.cost - b.cost);
    if (two) {
      const { pair, seen: seen2 } = two;
      const priorAgreement = polarity(pair[0][1], pair[1][1]);
      const agreement = polarity(...seen2);
      const priorHold = pair.every(([, v]) => v.deferred || v.recoverSide);
      const a = wristOf(seen2[0].hand), b = wristOf(seen2[1].hand);
      const samePose = seen2[0].hand.every((p, i) => {
        const q = seen2[1].hand[i];
        return q !== void 0 && Math.max(
          Math.abs(p.x - a.x - (q.x - b.x)),
          Math.abs(p.y - a.y - (q.y - b.y)),
          Math.abs((p.z ?? 0) - (a.z ?? 0) - ((q.z ?? 0) - (b.z ?? 0)))
        ) <= ROUNDING;
      });
      const samePlace = distance(a, b) <= ROUNDING;
      const retirePair = () => {
        for (const [id] of pair) {
          tracks.delete(id);
          freed.push(id);
        }
        return { freed: done(), hands: [] };
      };
      if (samePose && samePlace) return retirePair();
      if (priorHold) {
        const options = choices.filter((c) => (c.track.recoverSide || chirality(c.track)) === chirality(c.detection));
        const [one, other] = options;
        if (agreement !== -1 || options.length !== 2 || !one || !other || one.index === other.index || one.id === other.id) return retirePair();
        choices.splice(0, choices.length, ...options.map((c) => ({ ...c, reversed: false })));
      } else if (priorAgreement === -1 && agreement === 1 && pair.every(([, s]) => s.frame === previousFrame)) {
        const candidate = ([id, track]) => {
          const dt = t - track.seen, w = wristOf(track.hand), v = track.wristVelocity;
          if (!(dt > 0 && dt <= unseenMs && track.consecutive && v && (v.x || v.y))) return null;
          const expected = { x: w.x + dt * v.x, y: w.y + dt * v.y };
          const [near, next] = choices.filter((e) => e.id === id).map((e) => {
            const wrist = wristOf(e.detection.hand), size4 = Math.max(track.size, e.detection.size);
            return { e, gap: distance(wrist, expected) / size4, travel: distance(wrist, w) / size4 };
          }).sort((x, y) => x.gap - y.gap);
          if (!near || !(near.gap <= safety.matchSlackHandSizes) || near.travel > safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * dt / 1e3 || next && !(near.gap < next.gap)) return null;
          return near;
        };
        const first = candidate(pair[0]), second = candidate(pair[1]);
        const unorderedSame = seen2.every((d) => pair.some(([, track]) => distance(wristOf(d.hand), wristOf(track.hand)) <= ROUNDING));
        if (samePose && unorderedSame || !first || !second || first.e.index === second.e.index || [first, second].some((c) => c.e.reversed && c.gap >= c.travel) || first.e.reversed && second.e.reversed) {
          for (const [, v] of pair) v.deferred = true;
          return { freed: done(), hands: [], holdPair: true };
        }
        for (const { e } of [first, second]) e.detection.recoverSide = chirality(e.track);
        choices.splice(0, choices.length, ...[first, second].map(({ e }) => ({ ...e, reversed: false })));
      }
    }
    const assigned = /* @__PURE__ */ new Map(), used = /* @__PURE__ */ new Set();
    for (const { id, index, reversed, detection, track } of choices) {
      if (reversed || assigned.has(id) || used.has(index)) continue;
      const dt = Math.max(1, t - track.seen);
      tracks.set(id, {
        ...detection,
        wristVelocity: { x: (wristOf(detection.hand).x - wristOf(track.hand).x) / dt, y: (wristOf(detection.hand).y - wristOf(track.hand).y) / dt },
        confirmedLabel: trustedSide(detection.label) && detection.label === track.label ? detection.label : void 0,
        seen: t,
        frame: frame3,
        consecutive: track.frame === previousFrame && t > track.seen,
        velocity: { x: (detection.centre.x - track.centre.x) / dt, y: (detection.centre.y - track.centre.y) / dt }
      });
      assigned.set(id, detection.hand);
      used.add(index);
    }
    for (const [index, detection] of detections.entries()) {
      if (used.has(index)) continue;
      const displaced = choices.find((choice) => choice.index === index && choice.reversed && !assigned.has(choice.id));
      if (displaced) freed.push(displaced.id);
      let id = displaced?.id ?? slots.find((slot) => !tracks.has(slot));
      if (id === void 0) {
        const oldest = [...tracks].filter(([, track]) => track.frame !== frame3).sort(([, x], [, y]) => x.seen - y.seen || x.frame - y.frame)[0];
        if (oldest) {
          [id] = oldest;
          freed.push(id);
        }
      }
      if (id === void 0) break;
      tracks.set(id, { ...detection, seen: t, frame: frame3 });
      assigned.set(id, detection.hand);
    }
    return { freed: done(), hands: [...assigned].sort(([x], [y]) => x - y).map(([id, hand]) => ({ id, hand })) };
  }
  return { update };
}

// core/hand-model/hand-loss.ts
function returnVerdict({ last, next, elapsedMs, missedFrames, returnFrameMs, limits, allowMovingReturn, swept, handLease, palmConeDeg, mirrored, aspect }) {
  const distance2 = Math.hypot(next.palm.x - last.palm.x, next.palm.y - last.palm.y);
  const size4 = Math.max(next.palm.size, last.palm.size, 1e-6);
  const elapsed = Math.max(0, elapsedMs);
  const matchMs = matchElapsedMs(elapsed, missedFrames, returnFrameMs);
  const gate = limits.matchSlackHandSizes + limits.maxMatchHandSizesPerSecond * matchMs / 1e3;
  const outsideGate = distance2 / size4 > gate;
  const followsMotion = outsideGate && allowMovingReturn && missedFrames === 1 && returnFrameMs !== void 0 && distance2 / size4 <= limits.matchSlackHandSizes + limits.maxMatchHandSizesPerSecond * elapsed / 1e3 && matchesMovingReturn(last.hand, next.hand, last.velocity, elapsed, returnFrameMs, limits.matchSlackHandSizes * size4);
  const far = !swept && outsideGate && !followsMotion || !matchesHandReturn(last.hand, next.hand, missedFrames, returnFrameMs, gate * size4);
  const label = next.label;
  const oppositePalm = handLease && last.sideConfirmed && label && label !== last.side && palmConeDeg !== null && facesCamera(last.hand, last.side, mirrored, palmConeDeg, aspect) && facesCamera(next.hand, label, mirrored, palmConeDeg, aspect);
  if (oppositePalm || last.absent && label && last.side && !last.sideConfirmed && label !== last.side || far && (last.absent || last.suspect)) return "lost";
  return far ? "suspect" : "same";
}
var COUNTED_CEILING_MS = 600;
function missingVerdict(c) {
  const OVER = { over: true, missedFrames: c.missedFrames, stop: false, release: false };
  if (c.countsReadings && (!c.present || c.wasAbsent) && c.sinceMs >= COUNTED_CEILING_MS) return OVER;
  let missedFrames = c.missedFrames, stop = false, release = false;
  if (c.missedFrames !== null) {
    missedFrames = c.present ? 0 : c.missedFrames + 1;
    const timedStroke = c.finishOnLoss && c.down && (!c.countsReadings || c.keepsPress());
    const outlasted = c.countsReadings && c.down ? Math.max(c.missedFrames, missedFrames) >= c.lossFrame : missedFrames === c.lossFrame;
    if (outlasted && !timedStroke) {
      if (c.down) return { ...OVER, missedFrames };
      stop = c.handLease;
    }
  }
  const absent = c.wasAbsent || !c.present;
  if (!c.countsReadings && absent && c.sinceMs > c.handLostMs) release = !c.keepsPress();
  else if (c.present && absent && c.handLease && c.countsReadings && !c.down) stop = true;
  return { over: false, missedFrames, stop, release };
}
var stillPressing = (r) => !!(r.raw.commit && !r.raw.lift && !r.raw.disarm && !r.fist && !r.stopInk);
function strokeMayWait(c) {
  const { last, contact } = c, reading = contact?.reading;
  if (!c.allowed || !c.finishOnLoss || c.fingertips || !c.carryOn) return false;
  if (c.sinceMs > c.heldPressGapMs + Math.min(c.everyMs ?? 0, c.stallMs) || c.sinceMs <= 0) return false;
  if (!last.sideConfirmed || last.suspect || !last.strokeVelocity || last.lastLabel !== last.side) return false;
  if (!contact?.armed || contact.state !== "down" || !c.down || !contact.inCrop || contact.ignored || contact.early) return false;
  return !!reading && stillPressing(reading) && c.delivering();
}
function plainlyTheOtherHand({ was, now, down }, strokeSide) {
  return !!(was?.sideConfirmed && !was.suspect && !was.absent && was.lastLabel === was.side && Math.hypot(now.palm.x - was.palm.x, now.palm.y - was.palm.y) <= Math.max(now.palm.size, was.palm.size) && now.label === was.side && was.side !== strokeSide && !down);
}
function rememberHand({ last, now, t, allowMovingReturn, stallMs, down, sameSideName, newPointerId }) {
  const { label, palm: palm2 } = now;
  const dt = last ? t - last.t : 0;
  const speed = () => ({ x: (palm2.x - last.palm.x) / dt, y: (palm2.y - last.palm.y) / dt });
  const steady2 = !!last && !last.absent && !last.suspect && dt > 0;
  const memory = {
    hand: now.hand,
    palm: palm2,
    t,
    absent: false,
    suspect: false,
    strokeVelocity: steady2 && dt < stallMs && down && last.side === label ? speed() : void 0,
    everyMs: last && !last.absent && dt > 0 ? dt : last?.everyMs,
    lastLabel: label,
    pointerId: last?.pointerId ?? newPointerId(),
    ready: last?.ready ?? false,
    // Dwell is available on first use. An explicit disarm persists only for this tracked hand, including short gaps.
    holdAck: last && !last.suspect && dt >= 0 && dt <= 150 ? last.holdAck : void 0,
    dwellOff: last?.dwellOff ?? false,
    readyUntil: last?.readyUntil,
    velocity: allowMovingReturn && steady2 ? speed() : void 0,
    side: last?.sideConfirmed ? last.side : !last || label && label === last.lastLabel ? label : last.side,
    sideConfirmed: last?.sideConfirmed || !!(label && label === last?.lastLabel && sameSideName === 1)
  };
  return { memory, learnable: Boolean(label && memory.sideConfirmed && memory.side === label && sameSideName === 1 && !last?.suspect && !last?.absent) };
}
export {
  CLINICAL_CODE,
  COUNTED_CEILING_MS,
  FEWEST,
  FINGERS,
  FORECAST_STEP_MS,
  OPENXR_JOINTS,
  RULER,
  SEGMENTS,
  SEGMENT_INDEX,
  SOURCE,
  a24StockPoint,
  adaptHand,
  angle,
  apply,
  asSeen,
  asWorld,
  bendNow,
  checkPhysicsEngine,
  clinicalHeld,
  clinicalTotal,
  clinicalVersion,
  continuesStroke,
  createArmLease,
  createBody,
  createCore,
  createCurlSignal,
  createDrawnHand,
  createDrawnPoints,
  createFittedHand,
  createHandDoor,
  createHandLevel,
  createHandRuler,
  createJointAngleCue,
  createLearn,
  createPersonRange,
  createPictureClock,
  createPointRefinery,
  createPressRules,
  createRange,
  createSolver,
  createTouchIdentity,
  createWholeHandStage,
  createZoneGate,
  curl,
  curlReader,
  delta,
  describePalm,
  desp,
  despLead,
  detectorScores,
  digits,
  edgeOn,
  facesCamera,
  fillHold,
  fingerBend,
  fingerCurl,
  fingertipReader,
  fitHandIK,
  fluidLead,
  furthest,
  geometricPalmSide,
  handLeaving,
  handPose,
  handSigns,
  handSkeleton,
  hoverLead,
  imageToMetric,
  isFist,
  isOpenPalm,
  isOpenPalmScaled,
  isPointing,
  isPointingToArm,
  jointBends,
  kalmanLead,
  leadEveryPoint,
  least,
  length,
  massLead,
  matchElapsedMs,
  matchesHandReturn,
  matchesMovingReturn,
  mayStartPress,
  missingVerdict,
  mostlyOpen,
  oneEuro,
  oneEuro2D,
  oneHandModel,
  palm,
  palmNormal,
  palmSize,
  path,
  pictureTooOld,
  pinchSign,
  plainlyTheOtherHand,
  pointSmoother,
  posed,
  possible,
  pressActions,
  pressCoordinator,
  pressGuards,
  pressTable,
  quatFromAxes,
  rangeJoints,
  rapierEngine,
  rapierLead,
  readFrame,
  readHands,
  readPalm,
  rememberHand,
  restAngles,
  returnVerdict,
  reversedPalm,
  selectEarlyExit,
  settle,
  share,
  solve,
  startRapier,
  steadyTouch,
  stillPressing,
  strokeMayWait,
  thumbDirection,
  timeTo,
  totalNow,
  useHandSettings,
  validPoint,
  visualLead,
  within
};
