'use client'

// React Imports
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  GLOW,
  GLOW_COLORS,
  GLOW_COLORS_LIGHT,
  GLOW_INK,
  THEME_SECONDS,
  useActive
} from '@/components/shadcn-studio/blocks/hero-section-63/data'

type HorizonGlowProps = {
  areaRef: RefObject<HTMLElement | null>
  anchorRef: RefObject<HTMLElement | null>
  isReduced: boolean
  isDark: boolean
  className?: string
}

const PALETTE_KEYS = ['core', 'hot', 'main', 'deep', 'page'] as const

const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uHorizon;
uniform float uRadius;
uniform float uSpot;
uniform float uRise;
uniform float uBeam;
uniform float uGlow;
uniform float uSweep;
uniform float uAurora;
uniform float uGrid;
uniform float uPulseAngle;
uniform float uPulseAge;
uniform float uPx;
uniform vec3 uCore;
uniform vec3 uHot;
uniform vec3 uMain;
uniform vec3 uDeep;
uniform vec3 uPage;
uniform float uLight;
uniform vec3 uInk;

out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(float x) {
  float i = floor(x);
  float f = fract(x);

  return mix(hash(vec2(i, 1.7)), hash(vec2(i + 1.0, 1.7)), f * f * (3.0 - 2.0 * f));
}
float gridLine(float x) {
  float w = fwidth(x);

  return 1.0 - smoothstep(0.0, w * 1.2, abs(fract(x + 0.5) - 0.5));
}
float sweep(float angle, float head) {
  float offset = angle - head;
  float tail = exp(min(offset, 0.0) / 0.09) * 0.45 * (1.0 - smoothstep(-0.03, 0.0, offset));

  return exp(-offset * offset / 0.0007) + tail;
}
float spotlight(vec2 frag, vec2 source, float aim, float halfWidth, float reach, float t, float seed) {
  vec2 toPixel = frag - source;
  float dist = length(toPixel);
  float angle = atan(toPixel.x, toPixel.y);
  float offset = abs(angle - aim) / halfWidth;
  float cone = smoothstep(1.0, 0.7, offset) * (0.55 + 0.45 * exp(-offset * offset * 3.0));
  float bands = 0.6 + 0.4 * noise(angle * 46.0 + t * 0.5 + seed) * (0.6 + 0.4 * noise(angle * 12.0 - t * 0.27 + seed * 3.0));
  float pulse = 0.85 + 0.15 * sin(dist / reach * 9.0 - t * 1.4 + seed);
  float fall = smoothstep(0.0, reach * 0.12, dist) * exp(-dist / (reach * 1.3));

  return cone * bands * pulse * fall;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float width = uRes.x;
  float scale = min(width, 1600.0 * uPx);
  vec2 toCenter = frag - vec2(width * 0.5, uHorizon + uRadius);
  float dist = length(toCenter);
  float d = dist - uRadius;
  float up = clamp(-toCenter.y / max(dist, 1.0), 0.0, 1.0);
  float angle = atan(toCenter.x, -toCenter.y);
  float arc = pow(up, 10.0);
  float along = (frag.x - uSpot) / width;
  float spot = exp(-along * along * 10.0);
  float rise = uRise * uRise * (3.0 - 2.0 * uRise);
  float above = step(0.0, d);
  float edge = asin(min(0.98, width * 0.5 / uRadius)) + 0.05;
  float cycle = uTime / uSweep;
  float headA = mix(-edge, edge, fract(cycle));
  float headB = mix(-edge, edge, fract(cycle + 0.5));
  float flow = sweep(angle, headA) * smoothstep(edge, edge * 0.6, abs(headA));
  flow += sweep(-angle, headB) * smoothstep(edge, edge * 0.6, abs(headB));
  flow *= smoothstep(0.6, 1.0, uRise);
  float pulseOffset = angle - uPulseAngle;
  float pulseFront = abs(pulseOffset) - uPulseAge * 0.55;

  flow += exp(-pulseFront * pulseFront / 0.0009) * exp(-uPulseAge * 0.9) * 1.8;
  flow += exp(-pulseOffset * pulseOffset / 0.003) * exp(-uPulseAge * 3.0) * 2.4;
  float shimmer = 0.78 + 0.44 * noise(angle * 70.0 + uTime * 1.1);
  float reveal = smoothstep(rise * 0.75 + 0.02, rise * 0.75 - 0.14, abs(along));
  float rim = exp(-abs(d) / (1.3 * uPx)) * arc * (0.25 + 0.75 * spot) * reveal * shimmer * (1.0 + flow * 2.2);
  float halo = exp(-abs(d) / (11.0 * uPx)) * arc * (0.3 + 0.7 * spot) * reveal * (1.0 + flow * 1.6);
  float spread = 0.35 + 0.65 * rise;
  float curtains = noise(angle * 26.0 + uTime * 0.35) * noise(angle * 9.0 - uTime * 0.2);
  float aurora = 1.0 + uAurora * (curtains * 1.6 - 0.45);
  float glowNear = above * exp(-d / (scale * 0.05 * spread * (0.8 + 0.5 * curtains))) * arc * (0.3 + 0.7 * spot) * aurora;
  float glowWide = above * exp(-d / (scale * 0.15 * spread)) * pow(up, 7.0) * (0.35 + 0.65 * spot);
  float inner = (1.0 - above) * exp(d / (scale * 0.035)) * arc * (0.4 + 0.6 * spot);
  float depthIn = max(-d, 0.0) / uPx;
  float latitude = gridLine(log(1.0 + depthIn / 6.0) * 2.4);
  float longitude = gridLine(angle * 34.0 + uTime * 0.12);
  float grid = (1.0 - above) * max(latitude, longitude) * exp(-depthIn / 150.0) * pow(up, 6.0) * uGrid * smoothstep(0.5, 1.0, uRise);
  float breath = 0.9 + 0.1 * sin(uTime * 0.6);
  float reach = max(uHorizon, 300.0 * uPx) * 1.1;
  float lean = (uSpot - width * 0.5) / width * 0.25;
  float stage = spotlight(frag, vec2(width * 0.5, -0.18 * reach), sin(uTime * 0.23) * 0.07 + lean, 0.21, reach, uTime, 0.0);
  float lamp = exp(-length(frag - vec2(width * 0.5, 0.0)) / (90.0 * uPx)) * smoothstep(0.25, 1.0, uRise);

  float beam = stage * above * breath * smoothstep(0.25, 1.0, uRise);

  vec3 light = uDeep * glowWide * 0.6 * uGlow;

  light += uMain * glowNear * 1.25 * uGlow * breath;
  light += uHot * glowNear * glowNear * 0.5 * uGlow;
  light += uHot * glowNear * flow * 0.35;
  light += mix(uMain, uHot, 0.4) * beam * 0.8 * uBeam;
  light += uCore * beam * beam * 0.18 * uBeam;
  light += mix(uHot, uCore, 0.5) * lamp * 0.6 * uBeam;

  light += uDeep * inner * 0.9;
  light += uMain * grid * 0.22;
  light += uHot * halo;
  light += uCore * rim * 2.4;
  light *= 0.15 + 0.85 * rise;
  vec3 dusk = uPage + (1.0 - exp(-light * 1.6));
  vec3 dawn = mix(uPage, uInk, 1.0 - exp(-light * 1.1));
  vec3 color = mix(dusk, dawn, uLight);

  color += (hash(frag + fract(uTime) * 61.0) - 0.5) * 0.014;
  outColor = vec4(color, 1.0);
}`

const UNIFORMS = [
  'uRes',
  'uTime',
  'uHorizon',
  'uRadius',
  'uSpot',
  'uRise',
  'uBeam',
  'uGlow',
  'uSweep',
  'uAurora',
  'uGrid',
  'uPulseAngle',
  'uPulseAge',
  'uPx',
  'uCore',
  'uHot',
  'uMain',
  'uDeep',
  'uPage',
  'uLight',
  'uInk'
] as const

type UniformName = (typeof UNIFORMS)[number]

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)

  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader

  gl.deleteShader(shader)

  return null
}

const HorizonGlow = ({ areaRef, anchorRef, isReduced, isDark, className }: HorizonGlowProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedRef = useRef(isReduced)
  const themeRef = useRef(isDark ? 0 : 1)

  const stateRef = useRef({
    gl: null as WebGL2RenderingContext | null,
    uniforms: null as Record<UniformName, WebGLUniformLocation | null> | null,
    width: 0,
    height: 0,
    dpr: 1,
    horizon: 0,
    left: 0,
    top: 0,
    pointer: 0.5,
    pulseAngle: 0,
    pulseAge: 99,
    wake: () => {},
    target: 0.5,
    time: 0,
    rise: 0,
    mode: isDark ? 0 : 1,
    palette: { core: [0, 0, 0], hot: [0, 0, 0], main: [0, 0, 0], deep: [0, 0, 0], page: [0, 0, 0] } as Record<
      (typeof PALETTE_KEYS)[number],
      number[]
    >,
    isDirty: true,
    isDrawn: false
  })

  const isActive = useActive(containerRef, '100px')

  useEffect(() => {
    themeRef.current = isDark ? 0 : 1
    stateRef.current.isDirty = true
    stateRef.current.wake()
  }, [isDark])

  useEffect(() => {
    reducedRef.current = isReduced
    stateRef.current.isDirty = true
    stateRef.current.wake()
  }, [isReduced])
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const area = areaRef.current
    const gl = canvas?.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })

    if (!container || !canvas || !area) return

    if (!gl) {
      container.dataset.fallback = 'true'

      return
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()

    if (!vertex || !fragment || !program) {
      container.dataset.fallback = 'true'

      return
    }

    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      container.dataset.fallback = 'true'

      return
    }

    const state = stateRef.current
    const uniforms = {} as Record<UniformName, WebGLUniformLocation | null>

    UNIFORMS.forEach(name => {
      uniforms[name] = gl.getUniformLocation(program, name)
    })

    gl.useProgram(program)
    gl.uniform3fv(uniforms.uInk, GLOW_INK)
    gl.uniform1f(uniforms.uBeam, GLOW.beam)
    gl.uniform1f(uniforms.uGlow, GLOW.glow)
    gl.uniform1f(uniforms.uSweep, GLOW.sweepSeconds)
    gl.uniform1f(uniforms.uAurora, GLOW.aurora)
    gl.uniform1f(uniforms.uGrid, GLOW.grid)
    state.gl = gl
    state.uniforms = uniforms

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = area.clientWidth
      const height = area.clientHeight
      const anchor = anchorRef.current
      const rect = area.getBoundingClientRect()

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      state.width = width
      state.height = height
      state.dpr = dpr
      state.left = rect.left
      state.top = rect.top
      state.horizon = (anchor ? anchor.offsetTop : height * 0.62) - GLOW.lift
      state.isDirty = true
      state.wake()
    }

    const observer = new ResizeObserver(measure)

    observer.observe(area)
    measure()

    return () => {
      observer.disconnect()
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      state.gl = null
    }
  }, [areaRef, anchorRef])
  useEffect(() => {
    const area = areaRef.current

    if (!area) return

    const state = stateRef.current

    const handleEnter = () => {
      const rect = area.getBoundingClientRect()

      state.left = rect.left
      state.top = rect.top
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !state.width) return

      state.target = (event.clientX - state.left) / state.width
      state.wake()
    }

    const handleLeave = () => {
      state.target = 0.5
      state.wake()
    }

    area.addEventListener('pointerenter', handleEnter)
    area.addEventListener('pointermove', handleMove)

    const handleClick = (event: MouseEvent) => {
      const isControl = event.target instanceof Element && event.target.closest('a, button, [data-glow-ignore]')

      if (isControl || reducedRef.current || !state.width) return

      const rect = area.getBoundingClientRect()
      const radius = Math.max(state.width * GLOW.radius, 760)
      const x = event.clientX - rect.left - state.width / 2
      const y = event.clientY - rect.top - (state.horizon + radius)

      state.pulseAngle = Math.atan2(x, -y)
      state.pulseAge = 0
    }

    area.addEventListener('pointerleave', handleLeave)
    area.addEventListener('click', handleClick)

    return () => {
      area.removeEventListener('pointerenter', handleEnter)
      area.removeEventListener('pointermove', handleMove)
      area.removeEventListener('pointerleave', handleLeave)
      area.removeEventListener('click', handleClick)
    }
  }, [areaRef])

  useEffect(() => {
    if (!isActive) return

    const state = stateRef.current
    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      frame = 0

      const dt = Math.min((now - last) / 1000, 0.05)
      const gl = state.gl
      const uniforms = state.uniforms

      last = now

      if (!gl || !uniforms || !state.width) {
        frame = requestAnimationFrame(tick)

        return
      }

      const reduced = reducedRef.current
      const previous = state.pointer

      // Snaps to the resolved theme on the first frame, so a dark page never plays the light-to-dark change on load
      if (!state.isDrawn) {
        state.mode = themeRef.current
        state.isDrawn = true
      }

      const previousMode = state.mode

      state.pointer += (state.target - state.pointer) * (reduced ? 1 : 1 - Math.exp(-dt * 3))
      const step = reduced ? 1 : dt / THEME_SECONDS

      state.mode += Math.max(-step, Math.min(step, themeRef.current - state.mode))

      if (reduced) {
        state.rise = 1

        if (!state.isDirty && Math.abs(state.pointer - previous) < 0.0005 && state.mode === previousMode) return
      } else {
        state.time += dt
        state.pulseAge += dt
        state.rise = Math.min(1, state.rise + dt / GLOW.riseSeconds)
      }

      state.isDirty = false

      const { width, height, dpr } = state
      const radius = Math.max(width * GLOW.radius, 760)

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform2f(uniforms.uRes, width * dpr, height * dpr)
      gl.uniform1f(uniforms.uTime, state.time)
      gl.uniform1f(uniforms.uHorizon, state.horizon * dpr)
      gl.uniform1f(uniforms.uRadius, radius * dpr)
      gl.uniform1f(uniforms.uSpot, width * dpr * (0.5 + (state.pointer - 0.5) * GLOW.follow * 2))
      gl.uniform1f(uniforms.uRise, state.rise)
      gl.uniform1f(uniforms.uPulseAngle, state.pulseAngle)
      gl.uniform1f(uniforms.uPulseAge, state.pulseAge)
      gl.uniform1f(uniforms.uPx, dpr)
      gl.uniform1f(uniforms.uLight, state.mode)
      PALETTE_KEYS.forEach(key => {
        const out = state.palette[key]

        for (let i = 0; i < 3; i++)
          out[i] = GLOW_COLORS[key][i] + (GLOW_COLORS_LIGHT[key][i] - GLOW_COLORS[key][i]) * state.mode
      })

      gl.uniform3fv(uniforms.uCore, state.palette.core)
      gl.uniform3fv(uniforms.uHot, state.palette.hot)
      gl.uniform3fv(uniforms.uMain, state.palette.main)
      gl.uniform3fv(uniforms.uDeep, state.palette.deep)
      gl.uniform3fv(uniforms.uPage, state.palette.page)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      frame = requestAnimationFrame(tick)
    }

    state.wake = () => {
      if (frame) return

      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      state.wake = () => {}
    }
  }, [isActive])

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={cn(
        'pointer-events-none data-[fallback=true]:bg-(image:--mm-fallback) data-[fallback=true]:[&_canvas]:hidden',
        className
      )}
    >
      <canvas ref={canvasRef} className='absolute inset-0 size-full' />
    </div>
  )
}

export default HorizonGlow
