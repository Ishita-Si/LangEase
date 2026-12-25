import { useRef, useState } from 'react'
import { Camera } from '../Camera'
import { CHECKED, TIPS } from '../data/letters'
import { Hold } from '../lib/hold'
import type { Guess } from '../lib/model'

const SURE = 0.6

export function Practice({ start, known, learned }: { start: string; known: string[]; learned: (l: string) => void }) {
  const [target, setTarget] = useState(start)
  const [seen, setSeen] = useState<Guess | null>(null)
  const [progress, setProgress] = useState(0)
  const [won, setWon] = useState(false)
  const [hint, setHint] = useState(true)
  const hold = useRef(new Hold())

  const go = (l: string) => {
    hold.current = new Hold()
    setTarget(l); setWon(false); setProgress(0); setSeen(null)
  }
  const next = () => {
    const rest = CHECKED.filter((l) => l !== target && !known.includes(l))
    const pool = rest.length ? rest : CHECKED.filter((l) => l !== target)
    go(pool[Math.floor(Math.random() * pool.length)])
  }
  const win = () => { setWon(true); learned(target) }
  const onFrame = (g: Guess[] | null, now: number) => {
    if (won) return
    const top = g && g[0].confidence >= SURE ? g[0] : null
    setSeen(top)
    const r = hold.current.update(top?.letter === target ? target : null, now)
    setProgress(r.progress)
    if (r.accepted) win()
  }

  const says = won ? `That’s ${target}. Well done!` : seen && seen.letter !== target ? `That looks more like ${seen.letter}.` : seen ? 'Hold it there…' : 'Waiting for your sign'

  return (
    <>
      <div className="top">
        <h1>Practice</h1>
        <label className="done">{known.length} of {CHECKED.length} letters done
          <progress max={CHECKED.length} value={known.length} />
        </label>
      </div>
      <div className="two signing">
        <section className={won ? 'task won' : 'task'}>
          <div className="stage">
            {hint && <img key={target} src={`letters/${target}.svg`} alt={`Hand forming the letter ${target}`} />}
            <h2 aria-label={`Sign the letter ${target}`}>{target}</h2>
          </div>
          <div className="tip">
            <p className="says" role="status">{says}</p>
            <progress max={1} value={won ? 1 : progress} aria-label="Hold still for a second" />
            {hint && !won && <p>{TIPS[target]}</p>}
            {!won && 'MNSTU'.includes(target) && <p className="note">The camera often misreads M, N, S, T and U. If your hand matches the picture, choose “I got it right”.</p>}
            <div className="row">
              <button className={won ? 'primary' : ''} onClick={next}>{won ? 'Next letter' : 'Skip'}</button>
              <button onClick={() => setHint(!hint)}>{hint ? 'Hide the hint' : 'Show the hint'}</button>
              {!won && <button onClick={win}>I got it right</button>}
            </div>
          </div>
        </section>
        <Camera onFrame={onFrame} />
      </div>
      <h2>Choose a letter</h2>
      <div className="chips" role="group" aria-label="Choose a letter">
        {CHECKED.map((l) => <button key={l} aria-pressed={l === target} aria-label={known.includes(l) ? `${l}, done` : l} className={known.includes(l) ? 'known' : ''} onClick={() => go(l)}>{l}</button>)}
      </div>
    </>
  )
}
