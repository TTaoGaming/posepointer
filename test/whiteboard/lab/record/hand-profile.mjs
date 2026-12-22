// One reading of a "posepointer-hand-profile" v1 file, for the curl trigger and the hand lab alike.
// Import this; do not re-implement it. No dependencies.
export const KIND = "posepointer-hand-profile", VERSION = 1;
export const SIGNAL = "sum of PIP and DIP bend, degrees, raw camera, 3D";
export const FINGERS = ["index", "middle", "ring", "little"];
export const DEFAULT = { open: 10, curled: 130 };   // used for any finger the file cannot vouch for
export const MIN_SPAN = 40;                          // degrees; a smaller open-to-curled span is not trusted
const START = { index: 5, middle: 9, ring: 13, little: 17 };

// Raw PIP+DIP bend for one finger from 21 image points. x and z are scaled by width/height.
export function bend(points, finger, aspect) {
  const k = START[finger];
  const v = i => [points[i].x * aspect, points[i].y, (points[i].z ?? 0) * aspect];
  const seg = [0, 1, 2].map(i => v(k + i + 1).map((n, j) => n - v(k + i)[j]));
  const len = a => Math.hypot(...a);
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, (a[0]*b[0] + a[1]*b[1] + a[2]*b[2]) / (len(a) * len(b))))) * 180 / Math.PI;
  return angle(seg[0], seg[1]) + angle(seg[1], seg[2]);
}

// Profile (object or JSON text) -> ranges.left/right.<finger> = {open, curled, source: "profile" | "default"}
export function ranges(profile) {
  const p = typeof profile === "string" ? JSON.parse(profile) : profile;
  if (p?.kind !== KIND) throw Error("not a hand profile");
  if (p.version !== VERSION) throw Error("unknown profile version " + p.version);
  if (p.signal !== SIGNAL) throw Error("profile holds a different signal: " + p.signal);
  const out = {};
  for (const hand of ["left", "right"]) {
    out[hand] = {};
    for (const f of FINGERS) {
      const r = p.hands?.[hand]?.fingers?.[f];
      const ok = Number.isFinite(r?.open) && Number.isFinite(r?.curled) && r.curled - r.open >= MIN_SPAN;
      out[hand][f] = ok ? { open: r.open, curled: r.curled, source: "profile" } : { ...DEFAULT, source: "default" };
    }
  }
  return out;
}

export const level = (deg, r) => (deg - r.open) / (r.curled - r.open);   // 0 open, 1 curled
// The trigger's signals for one hand: outer = least-curled of middle, ring, little; index on its own.
export function signals(points, handRanges, aspect) {
  const l = f => level(bend(points, f, aspect), handRanges[f]);
  return { outer: Math.min(l("middle"), l("ring"), l("little")), index: l("index") };
}
