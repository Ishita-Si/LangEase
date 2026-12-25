export const HOLD_MS = 900
const DROPOUT_MS = 250

/**
 * Accepts a letter once it has been held steadily, and only once until the hand changes.
 * Short wobbles in recognition do not restart the timer.
 */
export class Hold {
  private letter: string | null = null
  private since = 0
  private seen = 0
  private done = false

  constructor(private readonly holdMs = HOLD_MS) {}

  /** progress is 0..1. accepted is set only at the moment a letter is confirmed. */
  update(letter: string | null, now: number): { progress: number; accepted: string | null } {
    if (letter !== null && letter === this.letter) this.seen = now
    else if (this.letter === null || now - this.seen > DROPOUT_MS) {
      this.letter = letter
      this.since = this.seen = now
      this.done = false
    }
    if (this.letter === null) return { progress: 0, accepted: null }
    const progress = Math.min(1, (this.seen - this.since) / this.holdMs)
    if (progress < 1 || this.done) return { progress, accepted: null }
    this.done = true
    return { progress, accepted: this.letter }
  }
}
