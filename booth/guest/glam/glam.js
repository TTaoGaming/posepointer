// Glam looks for a saved photo: takes the shot and the faces found in it, gives back a new picture of the same size. The shot itself is
// never changed, so "without glam" needs no retake. Nothing is moved or reshaped, and nobody is made paler or darker than the rest: each
// face gets the same light, in stops, and its skin is known from its own cheeks and forehead, not from a table of skin colours.
//   glam(shot, { style: a look's or a tone's name in ./looks.js, tone: over a look, strength: 'light' | 'medium' | 'strong', backdrop: null | 'white', faces, person, skin, hair, hand })   from faces on: what ./finder.js finds
// Plain arithmetic on pixels: no canvas filter, which Safari lacks. Skin smoothing is the guided filter (He, Sun and Tang, 2010).
/* global OffscreenCanvas */
import { LOOKS, styled } from './looks.js';
import { paintFace } from './makeup.js';

/** The one setting. light: the studio finish alone, with no makeup to be seen. medium and strong: the whole look.
 *  skin: how much of the fine grain is evened out. light: stops of light on each face. tone: how much of the style's own grading. makeup: how much
 *  of what the look wears. */
export const STRENGTHS = {
  light: { skin: 0.62, light: 0.34, tone: 1, makeup: 0 },
  medium: { skin: 0.62, light: 0.34, tone: 1, makeup: 0.85 },
  strong: { skin: 0.75, light: 0.4, tone: 1.15, makeup: 1 },
};
/** Behind the guests: null leaves the room, 'white' puts a clean studio wall there. Only with a people mask. */
export const BACKDROPS = [null, 'white'];

// Face mesh point numbers, each list going round its outline.
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const KEEP = [ // eyes, lips, brows, nostrils: never smoothed
  [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398],
  [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185],
  [70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [300, 293, 334, 296, 336, 285, 295, 282, 283, 276], [98, 97, 2, 326, 327, 294, 1, 64],
];
const BARE = [50, 280, 205, 425, 101, 330, 151, 108, 337, 9]; // cheeks and forehead: skin on nearly everyone

const EYES = KEEP.slice(0, 2);
const JAW = [58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 426, 327, 2, 98, 206]; // from under the nose round the chin: where a beard is

const LINEAR = Float32Array.from({ length: 256 }, (_, v) => { const s = v / 255; return s > 0.04045 ? ((s + 0.055) / 1.055) ** 2.4 : s / 12.92; });
const CODED = Float32Array.from({ length: 4097 }, (_, i) => { const v = i / 4096; return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; });
const coded = (v) => { const at = Math.min(1, Math.max(0, v)) * 4096, i = Math.min(4095, at | 0); return CODED[i] + (CODED[i + 1] - CODED[i]) * (at - i); };
const ramp = (v, from, to) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const FLOOR = 0.004; // keeps the logarithm of black finite

/** Mean over a square of 2r + 1, in a new array; at the edges the last pixel is repeated. */
function mean(from, w, h, r) {
  const k = 1 / (2 * r + 1), mid = new Float32Array(w * h), out = new Float32Array(w * h), sums = new Float64Array(w);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = from[row] * (r + 1);
    for (let x = 1; x <= r; x++) sum += from[row + Math.min(w - 1, x)];
    for (let x = 0; x < w; x++) {
      mid[row + x] = sum * k;
      sum += from[row + Math.min(w - 1, x + r + 1)] - from[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) { sums[x] = mid[x] * (r + 1); for (let y = 1; y <= r; y++) sums[x] += mid[Math.min(h - 1, y) * w + x]; }
  for (let y = 0; y < h; y++) {
    const row = y * w, next = Math.min(h - 1, y + r + 1) * w, last = Math.max(0, y - r) * w;
    for (let x = 0; x < w; x++) { out[row + x] = sums[x] * k; sums[x] += mid[next + x] - mid[last + x]; }
  }
  return out;
}
const soft = (from, w, h, r) => mean(mean(from, w, h, r), w, h, r);

/** Outlines filled white on black, as numbers from 0 to 1. */
function filled(w, h, left, top, outlines, grow = 0) {
  const g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
  g.translate(-left, -top); g.lineJoin = 'round'; g.lineWidth = 2 * grow;
  for (const outline of outlines) { g.beginPath(); for (const [x, y] of outline) g.lineTo(x, y); g.closePath(); g.fill(); if (grow) g.stroke(); }
  const { data } = g.getImageData(0, 0, w, h);
  return Float32Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] / 255);
}

