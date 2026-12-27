'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import {
  BURST_SIZE,
  DIGITS,
  FRAGMENT,
  INK,
  ROW,
  STRIP,
  TYPE,
  VERTEX
} from '@/components/shadcn-studio/blocks/hero-section-60/ascii-shader'

// Data Imports
import { CHART, TAPE } from '@/components/shadcn-studio/blocks/hero-section-60/data'

// Hook Imports
import { useMediaQuery } from '@/components/shadcn-studio/blocks/hero-section-60/hooks'

type Props = {
  active: boolean

  // performance.now() of the dashboard's last price tick; each new tick flashes along the chart's line
  pulseRef: RefObject<number>

  // The live BTC price from the dashboard's first card, written into the tag at the line's leading edge
  priceRef: RefObject<number>

  // The block whose bottom edge the price line rides (the copy block's bottom edge)
  anchorRef: RefObject<HTMLElement | null>
}

type SheetType = {
  levels: number
  dollar: number
  columns: number
  rows: number
  glyph: Map<string, number>
}

// The character sheet: square-ish slots for a mono face, in rows of twelve
const SLOT = { w: 56, h: 96 }
const PER_ROW = 12
const FACE = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace'

// How long a trade burst lasts, in seconds
const BURST_LIFE = 1.4

// How far below the nav the ticker tape runs, in px
const TAPE_GAP = 16

const FALLBACK = { '--background': '#050505', '--bm-up': '#34d399', '--bm-down': '#f87171' }

const toRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)

  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const money = (value: number) =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: value < 10 ? 4 : 2,
    maximumFractionDigits: value < 10 ? 4 : 2
  })

const makeShader = (gl: WebGL2RenderingContext, kind: number, source: string) => {
  const shader = gl.createShader(kind)

  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader

  gl.deleteShader(shader)

  return null
}

const makeProgram = (gl: WebGL2RenderingContext) => {
  const vertex = makeShader(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = makeShader(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()

  if (!vertex || !fragment || !program) return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)

  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program

  gl.deleteProgram(program)

  return null
}

/**
 * Paints the chart's characters, then the digits and the tape's letters, into one sheet and
 * uploads it with mipmaps so small type stays smooth. Returns where each group starts so the shader can pick from it
 */
const paintSheet = (gl: WebGL2RenderingContext, texture: WebGLTexture | null): SheetType => {
  const levels = [...CHART.glyphs]
  const all = [...levels, ...DIGITS]

  for (const char of TYPE) {
    if (!all.includes(char)) all.push(char)
  }

  const rows = Math.ceil(all.length / PER_ROW)
  const canvas = document.createElement('canvas')

  canvas.width = SLOT.w * PER_ROW
  canvas.height = SLOT.h * rows

  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    all.forEach((char, i) => {
      // The arrows come from a fallback face and run large, so they are drawn a little smaller
      ctx.font = `400 ${Math.round(SLOT.h * (char === '▲' || char === '▼' ? 0.5 : 0.72))}px ${FACE}`
      ctx.fillText(char, ((i % PER_ROW) + 0.5) * SLOT.w, (Math.floor(i / PER_ROW) + 0.5) * SLOT.h + 2)
    })
  }

  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  return {
    levels: levels.length,
    dollar: all.indexOf('$'),
    columns: PER_ROW,
    rows,
    glyph: new Map(all.map((char, i) => [char, i]))
  }
}

type RunType = { text: string; ink: number }

// The tape as runs of text with a colour each: symbol bright, price quieter, the move green or red, dots between
const tapeRuns = (): RunType[] =>
  TAPE.flatMap(quote => [
    { text: quote.symbol, ink: INK.symbol },
    { text: ` ${money(quote.price)} `, ink: INK.price },
    {
      text: `${quote.change >= 0 ? '▲' : '▼'}${Math.abs(quote.change).toFixed(2)}%`,
      ink: quote.change >= 0 ? INK.up : INK.down
    },
    { text: '   ·   ', ink: INK.dim }
  ])

