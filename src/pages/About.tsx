import results from '../../ml/results.json'

const pct = (n: number) => `${Math.round(n * 100)}%`

export function About() {
  const sure = results['at_confidence_0.7']
  return (
    <article>
      <h1>About LangEase</h1>
      <p className="lead">LangEase is a free way to start learning the American Sign Language (ASL) alphabet.</p>
      <h2>Your privacy</h2>
      <p>Your camera, and any photos or videos you add, are read inside your browser. Nothing is stored or sent. Your progress is saved only on this device.</p>
      <h2>How well does it read letters?</h2>
      <p>On {results.scored_photos} photos from a separate collection it never learned from, it named the right letter {pct(results.separate_dataset_accuracy)} of the time once a hand was found. When it was confident, it was right {pct(sure.accuracy)} of the time. Most of those photos show similar hands, so your results may differ.</p>
      <p>It reads 24 letters. It often confuses M, N, S, T and U, and it can’t read J and Z because they move.</p>
      <h2>What it can’t do</h2>
      <p>ASL is a full language with its own grammar, and it uses the face and body as well as the hands. LangEase doesn’t translate ASL sentences and doesn’t replace a teacher or interpreter. If you can, learn from Deaf teachers.</p>
      <h2>Credits</h2>
      <ul>
        <li>Letter drawings: wpclipart.com, public domain, through Wikimedia Commons</li>
        <li>Training data: <a href="https://huggingface.co/datasets/sid220/asl-now-fingerspelling">ASLNow! fingerspelling</a>, MIT license</li>
        <li>Test photos: <a href="https://huggingface.co/datasets/EitanG98/asl_letters_zip">ASL letters</a>, Unlicense</li>
        <li>Heading font: Bricolage Grotesque, SIL Open Font License</li>
        <li>Hand tracking: Google MediaPipe, Apache 2.0 license</li>
      </ul>
    </article>
  )
}