const middle = (numbers) => numbers.sort((a, b) => a - b)[numbers.length >> 1];

/** This face's own skin, from small patches on its bare parts: [shade, redness, blueness], each the middle one, as logarithms.
 *  Redness and blueness are ratios, so the same skin in light and in shadow has the same ones. */
function skinOf(rgb, w, h, face, wide) {
  const all = [[], [], []], r = Math.max(1, Math.round(0.02 * wide));
  for (const id of BARE) {
    const [cx, cy] = face[id].map(Math.round);
    for (let y = Math.max(0, cy - r); y <= Math.min(h - 1, cy + r); y++) for (let x = Math.max(0, cx - r); x <= Math.min(w - 1, cx + r); x++) {
      const i = (y * w + x) * 3;
      all[0].push(Math.log(luma(rgb, i) + FLOOR)); all[1].push(ratio(rgb[i], rgb[i + 1])); all[2].push(ratio(rgb[i + 2], rgb[i + 1]));
    }
  }
  return all[0].length ? all.map(middle) : null;
}
const luma = (rgb, i) => 0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2];
const ratio = (a, b) => Math.log((a + FLOOR) / (b + FLOOR));

/** One face: evens out its skin in `out`, and writes the light it gets into `light`. Worked out from the untouched `rgb`, so that two
 *  faces that overlap are not done twice. */
