'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { motion } from 'motion/react'

import { SCRIM, SHADER, STREAM, SURGE, TIMING } from '@/components/shadcn-studio/blocks/hero-section-68/data'

const VERTEX = /* glsl */ `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

// Everything is in CSS px with y up
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform float uDpr;
uniform vec2 uSize;
uniform vec2 uWaist;
uniform float uTop;
uniform vec4 uCopy; // centre xy, half size xy
uniform float uTime;
uniform float uIntro;
uniform float uSurge;
uniform float uSurgeLight;
uniform float uLanesIn;
uniform float uLanesOut;
uniform float uSparsity;
uniform float uWaistHalf;
uniform float uSpreadTop;
uniform float uSpreadBottom;
uniform float uBrightness;
uniform float uGlow;
uniform float uDot;
uniform float uSourceGlow;
uniform float uScrim;
uniform float uScrimReach;
uniform vec3 uBg;
uniform vec3 uHot;
uniform vec3 uAccent;
uniform vec3 uInk;

out vec4 fragColor;

float hash(float n) {
  return fract(sin(n * 91.3458) * 47453.5453);
}

float hash2(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Half the stream's width at a height above (+) or below (-) the waist.
float halfWidth(float y) {
  float above = step(0.0, y);
  float reach = above > 0.5 ? uTop - uWaist.y : uWaist.y;
  float full = uSize.x * (above > 0.5 ? uSpreadTop : uSpreadBottom);
  float k = clamp(abs(y) / max(reach, 1.0), 0.0, 1.3);

  return uWaistHalf + (full - uWaistHalf) * pow(k, above > 0.5 ? 1.4 : 1.6);
}

// 0 at the waist, 1 at the source (above) or the bottom edge (below).
float along(float y) {
  return y >= 0.0 ? clamp(y / max(uTop - uWaist.y, 1.0), 0.0, 1.0) : clamp(-y / max(uWaist.y, 1.0), 0.0, 1.0);
}

// Layer 1: the soft volume of light.
float volume(vec2 q) {
  float s = q.x / halfWidth(q.y);
  float t = along(q.y);
  float across = exp(-s * s * 1.5);
  float height = q.y >= 0.0 ? mix(0.06, 1.0, pow(t, 3.0)) : mix(0.18, 0.85, pow(t, 0.8));

  return across * height;
}

// Layer 3: hairline streams with drips.
float streams(vec2 q) {
  float above = step(0.0, q.y);
  float hw = halfWidth(q.y);
  float s = q.x / hw;

  if (abs(s) > 1.1) return 0.0;

  float count = above > 0.5 ? uLanesIn : uLanesOut;
  float g = (s * 0.5 + 0.5) * count;
  float id = floor(g);
  float spacing = hw * 2.0 / count;
  float dx = abs(fract(g) - 0.5) * spacing;
  float seed = hash(id * 1.37 + above * 91.0);
  float t = along(q.y);

  float line = exp(-dx * dx / 0.45);
  float lit = above > 0.5 ? step(uSparsity, seed) * (0.3 + 0.7 * hash(id + 7.7)) : 0.55 + 0.45 * hash(id + 2.1);

  // Drips fall. Below the waist the height is stretched, so they lengthen
  // and speed up toward the viewer.
  float ay = abs(q.y);
  float v = above > 0.5 ? q.y : -(ay + ay * ay * 0.003);
  float speed = above > 0.5 ? mix(60.0, 200.0, hash(id + 3.3)) : mix(140.0, 220.0, hash(id + 5.1));
  float period = above > 0.5 ? mix(90.0, 320.0, hash(id + 9.1)) : mix(160.0, 260.0, hash(id + 4.4));
  float phase = fract((v + uTime * speed) / period + seed);
  float drip = exp(-phase * (above > 0.5 ? 7.0 : 5.0));

  // Strongest where the volume is: at the source and across the fan.
  float envelope = above > 0.5 ? mix(0.12, 1.0, pow(t, 2.0)) : mix(0.35, 1.0, t);
  float sides = smoothstep(1.1, 0.7, abs(s));

  float rest = above > 0.5 ? 0.035 : 0.1;

  return line * lit * (rest + drip * (above > 0.5 ? 1.6 : 1.3)) * envelope * sides;
}

void main() {
  vec2 css = gl_FragCoord.xy / uDpr;

  vec2 q = css - uWaist;

  // Poured in from the source. Above it, behind the nav, only a soft spill
  // of the glow, so the bar and the hero read as one surface.
  float fromTop = uTop - css.y;
  float front = uIntro * (uTop + 260.0);
  float mask = (1.0 - smoothstep(front - 240.0, front, fromTop)) * smoothstep(-2.0, 30.0, fromTop);
  float spill = smoothstep(-50.0, 0.0, fromTop) * smoothstep(0.0, 0.3, uIntro);

  // Coral as it arrives, amber once routed.
  float routed = 1.0 - smoothstep(-60.0, 60.0, q.y);
  vec3 tint = mix(mix(uHot, uAccent, 0.45), uAccent, routed);

  float boost = uBrightness * (1.0 + uSurge * uSurgeLight);

  // Layer 1 + 2: the dot grid lit by the volume.
  vec2 cell = (floor(css / uDot) + 0.5) * uDot;
  float lit = volume(cell - uWaist) * uGlow;
  float radius = uDot * 0.5 * clamp(0.22 + sqrt(lit) * 0.75, 0.0, 0.92);
  float dots = 1.0 - smoothstep(radius - 0.45, radius + 0.45, length(css - cell));

  vec3 light = tint * dots * (0.05 + lit * 0.75);
  light += tint * volume(q) * uGlow * 0.16;

  // Layer 3: the streams, white-hot at their brightest.
  float lines = streams(q);

  light += mix(tint, uInk, clamp(lines * 0.35, 0.0, 0.6)) * lines * 0.9;
  light *= boost * max(mask, spill * 0.2);

  // Shade behind the copy: a rounded rectangle (a superellipse reaches its
  // corners, where an ellipse would leave streams crossing the headline).
  vec2 cq = abs(css - uCopy.xy) / max(uCopy.zw * uScrimReach, vec2(1.0));
  float box = pow(pow(cq.x, 4.0) + pow(cq.y, 4.0), 0.25);

  light *= 1.0 - smoothstep(1.0, 0.3, box) * uScrim;

  // The source: a band of light under the nav, white at its heart.
  float spread = uSize.x * uSpreadTop;
  float band = exp(-abs(fromTop) / (fromTop < 0.0 ? 16.0 : 46.0)) * exp(-pow((css.x - uWaist.x) / spread, 2.0) * 1.6);

  light += mix(uAccent, uInk, 0.25) * band * uSourceGlow * 0.55 * smoothstep(0.0, 0.25, uIntro);

  // Warmth around the node, stronger in a surge.
  light += uAccent * exp(-dot(q * vec2(0.6, 2.2), q * vec2(0.6, 2.2)) / 9000.0) * 0.28 * (1.0 + uSurge) * smoothstep(0.5, 1.0, uIntro);

  // Soft shoulder instead of a hard clip, so hot spots stay coloured.
  vec3 colour = uBg + light / (1.0 + light * 0.45);

  colour += (hash2(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  fragColor = vec4(colour, 1.0);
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

// Returns null on failure, so the CSS stand-in stays visible
const createStreamProgram = (gl: WebGL2RenderingContext) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()

  const dispose = () => {
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    gl.deleteProgram(program)
  }

  if (!vertex || !fragment || !program) {
    dispose()

    return null
  }

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    dispose()

    return null
  }

  return { program, dispose }
}

export type StreamApiType = { surge: () => void }

type StreamCanvasProps = {
  apiRef: RefObject<StreamApiType | null>
  reduce: boolean
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

// The shader needs raw RGB; a 1×1 canvas resolves any CSS colour the token might hold
const toRgb = (colour: string): [number, number, number] => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })

  if (!context) return [0, 0, 0]

  context.fillStyle = colour.trim()
  context.fillRect(0, 0, 1, 1)

  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data

  return [red / 255, green / 255, blue / 255]
}

// Reads the nav edge, card and copy from the DOM, so the light always lines up with the markup over it
const StreamCanvas = ({ apiRef, reduce }: StreamCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement

    if (!canvas || !host) return

    const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, depth: false, stencil: false })
    const built = gl ? createStreamProgram(gl) : null

    // No WebGL2, or the shader didn't build: the still background stays
    if (!gl || !built) return

    const { program, dispose } = built

    gl.useProgram(program)

    // One triangle that covers the screen — no seam down the diagonal
    const buffer = gl.createBuffer()

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

    const position = gl.getAttribLocation(program, 'aPosition')

    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const loc = (name: string) => gl.getUniformLocation(program, name)

    const styles = getComputedStyle(canvas)

    gl.uniform1f(loc('uLanesIn'), STREAM.lanesIn)
    gl.uniform1f(loc('uLanesOut'), STREAM.lanesOut)
    gl.uniform1f(loc('uSparsity'), STREAM.sparsity)
    gl.uniform1f(loc('uWaistHalf'), STREAM.waist)
    gl.uniform1f(loc('uSpreadTop'), STREAM.spreadTop)
    gl.uniform1f(loc('uSpreadBottom'), STREAM.spreadBottom)
    gl.uniform1f(loc('uBrightness'), STREAM.brightness)
    gl.uniform1f(loc('uGlow'), STREAM.glow)
    gl.uniform1f(loc('uDot'), STREAM.dotSize)
    gl.uniform1f(loc('uSourceGlow'), STREAM.sourceGlow)
    gl.uniform1f(loc('uScrim'), SCRIM.strength)
    gl.uniform1f(loc('uScrimReach'), SCRIM.reach)
    gl.uniform1f(loc('uSurgeLight'), SURGE.light)
    gl.uniform3f(loc('uBg'), ...toRgb(styles.getPropertyValue('--arc-panel')))
    gl.uniform3f(loc('uHot'), ...toRgb(styles.getPropertyValue('--arc-hot')))
    gl.uniform3f(loc('uAccent'), ...toRgb(styles.getPropertyValue('--primary')))
    gl.uniform3f(loc('uInk'), ...toRgb(styles.getPropertyValue('--foreground')))

    const u = {
      dpr: loc('uDpr'),
      size: loc('uSize'),
      waist: loc('uWaist'),
      top: loc('uTop'),
      copy: loc('uCopy'),
      time: loc('uTime'),
      intro: loc('uIntro'),
      surge: loc('uSurge')
    }

    let disposed = false

    // Whether the canvas holds a drawn frame; resizing it clears it
    let painted = false

    const measure = () => {
      // fonts.ready can resolve after this effect has been torn down
      if (disposed) return

      const frame = canvas.getBoundingClientRect()
      const waist = host.querySelector('[data-stream-waist]')?.getBoundingClientRect()
      const copy = host.querySelector('[data-copy-box]')?.getBoundingClientRect()
      const top = host.querySelector('[data-stream-top]')?.getBoundingClientRect().bottom ?? frame.top
      const ratio = Math.min(window.devicePixelRatio || 1, SHADER.maxPixelRatio)
      const w = Math.max(1, Math.round(frame.width * ratio))
      const h = Math.max(1, Math.round(frame.height * ratio))

      // y up from the canvas's bottom edge, in CSS px
      const up = (y: number) => frame.height - (y - frame.top)

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        painted = false
      }

      gl.viewport(0, 0, w, h)
      gl.uniform1f(u.dpr, ratio)
      gl.uniform2f(u.size, frame.width, frame.height)
      gl.uniform1f(u.top, up(top))
      gl.uniform2f(
        u.waist,
        waist ? waist.left + waist.width / 2 - frame.left : frame.width / 2,
        waist ? up(waist.top + waist.height / 2) : frame.height * 0.35
      )

      if (copy) {
        gl.uniform4f(
          u.copy,
          copy.left + copy.width / 2 - frame.left,
          up(copy.top + copy.height / 2),
          copy.width / 2,
          copy.height / 2
        )
      } else {
        gl.uniform4f(u.copy, 0, 0, 0, 0)
      }
    }

    const start = performance.now()
    let time = reduce ? SHADER.stillAt : 0
    let surge = 0
    let last = start
    let frame = 0
    let visible = true

    /**
     * Steps the clock and the surge, then renders. Before the pour starts the shader only
     * shows the background colour under a canvas still at opacity 0, so once a frame is on
     * the canvas the loop skips rendering until then (`force` renders anyway)
     */
    const draw = (force = true) => {
      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      const poured = (now - start) / 1000 - TIMING.streamDelay

      last = now
      surge *= Math.exp(-dt / (SURGE.seconds / 3))

      if (!reduce) time += dt * STREAM.speed * (1 + surge * SURGE.speed)

      if (!force && painted && !reduce && poured < 0) return

      gl.uniform1f(u.time, time)
      gl.uniform1f(u.surge, surge)
      gl.uniform1f(u.intro, reduce ? 1 : easeOut(Math.min(1, Math.max(0, poured) / TIMING.introSeconds)))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      painted = true
    }

    const loop = () => {
      draw(false)
      frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0
    }

    const resume = () => {
      if (!reduce && !frame && visible && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }

    // With the loop stopped (reduced motion, or off screen) a change still needs a fresh frame
    const redraw = () => {
      if (!frame) draw()
    }

    apiRef.current = {
      surge: () => {
        if (reduce) return

        surge = 1
        resume()
      }
    }

    const resize = new ResizeObserver(() => {
      measure()
      redraw()
    })

    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      resume()
    })

    measure()
    resize.observe(host)
    host.querySelectorAll('[data-stream-waist], [data-copy-box]').forEach(node => resize.observe(node))
    onScreen.observe(host)

    // Fonts landing reflow the copy, which moves the card
    document.fonts?.ready.then(() => {
      measure()

      if (!disposed) redraw()
    })

    document.addEventListener('visibilitychange', resume)

    if (reduce) draw()
    else resume()

    return () => {
      disposed = true
      apiRef.current = null
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      document.removeEventListener('visibilitychange', resume)
      gl.deleteBuffer(buffer)
      dispose()
    }
  }, [apiRef, reduce])

  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.1, delay: TIMING.streamDelay, ease: 'easeOut' }}
      className='absolute inset-0 -z-10 size-full'
    />
  )
}

export default StreamCanvas
