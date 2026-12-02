import { useEffect, useMemo, useRef, useState } from 'react'
import { LYRICS, WATERMARK, AUDIO } from './lyrics.js'
import { buildTokens, countChars, tokensToHtml } from './codify.js'
import './styles.css'

/* Gaya kamera per baris (dipakai bergiliran).
   rx = condong, ry = menoleh, rz = miring (roll), z = zoom,
   px/py = geser kamera (pecahan dari lebar/tinggi layar). */
const SHOTS = [
  { rx: 12, ry: -10, rz: -6, z: 1.05, px: 0, py: 0 },
  { rx: 16, ry: 9, rz: 6, z: 1.3, px: -0.03, py: 0.01 },
  { rx: 9, ry: -6, rz: -13, z: 0.85, px: 0.03, py: -0.01 },
  { rx: 20, ry: 13, rz: 9, z: 1.2, px: -0.02, py: 0.02 },
  { rx: 8, ry: -15, rz: -3, z: 1.4, px: 0.02, py: 0 },
  { rx: 14, ry: 5, rz: 11, z: 0.95, px: 0, py: -0.02 },
]
const SMOOTH_TIME = 0.85 // makin besar = gerak kamera makin lembut
const BLUR_MAX = 2.5 // batas motion blur (px)
// Safari/iPhone kurang andal dengan filter SVG pada elemen HTML -> pakai blur CSS biasa
const UA = typeof navigator !== 'undefined' ? navigator.userAgent : ''
const USE_CSS_BLUR = /iP(hone|ad|od)/.test(UA) || /^((?!chrome|android).)*safari/i.test(UA)

/* Peredam kritis (critically damped spring): gerak halus tanpa memantul */
function smoothDamp(cur, target, vel, smoothTime, dt) {
  const omega = 2 / smoothTime
  const x = omega * dt
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  const change = cur - target
  const temp = (vel + omega * change) * dt
  return [target + (change + temp) * e, (vel - omega * temp) * e]
}