function retouch(rgb, out, done, light, w, h, face, faces, skin, amount, seen) {
  const far = (a, b) => Math.hypot(face[a][0] - face[b][0], face[a][1] - face[b][1]), wide = Math.max(far(234, 454), 0.75 * far(10, 152));
  const oval = OVAL.map((i) => face[i]), xs = oval.map(([x]) => x), ys = oval.map(([, y]) => y), room = 0.4 * wide;
  const left = Math.max(0, Math.floor(Math.min(...xs) - room)), top = Math.max(0, Math.floor(Math.min(...ys) - room));
  const bw = Math.min(w, Math.ceil(Math.max(...xs) + room)) - left, bh = Math.min(h, Math.ceil(Math.max(...ys) + room)) - top;
  if (bw < 8 || bh < 8 || wide < 16) return 0;
  const n = bw * bh, shade = new Float32Array(n);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) shade[y * bw + x] = Math.log(luma(rgb, ((top + y) * w + left + x) * 3) + FLOOR);

  // Light: the whole head and a little round it, fading out slowly, so that no edge of it can be seen.
  const glow = soft(filled(bw, bh, left, top, [oval], 0.08 * wide), bw, bh, Math.max(1, Math.round(0.1 * wide)));
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const at = (top + y) * w + left + x; light[at] = Math.max(light[at], glow[y * bw + x]); }

  // Skin: inside the outline, off everyone's eyes, lips and brows, and only where the shade is this skin's own (not beard, hair, frames).
  const where = filled(bw, bh, left, top, [oval]), off = filled(bw, bh, left, top, faces.flatMap((one) => KEEP.map((ids) => ids.map((i) => one[i]))), 0.03 * wide);
  const r = Math.max(2, Math.round(0.016 * wide)), broad = mean(shade, bw, bh, r), square = mean(shade.map((v) => v * v), bw, bh, r);
  const part = (c) => { const one = new Float32Array(n); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) one[y * bw + x] = rgb[((top + y) * w + left + x) * 3 + c]; return mean(one, bw, bh, r); };
  const [red, green, blue] = [0, 1, 2].map(part);
  // Whiskers and the frames of glasses are to stay sharp, wrinkles and pores are not, and up close all of them are rough. What tells them
  // apart is where they are: frames round the eyes; whiskers on the jaw, if it is clearly rougher than this person's own cheeks.
  const rough = broad.map((v, i) => Math.sqrt(Math.max(0, square[i] - v * v))), round = (lists) => lists.map((ids) => ids.map((i) => face[i]));
  const eyes = filled(bw, bh, left, top, round(EYES), 0.2 * wide), jaw = filled(bw, bh, left, top, round([JAW]), 0.03 * wide), chin = [], rest = [];
  for (let i = 0; i < n; i += 3) if (where[i] > 0.5 && off[i] < 0.5 && eyes[i] < 0.5) (jaw[i] > 0.5 ? chin : rest).push(rough[i]);
  const beard = chin.length && rest.length ? ramp(middle(chin) / (middle(rest) + 0.01), 1.15, 1.6) * ramp(middle(chin), 0.12, 0.2) : 0, zone = mean(jaw, bw, bh, r);
  for (let i = 0; i < n; i++) {
    // Much darker than the cheeks is beard or hair, unless it has the skin's own colour: then it is the face's shadow side.
    const near = Math.exp(-0.5 * (((ratio(red[i], green[i]) - skin[1]) / 0.2) ** 2 + ((ratio(blue[i], green[i]) - skin[2]) / 0.25) ** 2)), dark = broad[i] - skin[0];
    // The model's own reading, where there is one, knows the shadow side too when its light has another colour, and short hair on the same skin.
    const at = (top + (i / bw | 0)) * w + left + i % bw, known = seen.skin ? ramp(seen.skin[at], 0.5, 0.9) : 0, hair = seen.hair ? ramp(seen.hair[at], 0.2, 0.7) : 0;
    where[i] *= (1 - off[i]) * (1 - hair) * Math.max(ramp(dark, -1.2, -0.6), near * ramp(dark, -2.6, -1.6), known) * (1 - 0.85 * beard * zone[i]) * (1 - (eyes[i] ? ramp(rough[i], 0.25, 0.4) : ramp(rough[i], 0.48, 0.85)));
  }
  const mask = mean(where, bw, bh, Math.max(1, Math.round(0.012 * wide)));
  // Blotches, a size up from the grain, in shade and in colour: toward what the skin round them is. And a soft light from the front: the
  // broad shades of the face a little nearer to each other, so that no side is lost. Both only as far as it is skin, and neither across an edge.
  const wider = Math.max(3, Math.round(0.045 * wide)), total = soft(mask, bw, bh, wider), around = (of) => { const v = soft(of.map((one, i) => one * mask[i]), bw, bh, wider); for (let i = 0; i < n; i++) v[i] /= total[i] + 1e-4; return v; };
  const reds = red.map((v, i) => ratio(v, green[i])), blues = blue.map((v, i) => ratio(v, green[i])), [flat, flatRed, flatBlue] = [broad, reds, blues].map(around);
  const even = (v, to, wide_) => { const off = to - v; return off * Math.exp(-((off / wide_) ** 2)); };
  // The guided filter: new = a x old + b. `SAME` is how different two shades may be and still count as grain, as a share of the shade,
  // so that dark and light skin are treated alike; an edge stronger than that stays.
  const SAME = 0.4 ** 2, a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const spread = Math.max(0, square[i] - broad[i] * broad[i]); a[i] = spread / (spread + SAME); b[i] = broad[i] * (1 - a[i]); }
  const A = mean(a, bw, bh, r), B = mean(b, bw, bh, r);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const i = y * bw + x, at = (top + y) * w + left + x, much = mask[i] * amount;
    if (much <= done[at]) continue;
    done[at] = much;
    const fill = Math.max(-0.1, Math.min(0, 0.14 * (skin[0] - flat[i]))) * (eyes[i] ? 0 : ramp(total[i], 0.2, 0.8));
    const gain = Math.exp(much * (A[i] * shade[i] + B[i] - shade[i] + (eyes[i] ? 0 : 0.6) * even(broad[i], flat[i], 0.3) + fill));
    out[at * 3] = rgb[at * 3] * gain * Math.exp(much * 0.6 * even(reds[i], flatRed[i], 0.25));
    out[at * 3 + 1] = rgb[at * 3 + 1] * gain;
    out[at * 3 + 2] = rgb[at * 3 + 2] * gain * Math.exp(much * 0.45 * even(blues[i], flatBlue[i], 0.25));
  }
  return beard;
}

/** The people mask with its soft edge drawn to the picture's own edges, by the same guided filter. */
function trimmed(person, rgb, w, h) {
  const n = w * h, r = Math.max(2, Math.round(Math.max(w, h) / 110)), shade = new Float32Array(n), both = new Float32Array(n), square = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = coded(luma(rgb, i * 3)); shade[i] = v; square[i] = v * v; both[i] = v * person[i]; }
  const I = mean(shade, w, h, r), P = mean(person, w, h, r), IP = mean(both, w, h, r), II = mean(square, w, h, r);
  for (let i = 0; i < n; i++) { const k = (IP[i] - I[i] * P[i]) / (II[i] - I[i] * I[i] + 0.0008); II[i] = k; IP[i] = P[i] - k * I[i]; }
  const A = mean(II, w, h, r), B = mean(IP, w, h, r);
  for (let i = 0; i < n; i++) A[i] = ramp(A[i] * shade[i] + B[i], 0.15, 0.85);
  return A;
}

