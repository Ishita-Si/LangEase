import { useState } from 'react'
import { CHECKED } from '../data/letters'
import { Spell } from '../Spell'

export function Home({ known }: { known: string[] }) {
  const [name, setName] = useState('')
  return (
    <>
      <section className="hero">
        <div>
          <h1>Say your name with your hands</h1>
          <p>Learn the American Sign Language alphabet, practice it with your camera, and turn signed letters into English. Free, with no account.</p>
          <label>Your name
            <input value={name} maxLength={14} autoComplete="off" onChange={(e) => setName(e.target.value)} placeholder="Type it here" />
          </label>
        </div>
        <Spell text={/[a-z]/i.test(name) ? name : 'hello'} />
      </section>
      <div className="paths">
        <a href="#learn"><h2>Learn</h2><p>See how each letter is made, and how 16 everyday signs work.</p></a>
        <a href="#practice"><h2>Practice</h2><p>{known.length ? `${known.length} of ${CHECKED.length} letters done. Keep going.` : 'Sign to your camera and find out if you got it right.'}</p></a>
        <a href="#translate"><h2>Translate</h2><p>Spell a word by hand and read it in English, or the other way round.</p></a>
      </div>
      <p className="note">Your camera video, photos and files never leave your device.</p>
    </>
  )
}
