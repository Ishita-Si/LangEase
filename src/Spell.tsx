import { TIPS } from './data/letters'

/** Shows English text as fingerspelled hands. */
export function Spell({ text }: { text: string }) {
  const words = text.toUpperCase().split(/\s+/).map((w) => [...w].filter((c) => c in TIPS)).filter((w) => w.length)
  return (
    <div className="spell" role="img" aria-label={`${text} in fingerspelling`}>
      {words.map((w, i) => (
        <div key={i}>
          {w.map((l, k) => <figure key={`${k}${l}`}><img src={`letters/${l}.svg`} alt="" /><figcaption>{l}</figcaption></figure>)}
        </div>
      ))}
    </div>
  )
}
