'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

import { m } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  CHIP,
  EASE_OUT,
  INTEGRATIONS,
  MONO_LOGO,
  MONO_LOGOS,
  ORBIT,
  TIMING,
  useMediaQuery,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-71/data'
import type { LogoType } from '@/components/shadcn-studio/blocks/hero-section-71/data'

const RING_SIZE = Math.max(...ORBIT.rings) * 2

// The rings' endless turn holds while the field carries data-paused
const ARC =
  'origin-center animate-[relay-orbit_var(--relay-lap)_linear_infinite] [stroke-opacity:var(--relay-arc-opacity)] [transform-box:view-box] in-data-paused:[animation-play-state:paused] motion-reduce:animate-none'

const ORBIT_MASK =
  '[mask-image:linear-gradient(to_bottom,transparent_0,transparent_calc(var(--relay-nav-space)_-_12px),#000_calc(var(--relay-nav-space)_+_90px),#000_66%,transparent_88%)]'

/**
 * Server and browser disagree in the last digits of Math.cos/sin, which
 * breaks hydration; two decimals is far below a pixel.
 */
const round = (value: number) => Math.round(value * 100) / 100

const OrbitRings = () => {
  const center = RING_SIZE / 2

  return (
    <svg
      viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
      className='absolute inset-0 size-full overflow-visible'
      fill='none'
      aria-hidden
    >
      {ORBIT.rings.map(radius => (
        <circle
          key={radius}
          cx={center}
          cy={center}
          r={radius}
          style={{ stroke: 'var(--relay-ring)' }}
          strokeWidth={1}
          vectorEffect='non-scaling-stroke'
        />
      ))}

      {ORBIT.arcs.map(arc => {
        const radius = ORBIT.rings[arc.ring]
        const circumference = 2 * Math.PI * radius
        const dash = (arc.length / 360) * circumference

        return (
          <g
            key={`${arc.ring}-${arc.start}`}
            className={ARC}
            style={{ '--relay-lap': `${arc.seconds}s` } as CSSProperties}
          >
            {/* The dash is drawn from 3 o'clock; rotating the circle sets
                where the arc starts before the lap begins. */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              stroke='url(#relay-arc-fade)'
              strokeWidth={1.25}
              strokeLinecap='round'
              strokeDasharray={`${round(dash)} ${round(circumference)}`}
              transform={`rotate(${arc.start} ${center} ${center})`}
              vectorEffect='non-scaling-stroke'
            />
          </g>
        )
      })}

      <defs>
        <linearGradient id='relay-arc-fade' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' style={{ stopColor: 'var(--primary)' }} />
          <stop offset='100%' style={{ stopColor: '#8c6eff' }} />
        </linearGradient>
      </defs>
    </svg>
  )
}

type BoxType = { left: number; top: number; right: number; bottom: number }

type GeometryType = { width: number; cx: number; cy: number; avoid: BoxType[] }

// Re-read on resize, once fonts load and after the entrance, since each of those moves the boxes
const useAnchor = () => {
  const [geometry, setGeometry] = useState<GeometryType | null>(null)

  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const host = ref.current?.parentElement

    if (!host) return

    let isDisposed = false

    const measure = () => {
      if (isDisposed) return

      const box = host.getBoundingClientRect()
      const anchor = host.querySelector('[data-signal-anchor]')?.getBoundingClientRect()

      if (!anchor) return

      const avoid = [...host.querySelectorAll('[data-orbit-avoid]')].map(node => {
        const rect = node.getBoundingClientRect()

        return {
          left: rect.left - box.left,
          top: rect.top - box.top,
          right: rect.right - box.left,
          bottom: rect.bottom - box.top
        }
      })

      setGeometry({ width: box.width, cx: anchor.left - box.left, cy: anchor.top - box.top, avoid })
    }

    const observer = new ResizeObserver(measure)
    const settled = window.setTimeout(measure, 1800)

    measure()
    observer.observe(host)
    document.fonts?.ready.then(measure)

    return () => {
      isDisposed = true
      window.clearTimeout(settled)
      observer.disconnect()
    }
  }, [])

  return [ref, geometry] as const
}

