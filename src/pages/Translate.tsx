import { useRef, useState } from 'react'
import { Camera } from '../Camera'
import { MOVING } from '../data/letters'
import { Hold } from '../lib/hold'
import type { Guess } from '../lib/model'
import { canSpeak, speak } from '../lib/speak'
import { Spell } from '../Spell'

const SURE = 0.7

function SignsToText() {
  const [text, setText] = useState('')
  const [seen, setSeen] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const hold = useRef(new Hold())
  const add = (s: string) => setText((t) => t + s)
  const onFrame = (g: Guess[] | null, now: number) => {
    const l = g && g[0].confidence >= SURE ? g[0].letter : null
    const r = hold.current.update(l, now)
    setSeen(l)
    setProgress(r.progress)
    if (r.accepted) add(r.accepted)
  }
  return (
    <div className="two">
      <Camera onFrame={onFrame} />
      <section className="task write">
        <p className="says" role="status">{seen ? `Reading ${seen}` : 'Hold a letter still for a second to add it'}</p>
        <progress max={1} value={progress} aria-label="Hold still" />
        <label>Your text
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value.toUpperCase())} placeholder="Letters appear here" />
        </label>
        <div className="row">
          <button onClick={() => add(' ')}>Space</button>
          <button onClick={() => setText((t) => t.slice(0, -1))} disabled={!text}>Delete</button>
          <button onClick={() => setText('')} disabled={!text}>Clear</button>
          {[...MOVING].map((l) => <button key={l} onClick={() => add(l)}>Add {l}</button>)}
          {canSpeak && <button className="primary" onClick={() => speak(text)} disabled={!text.trim()}>Read aloud</button>}
        </div>
        <p className="note">For a double letter, lower your hand between the two. J and Z move, so add them with the buttons.</p>
      </section>
    </div>
  )
}

function TextToSigns() {
  const [text, setText] = useState('')
  return (
    <section className="write">
      <label>Type a name or word in English
        <input value={text} maxLength={60} autoComplete="off" onChange={(e) => setText(e.target.value)} placeholder="For example, your name" />
      </label>
      {/[a-z]/i.test(text) && <Spell text={text} />}
    </section>
  )
}

export function Translate() {
  const [toText, setToText] = useState(true)
  return (
    <>
      <div className="top">
        <h1>Translate</h1>
        <div className="switch" role="group" aria-label="Direction">
          <button aria-pressed={toText} onClick={() => setToText(true)}>Signs to English</button>
          <button aria-pressed={!toText} onClick={() => setToText(false)}>English to signs</button>
        </div>
      </div>
      {toText ? <SignsToText /> : <TextToSigns />}
      <p className="note">LangEase reads letters, not full ASL sentences. It makes mistakes, so don’t rely on it for medical, legal or emergency conversations. Use a qualified interpreter.</p>
    </>
  )
}
