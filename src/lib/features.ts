export type Point = { x: number; y: number }

/** Hand points in pixels -> model input. Must match ml/features.py exactly. */
export function features(pts: Point[]): number[] {
  const p = pts.map((q) => ({ x: q.x - pts[0].x, y: q.y - pts[0].y }))
  const reach = Math.max(...p.map((q) => Math.hypot(q.x, q.y)), 1e-6)
  const palm = Math.max(Math.hypot(p[9].x, p[9].y), 1e-6)
  const out = p.flatMap((q) => [q.x / reach, q.y / reach])
  for (let i = 0; i < 21; i++)
    for (let j = i + 1; j < 21; j++) out.push(Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y) / palm / 2)
  return out
}
