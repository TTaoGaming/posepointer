// The hand tracker, off the page's thread. Pictures come in, points and the time taken go out.
// One file for every use: the page's own tracker, the second one for one hand, and the graphics chip.
// The tracker's own code sends usage figures to Google once a minute. Every page refuses that by its Content-Security-Policy, but a worker
// file has no such rule, so here only this site's own files can be asked for. Check: site/nothing-sent.check.mjs.
const fromHere = to => new URL(to?.url ?? to, self.location.href).origin === self.location.origin
const ours = self.fetch.bind(self)
self.fetch = (input, init) => fromHere(input) ? ours(input, init) : Promise.reject(new TypeError('Only this site can be asked from here'))
const opens = XMLHttpRequest.prototype.open
XMLHttpRequest.prototype.open = function (how, to, ...rest) {
  if (!fromHere(to)) throw new TypeError('Only this site can be asked from here')
  return opens.call(this, how, to, ...rest)
}
let task, last = 0
const run = picture => {
  last = Math.max(performance.now(), last + 1)
  return task.recognizeForVideo ? task.recognizeForVideo(picture, last) : task.detectForVideo(picture, last)
}
async function load({bundle, wasm, kind, settings}) {
  // Without this, a browser with no graphics here could quietly track on the processor and look like a result.
  if (settings.baseOptions.delegate === 'GPU' && !new OffscreenCanvas(1, 1).getContext('webgl2')) throw new Error('no graphics in a worker here')
  const vision = await import(bundle)
  const files = await vision.FilesetResolver.forVisionTasks(wasm, true)
  files.wasmBinaryPath = files.wasmBinaryPath.replace('.wasm', '-20261027UTC.wasm')
  const Type = kind === 'gesture' ? vision.GestureRecognizer : vision.HandLandmarker
  task = await Type.createFromOptions(files, {...settings, canvas: new OffscreenCanvas(1, 1)})
  // One reading of an empty picture: a browser that cannot do it here says so now, not under the person's hand.
  const blank = new OffscreenCanvas(64, 64)
  blank.getContext('2d').fillRect(0, 0, 64, 64)
  run(blank)
  return {loaded: true}
}
function read({picture}) {
  try {
    const start = performance.now()
    const {landmarks, worldLandmarks, handedness, handednesses, gestures} = run(picture)
    return {ms: performance.now() - start, result: {landmarks, worldLandmarks, handedness, handednesses, gestures}}
  } finally { picture.close() }
}
self.onmessage = async ({data}) => {
  try { self.postMessage(data.picture ? read(data) : await load(data)) }
  catch (error) { self.postMessage({error: String(error?.message ?? error)}) }
}
