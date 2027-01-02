// What is in a saved photo, for ./glam.js: each face's 478 points in the photo's own pixels, and where the people are. Two MediaPipe
// models, both Apache-2.0: the mirror's own Face Landmarker, and Selfie Multiclass (16 MB), because the mirror's small Selfie Segmenter loses raised
// arms and hands (seen on the hero film and a group of five). Nothing is sent anywhere.
// The model shrinks what it is given to a small square, so in a wide photo it misses guests who stand back or tilt their head (seen on
// the hero film: 1 of 3). A saved photo has time for a second look: the whole picture first, then squares cut out of it.
/* global OffscreenCanvas, performance */
const MOST = 8, SURE = 0.6;
const SMALL = 500; // a strip's shot is printed 4 cm wide: the close look at each head costs a second and cannot be seen on it
const CUTS = [1, 0.6]; // the squares' sides, as shares of the picture's shorter side; each overlaps the next by half

const wide = (face) => Math.max(Math.hypot(face[234][0] - face[454][0], face[234][1] - face[454][1]), 0.75 * Math.hypot(face[10][0] - face[152][0], face[10][1] - face[152][1]));
const same = (a, b) => Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]) < 0.5 * Math.max(wide(a), wide(b));
const starts = (long, side, step = side / 2) => { const steps = Math.ceil((long - side) / step); return Array.from({ length: steps + 1 }, (_, i) => (steps ? Math.round(i * (long - side) / steps) : 0)); };

/** A 256 by 256 reading drawn out to w by h. */
function stretched(small, w, h) {
  const out = new Float32Array(w * h), at = (i, n) => Math.min(254.999, Math.max(0, (i + 0.5) * 256 / n - 0.5));
  for (let y = 0; y < h; y++) {
    const v = at(y, h), top = (v | 0) * 256, t = v % 1;
    for (let x = 0; x < w; x++) { const u = at(x, w), i = top + (u | 0), s = u % 1; out[y * w + x] = (small[i] * (1 - s) + small[i + 1] * s) * (1 - t) + (small[i + 256] * (1 - s) + small[i + 257] * s) * t; }
  }
  return out;
}

/** `vision`: the tasks-vision module. `wasm`: the folder of its wasm files. `face`, `people`: the addresses of face_landmarker.task and
 *  selfie_multiclass_256x256.tflite. find(shot) gives { faces, person, skin, hair, hand }, just as glam() takes them: the last three are how sure it
 *  is of each pixel, 0 to 1 (skin: of the face; hand: of the body, which before a face is a hand). find(shot, until) leaves out what there is no time for before performance.now() is `until`,
 *  the look itself counted in: first the smaller squares and the close looks, last the people altogether. A plainer look is better than none. */
