'use client'

import { useEffect, useRef } from 'react'

import { m } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  DOTS,
  EASE_OUT,
  ORBIT,
  SHADER,
  TIMING,
  useReducedMotion,
  useThemeName
} from '@/components/shadcn-studio/blocks/hero-section-71/data'

const TWO_PI = Math.PI * 2

const DOTS_FADE =
  '[--relay-dots-x:linear-gradient(to_right,transparent_0,#000_12%,#000_88%,transparent_100%)] [--relay-dots-y:linear-gradient(to_bottom,transparent_0,#000_calc(var(--relay-nav-space)_+_40px),#000_78%,transparent_100%)] [mask-image:var(--relay-dots-y),var(--relay-dots-x)] [mask-composite:intersect]'

// A resting dot this close to its place (px) is put exactly on it, so the field can tell it has settled
const SETTLE_PX = 0.001

type DotType = { ax: number; ay: number; x: number; y: number }

// Canvas 2D batches thousands of dots into one path and one fill
export const DotField = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const isReducedMotion = useReducedMotion()
  const theme = useThemeName()

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const context = canvas?.getContext('2d')

    if (!canvas || !host || !context) return

    const colors = DOTS[theme]
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const size = { width: 0, height: 0 }
    const mouse = { x: -9999, y: -9999, lastX: -9999, lastY: -9999, speed: 0 }
    let dots: DotType[] = []
    let engage = 0
    let frame = 0
    let isVisible = true

    let base: CanvasGradient | null = null

    // While true, frames skip drawing until something moves
    let isAtRest = false

    // Cached until the next scroll or resize, to avoid a layout read on every pointer move
    let hostBox: DOMRect | null = null

    const dropBox = () => {
      hostBox = null
    }

    const build = () => {
      const box = host.getBoundingClientRect()

      hostBox = box

      size.width = box.width
      size.height = box.height
      canvas.width = Math.round(box.width * ratio)
      canvas.height = Math.round(box.height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      // Centre the grid, so the leftover space splits evenly on both sides.
      const step = DOTS.size + DOTS.gap
      const cols = Math.floor(box.width / step)
      const rows = Math.floor(box.height / step)
      const padX = (box.width - cols * step) / 2 + step / 2
      const padY = (box.height - rows * step) / 2 + step / 2

      dots = []

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const ax = padX + col * step
          const ay = padY + row * step

          dots.push({ ax, ay, x: ax, y: ay })
        }
      }

      base = context.createLinearGradient(0, 0, box.width, box.height)
      base.addColorStop(0, colors.from)
      base.addColorStop(1, colors.to)
      isAtRest = false
    }

    const draw = () => {
      // Speed is smoothed per frame: a flick lights the field, a resting cursor lets it settle
      const dx = mouse.x - mouse.lastX
      const dy = mouse.y - mouse.lastY
      const moved = mouse.lastX < -9000 ? 0 : Math.hypot(dx, dy)

      mouse.speed += (moved - mouse.speed) * 0.35
      mouse.lastX = mouse.x
      mouse.lastY = mouse.y
      engage += (Math.min(mouse.speed / 6, 1) - engage) * 0.06

      const isLensOn = engage > 0.01

      if (!isLensOn && isAtRest) return

      const { width, height } = size
      const lensSq = DOTS.lens * DOTS.lens
      const lightSq = DOTS.highlight * DOTS.highlight
      const radius = DOTS.size / 2

      context.clearRect(0, 0, width, height)

      if (isLensOn) {
        const glow = context.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, DOTS.glowSize)

        glow.addColorStop(0, colors.glow)
        glow.addColorStop(1, 'rgba(47, 91, 255, 0)')
        context.globalAlpha = Math.min(engage * 1.4, 1)
        context.fillStyle = glow
        context.fillRect(mouse.x - DOTS.glowSize, mouse.y - DOTS.glowSize, DOTS.glowSize * 2, DOTS.glowSize * 2)
        context.globalAlpha = 1
      }

      const lit: { x: number; y: number; t: number }[] = []
      let isStill = true

      context.beginPath()

      for (const dot of dots) {
        const offX = mouse.x - dot.ax
        const offY = mouse.y - dot.ay
        const distSq = offX * offX + offY * offY

        if (distSq < lensSq && isLensOn) {
          const dist = Math.sqrt(distSq)
          const t = 1 - dist / DOTS.lens
          const push = t * t * DOTS.bulge * engage
          const angle = Math.atan2(offY, offX)

          dot.x += (dot.ax - Math.cos(angle) * push - dot.x) * 0.15
          dot.y += (dot.ay - Math.sin(angle) * push - dot.y) * 0.15
        } else {
          dot.x += (dot.ax - dot.x) * 0.1
          dot.y += (dot.ay - dot.y) * 0.1

          if (Math.abs(dot.ax - dot.x) < SETTLE_PX) dot.x = dot.ax
          if (Math.abs(dot.ay - dot.y) < SETTLE_PX) dot.y = dot.ay
        }

        if (dot.x !== dot.ax || dot.y !== dot.ay) isStill = false

        if (distSq < lightSq && engage > 0.02) {
          lit.push({ x: dot.x, y: dot.y, t: 1 - Math.sqrt(distSq) / DOTS.highlight })
        } else {
          context.moveTo(dot.x + radius, dot.y)
          context.arc(dot.x, dot.y, radius, 0, TWO_PI)
        }
      }

      if (base) context.fillStyle = base
      context.fill()

      for (const dot of lit) {
        context.globalAlpha = 0.35 + 0.6 * dot.t * engage
        context.fillStyle = colors.lit
        context.beginPath()
        context.arc(dot.x, dot.y, radius * (1 + 1.1 * dot.t * engage), 0, TWO_PI)
        context.fill()
      }

      context.globalAlpha = 1
      isAtRest = !isLensOn && isStill
    }

    const loop = () => {
      draw()
      frame = isVisible && !document.hidden ? requestAnimationFrame(loop) : 0
    }

    const resume = () => {
      if (!isReducedMotion && !frame && isVisible && !document.hidden) frame = requestAnimationFrame(loop)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      const box = hostBox ?? (hostBox = host.getBoundingClientRect())

      mouse.x = event.clientX - box.left
      mouse.y = event.clientY - box.top
    }

    const handlePointerLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
      mouse.lastX = -9999
      mouse.lastY = -9999
    }

    const resize = new ResizeObserver(() => {
      build()

      if (!frame) draw()
    })

    const onScreen = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      resume()
    })

    build()
    draw()
    resize.observe(host)
    onScreen.observe(host)
    document.addEventListener('visibilitychange', resume)

    if (!isReducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true })
      window.addEventListener('scroll', dropBox, { passive: true, capture: true })
      window.addEventListener('resize', dropBox)
      document.documentElement.addEventListener('pointerleave', handlePointerLeave)
      resume()
    }

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', dropBox, { capture: true })
      window.removeEventListener('resize', dropBox)
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [isReducedMotion, theme])

  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 -z-10', DOTS_FADE)}>
      <canvas ref={canvasRef} className='absolute inset-0 size-full' />
    </div>
  )
}

