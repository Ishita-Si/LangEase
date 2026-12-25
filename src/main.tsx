import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CHECKED } from './data/letters'
import { About } from './pages/About'
import { Home } from './pages/Home'
import { Learn } from './pages/Learn'
import { Practice } from './pages/Practice'
import { Translate } from './pages/Translate'
import { Upload, type Picked } from './pages/Upload'
import '@fontsource-variable/bricolage-grotesque/wght.css'
import './style.css'

const PAGES = ['home', 'learn', 'practice', 'upload', 'translate', 'about'] as const
type Page = (typeof PAGES)[number]
const current = (): Page => PAGES.find((p) => location.hash === `#${p}`) ?? 'home'

function savedLetters(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem('langease.known') ?? '[]')
    return Array.isArray(v) ? CHECKED.filter((l) => v.includes(l)) : []
  } catch {
    return [] // storage blocked or damaged: start fresh
  }
}

function App() {
  const [page, setPage] = useState(current)
  const [known, setKnown] = useState(savedLetters)
  const [start, setStart] = useState('A')
  const [picked, setPicked] = useState<Picked[]>([])
  const picker = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const add = (files: Iterable<File>) => {
    const more = [...files].map((file) => ({ id: nextId.current++, file }))
    setPicked((all) => [...all, ...more])
  }
  const link = (p: Page) => <a key={p} href={`#${p}`} aria-current={p === page ? 'page' : undefined}>{p[0].toUpperCase() + p.slice(1)}</a>
  useEffect(() => {
    const f = () => { setPage(current()); scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => {
    try { localStorage.setItem('langease.known', JSON.stringify(known)) } catch { /* progress is then kept for this visit only */ }
  }, [known])
  return (
    <>
      <header>
        <a className="brand" href="#home" aria-label="LangEase home">LangEase</a>
        <a className="home" href="#home" aria-label="Home" aria-current={page === 'home' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 4l8 7.5M6 10v10h4.5v-6h3v6H18V10" /></svg>
        </a>
        <nav aria-label="Main">
          {link('home')}
          {link('learn')}
          {link('practice')}
          <button className="upload" aria-current={page === 'upload' ? 'page' : undefined} onClick={() => { location.hash = 'upload'; picker.current?.click() }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M6.5 9.5 12 4l5.5 5.5M4 16v4h16v-4" /></svg>
            Upload
          </button>
          {link('translate')}
          {link('about')}
        </nav>
      </header>
      <input ref={picker} type="file" accept="image/*,video/*" multiple hidden aria-label="Photos or videos of signed letters"
        onChange={(e) => { add(e.target.files ?? []); e.target.value = '' }} />
      <main>
        {page === 'home' && <Home known={known} />}
        {page === 'learn' && <Learn known={known} practice={(l) => { setStart(l); location.hash = 'practice' }} />}
        {page === 'practice' && <Practice start={start} known={known} learned={(l) => setKnown((k) => (k.includes(l) ? k : [...k, l]))} />}
        {page === 'upload' && <Upload picked={picked} choose={() => picker.current?.click()} add={add} clear={() => setPicked([])} />}
        {page === 'translate' && <Translate />}
        {page === 'about' && <About />}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
