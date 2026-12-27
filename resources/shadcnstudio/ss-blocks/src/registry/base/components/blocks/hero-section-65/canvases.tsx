'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { useTheme } from 'next-themes'

import { HEART } from '@/components/shadcn-studio/blocks/hero-section-65/data'

const gauss = (phase: number, mean: number, spread: number) => Math.exp(-((phase - mean) ** 2) / (2 * spread * spread))

const ecg = (phase: number) =>
  0.08 * gauss(phase, 0.12, 0.025) -
  0.12 * gauss(phase, 0.215, 0.008) +
  gauss(phase, 0.235, 0.01) -
  0.25 * gauss(phase, 0.255, 0.009) +
  0.2 * gauss(phase, 0.42, 0.04)

const STEPS = 28

const toRgb = (hex: string) => {
  const value = parseInt(hex.slice(1), 16)

  return `${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}`
}

class HeartMonitor {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null
  private width = 0
  private height = 0
  private baseline = 0
  private samples = new Float32Array(0)
  private written = new Uint8Array(0)
  private isStill = false
  private head = 0
  private phase = 0
  private bpm: number = HEART.rest
  private effort = 0
  private amplitude = 1
  private last = 0
  private frame = 0
  private running = false
  private baseStyles: string[] = []
  private accentStyles: string[] = []
  private glowStyle = ''
  private ink: string = HEART.ink
  private accentSolid = '#c8713d'
  private onBpm: (bpm: number) => void
  private reported = 0
  private sinceReport = 0