const VERTEX = /* glsl */ `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

// Measured in desktop px around the feed's centre, so the bloom and ripples line up with the DOM rings at any size
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform vec2 uPointer;
uniform float uScale;
uniform float uTime;
uniform float uGlow;
uniform float uSize;
uniform float uRipples;
uniform float uPulseSeconds;
uniform float uDrift;
uniform float uFieldRadius;
uniform vec3 uPanel;
uniform float uBloomMix;
uniform float uRippleMix;

out vec4 fragColor;

const vec3 BLUE = vec3(0.24, 0.42, 1.0);
const vec3 LILAC = vec3(0.70, 0.60, 1.0);
const vec3 SKY = vec3(0.50, 0.80, 1.0);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    value += amplitude * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 p = (gl_FragCoord.xy - uCenter) / uScale;
  float t = uTime * uDrift;

  // Slow noise breaks up the edge, so the bloom reads as light rather than a gradient disc
  vec2 g = p - uPointer * 18.0;
  float warp = fbm(g * 0.006 + vec2(t * 0.04, -t * 0.03)) - 0.5;
  vec2 shape = g / (vec2(300.0, 170.0) * uSize);
  float d = length(shape) + warp * 0.55;
  float bloom = exp(-d * d * 1.9);

  float hueA = fbm(g * 0.004 + vec2(-t * 0.05, t * 0.02));
  float hueB = fbm(g * 0.007 + vec2(4.0, t * 0.04));
  vec3 tint = mix(BLUE, LILAC, smoothstep(0.3, 0.7, hueA));
  tint = mix(tint, SKY, smoothstep(0.55, 0.85, hueB) * 0.6);

  float r = length(p);
  float ripples = 0.0;
  for (int k = 0; k < 3; k++) {
    float phase = fract(uTime / uPulseSeconds + float(k) / 3.0);
    float radius = mix(120.0, uFieldRadius, phase);
    float width = mix(4.0, 30.0, phase);
    ripples += exp(-pow((r - radius) / width, 2.0)) * pow(1.0 - phase, 2.0);
  }

  vec3 color = uPanel;

  float amount = bloom * uGlow * uBloomMix;
  color = mix(color, tint, amount);
  color = mix(color, BLUE, ripples * uRipples * uRippleMix);

  // Dither: breaks up the banding a soft gradient always shows.
  color += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;

  fragColor = vec4(color, 1.0);
}`

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)

  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)

    return null
  }

  return shader
}

