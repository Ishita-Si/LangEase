import { useEffect, useRef, useState } from 'react'
import { drawHand } from './lib/draw'
import { guess, type Guess } from './lib/model'
import { loadTracker } from './lib/tracker'

type Props = { onFrame: (guesses: Guess[] | null, now: number) => void }

function explain(e: unknown) {
  const name = e instanceof DOMException ? e.name : ''
  if (name === 'NotAllowedError') return 'Camera access is blocked. Allow it in your browser’s address bar, then try again.'
  if (name === 'NotFoundError') return 'No camera was found on this device.'
  if (name === 'NotReadableError') return 'Another app is using your camera. Close it, then try again.'
  if (!navigator.mediaDevices) return 'This browser cannot use the camera here. Open the site over https in a recent browser.'
  return 'The hand tracker could not load. Check your connection, then try again.'
}

/** Camera view with the tracked hand drawn on top. Reports letter guesses for every new frame. */
export function Camera({ onFrame }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const report = useRef(onFrame)
  report.current = onFrame
  const [state, setState] = useState<'off' | 'loading' | 'on'>('off')
  const [error, setError] = useState('')
  const [hand, setHand] = useState(false)

  useEffect(() => {
    if (state === 'off') return
    let stopped = false
    let frame = 0
    let stream: MediaStream | undefined
    const run = async () => {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } })
      const { tracker, model } = await loadTracker('VIDEO')
      const v = video.current
      const c = canvas.current
      if (stopped || !v || !c) return stream.getTracks().forEach((t) => t.stop())
      v.srcObject = stream
      await v.play()
      if (stopped) return
      const g = c.getContext('2d')!
      setState('on')
      let last = -1
      const tick = () => {
        if (stopped) return
        frame = requestAnimationFrame(tick)
        if (v.currentTime === last || !v.videoWidth) return
        last = v.currentTime
        const now = performance.now()
        const found = tracker.detectForVideo(v, now).landmarks[0]
        const w = (c.width = v.videoWidth)
        const h = (c.height = v.videoHeight)
        setHand(!!found)
        if (!found) return report.current(null, now)
        const pts = found.map((p) => ({ x: p.x * w, y: p.y * h }))
        drawHand(g, pts)
        report.current(guess(model, pts), now)
      }
      tick()
    }
    run().catch((e) => {
      if (stopped) return
      setError(explain(e))
      setState('off')
    })
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((t) => t.stop())
      report.current(null, performance.now())
    }
    // Only turning the camera on or off restarts it, not the change from loading to on.
  }, [state === 'off'])

  return (
    <div className="camera">
      <div className="view">
        <video ref={video} muted playsInline hidden={state !== 'on'} />
        <canvas ref={canvas} hidden={state !== 'on'} />
        {state !== 'on' && (
          <div className="cover">
            {state === 'loading' ? (
              <p role="status">Getting the hand tracker ready. The first time takes a little longer.</p>
            ) : (
              <>
                <button className="primary" onClick={() => { setError(''); setState('loading') }}>Turn on camera</button>
                <p>Your video stays on this device. Nothing is recorded or sent.</p>
              </>
            )}
          </div>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {state === 'on' && (
        <div className="below">
          <span>{hand ? 'Hand found' : 'Show one hand to the camera'}</span>
          <button className="link" onClick={() => setState('off')}>Turn off camera</button>
        </div>
      )}
    </div>
  )
}
