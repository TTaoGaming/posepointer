// Made from core/hand-model by scripts/one-hand/bundle.mjs. Do not edit here.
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
var BACKWARD = -40;
function oneHandModel(input = {}) {
  const { label, mirroredInput, score = 1, image, world } = input;
  const side = label === "Left" || label === "Right" ? mirroredInput ? label === "Left" ? "Right" : "Left" : label : null, angles = blank();
  if (!world?.length || !image?.length || score < 0.5) return { side, angles };
  const p = world.map((q, i) => {
    const s = image[i];
    return q && s && [q.x, q.y, q.z].every(Number.isFinite) && s.x >= 0 && s.x <= 1 && s.y >= 0 && s.y <= 1 ? [q.x, q.y, q.z] : null;
  });
  const palm = palmNormal(p, label);
  FINGERS.forEach((f, i) => {
    const ids = i ? [0, 4 * i + 1, 4 * i + 2, 4 * i + 3, 4 * i + 4] : [1, 2, 3, 4];
    Object.keys(angles[f]).forEach((name, k) => {
      const [a, j, b] = ids.slice(k, k + 3).map((id) => p[id]);
      if (!a || !j || !b || !palm) return;
      const u0 = unit(sub(j, a)), u = unit(sub(b, j));
      if (i && !k) {
        const along = unit(add(u0, palm, -dot(u0, palm))), out = dot(u, palm), flat = add(u, palm, -out);
        angles[f][name] = Math.atan2(out, len(flat) * (dot(flat, along) < 0 ? -1 : 1)) * DEG;
        return;
      }
      let axis;
      if (i) {
        const mcp = p[4 * i + 1], wrist = p[0];
        if (!mcp || !wrist) return;
        axis = cross(unit(add(sub(mcp, wrist), palm, -dot(sub(mcp, wrist), palm))), palm);
      } else {
        const little = p[17];
        if (!little) return;
        axis = cross(u0, unit(add(palm, unit(sub(little, j)))));
      }
      const signed = (v) => between(u0, v) * (dot(cross(u0, v), axis) < 0 ? -1 : 1), read = signed(u);
      const turned = name === "dip" && read < BACKWARD ? signed([n(u, 0), n(u, 1), -n(u, 2)]) : read;
      angles[f][name] = turned > 0 ? turned : read;
    });
  });
  return { side, angles };
}
function settle(shown, angles) {
  return Object.fromEntries(FINGERS.map((f) => [f, Object.fromEntries(Object.entries(angles[f]).map(([j, v]) => {
    const was = shown?.[f]?.[j];
    return [j, v === null ? null : was == null ? v : was + (v - was) * 0.5];
  }))]));
}
var START = { index: 5, middle: 9, ring: 13, little: 17 };
function curl(points, finger, aspect) {
  const k = START[finger], at3 = (i) => {
    const q = points[i];
    return [q.x * aspect, q.y, (q.z ?? 0) * aspect];
  };
  const bone = (i) => sub(at3(k + i + 1), at3(k + i));
  const turn = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) * 180 / Math.PI;
  return turn(bone(0), bone(1)) + turn(bone(1), bone(2));
}
var rotate = (v, k, a) => add(add(add([0, 0, 0], v, Math.cos(a)), cross(k, v), Math.sin(a)), k, dot(k, v) * (1 - Math.cos(a)));
var INSIDE = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
var asWorld = (points) => points.map(([x, y, z]) => ({ x, y, z }));
var restAngles = (rest, side) => oneHandModel({ label: side, mirroredInput: false, image: INSIDE, world: asWorld(Array.from({ length: 21 }, (_, i) => rest[i])) }).angles;
function posed(rest, side, angles) {
  const r = (i) => rest[i];
  const p = Array.from({ length: 21 }, (_, i) => [...r(i)]);
  if (!angles) return p;
  const at3 = (i) => p[i], base = restAngles(rest, side);
  const bend = (f, j) => (angles[f]?.[j] ?? base[f][j]) * RAD;
  const palm = palmNormal(p, side);
  FINGERS.forEach((f, i) => {
    if (!i) return;
    const k = 4 * i + 1, d = sub(r(k + 1), r(k)), flat = unit(add(d, palm, -dot(d, palm)));
    let a = 0;
    ["mcp", "pip", "dip"].forEach((j, m) => {
      a += bend(f, j);
      p[k + m + 1] = add(at3(k + m), add(add([0, 0, 0], flat, Math.cos(a)), palm, Math.sin(a)), len(sub(r(k + m + 1), r(k + m))));
    });
  });
  let u = unit(sub(r(2), r(1)));
  [["mcp", 2], ["ip", 3]].forEach(([j, k]) => {
    const toward = unit(add(palm, unit(sub(r(17), at3(k)))));
    u = rotate(u, unit(cross(u, toward)), bend("thumb", j));
    p[k + 1] = add(at3(k), u, len(sub(r(k + 1), r(k))));
  });
  return p;
}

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
  const size2 = len2(sub2(m, w));
  if (!(size2 > 1e-6)) return null;
  const k = (o.handSizeMeters ?? 0.095) / size2;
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
  const at3 = (j) => pos[j];
  const next = (a, b) => unit2(sub2(at3(b), at3(a)));
  const dir = [next(0, 12), next(1, 0), next(2, 3), next(3, 4), next(4, 5), next(4, 5)];
  for (let b = 6; b < 26; b += 5) dir.push(next(b, b + 1), next(b + 1, b + 2), next(b + 2, b + 3), next(b + 3, b + 4), next(b + 3, b + 4));
  if (dir.some((d) => d === null)) return no("zero-length bone (two landmarks coincide)");
  const way = (j) => dir[j];
  const outOfPalm = (d, finger) => {
    let out = palmNormal2;
    if (finger >= 0) {
      const b = 6 + finger * 5, axis = cross2(way(b + 1), way(b + 3)), s = len2(axis);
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
  const at3 = (a, b, length, fallback) => {
    const v = sub3(b, a), d = len3(v);
    return add3(a, mul2(d > 1e-8 ? mul2(v, 1 / d) : fallback, length));
  };
  for (let finger = 0; finger < 5; finger++) {
    const start = 1 + finger * 4, end = start + 3, c0 = get(cmc, finger), c = apply(rot, c0);
    roots[start] = c;
    if (fitted) continue;
    if (finger === 0) points[start] = c;
    else {
      const base = len3(sub3(get(rest, start), c0)) * s, observed2 = len3(sub3(get(H, start), c));
      const limit = Math.min(base * 1.12, Math.max(base * 0.88, observed2));
      points[start] = at3(c, get(H, start), limit, norm(sub3(apply(rot, get(rest, start)), c)));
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
      for (let j = end - 1; j >= start; j--) points[j] = at3(get(points, j + 1), get(points, j), get(lengths, j), mul2(get(directions, j), -1));
      points[start] = root;
      for (let j = start; j < end; j++) points[j + 1] = at3(get(points, j), get(points, j + 1), get(lengths, j), get(directions, j));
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
    const k = at(starts, d), bone = (i) => diff(at(p, k + i + 1), at(p, k + i)), bones = [bone(0), bone(1), bone(2)];
    const lengths = [size(bones[0]), size(bones[1]), size(bones[2])];
    if (lengths.some((v) => v < 8e-3 * span || v > 2 * span)) return null;
    let x, y;
    if (d === 0) {
      x = unit3(diff(at(p, 1), at(p, 0)));
      if (!x) return null;
      y = unit3(reject(diff(at(p, 17), at(p, 1)), x)) ?? unit3(reject(normal, x));
    } else {
      const tangent = reject(bones[0], normal);
      x = unit3(size(tangent) > 0.16 * lengths[0] ? tangent : reject(diff(at(p, k), at(p, 0)), normal));
      y = normal;
    }
    if (!x || !y) return null;
    const target = [0, 0, 0];
    let last = 0, clipped = 0;
    for (const j of THREE) {
      const u = dp(bones[j], x), v = dp(bones[j], y);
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
  const palm = world.createRigidBody(R.RigidBodyDesc.fixed());
  const chains = digits.map((_, d) => {
    let parent = palm, x = 0, y = d * 3, angle = 0, prevLength = 0;
    const bodies = [], joints = [];
    for (const j of THREE) {
      const len4 = [1, 0.67, 0.47][j];
      angle += at(sample, d).target[j];
      const dx = Math.cos(angle) * len4 / 2, dy = Math.sin(angle) * len4 / 2;
      const b = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x + dx, y + dy).setRotation(angle).setAngularDamping(1.8).setCanSleep(false));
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
    const drive = {}, angles = {};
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
      angles[name] = at(chains, d).bodies.map((b, i) => {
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
      angles,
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
  const finite2 = (p) => Array.isArray(p) && p.length >= 3 && p.slice(0, 3).every(Number.isFinite);
  if (!Array.isArray(hand) || hand.length !== 21 || !hand.every(finite2)) return hand;
  const out = hand.map((p) => [...p]);
  const sub5 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot5 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add5 = (a, b, x) => [a[0] + x * b[0], a[1] + x * b[1], a[2] + x * b[2]];
  const mul3 = (a, x) => [x * a[0], x * a[1], x * a[2]];
  const len4 = (a) => Math.sqrt(dot5(a, a));
  const unit4 = (v) => mul3(v, 1 / len4(v));
  const reject2 = (a, b) => add5(a, b, -dot5(a, b));
  const clamp3 = (n2, lo, hi) => Math.max(lo, Math.min(hi, n2));
  const angle = (a, b) => Math.acos(clamp3(dot5(unit4(a), unit4(b)), -1, 1));
  const mark = (key) => {
    if (stats) stats[key] = (stats[key] ?? 0) + 1;
  };
  const lateral = sub5(at2(hand, 5), at2(hand, 17));
  const names = ["thumb", "index", "middle", "ring", "little"];
  function finger(i) {
    const k = 1 + i * 4, root = at2(hand, k), tip = at2(hand, k + 3), ray = sub5(tip, root);
    const link = (j) => sub5(at2(hand, k + j + 1), at2(hand, k + j)), links = [link(0), link(1), link(2)];
    const dist = len4(ray), ref = referenceLengths?.[i];
    if (!finite2(ref) || !ref.slice(0, 3).every((x) => x > 0)) return false;
    const [a, b, c] = ref, total = a + b + c;
    if (!(dist > total * 0.01 && dist <= total * 1.25)) return false;
    const axis = unit4(ray);
    const plausible = links.map(len4).every((v, j) => v > 0.48 * at2(ref, j) && v < 1.6 * at2(ref, j));
    const maxP = i ? Math.PI / 2 : Math.PI / 4, maxD = i ? Math.PI / 2 : Math.PI * 5 / 12;
    const p = plausible ? angle(links[0], links[1]) : 0;
    const d = plausible ? angle(links[1], links[2]) : 0;
    let split = plausible && p + d > 0.07 ? clamp3(d / (p + d), 0.15, 0.85) : i ? 0.4 : 0.55;
    const motor = motorAngles?.[at2(names, i)];
    let guided = false;
    if (finite2(motor)) {
      const u2 = clamp3(motor[1], 0, maxP), v = clamp3(motor[2], 0, maxD);
      if (u2 + v > 0.07) {
        const weight = plausible ? 0.18 : 0.45;
        split += weight * (clamp3(v / (u2 + v), 0.15, 0.85) - split);
        guided = true;
      }
    }
    function chord(q2, r2) {
      return Math.sqrt(Math.max(0, a * a + b * b + c * c + 2 * (a * b * Math.cos(q2) + b * c * Math.cos(r2) + a * c * Math.cos(q2 + r2))));
    }
    const shortest = chord(maxP, maxD);
    if (dist < shortest * 0.86) return false;
    const across = reject2(lateral, axis);
    const lat = i && len4(across) > 0.25 * len4(lateral) ? unit4(across) : null;
    const hinge = (v) => lat ? add5(v, lat, -0.85 * dot5(v, lat)) : v;
    const arc = links.reduce((sum, v) => sum + len4(hinge(v)), 0);
    const u = clamp3((arc / dist - 1 - 0.02) / 0.1, 0, 1);
    const blend = u * u * (3 - 2 * u);
    const desired = 1 - (1 - blend) * Math.max(0, 1 - arc / total);
    if (desired < 0.86 && arc / dist < 1.02) return false;
    const scale3 = clamp3(desired, Math.max(0.86, dist / total), Math.min(1.25, dist / shortest));
    const goal = dist / scale3;
    if (goal >= total * (1 - 1e-8)) {
      out[k + 1] = add5(root, ray, a / total);
      out[k + 2] = add5(root, ray, (a + b) / total);
      return true;
    }
    const h1 = reject2(sub5(at2(hand, k + 1), root), axis), h2 = reject2(sub5(at2(hand, k + 2), root), axis);
    const residual = hinge(add5(h1, h2, 1));
    if (len4(residual) < 1e-6 * total) return false;
    const pole = unit4(residual);
    let lo = 0, hi = maxP + maxD, q = 0, r = 0;
    for (let step = 0; step < 19; step++) {
      const t = (lo + hi) / 2;
      r = clamp3(t * split, Math.max(0, t - maxP), Math.min(t, maxD));
      q = t - r;
      if (chord(q, r) > goal) lo = t;
      else hi = t;
    }
    const phi = Math.atan2(b * Math.sin(q) + c * Math.sin(q + r), a + b * Math.cos(q) + c * Math.cos(q + r));
    const point = (l, x, origin) => add5(add5(origin, axis, l * Math.cos(x)), pole, l * Math.sin(x));
    out[k + 1] = point(scale3 * a, phi, root);
    out[k + 2] = point(scale3 * b, phi - q, at2(out, k + 1));
    return guided ? "guided" : true;
  }
  const span = len4(sub5(at2(hand, 9), at2(hand, 0)));
  for (let i = 0; i < 5; i++) {
    const k = 1 + 4 * i, ray = sub5(at2(hand, k + 3), at2(hand, k));
    const candidate = finger(i), ref = referenceLengths?.[i];
    if (!candidate || !ref || !(span > 0)) {
      mark("skipped");
      continue;
    }
    const axis = unit4(ray), across = reject2(lateral, axis);
    const hinge = i && len4(across) > 0.55 * len4(lateral) ? unit4(across) : null;
    let corrected = 0;
    for (let j = 1; j <= 2; j++) {
      const point = at2(hand, k + j), delta = sub5(at2(out, k + j), point), dist = len4(delta);
      out[k + j] = [...point];
      if (dist < 1e-8 * span) continue;
      const a = sub5(point, at2(hand, k + j - 1)), b = sub5(at2(hand, k + j + 1), point);
      const link = Math.min(at2(ref, j - 1), at2(ref, j));
      const turn = len4(a) > 0 && len4(b) > 0 ? angle(a, b) : 0;
      const kink = Math.max(0, turn - (Math.PI / 2 + 0.12)) * link;
      let lateralError = 0;
      if (hinge) {
        const off = dot5(sub5(point, at2(hand, k)), hinge);
        const adjacent = dot5(sub5(at2(hand, k + 3 - j), at2(hand, k)), hinge);
        if (off * dot5(delta, hinge) < 0) {
          lateralError = Math.max(0, Math.abs(off) - Math.abs(adjacent) - 0.14 * link);
        }
      }
      const evidence = Math.max(lateralError, kink);
      if (!evidence) continue;
      const lateralSpike = hinge ? Math.max(0, -dot5(a, hinge) * dot5(b, hinge)) : 0;
      const excessLength = Math.max(0, len4(a) + len4(b) - 1.15 * (at2(ref, j - 1) + at2(ref, j)));
      const severe = Math.max(Math.min(lateralError, Math.sqrt(lateralSpike)), Math.min(kink, excessLength));
      const u = clamp3((severe / link - 0.26) / 0.42, 0, 1);
      const trust = u * u * (3 - 2 * u);
      const mild = Math.min(0.04 * span, 0.78 * evidence, 0.65 * dist);
      const move = mild + trust * (Math.min(0.68 * span, dist) - mild);
      out[k + j] = add5(point, delta, move / dist);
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
  const length = (a, b) => {
    const p = rest[a], q = rest[b];
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  };
  const refs = [1, 5, 9, 13, 17].map((k) => [length(k, k + 1) / base, length(k + 1, k + 2) / base, length(k + 2, k + 3) / base]);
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
    update(frame2) {
      const { width: w, height: h } = frame2.size, hands = /* @__PURE__ */ new Map();
      for (const { id, hand, sign, stretch, scale: scale3, landmarks } of drawn.update(frame2)) {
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
var signal = (frame2, point = frame2.point, state = point ? "valid" : "lost", v = { x: 0, y: 0 }) => ({ t: frame2.t, x: point?.x ?? 0, y: point?.y ?? 0, vx: v.x, vy: v.y, state });
function desp({ alpha = 0.5, predict_ms = 0, brake = true, max_lead = 0.08 } = {}) {
  let s = null, lag1 = 0, lag2 = 0, short = { x: 0, y: 0 };
  return {
    update(frame2) {
      const p = frame2.point;
      if (!p) return signal(frame2);
      if (!s) {
        s = { s1: p, s2: p, p, t: frame2.t };
        return signal(frame2);
      }
      const dt = Math.max(frame2.t - s.t, 1), keep = Math.pow(1 - alpha, dt / (1e3 / 60)), a = 1 - keep, ba = 1 - Math.pow(0.3, dt / (1e3 / 60));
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
      s = { s1, s2, p: { x: p.x, y: p.y }, t: frame2.t };
      return signal(frame2, { x: pos.x + lead.x, y: pos.y + lead.y }, "valid", v);
    },
    reset() {
      s = null;
      lag1 = lag2 = 0;
      short = { x: 0, y: 0 };
    }
  };
}
function pointSmoother({ leadMs = 40 } = {}) {
  return (n2) => {
    const one = () => oneEuro({ minCutoff: 1, beta: 10 });
    const make = () => Array.from({ length: n2 }, () => ({ x: one(), y: one(), z: one(), lead: desp({ alpha: 0.5, predict_ms: leadMs, max_lead: 0.08, brake: true }) }));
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
      update(frame2) {
        const hands = frame2?.hands;
        if (!Array.isArray(hands) || !hands.length) {
          if (hands) {
            slots = [];
            key = null;
          }
          return frame2;
        }
        const list = hands, id = frame2.signalId ?? frame2.signalT ?? frame2.t;
        if (id === lastId && lastOut) return { ...frame2, hands: lastOut };
        const k = `${list.length}:${(frame2.handedness || []).join()}`;
        if (k !== key) {
          slots = [];
          key = k;
        }
        const t = frame2.signalT ?? frame2.t;
        const out = list.map((hand, h) => {
          const slot = slots[h] ??= hand.map(() => makePoint(options));
          return hand.map((p, i) => seen(p) ? { ...p, ...slot[i](p, t, horizonMs) } : p);
        });
        lastId = id;
        lastOut = out;
        return { ...frame2, hands: out };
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
  const d = desp({ alpha: o.alpha ?? 0.5, predict_ms: o.horizonMs ?? 0, brake: o.brake !== false, max_lead: o.maxLead ?? 0.08 });
  let last = null, vz = 0;
  return (p, t) => {
    const s = d.update({ t, point: { x: p.x, y: p.y } }), z = depth(p);
    if (last && t > last.t) vz += 0.5 * ((z - last.z) / (t - last.t) - vz);
    last = { z, t };
    return { x: s.x, y: s.y, z: z + vz * (o.horizonMs ?? 0) };
  };
};
var massLead = (o) => {
  const memoryMs = o.memoryMs ?? 60, maxLead = o.maxLead ?? 0.08;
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
  const q = o.accelNoise ?? 2e-8, r = o.measureNoise ?? 2e-5, maxLead = o.maxLead ?? 0.08;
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
var PER_UNIT = 1e3;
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
  const H0 = Math.max(0, options.horizonMs ?? 0), ts = options.fromTimestamps ?? null, tsScale = ts?.scale ?? 1, tsOff = ts?.offsetMs ?? 0, tsMax = ts?.maxMs ?? 300;
  let H = H0, usedTs = 0, usedFixed = 0;
  const alpha = options.alpha ?? 0.75, maxLead = options.maxLead ?? 0.08, damping = options.dampingPerS ?? 1, brakeGain = options.brakeGain ?? 5;
  const accelMs = options.accelMs ?? 15, gate = options.speedGate ?? 0.08, stepMs = Math.max(2, options.stepMs ?? 8), obstacles = options.obstacles ?? [];
  const B = options.bounds ?? { x0: 0, y0: 0, x1: 1, y1: 1 }, rad = 2 / PER_UNIT;
  let world = null, slots = [], key = null, lastId = null, lastOut = null;
  const build2 = () => {
    world?.free();
    const made = world = new RAPIER.World({ x: 0, y: 0 });
    slots = [];
    const wall = (cx2, cy2, hx, hy) => {
      const b = made.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(cx2 * PER_UNIT, cy2 * PER_UNIT));
      made.createCollider(RAPIER.ColliderDesc.cuboid(hx * PER_UNIT, hy * PER_UNIT).setCollisionGroups(groups(WALL, GHOST)).setRestitution(0).setFriction(0), b);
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
    home.createCollider(RAPIER.ColliderDesc.ball(2).setDensity(1).setCollisionGroups(groups(GHOST, WALL)).setRestitution(0).setFriction(0), body);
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
    s.body.setTranslation({ x: sx * PER_UNIT, y: sy * PER_UNIT }, true);
    s.body.setLinvel({ x: d.vx * PER_UNIT, y: d.vy * PER_UNIT }, true);
    s.body.resetForces(true);
    active.push({ slot: s, q, gain, ux, uy, brake, speed, sx, sy });
    return q;
  }
  function run(home, active) {
    const vmax = active.reduce((m, a) => Math.max(m, a.speed * PER_UNIT), 0);
    const n2 = Math.min(160, Math.max(1, Math.round(H / stepMs), Math.ceil(H / 1e3 * vmax / 2.5))), dtS = H / n2 / 1e3;
    home.timestep = dtS;
    for (let k = 0; k < n2; k++) {
      for (const { slot: { body }, ux, uy, brake } of active) {
        const v = body.linvel(), along = v.x * ux + v.y * uy;
        body.resetForces(true);
        if (brake > 0 && along > 0) {
          const F = Math.min(brake * PER_UNIT, along / dtS) * body.mass();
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
      let lx = (p.x / PER_UNIT - sx) * gain, ly = (p.y / PER_UNIT - sy) * gain;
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
  function update(frame2) {
    const hands = frame2?.hands;
    if (!Array.isArray(hands) || !hands.length) {
      if (hands) {
        key = null;
        slots = [];
      }
      return frame2;
    }
    const list = hands, id = frame2.signalId ?? frame2.signalT ?? frame2.t;
    if (id === lastId && lastOut) return { ...frame2, hands: lastOut };
    const k = `${list.length}:${list.map((h) => h.length).join(",")}`, home = k !== key || !world ? build2() : world;
    key = k;
    const rows = list.map((hand, h) => slots[h] ??= hand.map(() => slotIn(home))), t = frame2.signalT ?? frame2.t;
    if (ts) {
      const lat = Number.isFinite(frame2.latencyMs) ? frame2.latencyMs : Number.isFinite(frame2.displayT) ? frame2.displayT - t : NaN;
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
    return { ...frame2, hands: out };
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
var HORIZON_MS = 25;
var CAP_PX = 18;
var REST = 0.0225;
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
var sided = (side) => side === "Right" || side === "Left";
function visualLead(makeFilter, makePredictor, gapMs) {
  let previous, direction, latest, good = 0;
  let model, filter;
  function reset() {
    model?.reset?.();
    filter?.reset?.();
    previous = direction = latest = void 0;
    good = 0;
  }
  return {
    reset,
    sample(t, raw, size2) {
      if (!raw || ![t, raw.x, raw.y, size2.x, size2.y].every(Number.isFinite)) {
        reset();
        return void 0;
      }
      if (previous?.t === t) return latest;
      const dt = previous ? t - previous.t : 0, dx = previous ? (raw.x - previous.x) * size2.x : 0, dy = previous ? (raw.y - previous.y) * size2.y : 0;
      const span = Math.hypot(dx, dy), speed = dt > 0 ? span / dt : 0, unit4 = span > 0 ? { x: dx / span, y: dy / span } : null;
      const going = dt > 0 && dt <= gapMs && span >= 1 && speed <= 3 && unit4 && (!direction || unit4.x * direction.x + unit4.y * direction.y >= 0.76) ? unit4 : void 0;
      if (!going) reset();
      previous = { t, x: raw.x, y: raw.y };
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
      const delta = forecast.visualForecastDelta, forward = delta ? delta.x * size2.x * going.x + delta.y * size2.y * going.y : 0;
      const lead = Math.max(0, Math.min(CAP_PX, speed * HORIZON_MS, forward));
      latest = { x: clamp2(raw.x + going.x * lead / size2.x), y: clamp2(raw.y + going.y * lead / size2.y) };
      return latest;
    }
  };
}
function hoverLead({ horizonMs = 33 } = {}) {
  const horizon = Number.isFinite(horizonMs) ? Math.max(0, Math.min(33, horizonMs)) : 0, tracks = /* @__PURE__ */ new Map();
  const cut = (id) => {
    tracks.delete(id);
  }, reset = () => {
    tracks.clear();
  };
  function sample({ id, t, side, tip, palm, forecast, confirmed, inside, allowed, geometry: g } = {}) {
    const hold = (reason) => ({ point: valid(tip) ? { x: tip.x, y: tip.y } : null, dx: 0, dy: 0, leadMs: 0, offsetPx: 0, reason });
    if (t === void 0 || !Number.isFinite(t) || t < 0 || !isId(id)) {
      reset();
      return hold("invalid");
    }
    if (!horizon || confirmed !== true || allowed !== true || inside !== true || !sided(side) || !valid(tip) || !g?.inside(tip, true)) {
      cut(id);
      return hold(!horizon ? "disabled" : "ineligible");
    }
    for (const [k, q] of tracks) if (t - q.t > 140 || k !== id && q.side === side) cut(k);
    const p = tracks.get(id), now = { side, t, g, xy: g.screen(tip) };
    if (Array.isArray(palm) && palm.length === 5 && palm.every(valid)) now.palm = palm.map((q) => g.screen(q));
    tracks.set(id, now);
    if (!p || p.side !== side || p.g !== g || t <= p.t || t - p.t > 140) return hold("reset");
    const dt = t - p.t, v = now.v = over(now.xy, p.xy, dt), speed = mag(v);
    if (speed <= REST) return hold("rest");
    if (speed > 3 || dt < 1) {
      cut(id);
      return hold("jump");
    }
    const prior = p.v ? mag(p.v) : 0;
    let gain = clip((speed - REST) / 0.0525);
    if (p.v && prior > REST) {
      const cosine = dot4(v, p.v) / (speed * prior);
      if (cosine <= 0) return hold("reversal");
      gain *= Math.min(1, cosine * 2) * Math.min(1, speed / prior);
    }
    if (now.palm && p.palm) {
      const bulk = bulkOf(now.palm, p.palm, (a, b) => over(a, b, dt));
      if (mag(bulk) > REST && dot4(v, bulk) <= 0) return hold("conflict");
    }
    const leadMs = Math.min(Math.min(horizon, dt) * gain, CAP_PX / speed);
    const aim = valid(forecast) ? over(g.screen(forecast), now.xy, HORIZON_MS) : v, delta = scale2(aim, leadMs);
    const point = g.inverse(add4(now.xy, delta));
    if (!g.inside(point, true)) return hold("edge");
    return { point, dx: point.x - tip.x, dy: point.y - tip.y, leadMs, offsetPx: mag(delta), reason: leadMs < Math.min(dt, horizon) ? "bounded" : "lead" };
  }
  return { sample, cut, reset };
}
function fluidLead(config = {}) {
  const tracks = /* @__PURE__ */ new Map(), cap = Number.isFinite(config.maxPx) ? Math.min(CAP_PX, Math.max(0, config.maxPx)) : CAP_PX;
  const cut = (id) => {
    tracks.delete(id);
  }, reset = () => {
    tracks.clear();
  };
  function paint(id, wall) {
    const q = tracks.get(id), age = q ? wall - q.wall : NaN;
    if (!q || !Number.isFinite(wall) || age < 0 || age >= 120) {
      cut(id);
      return null;
    }
    const ms = Math.min(age, q.duration), d = add4(q.bias, scale2(q.step, ms)), n2 = mag(d), offsetPx = Math.min(cap, n2);
    const point = q.g.inverse(add4(q.xy, n2 > cap ? scale2(d, cap / n2) : d));
    if (!q.g.inside(point, true)) return { point: { ...q.tip }, offsetPx: 0, leadMs: 0, reason: "edge" };
    return { point, offsetPx, leadMs: ms * q.gain * (n2 > cap ? cap / n2 : 1), reason: q.reason };
  }
  function sample({ id, side, tip, palm, forecast, confirmed, inside, allowed, geometry: g, t, wall } = {}) {
    if (t === void 0 || !Number.isFinite(t) || t < 0 || wall === void 0 || !Number.isFinite(wall) || !isId(id)) {
      reset();
      return null;
    }
    if (confirmed !== true || inside !== true || allowed !== true || !sided(side) || !valid(tip) || !g?.inside(tip, true)) {
      cut(id);
      return null;
    }
    for (const [k, h] of tracks) if (wall - h.wall >= 120 || t - h.t > 140 || k !== id && h.side === side) cut(k);
    const p = tracks.get(id), xy = g.screen(tip);
    const q = { tip: { x: tip.x, y: tip.y }, g, side, t, wall, xy, noise: 0.75, step: { x: 0, y: 0 }, bias: { x: 0, y: 0 }, gain: 0, duration: 0, reason: "fresh" };
    if (Array.isArray(palm) && palm.length === 5 && palm.every(valid)) q.palm = palm.map((x) => g.screen(x));
    tracks.set(id, q);
    if (!p) return paint(id, wall);
    const dt = t - p.t;
    if (side !== p.side || g !== p.g || wall < p.wall || dt < 1 || dt > 140) return paint(id, wall);
    const v = scale2(sub4(xy, p.xy), 1 / dt), speed = mag(v);
    if (speed > 3) {
      q.reason = "jump";
      return paint(id, wall);
    }
    q.v = v;
    q.noise = p.noise;
    const prior = p.v ? mag(p.v) : 0, travel = speed * (1e3 / 15), quiet = Math.min(1.5, 0.65 + p.noise);
    if (p.v && prior > REST && dot4(v, p.v) <= 0) {
      q.reason = "turn";
      return paint(id, wall);
    }
    if (travel <= 1.5) {
      q.noise = p.noise + 0.15 * (travel - p.noise);
      if (prior <= REST) {
        const error = sub4(add4(p.xy, p.bias), xy);
        q.bias = scale2(error, Math.min(0.72, quiet / Math.max(1e-3, mag(error))));
      }
      q.reason = "rest";
      return paint(id, wall);
    }
    if (q.palm && p.palm) {
      const bulk = bulkOf(q.palm, p.palm, sub4);
      if (mag(bulk) > REST * dt && dot4(v, bulk) <= 0) {
        q.reason = "conflict";
        return paint(id, wall);
      }
    }
    let gain = clamp2((travel - 1.5) / (2 + 2 * quiet));
    if (p.v && prior > REST) gain *= clamp2(2 * dot4(v, p.v) / (speed * prior)) * clamp2(speed / prior);
    q.step = scale2(valid(forecast) ? scale2(sub4(g.screen(forecast), xy), 1 / HORIZON_MS) : v, gain);
    q.duration = Math.min(dt, 1e3 / 15);
    q.gain = gain;
    q.reason = "motion";
    return paint(id, wall);
  }
  return { sample, paint, cut, reset };
}
export {
  FINGERS,
  HORIZON_MS,
  OPENXR_JOINTS,
  SEGMENTS,
  SEGMENT_INDEX,
  SOURCE,
  adaptHand,
  apply,
  asWorld,
  createDrawnHand,
  createDrawnPoints,
  createSolver,
  curl,
  desp,
  despLead,
  digits,
  fitHandIK,
  fluidLead,
  hoverLead,
  imageToMetric,
  kalmanLead,
  leadEveryPoint,
  massLead,
  oneEuro,
  oneEuro2D,
  oneHandModel,
  palmNormal,
  palmSize,
  pointSmoother,
  posed,
  quatFromAxes,
  rapierLead,
  restAngles,
  settle,
  solve,
  visualLead
};