export async function photoFinder({ vision, wasm, face: model, people }) {
  const files = await vision.FilesetResolver.forVisionTasks(wasm);
  const finder = await vision.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: model }, numFaces: MOST, runningMode: 'IMAGE', minFacePresenceConfidence: SURE });
  const cutter = await vision.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: people }, runningMode: 'IMAGE', outputCategoryMask: false, outputConfidenceMasks: true });
  /** [people, skin of the face, hair, other skin], each as many numbers, 0 to 1, as the square has pixels. */
  let cost = 0; // ms the last reading of people took: by far the slowest step, so all the rest is reckoned in it
  const seen = (square) => {
    const began = performance.now();
    const answer = cutter.segment(square), masks = answer.confidenceMasks, [mask] = masks, [room, hair, hand, skin] = masks.slice(0, 4).map((one) => one.getAsFloat32Array().slice()), { width, height } = mask;
    answer.close();
    cost = performance.now() - began;
    if (width !== square.width || height !== square.height) throw new Error(`the people mask is ${width}x${height}, the picture ${square.width}x${square.height}`);
    // The first of its six masks is the room (then hair, body skin, face, clothes, things worn): a guest is all that is not room.
    return [room.map((v) => 1 - v), skin, hair, hand];
  };
  const cutOut = (shot, left, top, side) => { const cut = new OffscreenCanvas(side, side); cut.getContext('2d', { willReadFrequently: true }).drawImage(shot, left, top, side, side, 0, 0, side, side); return cut; };
  /** Where the people are. The model squeezes what it gets into a small square, so a wide photo is read as squares side by side; then each
   *  head once more from close by, for the outline of its hair. */
  const peopleIn = (shot, faces, until) => {
    const { width: w, height: h } = shot, short = Math.min(w, h), squares = starts(h, short, short * 0.85).length * starts(w, short, short * 0.85).length;
    const calls = Math.floor((until - performance.now()) / cost - 0.2 - 1.5 * w * h / 1.6e6); // (a look on a 1680 x 945 photo takes as long as one reading, and a half to be safe)
    if (calls < 1) return {};
    if (calls < squares) { // the whole picture, squeezed, in one
      const small = new OffscreenCanvas(256, 256); small.getContext('2d', { willReadFrequently: true }).drawImage(shot, 0, 0, 256, 256);
      const [person, skin, hair, hand] = seen(small).map((one) => stretched(one, w, h));
      return { person, skin, hair, hand };
    }
    const close = faces.slice().sort((a, b) => wide(b) - wide(a)).slice(0, calls - squares), [person, skin, hair, hand] = [0, 1, 2, 3].map(() => new Float32Array(w * h)), total = new Float32Array(w * h);
    for (const top of starts(h, short, short * 0.85)) for (const left of starts(w, short, short * 0.85)) {
      const near = seen(cutOut(shot, left, top, short));
      for (let y = 0; y < short; y++) for (let x = 0; x < short; x++) {
        const at = (top + y) * w + left + x, trust = 0.02 + Math.min(left ? x : short, top ? y : short, left + short < w ? short - x : short, top + short < h ? short - y : short) / short; // least at the cuts
        person[at] += trust * near[0][y * short + x]; skin[at] += trust * near[1][y * short + x]; hair[at] += trust * near[2][y * short + x]; hand[at] += trust * near[3][y * short + x]; total[at] += trust;
      }
    }
    for (const one of [person, skin, hair, hand]) for (let i = 0; i < one.length; i++) one[i] /= total[i];
    if (short < SMALL) return { person, skin, hair, hand };
    for (const face of close) {
      const size = wide(face), side = Math.round(Math.min(short, 3.2 * size)), left = Math.round(Math.min(w - side, Math.max(0, face[1][0] - side / 2))), top = Math.round(Math.min(h - side, Math.max(0, face[1][1] - side * 0.45)));
      if (side < 32) continue;
      const near = seen(cutOut(shot, left, top, side)), fade = side * 0.15;
      for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
        const inside = Math.min(left ? x : fade, top ? y : fade, left + side < w ? side - 1 - x : fade, top + side < h ? side - 1 - y : fade), at = (top + y) * w + left + x;
        const v = near[0][y * side + x], was = person[at];
        // It may add, and it may clear the haze round hair. What the first reading was sure of stays: close up, a friend behind looks like room.
        const much = v > was ? 1 : Math.hypot(left + x - face[1][0], top + y - face[1][1]) < 1.25 * size ? Math.min(1, Math.max(0, (0.9 - was) / 0.3)) : 0;
        const here = Math.min(1, inside / fade) * (Math.hypot(left + x - face[1][0], top + y - face[1][1]) < 1.25 * size ? 1 : 0);
        person[at] += much * Math.min(1, inside / fade) * (v - was);
        skin[at] += here * (near[1][y * side + x] - skin[at]); hair[at] += here * (near[2][y * side + x] - hair[at]); hand[at] += here * (near[3][y * side + x] - hand[at]);
      }
    }
    return { person, skin, hair, hand };
  };
  const read = (picture, left = 0, top = 0) => finder.detect(picture).faceLandmarks.map((points) => points.map((p) => [left + p.x * picture.width, top + p.y * picture.height]));
  return {
    /** Runs both models once: the first time is the slow one, and it tells how fast this computer is. */
    warm() { const blank = new OffscreenCanvas(256, 256); blank.getContext('2d', { willReadFrequently: true }).fillRect(0, 0, 256, 256); read(blank); seen(blank); seen(blank); },
    find(shot, until = Infinity) {
      const { width: w, height: h } = shot, began = performance.now(), found = read(shot), enough = began + 0.3 * (until - began);
      for (const share of CUTS) {
        const side = Math.round(Math.min(w, h) * share), cut = new OffscreenCanvas(side, side), g = cut.getContext('2d', { willReadFrequently: true });
        for (const top of starts(h, side)) for (const left of starts(w, side)) {
          if (performance.now() > enough) break;
          g.drawImage(shot, left, top, side, side, 0, 0, side, side);
          for (const face of read(cut, left, top)) {
            // A face cut through by the square's own edge is guessed there; the next square has it whole.
            const whole = face.every(([x, y]) => (x > left || !left) && (y > top || !top) && (x < left + side || left + side >= w) && (y < top + side || top + side >= h));
            if (whole && !found.some((one) => same(one, face))) found.push(face);
          }
        }
      }
      // A small face in a wide picture is read roughly (eye lines landed above the eye): each face is read once more, close up.
      const close = found.map((face) => {
        if (performance.now() > began + 0.5 * (until - began)) return face;
        const X = face.map((p) => p[0]), Y = face.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
        const side = 1.8 * Math.max(x1 - x0, y1 - y0), left = (x0 + x1 - side) / 2, top = (y0 + y1 - side) / 2, cut = new OffscreenCanvas(512, 512);
        if (side >= Math.min(w, h)) return face; // it fills the picture: that was close already
        cut.getContext('2d', { willReadFrequently: true }).drawImage(shot, left, top, side, side, 0, 0, 512, 512);
        return read(cut).map((one) => one.map(([x, y]) => [left + x * side / 512, top + y * side / 512])).find((one) => same(one, face)) ?? face;
      });
      return { faces: close, ...peopleIn(shot, close, until) };
    },
    close() { finder.close(); cutter.close(); },
  };
}
