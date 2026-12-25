export const canSpeak = 'speechSynthesis' in window

export function speak(text: string) {
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.toLowerCase())
  u.lang = 'en-US'
  speechSynthesis.speak(u)
}
