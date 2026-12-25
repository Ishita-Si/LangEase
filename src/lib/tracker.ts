import type { HandLandmarker } from '@mediapipe/tasks-vision'
import type { Model } from './model'

let loading: Promise<{ tracker: HandLandmarker; model: Model }> | null = null

/** Loads the hand tracker (about 20 MB, once) only when someone uses the camera or adds a file. */
export async function loadTracker(runningMode: 'IMAGE' | 'VIDEO') {
  loading ??= (async () => {
    const [{ FilesetResolver, HandLandmarker }, model] = await Promise.all([
      import('@mediapipe/tasks-vision'),
      import('../model/letters.json'),
    ])
    const base = new URL('tracker', document.baseURI).href
    const files = await FilesetResolver.forVisionTasks(base)
    const tracker = await HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${base}/hand_landmarker.task` },
      runningMode,
      numHands: 1,
    })
    return { tracker, model: model.default as Model }
  })()
  loading.catch(() => (loading = null)) // let the visitor try again
  const ready = await loading
  await ready.tracker.setOptions({ runningMode })
  return ready
}
