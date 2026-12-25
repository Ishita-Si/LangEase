import { drawHand } from './draw'
import { Hold } from './hold'
import { guess, type Guess } from './model'
import { loadTracker } from './tracker'

export const SURE = 0.7
const MAX_SIDE = 960
const STEP = 0.1 // seconds between the video frames we read
const VIDEO_HOLD_MS = 500 // recorded signing is often quicker than live practice
export const MAX_SECONDS = 120

export class Unreadable extends Error {}

export type Result = { letters: string; hand: boolean; best: Guess[]; cut: boolean }
type Progress = (done: number, letters: string) => void

type Reader = Awaited<ReturnType<typeof loadTracker>>

function fit(c: HTMLCanvasElement, w: number, h: number) {
  const s = Math.min(1, MAX_SIDE / Math.max(w, h))
  c.width = Math.round(w * s)
  c.height = Math.round(h * s)
}

/** Reads the picture now on the canvas, then draws the hand on top of it. */
function read({ tracker, model }: Reader, c: HTMLCanvasElement): Guess[] | null {
  const found = tracker.detect(c).landmarks[0]
  if (!found) return null
  const pts = found.map((p) => ({ x: p.x * c.width, y: p.y * c.height }))
  drawHand(c.getContext('2d')!, pts)
  return guess(model, pts)
}

async function readImage(file: File, c: HTMLCanvasElement): Promise<Result> {
  const img = await createImageBitmap(file).catch(() => { throw new Unreadable() })
  fit(c, img.width, img.height)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  img.close()
  const g = read(await loadTracker('IMAGE'), c)
  return { letters: g && g[0].confidence >= SURE ? g[0].letter : '', hand: !!g, best: g ?? [], cut: false }
}

const event = (v: HTMLVideoElement, name: string, act: () => void) =>
  new Promise<void>((ok, fail) => {
    const bad = () => fail(new Unreadable())
    v.addEventListener(name, () => { v.removeEventListener('error', bad); ok() }, { once: true })
    v.addEventListener('error', bad, { once: true })
    act()
  })

async function readVideo(file: File, c: HTMLCanvasElement, stopped: () => boolean, progress: Progress): Promise<Result> {
  const v = document.createElement('video')
  const url = URL.createObjectURL(file)
  try {
    v.muted = v.playsInline = true
    v.preload = 'auto'
    await event(v, 'loadeddata', () => { v.src = url })
    if (!v.videoWidth) throw new Unreadable() // sound only
    // Clips recorded in a browser do not state their length until you jump to the end.
    if (!Number.isFinite(v.duration)) await event(v, 'seeked', () => { v.currentTime = 1e7 })
    const length = Number.isFinite(v.duration) ? v.duration : v.currentTime
    const end = Math.min(length, MAX_SECONDS)
    fit(c, v.videoWidth, v.videoHeight)
    const reader = await loadTracker('IMAGE')
    const g = c.getContext('2d')!
    const hold = new Hold(VIDEO_HOLD_MS)
    const out: Result = { letters: '', hand: false, best: [], cut: length > MAX_SECONDS }
    for (let t = 0; t < end && !stopped(); t += STEP) {
      if (v.currentTime !== t) await event(v, 'seeked', () => { v.currentTime = t })
      g.drawImage(v, 0, 0, c.width, c.height)
      const seen = read(reader, c)
      out.hand ||= !!seen
      const r = hold.update(seen && seen[0].confidence >= SURE ? seen[0].letter : null, t * 1000)
      if (r.accepted) out.letters += r.accepted
      progress(t / end, out.letters)
    }
    return out
  } finally {
    v.removeAttribute('src')
    URL.revokeObjectURL(url)
  }
}

let queue: Promise<unknown> = Promise.resolve()

/** Reads one photo or video on this device. Files wait their turn, so the tab stays responsive. */
export function readFile(file: File, c: HTMLCanvasElement, stopped: () => boolean, progress: Progress): Promise<Result | null> {
  const turn = queue.then(() => {
    if (stopped()) return null
    if (file.type.startsWith('image/')) return readImage(file, c)
    if (file.type.startsWith('video/')) return readVideo(file, c, stopped, progress)
    throw new Unreadable()
  })
  queue = turn.catch(() => {})
  return turn
}