/** At the outline, and in loose hair, a pixel is part guest and part room. This puts the guest's own colour there, taken from the nearest
 *  pixels that are surely guest, so that no dark or coloured rim of the old room is left before the new wall. */
function unmixed(rgb, who, w, h) {
  const n = w * h, r = Math.max(2, Math.round(Math.max(w, h) / 130)), sure = who.map((v) => ramp(v, 0.8, 1) + 1e-4), total = mean(sure, w, h, r);
  for (let c = 0; c < 3; c++) {
    const own = new Float32Array(n);
    for (let i = 0; i < n; i++) own[i] = rgb[i * 3 + c] * sure[i];
    const near = mean(own, w, h, r);
    for (let i = 0; i < n; i++) if (who[i] > 0.01 && who[i] < 0.98) rgb[i * 3 + c] += (1 - ramp(who[i], 0.5, 0.98)) * (near[i] / total[i] - rgb[i * 3 + c]);
  }
}
/** The studio wall: near white, a little darker to the corners and the floor, as a lit paper roll is. */
const WALL = { classic: [0.965, 0.965, 0.965], color: [0.965, 0.965, 0.97], gold: [0.97, 0.9, 0.74] };
const wall = (x, y, w, h) => 1 - 0.1 * ramp(Math.hypot((x / w - 0.5) * 1.1, y / h - 0.42), 0.25, 0.95);

/** The bright parts of the picture, spread wide: a soft bloom, as from a mist filter. Made small, where it costs nearly nothing. */
function bloom(shot, w, h) {
  const sw = Math.max(8, Math.round(w / 8)), sh = Math.max(8, Math.round(h / 8)), small = new OffscreenCanvas(sw, sh), g = small.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(shot, 0, 0, sw, sh);
  const { data } = g.getImageData(0, 0, sw, sh), bright = new Float32Array(sw * sh);
  for (let i = 0; i < bright.length; i++) { const y = 0.2126 * LINEAR[data[i * 4]] + 0.7152 * LINEAR[data[i * 4 + 1]] + 0.0722 * LINEAR[data[i * 4 + 2]]; bright[i] = y * ramp(y, 0.3, 0.9); }
  const spread = soft(bright, sw, sh, Math.max(1, Math.round(Math.max(sw, sh) / 45)));
  return (x, y) => {
    const u = Math.min(sw - 1.001, Math.max(0, (x + 0.5) * sw / w - 0.5)), v = Math.min(sh - 1.001, Math.max(0, (y + 0.5) * sh / h - 0.5)), i = (v | 0) * sw + (u | 0), s = u % 1, t = v % 1;
    return (spread[i] * (1 - s) + spread[i + 1] * s) * (1 - t) + (spread[i + sw] * (1 - s) + spread[i + sw + 1] * s) * t;
  };
}

