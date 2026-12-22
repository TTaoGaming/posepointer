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
      angles[f][name] = between(u0, u) * (dot(cross(u0, u), axis) < 0 ? -1 : 1);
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
  const k = START[finger], at = (i) => {
    const q = points[i];
    return [q.x * aspect, q.y, (q.z ?? 0) * aspect];
  };
  const bone = (i) => sub(at(k + i + 1), at(k + i));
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
  const at = (i) => p[i], base = restAngles(rest, side);
  const bend = (f, j) => (angles[f]?.[j] ?? base[f][j]) * RAD;
  const palm = palmNormal(p, side);
  FINGERS.forEach((f, i) => {
    if (!i) return;
    const k = 4 * i + 1, d = sub(r(k + 1), r(k)), flat = unit(add(d, palm, -dot(d, palm)));
    let a = 0;
    ["mcp", "pip", "dip"].forEach((j, m) => {
      a += bend(f, j);
      p[k + m + 1] = add(at(k + m), add(add([0, 0, 0], flat, Math.cos(a)), palm, Math.sin(a)), len(sub(r(k + m + 1), r(k + m))));
    });
  });
  let u = unit(sub(r(2), r(1)));
  [["mcp", 2], ["ip", 3]].forEach(([j, k]) => {
    const toward = unit(add(palm, unit(sub(r(17), at(k)))));
    u = rotate(u, unit(cross(u, toward)), bend("thumb", j));
    p[k + 1] = add(at(k), u, len(sub(r(k + 1), r(k))));
  });
  return p;
}
export {
  FINGERS,
  asWorld,
  curl,
  oneHandModel,
  palmNormal,
  posed,
  restAngles,
  settle
};
