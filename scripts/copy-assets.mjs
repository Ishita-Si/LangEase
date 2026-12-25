// Puts the hand tracker next to the site, so visitors load nothing from other companies.
import { cpSync, copyFileSync, existsSync, mkdirSync } from 'node:fs'
mkdirSync('public/tracker', { recursive: true })
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm'])
  cpSync(`node_modules/@mediapipe/tasks-vision/wasm/${f}`, `public/tracker/${f}`)
if (existsSync('ml/data/hand_landmarker.task'))
  copyFileSync('ml/data/hand_landmarker.task', 'public/tracker/hand_landmarker.task')