type ChipType = { key: string; ring: number; angle: number; logo: LogoType }

const smooth = (value: number) => {
  const t = Math.min(Math.max(value, 0), 1)

  return t * t * (3 - 2 * t)
}

// Alternate rings shift half a slot. Stepping logos by 3 along a ring and 1 between rings keeps neighbours different
// with 10 logos
const CHIPS: ChipType[] = ORBIT.logos.rings.flatMap((ring, ringIndex) => {
  const step = 360 / ORBIT.logos.perRing
  const offset = ringIndex % 2 ? step / 2 : 0

  return Array.from({ length: ORBIT.logos.perRing }, (_, slot) => ({
    key: `${ring}-${slot}`,
    ring,
    angle: slot * step + offset,
    logo: INTEGRATIONS[(slot * 3 + ringIndex) % INTEGRATIONS.length].logo
  }))
})

// 0 inside an avoid box and its clearance, easing to 1 just outside it
const clearOf = (x: number, y: number, avoid: BoxType[]) => {
  let fade = 1

  for (const box of avoid) {
    const dx = Math.max(box.left - x, 0, x - box.right)
    const dy = Math.max(box.top - y, 0, y - box.bottom)

    fade = Math.min(fade, smooth((Math.hypot(dx, dy) - ORBIT.logos.clearance) / 36))
  }

  return fade
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * Entrance timing, ms: rings arrive inner to outer, and within a ring the
 * chips appear in a wave that sweeps round it.
 */
const INTRO = { ringDelay: 140, sweep: 520, duration: 1000 }

const INTRO_END =
  (ORBIT.logos.rings.length - 1) * INTRO.ringDelay + INTRO.sweep + INTRO.duration + TIMING.stageDelay * 1000

/**
 * The field turns by writing straight to the DOM each frame, from one loop for the orbit's life.
 * Fresh measurements are read from a ref rather than restarting the loop, which would snap every
 * chip back to its first position; the centre eases to a new point instead of jumping there.
 */
const useOrbitMotion = (geometry: GeometryType | null, scale: number, isActive: boolean) => {
  const chips = useRef(new Map<string, HTMLDivElement>())
  const latest = useRef({ geometry, scale })

  const isReducedMotion = useReducedMotion()

  const isReady = geometry !== null

  /**
   * With reduced motion nothing turns and the loop stops after one frame,
   * so a new measurement redraws instead — there's no turn to lose.
   */
  const redraw = isReducedMotion ? geometry : null

  useEffect(() => {
    latest.current = { geometry, scale }
  }, [geometry, scale])

  useEffect(() => {
    if (!isReady || !isActive) return

    const host = chips.current.values().next().value?.parentElement
    const direction = ORBIT.logos.clockwise ? 1 : -1
    const speed = ORBIT.logos.lapSeconds > 0 ? 360 / ORBIT.logos.lapSeconds : 0
    const start = performance.now()
    const center = { x: latest.current.geometry?.cx ?? 0, y: latest.current.geometry?.cy ?? 0 }

    let frame = 0
    let isVisible = true
    let isSettled = false

    const place = (now: number) => {
      const { geometry: current, scale: currentScale } = latest.current

      if (!current) return

      center.x += (current.cx - center.x) * 0.12
      center.y += (current.cy - center.y) * 0.12

      const elapsed = now - start
      const turn = isReducedMotion ? 0 : (elapsed / 1000) * speed * direction
      const isIntroDone = isReducedMotion || elapsed > INTRO_END

      CHIPS.forEach((chip, index) => {
        const node = chips.current.get(chip.key)

        if (!node) return

        // 0 → 1 as the chip arrives
        const slot = index % ORBIT.logos.perRing

        const delay =
          TIMING.stageDelay * 1000 +
          ORBIT.logos.rings.indexOf(chip.ring) * INTRO.ringDelay +
          (slot / ORBIT.logos.perRing) * INTRO.sweep

        const arrive = isIntroDone ? 1 : easeOut(Math.min(Math.max((elapsed - delay) / INTRO.duration, 0), 1))

        const radians = ((chip.angle + turn) * Math.PI) / 180
        const radius = ORBIT.rings[chip.ring] * currentScale * (0.84 + 0.16 * arrive)
        const x = center.x + Math.cos(radians) * radius
        const y = center.y + Math.sin(radians) * radius

        node.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${0.55 + 0.45 * arrive})`
        node.style.opacity = String(clearOf(x, y, current.avoid) * arrive)

        if (!isSettled) node.style.filter = arrive < 1 ? `blur(${(1 - arrive) * 6}px)` : ''
      })

      if (isIntroDone) isSettled = true
    }

    const loop = (now: number) => {
      place(now)
      frame = isVisible && !document.hidden ? requestAnimationFrame(loop) : 0
    }

    /**
     * Keeps running while the intro plays even if the field doesn't turn,
     * so the chips still arrive.
     */
    const resume = () => {
      if (!frame && isVisible && !document.hidden && (!isReducedMotion || !isSettled))
        frame = requestAnimationFrame(loop)
    }

    const onScreen = host
      ? new IntersectionObserver(([entry]) => {
          isVisible = entry.isIntersecting
          resume()
        })
      : null

    place(performance.now())
    if (host) onScreen?.observe(host)
    document.addEventListener('visibilitychange', resume)
    resume()

    return () => {
      cancelAnimationFrame(frame)
      onScreen?.disconnect()
      document.removeEventListener('visibilitychange', resume)
    }
  }, [isReady, isActive, isReducedMotion, redraw])

  return chips
}

// Matches Tailwind's sm and lg: the phone-only logo row uses sm:hidden, so both must read the viewport
const PHONE = '(max-width: 639.98px)'
const TABLET = '(max-width: 1023.98px)'

const OrbitField = () => {
  const [ref, geometry] = useAnchor()
  const isPhone = useMediaQuery(PHONE)
  const isTablet = useMediaQuery(TABLET)

  const scale = geometry ? Math.max(ORBIT.minScale, Math.min(1, geometry.width / 1360)) : 1
  const size = isTablet ? ORBIT.chip - 6 : ORBIT.chip

  const chips = useOrbitMotion(geometry, scale, !isPhone)

  useEffect(() => {
    const root = ref.current

    if (!root) return

    let isVisible = true

    const sync = () => root.toggleAttribute('data-paused', !isVisible || document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      sync()
    })

    observer.observe(root)
    document.addEventListener('visibilitychange', sync)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [ref])

  return (
    <div ref={ref} aria-hidden className='pointer-events-none absolute inset-0 -z-5'>
      {geometry && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: TIMING.stageDelay, ease: EASE_OUT }}
          className={cn('absolute inset-0', ORBIT_MASK)}
        >
          <div
            className='absolute size-(--relay-ring-size) [transform:translate(-50%,-50%)_scale(var(--relay-ring-scale,1))]'
            style={
              {
                left: geometry.cx,
                top: geometry.cy,
                '--relay-ring-size': `${RING_SIZE}px`,
                '--relay-ring-scale': scale
              } as CSSProperties
            }
          >
            <OrbitRings />
          </div>

          {/* The orbit motion writes each chip's position, size, blur and fade */}
          {!isPhone && (
            <div className='absolute inset-0'>
              {CHIPS.map(chip => (
                <div
                  key={chip.key}
                  ref={node => {
                    if (node) chips.current.set(chip.key, node)
                    else chips.current.delete(chip.key)
                  }}
                  className='absolute top-0 left-0 opacity-0 will-change-transform'
                >
                  <div
                    className={cn('flex items-center justify-center rounded-full', CHIP)}
                    style={{ width: size, height: size }}
                  >
                    <chip.logo
                      width={22}
                      height={22}
                      className={cn('size-1/2', MONO_LOGOS.has(chip.logo) && MONO_LOGO)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </m.div>
      )}
    </div>
  )
}

export default OrbitField
