"use client"

import { useEffect, useRef, useState } from "react"

/**
 * The homepage intro: the CEAZ logo is "assembled" on an oxblood canvas, as if
 * in a design tool. A cursor drags a frame and the plate mark lands in it, the
 * letters C·E·A·Z are set one by one, the tagline sweeps in, then the canvas
 * wipes up to reveal the page. Under 5 seconds in all.
 *
 * Plays once per browsing session, on the homepage only, never with reduced
 * motion, data saver or for automated browsers. While it plays the rest of the
 * page is inert and focus sits on "Skip intro"; Escape, Tab or a click skips it. Whether it plays is decided by the boot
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
const WIPE_FOR = 800
/** Longest wait for the logo to decode before starting, so the whole run stays under 5 seconds. */
/** How long to wait for the logo (preloaded by the boot script). Not ready by then: skip the intro. */
const DECODE_WAIT = 400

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
    // Tell the boot script's no-JavaScript fallback (lib/consent-boot.ts) that this component is in charge now.
    ;(window as Window & { __ceazIntro?: boolean }).__ceazIntro = true

    // While it plays, everything else on the page is inert, so focus can't wander behind the
    // overlay (WCAG 2.4.11). The cookie banner stays reachable.
    // Marked with data-intro-inert, so any finish or cleanup releases every one of them.
    for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
      for (const sib of Array.from(node.parentElement?.children ?? [])) {
        if (sib === node || !(sib instanceof HTMLElement) || sib.inert) continue
        if (sib.matches(".consent-banner") || sib.querySelector(".consent-banner")) continue
        sib.inert = true
        sib.dataset.introInert = ""
      }
    }
    const release = () =>
      document.querySelectorAll<HTMLElement>("[data-intro-inert]").forEach((n) => {
        n.inert = false
        delete n.dataset.introInert
      })
    let alive = true
    el.querySelector<HTMLElement>(".ci-skip")?.focus({ preventScroll: true })

    const finish = () => {
      if (finished) return
      finished = true
      try {
        sessionStorage.setItem(SEEN_KEY, "1")
      } catch {}
      release()
      const hadFocus = el.contains(document.activeElement)
      html.removeAttribute("data-intro")
      setDone(true)
      // Focus was on "Skip intro": hand it to the page rather than losing it.
      if (hadFocus) document.getElementById("main")?.focus({ preventScroll: true })
    }
    const leave = (ms: number) => {
      el.classList.add("is-leaving")
      el.style.setProperty("--ci-wipe", `${ms}ms`)
      timers.push(window.setTimeout(finish, ms))
    }

    let started = false
    const start = () => {
      if (!alive || finished || started) return
      started = true
      el.classList.add("is-playing")
      // The counter is written straight into the page (no React re-render per frame), only when it changes.
      const out = el.querySelector<HTMLElement>(".ci-count")
      const t0 = performance.now()
      let shown = -1
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / (WIPE_AT - 150))
        // Ease-out, so the count slows as the logo settles.
        const n = Math.round(100 * (1 - Math.pow(1 - p, 3)))
        if (n !== shown && out) out.textContent = String((shown = n)).padStart(3, "0")
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      for (const [at, text] of STATUS.slice(1)) timers.push(window.setTimeout(() => setStatus(text), at))
      timers.push(window.setTimeout(() => leave(WIPE_FOR), WIPE_AT))
    }

    // Start once the logo is ready (the boot script preloaded it). If it isn't ready soon, the
    // connection is slow: skip the intro rather than show a canvas with pieces missing.
    const img = new Image()
    img.src = LOGO
    if (img.complete && img.naturalWidth) start()
    else {
      img.decode().then(start, () => finish())
      timers.push(window.setTimeout(() => !started && finish(), DECODE_WAIT))
    }

    const skip = () => {
      if (!finished && !el.classList.contains("is-leaving")) leave(400)
    }
    // Escape skips; so does Tab, since there's nothing else to reach until the page is shown.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") {
        if (e.key === "Tab") e.preventDefault()
        skip()
      }
    }
    el.addEventListener("click", skip)
    window.addEventListener("keydown", onKey)
    // Leaving the page mid-intro (back/forward cache) must not leave the page inert.
    window.addEventListener("pagehide", release)
    // Switched to another tab: no point animating unseen; just show the page.
    const onHidden = () => document.visibilityState === "hidden" && finish()
    document.addEventListener("visibilitychange", onHidden)
    return () => {
      alive = false
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
      release()
      el.removeEventListener("click", skip)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("pagehide", release)
      document.removeEventListener("visibilitychange", onHidden)
    }
  }, [])

  if (done) return null

  return (
    <div ref={root} className="ceaz-intro" role="dialog" aria-modal="true" aria-label="Introduction">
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
        {/* The track is the stage's size, so moving it by % moves the cursor by % of the stage, with transforms only. */}
        <span className="ci-cursor-track">
          <span className="ci-cursor">
            <svg viewBox="0 0 16 20" width="16" height="20" aria-hidden>
              <path d="M1 1l13 10.5-6.2.9 3.6 6.4-2.4 1.2-3.6-6.5L1 17.6z" />
            </svg>
            <span className="ci-cursor-name">CEAZ</span>
          </span>
        </span>
      </div>

      <p className="ci-status" aria-hidden>
        <span className="ci-dot" />
        {status}
      </p>
      <p className="ci-count" aria-hidden>
        000
      </p>
      <button type="button" className="ci-skip">
        Skip intro
      </button>
    </div>
  )
}