/** The shot in the look, as a new canvas. Without a face it still gets the style's grading, and no smoothing anywhere. */
export function glam(shot, { style = 'classic', tone: over = 'color', strength = 'medium', backdrop = null, faces = [], person = null, skin: skinSeen = null, hair = null, hand = null } = {}) {
  const how = STRENGTHS[strength], { width: w, height: h } = shot;
  const dressed = styled(style, over);
  if (!dressed || !how || !BACKDROPS.includes(backdrop)) throw new Error(`no such glam: ${style}, ${strength}, ${backdrop}`);
  if (backdrop && !person) throw new Error('a backdrop needs the people mask');
  const canvas = new OffscreenCanvas(w, h), paint = canvas.getContext('2d', { willReadFrequently: true });
  paint.drawImage(shot, 0, 0);
  const picture = paint.getImageData(0, 0, w, h), d = picture.data, n = w * h, rgb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = LINEAR[d[i * 4 + c]];
  const out = rgb.slice(), done = new Float32Array(n), light = new Float32Array(n), skins = [], worn = [];
  for (const face of faces) {
    const skin = skinOf(rgb, w, h, face, Math.hypot(face[234][0] - face[454][0], face[234][1] - face[454][1]));
    if (!skin) continue;
    skins.push(skin);
    const beard = retouch(rgb, out, done, light, w, h, face, faces, skin, how.skin, { skin: skinSeen, hair });
    worn.push({ face, skin, beard });
  }
  const { tone: graded, wears } = dressed;
  for (const { face, skin, beard } of worn) paintFace(out, w, h, face, { skin, seen: { skin: skinSeen, hand }, wears: wears ?? LOOKS.natural.wears, much: wears ? how.makeup : 0, finish: 1, beard });
  // Without a people mask nobody can be told from the room: then the light fades out round each head, and may be seen on a plain wall.
  const who = person ? trimmed(person, rgb, w, h) : new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) light[i] *= who[i];
  if (backdrop) unmixed(out, who, w, h);
  const { tone } = how, stops = how.light * (graded === 'classic' ? 0.78 : 1), // (black and white's own curve adds the rest)
    mist = bloom(shot, w, h);
  const put = (i, x, y, ...colour) => {
    const much = backdrop ? 1 - who[i] : 0, lit = much && wall(x, y, w, h);
    for (let c = 0; c < 3; c++) d[i * 4 + c] = 255 * (colour[c] * (1 - much) + (much && WALL[graded][c] * lit * much)) + 0.5;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, j = i * 3;
    // Light, in stops; near white it eases off instead of burning out.
    const most = Math.max(out[j], out[j + 1], out[j + 2], 1e-5);
    let gain = 2 ** (stops * light[i]);
    if (most * gain > 0.6) gain = Math.max(1, (0.6 + 0.4 * (1 - Math.exp(-(most * gain - 0.6) / 0.4))) / most);
    let r = out[j] * gain, g = out[j + 1] * gain, b = out[j + 2] * gain;
    const haze = mist(x, y), sheen = hair ? hair[i] : 0; // (black hair keeps its sheen: no deeper blacks there)
    if (graded === 'classic') {
      // (weighed as the screen shows them: weighed as light, red lips come out as pale as the skin)
      const glow = 0.05 * tone * haze, s = 0.2126 * coded(r + glow) + 0.7152 * coded(g + glow) + 0.0722 * coded(b + glow);
      // Brighter lights and deep blacks, as in a studio; but not the blacks on a face, where they would swallow brows and frames and darken dark skin.
      const deep = 0.24 * Math.min(1, tone) * (1 - light[i]) * (1 - sheen) * Math.exp(-((s / 0.14) ** 2)), v = s * (1 - deep) + 0.38 * tone * (1 - 0.7 * Math.max(light[i], 1 - who[i]) * ramp(s, 0.78, 0.96)) * s * s * (1 - s); // (a bright forehead or a white wall is not to burn out)
      put(i, x, y, v, v, v);
      continue;
    }
    // Skin colour anywhere in the picture (faces, necks, arms) keeps its colour: only the rest is tinted.
    let own = Math.max(ramp(light[i], 0.1, 0.45), skinSeen ? skinSeen[i] : 0, hand ? hand[i] : 0);
    for (const [, red, blue] of skins) {
      const p = (ratio(r, g) - red) / 0.22, q = (ratio(b, g) - blue) / 0.3;
      own = Math.max(own, Math.exp(-0.5 * (p * p + q * q)));
    }
    const shade = 0.2126 * r + 0.7152 * g + 0.0722 * b, s = coded(shade), rest = 1 - own;
    const wanted = s * (1 - 0.2 * (1 - sheen) * Math.exp(-((s / 0.07) ** 2)) * Math.min(1, tone)) + (0.08 + 0.08 * own) * tone * s * s * (1 - s);
    const up = s > 0.002 ? wanted / s : 1, air = 0.05 * tone * haze * (1 - 0.4 * light[i]) * (1 - ramp(s, 0.6 + 0.15 * own, 0.85 + 0.1 * own)); // (no bloom on what is nearly white already: it would wash it out)
    let red = coded(r + air) * up, green = coded(g + air) * up, blue = coded(b + air) * up;
    const grey = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    if (graded === 'color') {
      const more = 1 + 0.14 * tone * rest;
      red = grey + (red - grey) * more; green = grey + (green - grey) * more; blue = grey + (blue - grey) * more;
    } else {
      // Warm gold: the room most of all, clothes and hair a little, least in black and white.
      const much = Math.min(1, rest * (0.8 - 0.45 * (person ? who[i] : 0)) * tone), lit = ramp(grey, 0, 0.35) * (1 - 0.5 * ramp(grey, 0.6, 1));
      red += much * (grey * (1 + 0.20 * lit) - red); green += much * (grey * (1 + 0.01 * lit) - green); blue += much * (grey * (1 - 0.42 * lit) - blue);
    }
    put(i, x, y, red, green, blue);
  }
  paint.putImageData(picture, 0, 0);
  return canvas;
}
