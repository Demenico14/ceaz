"use client"

import { useEffect, useRef, useState } from "react"

/**
 * The homepage intro: the CEAZ logo is "assembled" on an oxblood canvas, as if
 * in a design tool. A cursor drags a frame and the plate mark lands in it, the
 * letters C·E·A·Z are set one by one, the tagline sweeps in, then the canvas
 * wipes up to reveal the page. About 4.75 seconds.
 *
 * Plays once per browsing session, on the homepage only, never with reduced
 * motion or for automated browsers. Whether it plays is decided by the boot
 * script in <head> (lib/consent-boot.ts), which sets <html data-intro> before the
 * first paint; without that attribute (or without JavaScript) this renders hidden.
 *
 * The logo is one image (public/brand/ceaz-logo-white.png, 485×148) shown in
 * clipped layers, so each part animates on its own and the artwork stays exact.
 */

const LOGO = "/brand/ceaz-logo-white.png"
const SEEN_KEY = "ceaz_intro"
/** When the canvas starts to wipe away, and how long the wipe takes (ms). */
const WIPE_AT = 3850
const WIPE_FOR = 900

/** Status chip text over time (ms), like a collaborator's live status. */
const STATUS: [number, string][] = [
  [0, "CEAZ is placing the mark"],
  [1470, "CEAZ is setting the type"],
  [2660, "CEAZ is adding the name"],
  [3570, "Ready"],
]

/**
 * Logo parts as clip insets of the 485×148 artwork (top right bottom left, %),
 * with the frame drawn around each and its size label in artwork pixels.
 */
const LAYERS = {
  mark: "0% 73.8% 0% 0%",
  c: "6.8% 56.3% 21.6% 27.8%",
  e: "6.8% 39.8% 21.6% 45.8%",
  a: "6.8% 18.4% 21.6% 62.3%",
  z: "6.8% 1% 21.6% 83.1%",
  tag: "83.8% 1% 4% 27.8%",
} as const

const FRAMES = [
  { key: "mark", style: { left: "0.4%", top: "3.4%", width: "25%", height: "81%" }, label: "120 × 120" },
  { key: "word", style: { left: "28.2%", top: "11%", width: "70.3%", height: "66%" }, label: "336 × 94" },
  { key: "tag", style: { left: "28.2%", top: "85%", width: "70.3%", height: "9.5%" }, label: "336 × 11" },
] as const

export function SiteIntro() {
  const root = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  const [status, setStatus] = useState(STATUS[0][1])
  const [done, setDone] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    // Not playing this time: the overlay stays display:none (CSS), so there's nothing to do.
    if (!html.hasAttribute("data-intro")) return
    const el = root.current!
    const timers: number[] = []
    let raf = 0
    let finished = false

    const finish = () => {
      if (finished) return
      finished = true
      try {
        sessionStorage.setItem(SEEN_KEY, "1")
      } catch {}
      html.removeAttribute("data-intro")
      setDone(true)
    }
    const leave = (ms: number) => {
      el.classList.add("is-leaving")
      el.style.setProperty("--ci-wipe", `${ms}ms`)
      timers.push(window.setTimeout(finish, ms))
    }

    const start = () => {
      if (finished || el.classList.contains("is-playing")) return
      el.classList.add("is-playing")
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / (WIPE_AT - 150))
        // Ease-out, so the count slows as the logo settles.
        setCount(Math.round(100 * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      for (const [at, text] of STATUS.slice(1)) timers.push(window.setTimeout(() => setStatus(text), at))
      timers.push(window.setTimeout(() => leave(WIPE_FOR), WIPE_AT))
    }

    // Start once the logo has decoded, so its parts don't arrive late; never wait more than 700ms.
    const img = new Image()
    img.src = LOGO
    img.decode().then(start, start)
    timers.push(window.setTimeout(start, 700))

    const skip = () => {
      if (!finished && !el.classList.contains("is-leaving")) leave(400)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip()
    el.addEventListener("click", skip)
    window.addEventListener("keydown", onKey)
    return () => {
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
      el.removeEventListener("click", skip)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  if (done) return null

  return (
    <div ref={root} className="ceaz-intro">
      <div className="ci-stage" aria-hidden>
        {(Object.keys(LAYERS) as (keyof typeof LAYERS)[]).map((k) => (
          // eslint-disable-next-line @next/next/no-img-element -- one small PNG, clipped into layers
          <img key={k} src={LOGO} alt="" draggable={false} className={`ci-layer ci-${k}`} style={{ clipPath: `inset(${LAYERS[k]})` }} />
        ))}
        {FRAMES.map((f) => (
          <span key={f.key} className={`ci-frame ci-frame-${f.key}`} style={f.style}>
            <i className="ci-handle" style={{ left: 0, top: 0 }} />
            <i className="ci-handle" style={{ right: 0, top: 0 }} />
            <i className="ci-handle" style={{ left: 0, bottom: 0 }} />
            <i className="ci-handle" style={{ right: 0, bottom: 0 }} />
            <span className="ci-size">{f.label}</span>
          </span>
        ))}
        <span className="ci-cursor">
          <svg viewBox="0 0 16 20" width="16" height="20" aria-hidden>
            <path d="M1 1l13 10.5-6.2.9 3.6 6.4-2.4 1.2-3.6-6.5L1 17.6z" />
          </svg>
          <span className="ci-cursor-name">CEAZ</span>
        </span>
      </div>

      <p className="ci-status" aria-hidden>
        <span className="ci-dot" />
        {status}
      </p>
      <p className="ci-count" aria-hidden>
        {String(count).padStart(3, "0")}
      </p>
      <button type="button" className="ci-skip">
        Skip intro
      </button>
    </div>
  )
}
