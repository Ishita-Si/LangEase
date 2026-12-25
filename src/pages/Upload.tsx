import { useEffect, useRef, useState } from 'react'
import { MAX_SECONDS, readFile, SURE, Unreadable, type Result } from '../lib/files'
import { canSpeak, speak } from '../lib/speak'

export type Picked = { id: number; file: File }

function say(r: Result, video: boolean) {
  if (!r.hand) return 'No hand found. Try a brighter picture with the whole hand in view.'
  if (video) return r.letters ? `Reads ${r.letters}` : 'No clear letter found. Hold each letter still for about a second.'
  const [a, b] = r.best
  return a.confidence >= SURE ? `Looks like ${a.letter}` : `Not sure. It could be ${a.letter} or ${b.letter}.`
}

function Item({ file, onLetters }: { file: File; onLetters: (letters: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const report = useRef(onLetters)
  report.current = onLetters
  const [done, setDone] = useState(0)
  const [message, setMessage] = useState('')
  const [bad, setBad] = useState(false)
  const video = file.type.startsWith('video/')

  useEffect(() => {
    let stopped = false
    readFile(file, canvas.current!, () => stopped, (part, letters) => {
      if (stopped) return
      setDone(part)
      report.current(letters)
    }).then((r) => {
      if (stopped || !r) return
      report.current(r.letters)
      setMessage(say(r, video) + (r.cut ? ` Only the first ${MAX_SECONDS / 60} minutes were read.` : ''))
    }).catch((e) => {
      if (stopped) return
      setBad(true)
      setMessage(e instanceof Unreadable
        ? 'This file can’t be opened here. Try a JPG, PNG, MP4 or WebM file.'
        : 'The hand tracker could not load. Check your connection, then add the file again.')
    })
    return () => { stopped = true }
  }, [file])

  return (
    <li>
      <canvas ref={canvas} width={320} height={240} aria-hidden="true" />
      <div>
        <p className="name">{file.name}</p>
        {message ? <p className={bad ? 'error' : 'says'}>{message}</p> : <><p>Reading…</p><progress max={1} value={video ? done : undefined} aria-label={`Reading ${file.name}`} /></>}
      </div>
    </li>
  )
}

type Props = { picked: Picked[]; choose: () => void; add: (files: Iterable<File>) => void; clear: () => void }

export function Upload({ picked, choose, add, clear }: Props) {
  const [letters, setLetters] = useState<Record<number, string>>({})
  const [over, setOver] = useState(false)
  const text = picked.map((p) => letters[p.id] ?? '').join('')
  return (
    <>
      <div className="top">
        <h1>Upload photos or videos</h1>
        {picked.length > 0 && <button onClick={clear}>Clear all</button>}
      </div>
      <div
        className={over ? 'drop over' : 'drop'}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
      >
        <button className="primary" onClick={choose}>{picked.length ? 'Add more files' : 'Choose files'}</button>
        <p>Or drop them here. Files are read on this device and never sent anywhere.</p>
      </div>
      {picked.length > 0 && (
        <>
          <section className="result" aria-live="polite">
            <div>
              <h2>In English</h2>
              <p className="word">{text || '…'}</p>
            </div>
            {canSpeak && <button className="primary" disabled={!text} onClick={() => speak(text)}>Read aloud</button>}
          </section>
          <ul className="files">
            {picked.map((p) => <Item key={p.id} file={p.file} onLetters={(l) => setLetters((all) => (all[p.id] === l ? all : { ...all, [p.id]: l }))} />)}
          </ul>
        </>
      )}
      <p className="note">Show one hand, making one letter per photo. Several photos are read in order, so four photos can spell a word. In a video, hold each letter still for about a second. J and Z can’t be read, because they move.</p>
    </>
  )
}