  constructor(canvas: HTMLCanvasElement, onBpm: (bpm: number) => void) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.onBpm = onBpm
    this.setColor(this.accentSolid)
  }

  resize = (width: number, height: number, baseline: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (Math.round(width) !== this.samples.length) {
      this.samples = new Float32Array(Math.max(1, Math.round(width)))
      this.written = new Uint8Array(this.samples.length)
      this.head = 0

      if (this.isStill) this.prefill()
    }

    this.width = width
    this.height = height
    this.baseline = baseline
    this.draw()
  }

  setInk = (hex: string) => {
    this.ink = hex
    this.setColor(this.accentSolid)
  }

  setColor = (hex: string) => {
    const base = toRgb(this.ink)
    const accent = toRgb(hex)

    this.accentSolid = hex
    this.baseStyles = Array.from(
      { length: STEPS },
      (_, step) => `rgba(${base}, ${(0.46 * (1 - step / STEPS)).toFixed(3)})`
    )
    this.accentStyles = Array.from({ length: STEPS }, (_, step) => `rgba(${accent}, ${(1 - step / STEPS).toFixed(3)})`)
    this.glowStyle = `rgba(${accent}, 0.28)`

    if (!this.running) this.draw()
  }

  push = (distance: number) => {
    this.effort = Math.min(1, this.effort + Math.min(0.05, distance / HEART.effortPerPixel))
  }

  kick = () => {
    this.effort = Math.max(this.effort, HEART.kick)
  }

  start = () => {
    if (this.running) return

    this.running = true
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  stop = () => {
    this.running = false
    cancelAnimationFrame(this.frame)
  }

  setStill = (isStill: boolean) => {
    this.isStill = isStill

    if (isStill) {
      this.prefill()
      this.draw()
    }
  }

  private prefill = () => {
    const pixelsPerBeat = this.samples.length / HEART.sweep / (HEART.rest / 60)

    for (let x = 0; x < this.samples.length; x++) this.samples[x] = ecg((x / pixelsPerBeat) % 1)

    this.written.fill(1)
  }

  private tick = (now: number) => {
    if (!this.running) return

    const dt = Math.min((now - this.last) / 1000, 1 / 20)

    this.last = now

    this.effort *= Math.exp(-dt * HEART.recovery)
    this.bpm += (HEART.rest + this.effort * (HEART.max - HEART.rest) - this.bpm) * Math.min(1, dt * 1.6)
    this.amplitude = 1 + this.effort * 0.55

    const width = this.samples.length
    const speed = width / HEART.sweep
    const steps = Math.max(1, Math.round(speed * dt))
    const phasePerPixel = (this.bpm / 60) * (dt / steps)

    for (let step = 0; step < steps; step++) {
      this.phase = (this.phase + phasePerPixel) % 1

      this.head = (this.head + 1) % width
      this.samples[this.head] = ecg(this.phase) * this.amplitude
      this.written[this.head] = 1
    }

    this.sinceReport += dt

    if (this.sinceReport > 0.3) {
      this.sinceReport = 0

      const rounded = Math.round(this.bpm)

      if (rounded !== this.reported) {
        this.reported = rounded
        this.onBpm(rounded)
      }
    }

    this.draw()
    this.frame = requestAnimationFrame(this.tick)
  }

  private draw = () => {
    const ctx = this.ctx

    if (!ctx || !this.width) return

    const width = this.samples.length
    const scale = this.height * HEART.height

    ctx.clearRect(0, 0, this.width, this.height)

    const chunk = Math.max(8, Math.ceil(width / STEPS))

    ctx.lineWidth = 1.6
    ctx.lineJoin = 'round'

    for (let index = 0; index < STEPS; index++) {
      const end = this.head - index * chunk
      const start = end - chunk

      ctx.strokeStyle = index < 3 ? this.accentStyles[index * 6] : this.baseStyles[index]
      ctx.beginPath()

      let isPenDown = false

      for (let x = end; x >= start - 1; x--) {
        const wrapped = (x + width) % width

        if (index === STEPS - 1 && x < start + 18) break

        if (!this.written[wrapped]) {
          isPenDown = false
          continue
        }

        const y = this.baseline - this.samples[wrapped] * scale
        const screenX = (wrapped / width) * this.width

        if (!isPenDown || wrapped === width - 1) ctx.moveTo(screenX, y)
        else ctx.lineTo(screenX, y)

        isPenDown = true
      }

      ctx.stroke()
    }

    const headX = (this.head / width) * this.width
    const headY = this.baseline - this.samples[this.head] * scale

    ctx.fillStyle = this.glowStyle
    ctx.beginPath()
    ctx.arc(headX, headY, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = this.accentSolid
    ctx.beginPath()
    ctx.arc(headX, headY, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }
}

const POOL = 280
const PER_MOVE = 6
const MIN_MOVE = 0.6

class PowderDust {
  private ctx: CanvasRenderingContext2D | null
  private x = new Float32Array(POOL)
  private y = new Float32Array(POOL)
  private vx = new Float32Array(POOL)
  private vy = new Float32Array(POOL)
  private size = new Float32Array(POOL)
  private life = new Float32Array(POOL)
  private decay = new Float32Array(POOL)
  private next = 0
  private alive = 0
  private frame = 0
  private width = 0
  private height = 0
  private color = '#c8713d'
  private canvas: HTMLCanvasElement
  private last = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
  }

  resize = (width: number, height: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    this.width = width
    this.height = height
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  setColor = (color: string) => {
    this.color = color
  }

  emit = (x: number, y: number, dx: number, dy: number) => {
    const speed = Math.hypot(dx, dy)

    if (speed < MIN_MOVE) return

    const count = Math.min(PER_MOVE, Math.ceil(speed / 5))

    for (let n = 0; n < count; n++) {
      const i = this.next
      const angle = Math.random() * Math.PI * 2
      const push = 0.2 + Math.random() * 0.9

      if (this.life[i] <= 0) this.alive++

      this.x[i] = x + (Math.random() - 0.5) * 8
      this.y[i] = y + (Math.random() - 0.5) * 8
      this.vx[i] = Math.cos(angle) * push + dx * 0.04
      this.vy[i] = Math.sin(angle) * push + dy * 0.04 - 0.2
      this.size[i] = 0.8 + Math.random() * 2.2
      this.life[i] = 1
      this.decay[i] = 0.5 + Math.random() * 0.7
      this.next = (i + 1) % POOL
    }

    if (!this.frame) {
      this.last = performance.now()
      this.frame = requestAnimationFrame(this.tick)
    }
  }

  private tick = (now: number) => {
    const ctx = this.ctx
    const dt = Math.min(0.05, (now - this.last) / 1000)
    const step = dt * 60
    const drag = Math.pow(0.96, step)

    this.last = now

    if (!ctx) return

    ctx.clearRect(0, 0, this.width, this.height)
    ctx.fillStyle = this.color

    for (let i = 0; i < POOL; i++) {
      if (this.life[i] <= 0) continue

      this.x[i] += this.vx[i] * step
      this.y[i] += this.vy[i] * step
      this.vx[i] *= drag
      this.vy[i] = this.vy[i] * drag + 0.035 * step
      this.life[i] -= this.decay[i] * dt

      if (this.life[i] <= 0) {
        this.alive--
        continue
      }

      ctx.globalAlpha = this.life[i] * 0.7
      ctx.beginPath()
      ctx.arc(this.x[i], this.y[i], this.size[i] * (1.4 - this.life[i] * 0.4), 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.globalAlpha = 1
    this.frame = this.alive > 0 ? requestAnimationFrame(this.tick) : 0
  }

  stop = () => {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.alive = 0
    this.life.fill(0)
    this.ctx?.clearRect(0, 0, this.width, this.height)
  }
}

type EcgCanvasProps = {
  color: string
  active: boolean
  reduceMotion: boolean
  kick: number
  anchorRef: RefObject<HTMLElement | null>
  onBpm: (bpm: number) => void
}

const ANCHOR_AT = 0.2

export const EcgCanvas = ({ color, active, reduceMotion, kick, anchorRef, onBpm }: EcgCanvasProps) => {
  const { resolvedTheme } = useTheme()

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const monitorRef = useRef<HeartMonitor | null>(null)
  const onBpmRef = useRef(onBpm)

  useEffect(() => {
    onBpmRef.current = onBpm
  }, [onBpm])

  useEffect(() => {
    const canvas = canvasRef.current
    const panel = canvas?.parentElement

    if (!canvas || !panel) return

    const monitor = new HeartMonitor(canvas, bpm => onBpmRef.current(bpm))

    monitorRef.current = monitor

    // Layout offsets, not the on-screen box: the tubs' entrance and pointer drift move them, the line must not
    const measure = () => {
      const box = panel.getBoundingClientRect()
      const anchor = anchorRef.current
      const baseline = anchor ? anchor.offsetTop + anchor.offsetHeight * ANCHOR_AT : box.height * 0.62

      panel.style.setProperty('--sl-ecg-y', `${Math.round(baseline)}px`)
      monitor.resize(box.width, box.height, baseline)
    }

    const observer = new ResizeObserver(measure)

    observer.observe(panel)

    if (anchorRef.current) observer.observe(anchorRef.current)

    return () => {
      observer.disconnect()
      monitor.stop()
      monitorRef.current = null
    }
  }, [anchorRef])

  useEffect(() => {
    monitorRef.current?.setColor(color)
  }, [color])

  useEffect(() => {
    monitorRef.current?.setInk(resolvedTheme === 'dark' ? HEART.inkDark : HEART.ink)
  }, [resolvedTheme])

  useEffect(() => {
    const monitor = monitorRef.current

    if (!monitor) return

    monitor.setStill(reduceMotion)

    if (active && !reduceMotion) monitor.start()
    else monitor.stop()
  }, [active, reduceMotion])

  useEffect(() => {
    if (kick > 0) monitorRef.current?.kick()
  }, [kick])

  useEffect(() => {
    if (reduceMotion) return

    let lastX = -1
    let lastY = -1

    const handleMove = (event: PointerEvent) => {
      if (lastX >= 0) monitorRef.current?.push(Math.hypot(event.clientX - lastX, event.clientY - lastY))

      lastX = event.clientX
      lastY = event.clientY
    }

    window.addEventListener('pointermove', handleMove, { passive: true })

    return () => window.removeEventListener('pointermove', handleMove)
  }, [reduceMotion])

  return <canvas ref={canvasRef} aria-hidden className='pointer-events-none absolute inset-0 -z-10 size-full' />
}

type PowderCanvasProps = {
  color: string
  active: boolean
  reduceMotion: boolean
}

export const PowderCanvas = ({ color, active, reduceMotion }: PowderCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dustRef = useRef<PowderDust | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const panel = canvas?.parentElement

    if (!canvas || !panel) return

    const dust = new PowderDust(canvas)
    const observer = new ResizeObserver(() => dust.resize(panel.clientWidth, panel.clientHeight))

    dustRef.current = dust
    observer.observe(panel)

    return () => {
      observer.disconnect()
      dust.stop()
      dustRef.current = null
    }
  }, [])

  useEffect(() => {
    dustRef.current?.setColor(color)
  }, [color])

  useEffect(() => {
    const canvas = canvasRef.current
    const panel = canvas?.parentElement
    const dust = dustRef.current

    if (!panel || !dust || !active || reduceMotion) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    let box = panel.getBoundingClientRect()
    let lastX: number | null = null
    let lastY = 0

    const handleEnter = () => {
      box = panel.getBoundingClientRect()
      lastX = null
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      const x = event.clientX - box.left
      const y = event.clientY - box.top

      if (lastX !== null) dust.emit(x, y, x - lastX, y - lastY)

      lastX = x
      lastY = y
    }

    panel.addEventListener('pointerenter', handleEnter)
    panel.addEventListener('pointermove', handleMove, { passive: true })

    return () => {
      panel.removeEventListener('pointerenter', handleEnter)
      panel.removeEventListener('pointermove', handleMove)
      dust.stop()
    }
  }, [active, reduceMotion])

  return <canvas ref={canvasRef} aria-hidden className='pointer-events-none absolute inset-0 -z-10 size-full' />
}