export default function App() {
  const [started, setStarted] = useState(false)
  const stageRef = useRef(null)
  const camRef = useRef(null)
  const worldRef = useRef(null)
  const bandRef = useRef(null)
  const audioRef = useRef(null)
  const blurRef = useRef(null)
  const lineRefs = useRef([])

  const lines = useMemo(
    () =>
      LYRICS.map((l, i) => {
        const tk = buildTokens(l.text, i, i === LYRICS.length - 1)
        return { t: l.t, tk, n: countChars(tk) }
      }),
    [],
  )

  useEffect(() => {
    const stage = stageRef.current
    const cam = camRef.current
    const world = worldRef.current
    const band = bandRef.current
    const audio = audioRef.current
    const blur = blurRef.current
    const els = lineRefs.current

    let W = 0, H = 0, FS = 0, LH = 0, portrait = false
    const measure = () => {
      const r = stage.getBoundingClientRect()
      W = r.width
      H = r.height
      portrait = H > W // layar HP tegak
      FS = portrait ? W * 0.085 : Math.min(W * 0.055, H * 0.11) // ukuran huruf mengikuti layar
      LH = FS * 1.5
      stage.style.setProperty('--fs', FS + 'px')
      band.style.height = LH * 1.1 + 'px'
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)

    const c = { rx: 12, ry: -10, rz: -6, z: 1.05, px: 0, py: 0 }
    const v = { rx: 0, ry: 0, rz: 0, z: 0, px: 0, py: 0 }
    const st = lines.map(() => ({ last: '', x: 0 }))
    let pos = -1
    let prev = performance.now()
    let raf

    const frame = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000) || 0.016
      prev = now
      const t = audio.currentTime
      let act = -1
      for (let i = 0; i < lines.length; i++) if (t >= lines[i].t) act = i
      pos += (act - pos) * (1 - Math.exp(-dt * 7))

      /* ---- kamera ---- */
      const sh = SHOTS[Math.max(0, act) % SHOTS.length]
      for (const k in c) [c[k], v[k]] = smoothDamp(c[k], sh[k], v[k], SMOOTH_TIME, dt)
      const pulse = act >= 0 ? Math.exp(-(t - lines[act].t) * 2.2) * 0.05 : 0
      world.style.transform =
        `translate(${c.px * W}px,${c.py * H}px) ` +
        `rotateX(${c.rx + Math.sin(t * 0.5) * 1.5}deg) rotateY(${(c.ry + Math.sin(t * 0.31) * 3) * (portrait ? 0.6 : 1)}deg) ` +
        `rotateZ(${c.rz + Math.sin(t * 0.23) * 1.2}deg) scale(${(c.z + pulse) * (portrait ? 0.8 : 1)})`

      /* ---- motion blur: makin cepat kamera bergerak, makin berkas ---- */
      const bx = Math.min(BLUR_MAX, 0.09 * Math.abs(v.ry) + 0.07 * Math.abs(v.rz) + 0.003 * Math.abs(v.px * W))
      const by = Math.min(BLUR_MAX, 0.09 * Math.abs(v.rx) + 0.05 * Math.abs(v.rz) + 3.2 * Math.abs(v.z) + 0.003 * Math.abs(v.py * H))
      blur.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`)
      cam.style.filter = bx + by < 0.2 ? 'none' : USE_CSS_BLUR ? `blur(${((bx + by) / 2).toFixed(2)}px)` : 'url(#mb)'

      /* ---- baris kode ---- */
      const baseY = H * 0.58
      band.style.top = baseY - LH * 0.05 + 'px'
      lines.forEach((l, i) => {
        const el = els[i]
        if (!el) return
        const d = pos - i
        if (i > act || d > 3.4) { el.style.display = 'none'; return }
        el.style.display = 'block'
        el.style.fontSize = FS + 'px'
        let n = l.n
        if (i === act) {
          const nx = i + 1 < lines.length ? lines[i + 1].t : t + 9
          const dur = Math.max(0.45, Math.min(l.n * 0.06, nx - l.t - 0.2))
          n = Math.floor(Math.min(1, (t - l.t) / dur) * l.n)
        }
        const key = n + (i === act ? 'a' : '')
        if (st[i].last !== key) { el.innerHTML = tokensToHtml(l.tk, n, i === act); st[i].last = key }
        el.classList.toggle('on', i === act)
        const ind = (i % 5) * FS * (portrait ? 0.45 : 0.9) // bertingkat ke kanan
        const tx = W * (portrait ? 0.06 : 0.08) + ind - Math.max(0, el.offsetWidth + ind - (W * (portrait ? 0.82 : 0.8)) / Math.max(1, c.z * (portrait ? 0.8 : 1)))
        st[i].x += (tx - st[i].x) * (1 - Math.exp(-dt * 12))
        const y = baseY - Math.max(0, d) * LH + (d < 0 ? -d * LH : 0)
        el.style.transform = `translate3d(${st[i].x}px,${y}px,${-Math.max(0, d) * 40}px)`
        el.style.opacity = Math.max(0, 1 - Math.max(0, d) * 0.28)
        el.style.filter = `blur(${Math.min(6, Math.max(0, d) * 1.5)}px)`
      })
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const toggle = () => (audio.paused ? audio.play() : audio.pause())
    const onKey = (e) => {
      if (e.code === 'Space') { e.preventDefault(); toggle() }
      else if (e.key === 'r' || e.key === 'R') { audio.currentTime = 0; audio.play() }
      else if (e.key === 'f' || e.key === 'F') {
        document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.()
      }
    }
    addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      removeEventListener('keydown', onKey)
    }
  }, [lines])

  const start = () => {
    const a = audioRef.current
    a.currentTime = 0
    a.play()
    setStarted(true)
  }

  return (
    <div
      className="stage"
      ref={stageRef}
      onClick={() => {
        const a = audioRef.current
        if (started) a.paused ? a.play() : a.pause() // ketuk layar = jeda/lanjut
      }}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="mb" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur ref={blurRef} stdDeviation="0 0" />
        </filter>
      </svg>

      <div className="wm">{WATERMARK}</div>

      <div className="cam" ref={camRef}>
        <div className="world" ref={worldRef}>
          <div className="band" ref={bandRef} />
          {lines.map((_, i) => (
            <div key={i} className="ln" ref={(el) => (lineRefs.current[i] = el)} />
          ))}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={import.meta.env.BASE_URL + AUDIO}
        preload="auto"
        onEnded={() => setStarted(false)}
      />

      {!started && (
        <div className="start">
          <button onClick={start}>▶ PLAY</button>
          <small>Ketuk layar / Spasi: jeda · R: ulang · F: layar penuh</small>
        </div>
      )}
    </div>
  )
}