export const SignalShader = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const isReducedMotion = useReducedMotion()
  const theme = useThemeName()

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement

    if (!canvas || !host) return

    const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true })

    // The CSS bloom stands in
    if (!gl) {
      host.setAttribute('data-no-webgl', '')

      return
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()

    /**
     * WebGL2 exists but the shader didn't build: free what was made and hand
     * over to the CSS stand-in, same as when there's no WebGL2 at all.
     */
    const giveUp = () => {
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      gl.deleteProgram(program)
      host.setAttribute('data-no-webgl', '')
    }

    if (!vertex || !fragment || !program) {
      giveUp()

      return
    }

    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program))
      giveUp()

      return
    }

    gl.useProgram(program)

    // One triangle that covers the screen — no seam down the diagonal.
    const buffer = gl.createBuffer()

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

    const position = gl.getAttribLocation(program, 'aPosition')

    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)

    const u = {
      center: uniform('uCenter'),
      pointer: uniform('uPointer'),
      scale: uniform('uScale'),
      time: uniform('uTime')
    }

    gl.uniform1f(uniform('uGlow'), SHADER.glow)
    gl.uniform1f(uniform('uSize'), SHADER.size)
    gl.uniform1f(uniform('uRipples'), SHADER.ripples)
    gl.uniform1f(uniform('uPulseSeconds'), SHADER.pulseSeconds)
    gl.uniform1f(uniform('uDrift'), SHADER.drift)
    gl.uniform1f(uniform('uFieldRadius'), Math.max(...ORBIT.rings))

    /**
     * Paints the hero's own background colour, so it must follow the theme.
     * On dark the bloom is eased back: the same colour reads far brighter.
     */
    const isDark = theme === 'dark'

    gl.uniform3f(uniform('uPanel'), ...(isDark ? ([10 / 255, 12 / 255, 17 / 255] as const) : ([1, 1, 1] as const)))
    gl.uniform1f(uniform('uBloomMix'), isDark ? 0.46 : 0.62)
    gl.uniform1f(uniform('uRippleMix'), isDark ? 0.1 : 0.07)

    const dpr = () => Math.min(window.devicePixelRatio || 1, SHADER.maxPixelRatio)

    let isDisposed = false

    /**
     * The feed is the anchor. Its centre is read from the DOM so the shader
     * and the rings drawn over it can never drift apart.
     */
    const measure = () => {
      // fonts.ready can resolve after this effect has been torn down.
      if (isDisposed) return

      const ratio = dpr()
      const box = host.getBoundingClientRect()
      const anchor = host.querySelector('[data-signal-anchor]')?.getBoundingClientRect()
      const width = Math.max(1, Math.round(box.width * ratio))
      const height = Math.max(1, Math.round(box.height * ratio))

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }

      const cx = anchor ? anchor.left - box.left : box.width / 2
      const cy = anchor ? anchor.top - box.top : box.height * 0.7

      gl.viewport(0, 0, width, height)

      // WebGL counts y from the bottom.
      gl.uniform2f(u.center, cx * ratio, (box.height - cy) * ratio)
      gl.uniform1f(u.scale, Math.max(ORBIT.minScale, Math.min(1, box.width / 1360)) * ratio)
    }

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1
      pointer.ty = -((event.clientY / window.innerHeight) * 2 - 1)
    }

    let frame = 0
    let isVisible = true
    const start = performance.now()

    const draw = (now: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      gl.uniform2f(u.pointer, pointer.x, pointer.y)
      gl.uniform1f(u.time, isReducedMotion ? SHADER.stillAt : (now - start) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const loop = (now: number) => {
      draw(now)
      frame = isVisible && !document.hidden ? requestAnimationFrame(loop) : 0
    }

    const resume = () => {
      if (!isReducedMotion && !frame && isVisible && !document.hidden) frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => {
      measure()

      // With the loop stopped, a resize still needs a fresh still frame.
      if (!frame) draw(performance.now())
    })

    const onScreen = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      resume()
    })

    measure()
    resize.observe(host)
    onScreen.observe(host)

    /**
     * Fonts landing moves the feed; with the loop stopped (reduced motion)
     * nothing else would redraw the bloom at its new centre.
     */
    document.fonts?.ready.then(() => {
      measure()

      if (!isDisposed && !frame) draw(performance.now())
    })
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    if (isReducedMotion) draw(performance.now())
    else resume()

    return () => {
      isDisposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('pointermove', handlePointerMove)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    }
  }, [isReducedMotion, theme])

  return (
    <m.canvas
      ref={canvasRef}
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, delay: TIMING.stageDelay * 0.5, ease: EASE_OUT }}
      className='absolute inset-0 -z-10 size-full'
    />
  )
}
