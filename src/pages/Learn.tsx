import { useState } from 'react'
import { ALPHABET, MOVING, SIGNS, TIPS, videoLink } from '../data/letters'

export function Learn({ known, practice }: { known: string[]; practice: (l: string) => void }) {
  const [signs, setSigns] = useState(false)
  const [open, setOpen] = useState('A')
  const at = ALPHABET.indexOf(open)
  return (
    <>
      <div className="top">
        <h1>Learn</h1>
        <div className="switch" role="group" aria-label="What to learn">
          <button aria-pressed={!signs} onClick={() => setSigns(false)}>Alphabet</button>
          <button aria-pressed={signs} onClick={() => setSigns(true)}>Everyday signs</button>
        </div>
      </div>
      {signs ? (
        <>
          <p className="lead">Read how each sign works, then watch a real signer. Facial expression matters too, and signs vary by region.</p>
          <dl className="signs">
            {SIGNS.map(([w, how]) => (
              <div key={w}>
                <dt>{w}</dt>
                <dd>{how}</dd>
                <dd><a href={videoLink(w)} target="_blank" rel="noreferrer" aria-label={`Watch ${w} on Signing Savvy`}>Watch a signer</a></dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <div className="study">
          <section className="poster" aria-live="polite">
            <div className="stage"><img key={open} src={`letters/${open}.svg`} alt={`Hand forming the letter ${open}`} /><span aria-hidden="true">{open}</span></div>
            <div className="tip">
              <h2>Letter {open}</h2>
              <p>{TIPS[open]}</p>
              {MOVING.includes(open) && <p className="note">This letter moves, so the camera can’t check it yet.</p>}
              <div className="row">
                <button onClick={() => setOpen(ALPHABET[at - 1])} disabled={at === 0}>Previous</button>
                <button onClick={() => setOpen(ALPHABET[at + 1])} disabled={at === 25}>Next</button>
                {!MOVING.includes(open) && <button className="primary" onClick={() => practice(open)}>Practice {open}</button>}
              </div>
            </div>
          </section>
          <div className="grid" role="group" aria-label="Letters">
            {ALPHABET.map((l) => (
              <button key={l} aria-pressed={l === open} className={known.includes(l) ? 'known' : ''} onClick={() => setOpen(l)}>
                <img src={`letters/${l}.svg`} alt="" />
                <span>{l}{known.includes(l) && <span aria-label="practiced"> ✓</span>}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