/**
 * The ASCII market chart, drawn by one WebGL2 shader. A ticker tape runs under the nav, the live BTC price rides the
 * line's leading edge, the volume bars surge under the cursor and take the move's colour, a click on the open background
 * fires a column of $ like a filled trade, the chart plots itself on load, and each dashboard price tick
 * flashes along its line. Frames run only while the hero is seen; reduced motion shows the finished chart, still
 */
const AsciiBackground = ({ active, pulseRef, priceRef, anchorRef }: Props) => {
  // States
  const [ready, setReady] = useState(false)

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const renderRef = useRef<((now: number) => void) | null>(null)

  // Hooks
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  // Builds the program, the character sheet and the text strip once, and wires resize and the pointer
  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false })
    const program = gl ? makeProgram(gl) : null

    if (!canvas || !gl || !program) return

    gl.useProgram(program)

    const vao = gl.createVertexArray()
    const sheetTexture = gl.createTexture()
    const stripTexture = gl.createTexture()
    let sheet = paintSheet(gl, sheetTexture)
    let disposed = false

    // The text strip: one row per text, each texel the glyph's place in the sheet and its colour class
    const rowBuffer = new Uint8Array(STRIP * 4)

    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, stripTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, STRIP, 3, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(STRIP * 3 * 4))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)

    // Writes runs of text into one row of the strip and returns how many characters it holds
    const writeRow = (row: number, runs: RunType[]) => {
      let at = 0

      rowBuffer.fill(0)
      runs.forEach(run => {
        for (const char of run.text) {
          if (at >= STRIP) break

          rowBuffer[at * 4] = char === ' ' ? 0 : (sheet.glyph.get(char) ?? 0)
          rowBuffer[at * 4 + 1] = run.ink
          at++
        }
      })

      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, stripTexture)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, STRIP, 1, gl.RGBA, gl.UNSIGNED_BYTE, rowBuffer)

      return at
    }

    const loc = (name: string) => gl.getUniformLocation(program, name)

    gl.uniform3fv(loc('uRamp'), new Float32Array(CHART.ramp.flatMap(toRgb)))
    const styles = getComputedStyle(canvas)

    const token = (name: keyof typeof FALLBACK) => {
      const value = styles.getPropertyValue(name).trim()

      return toRgb(/^#[0-9a-f]{6}$/i.test(value) ? value : FALLBACK[name])
    }

    gl.uniform3fv(loc('uPage'), token('--background'))
    gl.uniform3fv(loc('uUp'), token('--bm-up'))
    gl.uniform3fv(loc('uDown'), token('--bm-down'))
    gl.uniform1f(loc('uSwing'), CHART.swing)
    gl.uniform1f(loc('uCandles'), CHART.candles)
    gl.uniform1f(loc('uLine'), CHART.line ? 1 : 0)
    gl.uniform1f(loc('uSurge'), CHART.surge)
    gl.uniform1f(loc('uDensity'), CHART.density)
    gl.uniform1f(loc('uInk'), CHART.glyphOpacity)
    gl.uniform1f(loc('uGlow'), CHART.glow)
    gl.uniform1f(loc('uGrain'), CHART.grain)
    gl.uniform1i(loc('uSheet'), 0)
    gl.uniform1i(loc('uStrip'), 1)

    const uniforms = {
      res: loc('uRes'),
      cell: loc('uCell'),
      offset: loc('uOffset'),
      cols: loc('uCols'),
      level: loc('uLevel'),
      floor: loc('uFloor'),
      copy: loc('uCopy'),
      intro: loc('uIntro'),
      time: loc('uTime'),
      ticker: loc('uTicker'),
      grid: loc('uSheetGrid'),
      levels: loc('uLevels'),
      dollar: loc('uDollar'),
      tapeLen: loc('uTapeLen'),
      tapeY: loc('uTapeY'),
      tapeShift: loc('uTapeShift'),
      tipLen: loc('uTipLen'),
      mouse: loc('uMouse'),
      hover: loc('uHover'),
      bursts: loc('uBursts'),
      plot: loc('uPlot'),
      tick: loc('uTick'),
      frame: loc('uFrame')
    }

    // The tape is written once; the tip tag is rewritten when the live price changes
    const writeTape = () => gl.uniform1f(uniforms.tapeLen, CHART.tape ? writeRow(ROW.tape, tapeRuns()) : 0)

    let shownPrice = -1

    const writeTip = (value: number) => {
      shownPrice = value
      gl.uniform1f(
        uniforms.tipLen,
        writeRow(ROW.tip, [
          { text: 'BTC ', ink: INK.symbol },
          { text: `$${money(value)}`, ink: INK.price }
        ])
      )
    }

    writeTape()
    writeTip(priceRef.current)

    // The mono face may land after the first paint; repaint the sheet once it has, unless this effect is gone by then
    document.fonts?.load(`400 64px ${FACE}`, CHART.glyphs + DIGITS + TYPE).then(() => {
      if (disposed) return

      sheet = paintSheet(gl, sheetTexture)
      writeTape()
      writeTip(priceRef.current)
    })

    // Trade bursts in hero units (x, y, age, strength), reused round-robin
    const bursts = new Float32Array(BURST_SIZE * 4)
    let nextBurst = 0

    let box = canvas.getBoundingClientRect()
    let clock = 0
    let ticker = 0
    let tapeShift = 0
    let plot = reduceMotion ? 1 : -CHART.plotDelay / CHART.plot
    let intro = reduceMotion ? 1 : 0
    let mouseX = 0
    let mouseY = 0
    let aimX = 0
    let aimY = 0
    let hover = 0
    let over = false
    let grainFrame = 0
    let previous = -1
    let shown = false

    const render = (now: number) => {
      const dt = previous < 0 ? 0 : Math.min((now - previous) / 1000, 0.05)
      const follow = 1 - Math.pow(0.82, dt * 60)

      previous = now

      if (!reduceMotion) {
        clock += dt * CHART.drift
        ticker += dt
        tapeShift += dt * CHART.tapeSpeed
        grainFrame = (grainFrame + 1) % 120
      }

      plot = Math.min(1, plot + dt / CHART.plot)
      intro = Math.min(1, intro + dt / CHART.intro)
      mouseX += (aimX - mouseX) * follow
      mouseY += (aimY - mouseY) * follow
      hover += ((over ? 1 : 0) - hover) * follow * 0.6

      for (let i = 0; i < BURST_SIZE; i++) {
        const at = i * 4

        if (bursts[at + 3] <= 0) continue

        bursts[at + 2] += dt
        bursts[at + 3] = Math.max(0, 1 - bursts[at + 2] / BURST_LIFE)
      }

      const live = priceRef.current

      if (live !== shownPrice) writeTip(live)

      const pulse = pulseRef.current

      gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, sheetTexture)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, stripTexture)
      gl.uniform1f(uniforms.time, clock)
      gl.uniform1f(uniforms.ticker, ticker)
      gl.uniform1f(uniforms.tapeShift, tapeShift)
      gl.uniform2f(uniforms.grid, sheet.columns, sheet.rows)
      gl.uniform1f(uniforms.levels, sheet.levels)
      gl.uniform1f(uniforms.dollar, sheet.dollar)
      gl.uniform2f(uniforms.mouse, mouseX, mouseY)
      gl.uniform1f(uniforms.hover, CHART.surge > 0 ? hover : 0)
      gl.uniform4fv(uniforms.bursts, bursts)
      gl.uniform1f(uniforms.plot, Math.max(0, plot))
      gl.uniform1f(uniforms.intro, intro)
      gl.uniform1f(uniforms.tick, reduceMotion || pulse < 0 ? -1 : (now - pulse) / 1000)
      gl.uniform1f(uniforms.frame, grainFrame)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if (!shown) {
        shown = true
        setReady(true)
      }
    }

    const fit = () => {
      box = canvas.getBoundingClientRect()

      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const cellH = CHART.cell * ratio
      const cellW = cellH * (SLOT.w / SLOT.h)

      canvas.width = Math.max(1, Math.round(box.width * ratio))
      canvas.height = Math.max(1, Math.round(box.height * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniforms.res, canvas.width, canvas.height)
      gl.uniform2f(uniforms.cell, cellW, cellH)
      gl.uniform2f(uniforms.offset, (canvas.width % cellW) / 2, (canvas.height % cellH) / 2)
      gl.uniform1f(uniforms.cols, Math.floor(canvas.width / cellW))

      // The baseline is the copy block's bottom edge (the anchor's bottom edge): the volume bars stand on it and the line
      // runs a little above it
      const anchor = anchorRef.current?.getBoundingClientRect()

      const baseline = anchor && box.height > 0 ? 1 - (anchor.bottom - box.top) / box.height : 0.5

      gl.uniform1f(uniforms.level, baseline + CHART.lift)
      gl.uniform1f(uniforms.floor, baseline - 0.5)

      // The copy's own box, in hero units, so the field can dip softly behind the headline and the buttons
      const content = anchorRef.current?.firstElementChild?.getBoundingClientRect()

      if (content && box.height > 0) {
        gl.uniform4f(
          uniforms.copy,
          ((content.left + content.width / 2 - box.left) / box.width - 0.5) * (box.width / box.height),
          0.5 - (content.top + content.height / 2 - box.top) / box.height,
          (content.width / 2 / box.height) * 0.75,
          (content.height / 2 / box.height) * 0.6
        )
      }

      // The tape sits just under the nav, which overlaps the top of the field
      const nav = parseFloat(styles.getPropertyValue('--bm-nav')) || 76

      gl.uniform1f(uniforms.tapeY, (nav + TAPE_GAP) * ratio)

      render(performance.now())
    }

    // A pointer position in hero units (centred, x scaled by the aspect), or null when it is outside the field
    const toField = (event: PointerEvent) => {
      const x = (event.clientX - box.left) / box.width
      const y = 1 - (event.clientY - box.top) / box.height

      return x < 0 || x > 1 || y < 0 || y > 1 ? null : { x: (x - 0.5) * (box.width / box.height), y: y - 0.5 }
    }

    // Only the cursor's position across matters: the bars under it surge wherever it is in the hero
    const handleMove = (event: PointerEvent) => {
      const point = reduceMotion ? null : toField(event)

      over = point !== null

      if (!point) return

      aimX = point.x
      aimY = point.y
    }

    // A click on the open background (not on a link, a button or the dashboard) fires a trade burst
    const handleDown = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null
      const point = reduceMotion ? null : toField(event)

      if (!point || target?.closest('a, button, [role="tab"], [data-bm-dash], h1')) return

      const at = nextBurst * 4

      bursts[at] = point.x
      bursts[at + 1] = point.y
      bursts[at + 2] = 0
      bursts[at + 3] = 1
      nextBurst = (nextBurst + 1) % BURST_SIZE
    }

    const remeasure = () => {
      box = canvas.getBoundingClientRect()
    }

    renderRef.current = render

    const observer = new ResizeObserver(fit)

    observer.observe(canvas)

    if (anchorRef.current) observer.observe(anchorRef.current)

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleDown, { passive: true })
    window.addEventListener('scroll', remeasure, { passive: true })

    return () => {
      disposed = true
      renderRef.current = null
      observer.disconnect()
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('scroll', remeasure)
      gl.deleteTexture(sheetTexture)
      gl.deleteTexture(stripTexture)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }, [reduceMotion, pulseRef, priceRef, anchorRef])

  // The frame loop, only while the hero is seen; reduced motion keeps the single finished frame drawn on resize
  useEffect(() => {
    if (!active || reduceMotion) return

    let frame = 0

    const loop = (now: number) => {
      renderRef.current?.(now)
      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)

    return () => cancelAnimationFrame(frame)
  }, [active, reduceMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn('absolute inset-0 size-full transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')}
    />
  )
}

export default AsciiBackground
