// plug/src/sources/hand-worker.ts
var scope = self;
var ours = scope.fetch.bind(self);
var sameSite = (input) => new URL(input instanceof Request ? input.url : input, scope.location.href).origin === scope.location.origin;
scope.fetch = (input, init) => sameSite(input) ? ours(input, init) : Promise.reject(new TypeError("Only this site can be asked from here"));
for (const name of ["XMLHttpRequest", "WebSocket", "EventSource", "WebTransport"]) Reflect.deleteProperty(self, name);
var recognizer;
var last = 0;
var delegate = "CPU";
var make;
var sawHand = false;
var spare;
var checked = 0;
var CHECK_MS = 2e3;
var reads = 0;
var raced = false;
var WARM = 2;
var SLOW_CARD_MS = 200;
function hasCard() {
  try {
    const gl = new OffscreenCanvas(1, 1).getContext("webgl2");
    if (!gl) return false;
    const names = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}
async function load(hands, cpu) {
  const file = (name) => new URL(name, import.meta.url).href;
  const vision = await import(file("vision_bundle.mjs")), files = await vision.FilesetResolver.forVisionTasks(file("wasm"), true);
  files.wasmBinaryPath = files.wasmBinaryPath.replace(".wasm", "-20261027UTC.wasm");
  let made = 0;
  make = (use) => vision.HandLandmarker.createFromOptions({ ...files, wasmLoaderPath: `${files.wasmLoaderPath}?${++made}` }, {
    baseOptions: { modelAssetPath: file("hand_landmarker.task"), delegate: use },
    runningMode: "VIDEO",
    numHands: hands,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    canvas: new OffscreenCanvas(1, 1)
  });
  delegate = !cpu && hasCard() ? "GPU" : "CPU";
  try {
    recognizer = await make(delegate);
  } catch (error) {
    if (delegate === "CPU") throw error;
    recognizer = await make(delegate = "CPU");
  }
  return { loaded: true, delegate };
}
function takeOver(next) {
  recognizer = next;
  delegate = "CPU";
  spare = void 0;
  return next;
}
async function read(picture, t) {
  try {
    if (!recognizer || !make) throw new Error("not loaded");
    const at = last = Math.max(t, last + 1);
    let found;
    const began = performance.now();
    try {
      found = recognizer.detectForVideo(picture, at);
    } catch (error) {
      if (delegate === "CPU") throw error;
      found = takeOver(spare ?? await make("CPU")).detectForVideo(picture, at);
    }
    if (found.landmarks.length) {
      sawHand = true;
      spare = void 0;
    } else if (delegate === "GPU" && !sawHand && at - checked >= CHECK_MS) {
      checked = at;
      spare ??= await make("CPU");
      const other = spare.detectForVideo(picture, at);
      if (other.landmarks.length) {
        takeOver(spare);
        found = other;
      }
    }
    const took = performance.now() - began;
    if (delegate === "GPU" && ++reads > WARM && !raced && took > SLOW_CARD_MS) {
      raced = true;
      spare ??= await make("CPU");
      spare.detectForVideo(picture, at + 1);
      const from = performance.now();
      spare.detectForVideo(picture, last = at + 2);
      if (performance.now() - from < took / 1.5) takeOver(spare);
    }
    const { landmarks, worldLandmarks, handedness } = found;
    return { landmarks, worldLandmarks, handedness, gestures: [], delegate };
  } finally {
    picture.close();
  }
}
scope.onmessage = async ({ data }) => {
  try {
    scope.postMessage("picture" in data ? await read(data.picture, data.t) : await load(data.hands, data.cpu === true));
  } catch (error) {
    scope.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
