import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ALPHABET } from '../src/data/letters.ts'
import { Hold } from '../src/lib/hold.ts'
import { guess } from '../src/lib/model.ts'

const json = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))

test('website model agrees with the Python training code', () => {
  const model = json('../src/model/letters.json')
  const cases = json('./model-cases.json')
  assert.ok(cases.length > 10)
  for (const c of cases) assert.equal(guess(model, c.points.map(([x, y]: number[]) => ({ x, y })))[0].letter, c.letter)
})

const run = (frames: [string | null, number][]) => {
  const h = new Hold()
  return frames.map(([l, t]) => h.update(l, t).accepted).filter(Boolean).join('')
}
const held = (l: string | null, from: number, to: number) =>
  Array.from({ length: (to - from) / 50 }, (_, i) => [l, from + i * 50] as [string | null, number])

test('a letter is accepted once while it is held', () => assert.equal(run(held('A', 0, 5000)), 'A'))
test('a quick flash is ignored', () => assert.equal(run([...held('A', 0, 500), ...held(null, 500, 2000)]), ''))
test('a short wobble does not restart the hold', () =>
  assert.equal(run([...held('A', 0, 500), ['S', 500], ...held('A', 550, 1100)]), 'A'))
test('lowering the hand allows a double letter', () =>
  assert.equal(run([...held('L', 0, 1200), ...held(null, 1200, 1700), ...held('L', 1700, 3000)]), 'LL'))

test('a shorter hold can be set for recorded video', () => {
  const h = new Hold(500)
  assert.equal(Array.from({ length: 7 }, (_, i) => h.update('A', i * 100).accepted).filter(Boolean).join(''), 'A')
})

test('every letter has a drawing', () => {
  for (const l of ALPHABET)
    assert.match(readFileSync(new URL(`../public/letters/${l}.svg`, import.meta.url), 'utf8'), /<svg/, l)
})
