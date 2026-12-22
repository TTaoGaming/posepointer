// @ts-check
// Learns how far this phone's camera reads from the clinic's goniometer: difference in degrees, clinic minus camera,
// per phone, joint and movement. It is used only when it does better than no correction on pairs it did not learn from.
// The two limits below are PosePointer's own starting choices, not published standards.
/** @typedef {import('./record.mjs').Row} Row */

export const RULES = {version: 'offset-line-1', fewest: 10, forALine: 30, lineNeedsSpread: 30};

/** @param {number[]} v */
const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
/** Average size of the difference, its bias, and the 95 % limits of agreement (Bland-Altman). @param {number[]} d */
export function agreement(d) {
  const bias = mean(d), sd = Math.sqrt(d.reduce((a, x) => a + (x - bias) ** 2, 0) / Math.max(1, d.length - 1));
  return {n: d.length, meanAbs: mean(d.map(Math.abs)), bias, low: bias - 1.96 * sd, high: bias + 1.96 * sd};
}

/** Readings that may share one correction. @param {Row} r */
export const group = r => `${r.device ?? r.phone} | ${r.joint} | ${r.movement}${r.points === 'picture' ? ' | picture' : ''}`;

/** One pair per camera row that has a clinic reading (the middle of repeats). @param {Row[]} rows */
export function pairs(rows) {
  return rows.filter(r => r.kind === 'camera' && !r.sample).flatMap(c => {
    const v = rows.filter(r => r.kind === 'clinic' && r.of === c.id && !r.sample).map(r => Number(r.bend_deg)).sort((a, b) => a - b);
    if (!v.length || !(c.device ?? c.phone)) return [];
    const clinic = (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2;
    return [{group: group(c), camera: Number(c.bend_deg), clinic}];
  });
}

/** @typedef {{camera:number, clinic:number}} Pair */
/** diff = offset + slope * camera. A line only with enough pairs over a wide enough range. @param {Pair[]} p */
function learn(p) {
  const x = p.map(q => q.camera), d = p.map(q => q.clinic - q.camera), mx = mean(x), md = mean(d);
  const sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0);
  const line = p.length >= RULES.forALine && Math.max(...x) - Math.min(...x) >= RULES.lineNeedsSpread;
  const slope = line ? x.reduce((a, v, i) => a + (v - mx) * (d[i] - md), 0) / sxx : 0;
  return {offset: md - slope * mx, slope};
}
/** @param {{offset:number, slope:number}} m @param {number} camera */
const applied = (m, camera) => camera + m.offset + m.slope * camera;

/** For one group of pairs. use=false means show the camera value alone. @param {Pair[]} p */
export function fit(p) {
  if (p.length < RULES.fewest) return {use: false, n: p.length, why: `needs ${RULES.fewest} pairs, has ${p.length}`};
  // each pair is judged by a model that never saw it
  const raw = agreement(p.map(q => q.clinic - q.camera));
  const corrected = agreement(p.map((q, i) => q.clinic - applied(learn(p.filter((_, j) => j !== i)), q.camera)));
  const model = learn(p), use = corrected.meanAbs < raw.meanAbs;
  return {use, n: p.length, raw, corrected, ...model, version: RULES.version,
    why: use ? 'closer to the clinic on pairs it had not seen' : 'no better than the camera alone, so left off'};
}

/** @param {Row[]} rows @returns {Map<string, ReturnType<typeof fit>>} */
export function fitAll(rows) {
  const groups = new Map();
  for (const p of pairs(rows)) (groups.get(p.group) ?? groups.set(p.group, []).get(p.group)).push(p);
  return new Map([...groups].map(([k, p]) => [k, fit(p)]));
}

/** The camera row is untouched; the corrected number is returned beside it, or null. @param {Row} c @param {ReturnType<typeof fitAll>} fits */
export function correct(c, fits) {
  const f = fits.get(group(c));
  if (!f?.use || !('offset' in f)) return null;
  return {bend_deg: applied({offset: f.offset, slope: f.slope}, Number(c.bend_deg)), band: (f.corrected.high - f.corrected.low) / 2, pairs: f.n, version: f.version};
}
