import { features, type Point } from './features'

export type Model = { letters: string; layers: { w: number[][]; b: number[] }[] }
export type Guess = { letter: string; confidence: number }

/** Runs the small network from ml/train.py. Best guess first. */
export function guess(model: Model, pts: Point[]): Guess[] {
  let v = features(pts)
  model.layers.forEach(({ w, b }, n) => {
    v = w.map((row, i) => row.reduce((s, x, k) => s + x * v[k], b[i]))
    if (n < model.layers.length - 1) v = v.map((x) => Math.max(0, x))
  })
  const top = Math.max(...v)
  const e = v.map((x) => Math.exp(x - top))
  const sum = e.reduce((a, x) => a + x, 0)
  return e
    .map((x, i) => ({ letter: model.letters[i], confidence: x / sum }))
    .sort((a, b) => b.confidence - a.confidence)
}
