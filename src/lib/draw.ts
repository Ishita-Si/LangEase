import type { Point } from './features'

const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]]

/** Draws the tracked hand. Lines scale with the picture so they stay visible on large photos. */
export function drawHand(g: CanvasRenderingContext2D, pts: Point[]) {
  const unit = g.canvas.width / 640
  g.lineWidth = 4 * unit
  g.lineCap = 'round'
  g.strokeStyle = '#ffc145'
  g.fillStyle = '#ffffff'
  g.beginPath()
  for (const [a, b] of BONES) {
    g.moveTo(pts[a].x, pts[a].y)
    g.lineTo(pts[b].x, pts[b].y)
  }
  g.stroke()
  for (const p of pts) {
    g.beginPath()
    g.arc(p.x, p.y, 5 * unit, 0, 7)
    g.fill()
  }
}
