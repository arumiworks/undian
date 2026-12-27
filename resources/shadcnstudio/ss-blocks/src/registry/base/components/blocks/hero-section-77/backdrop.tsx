'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { useTheme } from 'next-themes'

import { PAPER } from '@/components/shadcn-studio/blocks/hero-section-77/data'

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uRatio;
uniform float uHorizon;
uniform float uTime;
uniform float uDark;
uniform float uLean;
uniform float uHover;
uniform float uPulse;
uniform float uBlur;
uniform float uIntro;
uniform float uLag;
out vec4 color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 tone(float depth) {
  vec3 blush = mix(vec3(0.985, 0.85, 0.81), vec3(0.24, 0.1, 0.12), uDark);
  vec3 coral = mix(vec3(0.94, 0.53, 0.42), vec3(0.5, 0.16, 0.14), uDark);
  vec3 red = mix(vec3(0.83, 0.216, 0.122), vec3(0.8, 0.26, 0.16), uDark);

  return depth < 0.5 ? mix(blush, coral, depth * 2.0) : mix(coral, red, depth * 2.0 - 1.0);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / uRatio;
  vec2 size = uSize / uRatio;
  float t = uTime;
  float u = px.x / size.x;
  vec3 page = mix(vec3(0.972, 0.976, 1.0), vec3(0.043, 0.063, 0.125), uDark);
  vec3 peach = mix(vec3(1.0, 0.86, 0.62), vec3(0.6, 0.36, 0.2), uDark);
  vec3 coral = mix(vec3(1.0, 0.93, 0.8), vec3(0.95, 0.55, 0.32), uDark);
  float rise = min(290.0, size.x * 0.2);
  float k2 = 6.2832 / max(size.x * 0.85, 420.0);
  float glow = exp(-pow((u - 0.5 - 0.38 * sin(t * 0.11)) / 0.2, 2.0)) * 0.3;

  vec3 col = page;

  for (int k = 0; k < 7; k++) {
    float i = float(k);
    float depth = i / 6.0;

    float x = px.x;
    float side = smoothstep(0.0, 1.0, abs(u - 0.5) * 2.0);
    float wave = (16.0 + uHover * 18.0) * sin(x * k2 + t * 0.4 - i * 0.55);
    float lean = mix(uLean, uLag, 1.0 - depth);
    float lift = -lean * (u - 0.5) * 2.0 * (96.0 + depth * 54.0) - uHover * 14.0;
    float laid = clamp((uIntro - i * 0.08) / 1.1, 0.0, 1.0);
    float below = (1.0 - (1.0 - pow(1.0 - laid, 4.0))) * size.y * 0.75;
    float d = px.y - (uHorizon - 8.0 + i * 50.0 - side * rise * (1.0 - i * 0.07) + wave - lift + below);
    float blur = uBlur * (0.7 + depth * 0.5);
    float cover = smoothstep(-blur, blur, d);

    col *= 1.0 - (0.1 + abs(lean) * 0.1) * exp(-max(-d, 0.0) / (blur * 1.5)) * (1.0 - cover);

    float since = uPulse - (6.0 - i) * 0.12;
    float warm = smoothstep(0.0, 0.3, since) * exp(-max(since, 0.0) * 1.1);
    vec3 paper = mix(tone(depth), peach, glow);
    paper = mix(paper * (1.05 + uHover * 0.03), paper * 0.93, smoothstep(0.0, 220.0, d));
    paper = mix(page, paper, 0.32 + 0.68 * depth);
    paper = mix(paper, coral, warm * 0.4);
    col = mix(col, paper, cover);
  }

  col += (hash(gl_FragCoord.xy) - 0.5) * 0.02;
  color = vec4(col, 1.0);
}`

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)

  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  return shader
}

type BackdropProps = {
  sectionRef: RefObject<HTMLElement | null>
  paid: number
  isActive: boolean
  isStill: boolean
}

// Seven sheets of paper sink behind the dashboard, sway, seesaw under the mouse and warm with each payment
const Backdrop = ({ sectionRef, paid, isActive, isStill }: BackdropProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef<(() => void) | null>(null)
  const isSeededRef = useRef(false)

  const stateRef = useRef({
    time: 0,
    dark: 0,
    lean: 0,
    leanTo: 0,
    hover: 0,
    isOver: false,
    pulse: 9,
    lag: 0,
    intro: 0
  })

  const { resolvedTheme } = useTheme()

  const dark = resolvedTheme === 'dark' ? 1 : 0

  // The first known theme is drawn as is; later switches ease across
  useEffect(() => {
    if (isSeededRef.current || !resolvedTheme) return

    isSeededRef.current = true
    stateRef.current.dark = dark
    drawRef.current?.()
  }, [resolvedTheme, dark])

  useEffect(() => {
    if (paid > 0) stateRef.current.pulse = 0
  }, [paid])

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    const gl = canvas?.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })

    if (!canvas || !gl || !section) return

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()

    if (!vertex || !fragment || !program) return

    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return

    gl.useProgram(program)

    const at = (name: string) => gl.getUniformLocation(program, name)

    const uniforms = {
      size: at('uSize'),
      ratio: at('uRatio'),
      horizon: at('uHorizon'),
      time: at('uTime'),
      dark: at('uDark'),
      lean: at('uLean'),
      pulse: at('uPulse'),
      hover: at('uHover'),
      intro: at('uIntro'),
      lag: at('uLag')
    }

    gl.uniform1f(at('uBlur'), PAPER.blur)

    const state = stateRef.current
    let horizon = 400
    let ratio = 1

    const draw = () => {
      gl.uniform2f(uniforms.size, canvas.width, canvas.height)
      gl.uniform1f(uniforms.ratio, ratio)
      gl.uniform1f(uniforms.horizon, horizon)
      gl.uniform1f(uniforms.time, state.time)
      gl.uniform1f(uniforms.dark, state.dark)
      gl.uniform1f(uniforms.lean, state.lean)
      gl.uniform1f(uniforms.pulse, state.pulse)
      gl.uniform1f(uniforms.hover, state.hover)
      gl.uniform1f(uniforms.intro, state.intro)
      gl.uniform1f(uniforms.lag, state.lag)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // The sheets sink behind the dashboard's top edge, wherever the layout puts it
    const measure = () => {
      const app = section.querySelector<HTMLElement>('[data-app]')

      ratio = Math.min(window.devicePixelRatio, PAPER.maxRatio)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
      horizon = app
        ? app.getBoundingClientRect().top - section.getBoundingClientRect().top + 2
        : canvas.clientHeight * 0.45
      draw()
    }

    const observer = new ResizeObserver(measure)

    observer.observe(section)
    drawRef.current = draw

    return () => {
      observer.disconnect()
      drawRef.current = null
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    }
  }, [sectionRef])

  useEffect(() => {
    const section = sectionRef.current
    const state = stateRef.current

    if (!section || isStill) return

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      state.leanTo = (event.clientX / section.clientWidth - 0.5) * 2
      state.isOver = true
    }

    const handleLeave = () => {
      state.leanTo = 0
      state.isOver = false
    }

    section.addEventListener('pointermove', handleMove)
    section.addEventListener('pointerleave', handleLeave)

    return () => {
      section.removeEventListener('pointermove', handleMove)
      section.removeEventListener('pointerleave', handleLeave)
    }
  }, [sectionRef, isStill])

  useEffect(() => {
    const state = stateRef.current

    if (!isActive) return

    if (isStill) {
      state.intro = 9
      state.dark = dark
      drawRef.current?.()

      return
    }

    let frame = 0
    let last = performance.now()

    // Half the screen's frames are plenty for sheets this slow
    const tick = (now: number) => {
      const passed = now - last

      if (passed >= PAPER.frameMs) {
        const delta = Math.min(passed, 100) / 1000

        last = now
        state.hover += ((state.isOver ? 1 : 0) - state.hover) * (1 - Math.exp(-delta * 3))
        state.time += delta * PAPER.speed
        state.lean += (state.leanTo - state.lean) * (1 - Math.exp(-delta * PAPER.lean))
        state.lag += (state.lean - state.lag) * (1 - Math.exp(-delta * PAPER.lag))
        state.dark += (dark - state.dark) * (1 - Math.exp(-delta * 10))
        state.pulse += delta
        state.intro += delta
        drawRef.current?.()
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [isActive, isStill, dark])

  return (
    <div aria-hidden className='absolute inset-0'>
      <canvas ref={canvasRef} className='absolute inset-0 size-full' />
      {/* One strip of the page's grid, for the theme switch to measure */}
      <span data-strip className='invisible absolute w-(--strip)' />
    </div>
  )
}

export default Backdrop
