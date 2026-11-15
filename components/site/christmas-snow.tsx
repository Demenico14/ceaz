"use client"

import { useEffect, useRef, useState } from "react"

/**
 * A small Christmas easter egg: on 24 and 25 December (Harare time) a light
 * snowfall drifts down the screen for five seconds, once per visit, then
 * melts away. It never blocks clicks, is hidden from screen readers, and is
 * skipped for anyone who has asked their device to reduce motion.
 *
 * To preview it on any day while developing, add ?snow=1 to the address.
 */
const DURATION = 5000
const FADE = 1200
const SEEN_KEY = "ceaz-snow-seen"

function isChristmas(now = new Date()) {
  const [month, day] = now
    .toLocaleDateString("en-GB", { timeZone: "Africa/Harare", month: "numeric", day: "numeric" })
    .split("/")
    .reverse()
    .map(Number)
  return month === 12 && (day === 24 || day === 25)
}

function shouldSnow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  const preview = process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).has("snow")
  if (preview) return true
  if (!isChristmas()) return false
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false
    sessionStorage.setItem(SEEN_KEY, "1")
  } catch {
    // Storage blocked: snow anyway; it is only five seconds.
  }
  return true
}

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number }

export function ChristmasSnow() {
  const [on, setOn] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)

  // Decide after the page has settled, so it never competes with loading.
  useEffect(() => {
    const t = setTimeout(() => shouldSnow() && setOn(true), 900)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!on) return
    const el = canvas.current
    const ctx = el?.getContext("2d")
    if (!el || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      el.width = window.innerWidth * dpr
      el.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize)

    const w = () => window.innerWidth
    const h = () => window.innerHeight
    // Fewer flakes on small screens: subtle, not a blizzard.
    const count = Math.round(Math.min(90, Math.max(35, w() / 18)))
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * w(),
      // Spread over the whole screen from the start: five seconds is too short to wait for flakes to arrive.
      y: Math.random() * h() * 1.15 - h() * 0.15,
      r: 1.2 + Math.random() * 2.6,
      speed: 40 + Math.random() * 60,
      drift: 10 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.65 + Math.random() * 0.35,
    }))

    const start = performance.now()
    let last = start
    let frame = 0
    const tick = (now: number) => {
      const t = now - start
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Fade in for half a second, fade out over the last moment.
      const fade = Math.min(1, t / 500, Math.max(0, (DURATION - t) / FADE))
      ctx.clearRect(0, 0, w(), h())
      for (const f of flakes) {
        f.y += f.speed * dt
        f.phase += dt * 1.4
        const x = f.x + Math.sin(f.phase) * f.drift
        ctx.beginPath()
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        // White with a soft grey edge, so flakes show on white pages as well as photos.
        ctx.fillStyle = `rgba(255,255,255,${f.alpha * fade})`
        ctx.shadowColor = `rgba(60,70,90,${0.35 * fade})`
        ctx.shadowBlur = 3
        ctx.fill()
      }
      if (t < DURATION) frame = requestAnimationFrame(tick)
      else setOn(false)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
    }
  }, [on])

  if (!on) return null
  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[100] h-full w-full" />
}
