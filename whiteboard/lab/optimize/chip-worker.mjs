// The graphics-chip tracker on trial, beside the page. Pictures come in, points and the time taken go out.
let task, last = 0
async function load({bundle, wasm, kind, settings}) {
  // Without this, a browser with no graphics here could quietly track on the processor and look like a result.
  if (!new OffscreenCanvas(1, 1).getContext('webgl2')) throw new Error('no graphics in a worker here')
  const vision = await import(bundle)
  const files = await vision.FilesetResolver.forVisionTasks(wasm, true)
  files.wasmBinaryPath = files.wasmBinaryPath.replace('.wasm', '-20261027UTC.wasm')
  const Type = kind === 'gesture' ? vision.GestureRecognizer : vision.HandLandmarker
  task = await Type.createFromOptions(files, {...settings, canvas: new OffscreenCanvas(1, 1)})
  return {loaded: true}
}
function read({picture}) {
  try {
    const start = performance.now()
    last = Math.max(start, last + 1)
    const result = task.recognizeForVideo ? task.recognizeForVideo(picture, last) : task.detectForVideo(picture, last)
    return {ms: performance.now() - start, result: {landmarks: result.landmarks}}
  } finally { picture.close() }
}
onmessage = async ({data}) => {
  try { postMessage(data.picture ? read(data) : await load(data)) }
  catch (error) { postMessage({error: String(error?.message ?? error)}) }
}
