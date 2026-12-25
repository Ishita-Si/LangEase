/** How to form each letter, seen with your palm facing the other person unless stated. */
export const TIPS: Record<string, string> = {
  A: 'Make a fist. Rest your thumb against the side of your index finger.',
  B: 'Hold four fingers straight up and together. Fold your thumb across your palm.',
  C: 'Curve your fingers and thumb into a C shape.',
  D: 'Point your index finger up. Touch your thumb to the other fingertips to make a circle.',
  E: 'Curl all your fingertips down towards your thumb, which is tucked across your palm.',
  F: 'Touch your index fingertip to your thumb. Spread the other three fingers up.',
  G: 'Point your index finger sideways with your thumb parallel to it.',
  H: 'Point your index and middle fingers sideways, held together.',
  I: 'Make a fist and raise your little finger.',
  J: 'Start with the letter I, then draw a J in the air with your little finger.',
  K: 'Raise your index and middle fingers in a V and place your thumb between them.',
  L: 'Point your index finger up and your thumb out to make an L.',
  M: 'Tuck your thumb under your first three fingers.',
  N: 'Tuck your thumb under your first two fingers.',
  O: 'Bring all your fingertips to your thumb to make a round O.',
  P: 'Make the letter K, then tip your hand so it points down.',
  Q: 'Make the letter G, then tip your hand so it points down.',
  R: 'Raise your index and middle fingers and cross them.',
  S: 'Make a fist with your thumb across the front of your fingers.',
  T: 'Make a fist with your thumb tucked between your index and middle fingers.',
  U: 'Hold your index and middle fingers straight up, close together.',
  V: 'Hold your index and middle fingers up and spread them into a V.',
  W: 'Hold your first three fingers up and spread them.',
  X: 'Make a fist, then raise your index finger bent like a hook.',
  Y: 'Stretch out your thumb and little finger. Fold the other three.',
  Z: 'Point your index finger and draw a Z in the air.',
}
export const ALPHABET = Object.keys(TIPS)
/** J and Z are movements, which one camera frame cannot confirm. */
export const MOVING = 'JZ'
export const CHECKED = ALPHABET.filter((l) => !MOVING.includes(l))

/** Everyday signs, described in words. Each links to a video dictionary. */
export const SIGNS: [word: string, how: string][] = [
  ['Hello', 'Put your flat hand near your forehead, then move it outwards like a small salute.'],
  ['Thank you', 'Touch your fingertips to your chin, then move your flat hand forward and down.'],
  ['Please', 'Rub your flat palm in a circle on your chest.'],
  ['Sorry', 'Make a fist (letter A) and rub it in a circle on your chest.'],
  ['Yes', 'Make a fist and nod it up and down, like a nodding head.'],
  ['No', 'Snap your index and middle fingers down onto your thumb.'],
  ['Help', 'Rest a thumbs-up fist on your other flat palm and lift both together.'],
  ['More', 'Pinch the fingertips of each hand together, then tap both hands against each other.'],
  ['Eat', 'Pinch your fingertips to your thumb and tap them to your mouth.'],
  ['Drink', 'Curve your hand as if holding a cup and tip it to your mouth.'],
  ['Water', 'Make the letter W and tap your index finger on your chin twice.'],
  ['Stop', 'Bring the edge of one flat hand down sharply onto your other palm.'],
  ['Mother', 'Spread your hand and tap your thumb on your chin.'],
  ['Father', 'Spread your hand and tap your thumb on your forehead.'],
  ['Friend', 'Hook your index fingers together, then swap which one is on top.'],
  ['I love you', 'Raise your thumb, index finger and little finger. Fold the other two.'],
]
export const videoLink = (word: string) => `https://www.signingsavvy.com/search/${encodeURIComponent(word.toLowerCase())}`
