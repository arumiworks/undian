'use client'

import { useEffect, useMemo, useRef } from 'react'

import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  MathUtils,
  Vector3,
  Vector4,
  BufferAttribute,
  Plane,
  Raycaster
} from 'three'
import type { ShaderMaterial, Points, PointLight } from 'three'

import { offsetPolyline, pointAt, tracesNear } from '@/components/shadcn-studio/blocks/hero-section-67/board-layout'
import type {
  BoardLayoutType,
  Vec2,
  RouteGroupType
} from '@/components/shadcn-studio/blocks/hero-section-67/board-layout'
import {
  heroClock,
  CURSOR,
  LOCAL,
  MAX_LOCAL,
  MAX_PULSES,
  PALETTE,
  SCROLL,
  SIGNAL,
  WAVE,
  FRAMING,
  PARTICLES,
  HOVER,
  IDLE,
  INTRO,
  NODES,
  SEQUENCE
} from '@/components/shadcn-studio/blocks/hero-section-67/data'
import type { SceneStoreRef, SceneStore } from '@/components/shadcn-studio/blocks/hero-section-67/data'

/**
 * Each trace is a flat ribbon wider than the copper itself. The shader draws the thin
 * core line plus a soft halo. That halo is the "bloom", limited to lit traces, so the
 * rest of the scene never blooms.
 */
const RIBBON = 4.5
const LIFT = 0.006

const STATIC_OFFSET = 100
const _head: Vec2 = [0, 0]

const traceVertexShader = /* glsl */ `
  attribute float aDist;
  attribute float aAcross;
  attribute float aGroup;
  attribute float aKind;
  attribute float aEnd;
  attribute float aTrace;
  attribute float aS;
  varying float vTrace;
  varying float vS;
  varying float vDist;
  varying float vAcross;
  varying float vGroup;
  varying float vKind;
  varying float vEnd;
  varying vec2 vXZ;

  void main() {
    vDist = aDist;
    vAcross = aAcross;
    vGroup = aGroup;
    vKind = aKind;
    vEnd = aEnd;
    vTrace = aTrace;
    vS = aS;
    vXZ = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const traceFragmentShader = /* glsl */ `
  #define MAX_PULSES ${MAX_PULSES}
  #define MAX_LOCAL ${MAX_LOCAL}
  uniform vec4 uPulseA[MAX_PULSES]; // group, head distance, strength, tail length
  uniform vec4 uPulseB[MAX_PULSES]; // reach, head length, end-fade distance
  uniform vec4 uLocalA[MAX_LOCAL]; // trace, head arc length, strength, direction
  uniform vec4 uLocalB[MAX_LOCAL]; // tail length, head length, end-fade distance
  uniform vec4 uLocalC[MAX_LOCAL]; // head x, head z, fade once past the end
  uniform float uReveal; // radius around a moving light where hidden traces show
  uniform float uRevealStrength;
  uniform vec3 uTrail; // x, z, strength: where the cursor just was
  uniform float uBase;
  uniform float uDim;
  uniform float uOuter;
  uniform float uStatic;
  uniform float uFore;
  uniform vec3 uFalloff; // near, mid, far
  uniform vec3 uCursor; // x, z, strength
  uniform float uCursorRadius;
  uniform vec3 uCopper;
  uniform vec3 uHot;
  uniform vec3 uWhite;
  varying float vDist;
  varying float vAcross;
  varying float vGroup;
  varying float vKind; // 1 optimised route, 0 route, -1 static wiring
  varying float vEnd;
  varying float vTrace;
  varying float vS;
  varying vec2 vXZ;

  void main() {
    float a = abs(vAcross);
    float core = 1.0 - smoothstep(0.15, 0.25, a);
    float halo = exp(-a * a * 7.0);

    // How much of the board shows: bright centre, edges sinking into the dark. The
    // scalable mode pushes that horizon outward.
    float r = length(vXZ * vec2(0.8, 1.15));
    float board = 1.0 - smoothstep(mix(4.0, 8.0, uOuter), mix(12.5, 20.0, uOuter), r);

    // Near / mid / far falloff for light, strongest right beside the processor.
    float falloff = r < 3.2
      ? mix(uFalloff.x, uFalloff.y, smoothstep(2.0, 3.2, r))
      : mix(uFalloff.y, uFalloff.z, smoothstep(3.2, 9.0, r));
    falloff = mix(falloff, 1.0, uOuter * smoothstep(3.0, 9.0, r) * 0.6);
    float fore = 1.0 + uFore * (1.0 - smoothstep(1.8, 4.0, r));

    // Keep the board directly behind the headline quiet. Only the centre column: the
    // upper-left and upper-right board beside it stays free to light up.
    float behindCopy = (1.0 - smoothstep(-9.0, -4.2, vXZ.y)) * (1.0 - smoothstep(2.8, 5.2, abs(vXZ.x)));
    float headline = 1.0 - behindCopy * 0.5;

    float lit = 0.0;
    float heat = 0.0;

    for (int i = 0; i < MAX_PULSES; i++) {
      vec4 p = uPulseA[i];
      if (p.z <= 0.0 || abs(p.x - vGroup) > 0.5) continue;
      float headLen = uPulseB[i].y;

      // The light stops at the end of each trace rather than running off it, then the
      // trace fades out over a fixed time instead of switching off.
      float headPos = min(p.y, vEnd);
      float behind = headPos - vDist;
      if (behind < -headLen * 3.0) continue;
      float endFade = 1.0 - smoothstep(0.0, max(uPulseB[i].z, 0.001), p.y - vEnd);

      // A bright point with a short tail: light travelling, not a trace changing colour.
      float point = exp(-(behind * behind) / (headLen * headLen));
      float tail = step(0.0, behind) * exp(-behind / p.w);
      float reach = 1.0 - smoothstep(uPulseB[i].x * 0.55, uPulseB[i].x, vDist);
      float landing = 0.55 + 0.45 * smoothstep(0.0, 0.6, vEnd - vDist);
      float k = p.z * reach * landing * endFade;
      lit += k * (point * 1.5 + tail * 0.5);
      heat += k * point;
    }

    // Local pulses: light born on the board near the cursor, running along one trace in
    // either direction. Weaker than processor pulses, and not subject to the chip falloff.
    float local = 0.0;
    float localHeat = 0.0;
    float wake = 0.0;

    for (int i = 0; i < MAX_LOCAL; i++) {
      vec4 p = uLocalA[i];
      if (p.z <= 0.0) continue;

      // A moving light reveals the hidden circuitry around it, whichever trace it is on.
      vec2 dh = vXZ - uLocalC[i].xy;
      wake += p.z * uLocalC[i].z * exp(-dot(dh, dh) / (uReveal * uReveal));
      if (abs(p.x - vTrace) > 0.5) continue;
      float headLen = uLocalB[i].y;
      float traceLen = vEnd - (vDist - vS);
      float headPos = clamp(p.y, 0.0, traceLen);
      float over = p.w > 0.0 ? p.y - traceLen : -p.y;
      float endFade = 1.0 - smoothstep(0.0, max(uLocalB[i].z, 0.001), over);
      float behind = (headPos - vS) * p.w;
      if (behind < -headLen * 3.0) continue;
      float point = exp(-(behind * behind) / (headLen * headLen));
      float tail = step(0.0, behind) * exp(-behind / uLocalB[i].x);
      local += p.z * endFade * (point * 1.4 + tail * 0.5);
      localHeat += p.z * endFade * point;
    }

    // Reduced motion: a still, gentle glow that falls off away from the chip.
    lit += uStatic * 0.3 * exp(-vDist / 3.0);

    // The cursor reveals only the traces nearest it, never the whole board. A fading trail
    // keeps the region it just left faintly lit, so the light migrates instead of jumping.
    vec2 toCursor = vXZ - uCursor.xy;
    vec2 toTrail = vXZ - uTrail.xy;
    float r2 = uCursorRadius * uCursorRadius;
    float near = uCursor.z * exp(-dot(toCursor, toCursor) / r2) + uTrail.z * exp(-dot(toTrail, toTrail) / (r2 * 1.3));

    float keep = vKind > 0.5 ? 1.0 : 1.0 - uDim;
    float kindK = keep * (vKind < -0.5 ? 0.7 : 1.0);
    float nearChip = 1.0 + 1.6 * (1.0 - smoothstep(1.7, 4.5, r));
    vec3 hot = mix(uHot, uWhite, clamp(heat, 0.0, 1.0) * 0.8);
    vec3 col = uCopper * uBase * nearChip * kindK * core * (1.0 + near * 2.0)
      + hot * lit * keep * falloff * fore * (core * 0.95 + halo * 0.45);

    // What the cursor and passing light reveal is exempt from most of the horizon, so the
    // dark far board, invisible at rest, still shows its traces when something moves there.
    float shown = near + wake * uRevealStrength;
    vec3 revealed = uCopper * shown * kindK * core * (1.0 + shown * 2.0) * mix(board, 1.0, 0.8);

    // Local pulses belong to the part of the board they run on, so they are exempt from
    // the chip's distance falloff and only lightly dimmed by the board's horizon.
    vec3 localHot = mix(uHot, uWhite, clamp(localHeat, 0.0, 1.0) * 0.8);
    vec3 localCol = localHot * local * keep * (core * 0.95 + halo * 0.45) * mix(board, 1.0, 0.75);

    gl_FragColor = vec4((col * board + revealed + localCol) * headline, 1.0);
  }
`

const buildGeometry = (layout: BoardLayoutType) => {
  const pos: number[] = []
  const dist: number[] = []
  const across: number[] = []
  const group: number[] = []
  const kind: number[] = []
  const end: number[] = []
  const traceIdx: number[] = []
  const arc: number[] = []
  const index: number[] = []

  layout.traces.forEach((tr, ti) => {
    const hw = (tr.width * RIBBON) / 2
    const left = offsetPolyline(tr.points, hw)
    const right = offsetPolyline(tr.points, -hw)
    const base = pos.length / 3
    const isStatic = tr.group < 0
    const origin = isStatic ? STATIC_OFFSET : tr.origin
    const k = isStatic ? -1 : tr.optimized ? 1 : 0

    for (let i = 0; i < tr.points.length; i++) {
      pos.push(left[i][0], LIFT, left[i][1], right[i][0], LIFT, right[i][1])
      dist.push(origin + tr.cum[i], origin + tr.cum[i])
      across.push(1, -1)
      group.push(tr.group, tr.group)
      kind.push(k, k)
      end.push(origin + tr.length, origin + tr.length)
      traceIdx.push(ti, ti)
      arc.push(tr.cum[i], tr.cum[i])
    }

    for (let i = 0; i < tr.points.length - 1; i++) {
      const a = base + i * 2

      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  })

  const g = new BufferGeometry()

  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('aDist', new Float32BufferAttribute(dist, 1))
  g.setAttribute('aAcross', new Float32BufferAttribute(across, 1))
  g.setAttribute('aGroup', new Float32BufferAttribute(group, 1))
  g.setAttribute('aKind', new Float32BufferAttribute(kind, 1))
  g.setAttribute('aEnd', new Float32BufferAttribute(end, 1))
  g.setAttribute('aTrace', new Float32BufferAttribute(traceIdx, 1))
  g.setAttribute('aS', new Float32BufferAttribute(arc, 1))
  g.setIndex(index)
  g.computeBoundingSphere()

  return g
}

export const CircuitPaths = ({ storeRef, layout }: { storeRef: SceneStoreRef; layout: BoardLayoutType }) => {
  const materialRef = useRef<ShaderMaterial>(null)

  const geometry = useMemo(() => buildGeometry(layout), [layout])

  const uniforms = useMemo(
    () => ({
      uPulseA: { value: Array.from({ length: MAX_PULSES }, () => new Vector4()) },
      uPulseB: { value: Array.from({ length: MAX_PULSES }, () => new Vector4()) },
      uBase: { value: 0 },
      uDim: { value: 0 },
      uOuter: { value: 0 },
      uStatic: { value: 0 },
      uFore: { value: 0 },
      uFalloff: { value: new Vector3(...SIGNAL.falloff) },
      uLocalA: { value: Array.from({ length: MAX_LOCAL }, () => new Vector4()) },
      uLocalB: { value: Array.from({ length: MAX_LOCAL }, () => new Vector4()) },
      uLocalC: { value: Array.from({ length: MAX_LOCAL }, () => new Vector4()) },
      uReveal: { value: WAVE.reveal },
      uRevealStrength: { value: WAVE.revealStrength },
      uCursor: { value: new Vector3() },
      uTrail: { value: new Vector3() },
      uCursorRadius: { value: CURSOR.radius },
      uCopper: { value: new Color(PALETTE.copper) },
      uHot: { value: new Color(PALETTE.hot) },
      uWhite: { value: new Color(PALETTE.white) }
    }),
    []
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(() => {
    const material = materialRef.current

    if (!material) return
    const store = storeRef.current
    const u = material.uniforms
    const L = store.level
    const t = heroClock(store)
    const a = u.uPulseA.value as Vector4[]
    const b = u.uPulseB.value as Vector4[]
    let n = 0

    for (const p of store.pulses) {
      if (n >= MAX_PULSES) break
      const head = (t - p.born) * p.speed

      if (head < 0) continue

      a[n].set(p.group, head, p.strength * MathUtils.smoothstep(t - p.born, 0, SIGNAL.appear), p.tail)
      b[n].set(p.reach, p.head, p.fade, 0)
      n++
    }

    for (; n < MAX_PULSES; n++) a[n].z = 0

    const la = u.uLocalA.value as Vector4[]
    const lb = u.uLocalB.value as Vector4[]
    const lc = u.uLocalC.value as Vector4[]
    let m = 0

    for (const p of store.localPulses) {
      if (m >= MAX_LOCAL) break
      if (p.arrived) continue
      const tr = layout.traces[p.trace]
      const s = p.s0 + p.dir * (t - p.born) * p.speed

      pointAt(tr, MathUtils.clamp(s, 0, tr.length), _head)
      const over = p.dir > 0 ? s - tr.length : -s

      lc[m].set(_head[0], _head[1], 1 - MathUtils.smoothstep(over, 0, p.fade + p.tail * 2), 0)
      la[m].set(p.trace, s, p.strength * MathUtils.smoothstep(t - p.born, 0, SIGNAL.appear), p.dir)
      lb[m].set(p.tail, LOCAL.head, p.fade, 0)
      m++
    }

    for (; m < MAX_LOCAL; m++) la[m].z = 0

    u.uBase.value = SIGNAL.idleTrace * L.intro * (1 + L.scroll * SCROLL.brighten + L.outer * 0.5)
    u.uDim.value = L.dim
    u.uOuter.value = L.outer
    u.uStatic.value = store.reducedMotion ? 1 : 0
    u.uFore.value = L.fore
    ;(u.uCursor.value as Vector3).set(L.cursorX, L.cursorZ, L.cursor * CURSOR.strength)
    ;(u.uTrail.value as Vector3).set(L.trailX, L.trailZ, L.cursor * CURSOR.strength * 0.5)
  })

  return (
    <mesh geometry={geometry} frustumCulled={false} renderOrder={2}>
      <shaderMaterial
        ref={materialRef}
        args={[{ uniforms, vertexShader: traceVertexShader, fragmentShader: traceFragmentShader }]}
        transparent
        side={DoubleSide}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  )
}

const particleVertexShader = /* glsl */ `
  attribute float aAlpha;
  uniform float uScale;
  uniform float uSize;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aAlpha > 0.002 ? uSize * uScale / -mv.z : 0.0;
  }
`

const particleFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float g = smoothstep(0.5, 0.0, d);
    g *= g;
    gl_FragColor = vec4(uColor * g * vAlpha, 1.0);
  }
`

const particleCount = (compact: boolean) => (compact ? PARTICLES.mobile : PARTICLES.desktop)

type DataParticlesProps = {
  storeRef: SceneStoreRef
  layout: BoardLayoutType
  compact: boolean
}

export const DataParticles = ({ storeRef, layout, compact }: DataParticlesProps) => {
  const pointsRef = useRef<Points>(null)
  const materialRef = useRef<ShaderMaterial>(null)

  const size = useThree(s => s.size)
  const dpr = useThree(s => s.viewport.dpr)

  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const n = particleCount(compact)

    g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aAlpha', new BufferAttribute(new Float32Array(n), 1))

    return g
  }, [compact])

  const uniforms = useMemo(
    () => ({
      uScale: { value: 1 },
      uSize: { value: PARTICLES.size },
      uColor: { value: new Color(PALETTE.white) }
    }),
    []
  )

  const count = particleCount(compact)

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(() => {
    const points = pointsRef.current
    const material = materialRef.current

    if (!points || !material) return
    const store = storeRef.current
    const t = heroClock(store)
    const pos = points.geometry.attributes.position as BufferAttribute
    const alpha = points.geometry.attributes.aAlpha as BufferAttribute
    const p: Vec2 = [0, 0]
    let n = 0

    material.uniforms.uScale.value = (size.height * dpr) / (2 * Math.tan(MathUtils.degToRad(FRAMING.fov / 2)))

    for (const pulse of store.pulses) {
      const head = (t - pulse.born) * pulse.speed

      for (const rider of pulse.riders) {
        if (n >= count) break
        const trace = layout.traces[rider.trace]
        const s = head - rider.lag - trace.origin

        if (s <= 0 || s >= trace.length) continue
        pointAt(trace, s, p)
        const reach = 1 - MathUtils.smoothstep(s, pulse.reach * 0.45, pulse.reach)
        const ends = MathUtils.smoothstep(s, 0, 0.35) * (1 - MathUtils.smoothstep(s, trace.length - 0.8, trace.length))

        pos.setXYZ(n, p[0], 0.018, p[1])
        alpha.setX(n, pulse.strength * reach * ends * (rider.lag > 0.2 ? 0.6 : 1))
        n++
      }
    }

    for (let i = n; i < count; i++) alpha.setX(i, 0)
    pos.needsUpdate = true
    alpha.needsUpdate = true
  })

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false} renderOrder={3}>
      <shaderMaterial
        ref={materialRef}
        args={[{ uniforms, vertexShader: particleVertexShader, fragmentShader: particleFragmentShader }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

const BOARD_PLANE = new Plane(new Vector3(0, 1, 0), 0)
const _ray = new Raycaster()
const _hit = new Vector3()
const _p: Vec2 = [0, 0]

type CandidateType = { x: number; z: number; power: number }

type PulseLightsProps = { storeRef: SceneStoreRef; layout: BoardLayoutType; count: number }

/**
 * A fixed pool of point lights. Each frame they move to the brightest pulse heads near
 * the chip, so the board and the chip's edges catch the light as it passes. Lights are
 * never created or removed: that would recompile every material in the scene.
 */
export const PulseLights = ({ storeRef, layout, count }: PulseLightsProps) => {
  const pool = useRef<(PointLight | null)[]>([])
  const cursorLight = useRef<PointLight>(null)
  const candidates = useRef<CandidateType[]>([])
  const spare = useRef<CandidateType[]>([])

  useFrame((state, delta) => {
    const store = storeRef.current
    const L = store.level
    const t = heroClock(store)
    const dt = Math.min(delta, 0.05)
    const list = candidates.current

    // Candidates are reused from frame to frame, so a busy board allocates nothing per frame.
    const add = (x: number, z: number, power: number) => {
      const c = spare.current[list.length] ?? (spare.current[list.length] = { x: 0, z: 0, power: 0 })

      c.x = x
      c.z = z
      c.power = power
      list.push(c)
    }

    if (store.pointerActive && !store.chipHover && !store.reducedMotion && !store.compact) {
      _ray.setFromCamera(state.pointer, state.camera)

      if (_ray.ray.intersectPlane(BOARD_PLANE, _hit)) {
        store.board.x = _hit.x
        store.board.z = _hit.z
        store.board.active = Math.abs(_hit.x) < 15.5 && _hit.z > -17.5 && _hit.z < 9
      }
    } else store.board.active = false

    list.length = 0

    for (const p of store.pulses) {
      const group = layout.groups[p.group]
      const trace = layout.traces[group.main]
      const head = (t - p.born) * p.speed

      if (head <= 0 || head > Math.min(trace.length, p.reach)) continue
      pointAt(trace, head, _p)
      const r = Math.hypot(_p[0], _p[1])

      if (r > 6.5) continue
      const fade = (1 - MathUtils.smoothstep(head, p.reach * 0.55, p.reach)) * (1 - MathUtils.smoothstep(r, 3.5, 6.5))

      add(_p[0], _p[1], p.strength * fade)
    }

    for (const lp of store.localPulses) {
      if (lp.arrived) continue
      const tr = layout.traces[lp.trace]
      const s = lp.s0 + lp.dir * (t - lp.born) * lp.speed

      if (s < 0 || s > tr.length) continue
      pointAt(tr, s, _p)
      add(_p[0], _p[1], lp.strength * 0.55)
    }

    list.sort((a, b) => b.power - a.power)

    pool.current.forEach((light, i) => {
      if (!light) return
      const c = list[i]

      if (c) {
        light.position.set(c.x, 0.14, c.z)
        light.intensity = SIGNAL.falloff[0] * c.power * 0.45 * L.intro
      } else light.intensity = 0
    })

    const cl = cursorLight.current

    if (cl) {
      cl.position.x = MathUtils.damp(cl.position.x, L.cursorX, 6, dt)
      cl.position.z = MathUtils.damp(cl.position.z, L.cursorZ, 6, dt)
      cl.intensity = L.cursor * CURSOR.light * L.intro
    }
  })

  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <pointLight
          key={i}
          ref={light => {
            pool.current[i] = light
          }}
          color={PALETTE.glowWarm}
          intensity={0}
          distance={1.2}
          decay={2}
        />
      ))}
      <pointLight
        ref={cursorLight}
        position={[0, 0.75, 0]}
        color={PALETTE.glowPale}
        intensity={0}
        distance={2.8}
        decay={2}
      />
    </group>
  )
}

const MAX_NODE_PULSES = 12
const MAX_FLASHES = 10

type Pick = 'near' | 'optimized' | 'any' | 'long' | 'spread'
type Band = keyof typeof SIGNAL.duration

/**
 * How a pulse should travel. Speed is never set directly: it comes from a travel time
 * chosen inside a band, so a pulse always takes long enough to be followed by eye.
 */
type TuningType = {
  band?: Band

  pace?: number

  reach?: number
  strength: number

  idle?: boolean

  wakeEnd?: boolean

  hops?: number

  outward?: boolean
}

type ScheduledType = { at: number; group: number; tuning: TuningType }

type HopType = {
  at: number
  x: number
  z: number

  bus: number
  hops: number
  seekChip: boolean
  strength: number
  idle: boolean
  outward: boolean
  band: Band
}

type QueuedType = { at: number; trace: number; s: number; toChip: boolean; hops: number }

type SpawnOptsType = {
  dir?: 1 | -1
  toChip?: boolean
  band?: Band
  strength?: number
  hops?: number
  seekChip?: boolean
  idle?: boolean
  outward?: boolean
}

type Mode = 'idle' | 'pcb-hover' | 'chip-hover'
type Step = 'core' | 'contacts' | 'main' | 'left' | 'right' | 'upperLeft' | 'upperRight' | 'long'

const STEPS = (['core', 'contacts', 'main', 'left', 'right', 'upperLeft', 'upperRight', 'long'] as Step[]).map(
  step => ({ step, at: SEQUENCE[step] })
)

const INTERACTIVE: TuningType = { band: 'hover', strength: 1.15 }

const smooth = (a: number, b: number, x: number) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1)

  return t * t * (3 - 2 * t)
}

const between = ([a, b]: readonly [number, number]) => a + (b - a) * Math.random()
const count = ([a, b]: readonly [number, number]) => a + Math.floor(Math.random() * (b - a + 1))

const travelTime = (length: number, band?: Band) => {
  const b = band ?? (length < 4 ? 'near' : length < 8 ? 'medium' : 'long')
  const [lo, hi] = SIGNAL.duration[b]
  const f = MathUtils.clamp((length - 1.5) / 10, 0, 1)

  return (lo + (hi - lo) * f) * (1 + (Math.random() * 2 - 1) * SIGNAL.variation)
}

const tailFor = (length: number) => Math.max(0.12, (length * SIGNAL.tail) / 2.3)

const settle = (current: number, target: number, up: number, down: number, dt: number) =>
  MathUtils.damp(current, target, target > current ? up : down, dt)

const shuffle = <T,>(list: T[]) => {
  const out = list.slice()

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    ;[out[i], out[j]] = [out[j], out[i]]
  }

  return out
}

const angleGap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

const byDirection = (groups: RouteGroupType[], x: number, z: number) => {
  const toward = Math.atan2(z, x)

  return groups
    .map(g => ({ g, score: angleGap(g.angle, toward) + Math.random() * 0.5 }))
    .sort((a, b) => a.score - b.score)
    .map(e => e.g)
}

const pickGroups = (groups: RouteGroupType[], n: number, pick: Pick, store: SceneStore) => {
  let pool: RouteGroupType[]

  if (pick === 'optimized') pool = shuffle(groups.filter(g => g.optimized))
  else if (pick === 'long')
    pool = shuffle(
      groups
        .slice()
        .sort((a, b) => b.reach - a.reach)
        .slice(0, 12)
    )
  else if (pick === 'near')
    pool = store.chipHover ? byDirection(groups, store.chipPoint.x, store.chipPoint.z) : shuffle(groups)
  else if (pick === 'spread') {
    const bySide = [0, 1, 2, 3].map(s => shuffle(groups.filter(g => g.side === s)))

    pool = []

    for (let i = 0; pool.length < groups.length; i++) {
      let added = false

      for (const list of bySide)
        if (list[i]) {
          pool.push(list[i])
          added = true
        }

      if (!added) break
    }
  } else pool = shuffle(groups)

  return pool.slice(0, n)
}

// Drops, in place and in order, every item `keep` rejects, so the per-frame clean-up allocates no new array
const keepWhere = <T,>(list: T[], keep: (item: T) => boolean) => {
  let n = 0

  for (let i = 0; i < list.length; i++) {
    const item = list[i]

    if (keep(item)) list[n++] = item
  }

  list.length = n
}

export const SignalDirector = ({ storeRef, layout }: { storeRef: SceneStoreRef; layout: BoardLayoutType }) => {
  const state = useRef({
    introFired: false,
    revealsFired: false,

    emblemAt: Infinity,
    coreKick: 0,
    markKick: 0,
    mode: 'idle' as Mode,
    resumeAt: 0,

    nextCycle: INTRO.coreOn + SEQUENCE.cycle,

    cycleStart: -1,
    nextStep: 0,
    hoverWas: false,
    nextHoverBurst: 0,
    nextFollow: 0,
    lastFollowAngle: 0,
    nextLocal: 0,
    lastLocalAt: -10,
    nextLocalNode: 0,
    lastLocal: { x: 1e3, z: 1e3 },
    recentTraces: [] as number[],
    queue: [] as ScheduledType[],
    hopQueue: [] as HopType[],
    localQueue: [] as QueuedType[],
    nodeQueue: [] as { at: number; node: number; strength: number }[]
  })

  useFrame((_, delta) => {
    const store = storeRef.current
    const s = state.current
    const L = store.level
    const dt = Math.min(delta, 0.05)
    const t = heroClock(store)
    const reduce = store.reducedMotion

    const boardHover =
      store.board.active &&
      t - store.pointerMovedAt < CURSOR.still &&
      !store.chipHover &&
      !reduce &&
      Math.hypot(store.board.x, store.board.z) > CURSOR.deadZone

    const mode: Mode = store.chipHover ? 'chip-hover' : boardHover ? 'pcb-hover' : 'idle'

    if (mode !== 'idle' && s.mode === 'idle') {
      s.cycleStart = -1
    }

    if (mode === 'idle' && s.mode !== 'idle') {
      s.resumeAt = t + between(IDLE.resume)
      s.nextCycle = s.resumeAt
    }

    s.mode = mode

    L.intro = reduce ? 1 : smooth(0, INTRO.lights, t)
    L.pointerX = MathUtils.damp(L.pointerX, reduce ? 0 : store.pointer.x, 2.2, dt)
    L.pointerY = MathUtils.damp(L.pointerY, reduce ? 0 : store.pointer.y, 2.2, dt)
    L.scroll = MathUtils.damp(L.scroll, store.scroll, 6, dt)
    L.hover = settle(L.hover, store.chipHover ? 1 : 0, 7, HOVER.settle, dt)
    L.cursor = settle(L.cursor, boardHover ? 1 : 0, 5, CURSOR.fade, dt)

    if (boardHover) {
      if (L.cursor < 0.05) {
        L.cursorX = L.trailX = store.board.x
        L.cursorZ = L.trailZ = store.board.z
      }

      L.cursorX = MathUtils.damp(L.cursorX, store.board.x, CURSOR.follow, dt)
      L.cursorZ = MathUtils.damp(L.cursorZ, store.board.z, CURSOR.follow, dt)
    }

    L.trailX = MathUtils.damp(L.trailX, L.cursorX, CURSOR.trail, dt)
    L.trailZ = MathUtils.damp(L.trailZ, L.cursorZ, CURSOR.trail, dt)

    s.coreKick *= Math.exp(-dt * 2.2)
    s.markKick *= Math.exp(-dt * 2.5)
    const coreOn = reduce ? 1 : smooth(INTRO.coreOn - 0.1, INTRO.coreOn + 0.3, t)
    const breathe = reduce ? 0 : Math.sin(t * 1.25) * IDLE.breathe
    const coreTarget = coreOn * (0.4 + breathe + L.hover * HOVER.core) + s.coreKick

    L.core = settle(L.core, coreTarget, 6, 2.6, dt)
    L.beam = settle(L.beam, coreOn * (0.45 + s.coreKick * 0.5 + L.scroll * 0.2), 5, 2.5, dt)
    L.lift = MathUtils.damp(L.lift, store.chipHover ? HOVER.lift : 0, 4, dt)

    const markTarget = coreOn * (0.12 + L.hover * 0.75 + s.coreKick * 0.4 + s.markKick)

    L.mark = settle(L.mark, Math.min(1.2, markTarget), 3.5, HOVER.settle, dt)

    const actTarget = Math.max(store.chipHover ? 1 : 0, Math.min(1, s.coreKick * 1.2))

    L.act = settle(L.act, reduce ? 0.35 : actTarget, 6, HOVER.settle, dt)

    if (reduce) {
      store.pulses.length = 0
      store.nodePulses.length = 0
      store.localPulses.length = 0
      store.flashes.length = 0
      s.queue.length = 0
      s.hopQueue.length = 0
      s.localQueue.length = 0

      return
    }

    const enqueue = (list: RouteGroupType[], start: number, offsets: number[] | number, tuning: TuningType) =>
      list.forEach((g, i) =>
        s.queue.push({
          at: start + (Array.isArray(offsets) ? (offsets[i] ?? i * 0.1) : i * offsets) + Math.random() * 0.03,
          group: g.id,
          tuning
        })
      )

    const wakeNode = (node: number, at: number, strength: number) => {
      if (node >= 0 && !s.nodeQueue.some(q => q.node === node)) s.nodeQueue.push({ at, node, strength })
    }

    const wakeNodes = (n: number, start: number, strength: number) =>
      shuffle(layout.nodes.map((_, i) => i))
        .slice(0, n)
        .forEach((node, i) => wakeNode(node, start + i * 0.22 + Math.random() * 0.15, strength))

    const activateContacts = (at: number) => {
      store.contacts.start = at
      store.contacts.seed = Math.random() * 100
    }

    const nearestNode = (x: number, z: number, within: number) => {
      let best = -1
      let bestD = within

      layout.nodes.forEach((n, i) => {
        const d = Math.hypot(n.x - x, n.z - z)

        if (d < bestD) {
          bestD = d
          best = i
        }
      })

      return best
    }

    const spawnLocal = (trace: number, s0: number, o: SpawnOptsType = {}) => {
      if (store.localPulses.length >= LOCAL.max) return 0
      const tr = layout.traces[trace]
      let dir: 1 | -1 = o.toChip ? -1 : (o.dir ?? (Math.random() < 0.5 ? 1 : -1))
      let travel = dir > 0 ? tr.length - s0 : s0

      if (!o.toChip && o.dir === undefined && travel < 0.9) {
        dir = dir > 0 ? -1 : 1
        travel = dir > 0 ? tr.length - s0 : s0
      }

      if (travel < 0.6) return 0

      const duration = Math.max(0.7, travelTime(travel, travel > 6 ? 'long' : (o.band ?? 'local')))
      const speed = travel / duration

      store.localPulses.push({
        trace,
        s0,
        dir,
        born: t,
        speed,
        strength: o.strength ?? LOCAL.strength,
        tail: tailFor(travel),
        fade: speed * SIGNAL.endFade,
        toChip: !!o.toChip,
        arrived: false,
        hops: o.hops ?? 0,
        seekChip: !!o.seekChip,
        idle: !!o.idle,
        outward: !!o.outward,
        landed: false
      })

      s.recentTraces.push(trace)
      if (s.recentTraces.length > 8) s.recentTraces.shift()

      return duration
    }

    const handOn = (h: HopType) => {
      store.flashes.push({ x: h.x, z: h.z, born: h.at - WAVE.junction, strength: h.strength })
      if (store.flashes.length > MAX_FLASHES) store.flashes.shift()
      wakeNode(nearestNode(h.x, h.z, 1.1), h.at, 0.7)

      if (h.hops < 0) return

      const near = tracesNear(layout.index, h.x, h.z, h.seekChip ? WAVE.chipReach : WAVE.reach).filter(c => {
        const tr = layout.traces[c.trace]

        return tr.bus !== h.bus && tr.length > 1 && !s.recentTraces.includes(c.trace)
      })

      const opts = { band: h.band, strength: h.strength, idle: h.idle, outward: h.outward }

      if (h.seekChip) {
        const route = near.find(
          c => layout.traces[c.trace].group >= 0 && layout.traces[c.trace].origin === 0 && c.s > 1.2
        )

        if (route && spawnLocal(route.trace, route.s, { ...opts, toChip: true })) return
      }

      const leaving = near.slice(0, h.outward ? 6 : 4).map(c => {
        const tr = layout.traces[c.trace]
        const dir: 1 | -1 = c.s < tr.length / 2 ? 1 : -1
        const [ex, ez] = dir > 0 ? tr.points[tr.points.length - 1] : tr.points[0]

        return { c, dir, score: Math.hypot(ex, ez) + Math.max(0, -ez) * 0.8 + Math.random() * 0.6 }
      })

      const from = Math.hypot(h.x, h.z) + Math.max(0, -h.z) * 0.8

      const order = h.outward ? leaving.filter(l => l.score > from).sort((a, b) => b.score - a.score) : shuffle(leaving)

      for (const { c, dir } of order)
        if (spawnLocal(c.trace, c.s, { ...opts, dir, hops: h.hops, seekChip: h.seekChip })) return
    }

    if (!s.introFired && t >= INTRO.coreOn) {
      s.introFired = true
      s.coreKick = 0.7
      activateContacts(t)
      enqueue(pickGroups(layout.groups, 5, 'spread', store), INTRO.firstPulse, 0.12, { strength: 1 })
    }

    if (!s.revealsFired && t >= INTRO.reveals) {
      s.revealsFired = true

      const at = (i: number) => INTRO.reveals + i * INTRO.revealStagger + 0.1

      enqueue(pickGroups(layout.groups, 1, 'any', store), at(0), 0, {
        band: 'near',
        pace: 0.9,
        strength: 0.75
      })
      enqueue(shuffle(layout.groups.filter(g => g.far)).slice(0, 1), at(1), 0, {
        band: 'long',
        strength: 0.6,
        wakeEnd: true
      })
      enqueue(pickGroups(layout.groups, 1, 'optimized', store), at(2), 0, {
        pace: 1.2,
        strength: 0.5
      })
      s.emblemAt = at(3)
    }

    if (t >= s.emblemAt) {
      s.emblemAt = Infinity
      s.markKick = Math.max(s.markKick, 0.45)
    }

    if (store.chipHover && !s.hoverWas) {
      const n = count(HOVER.routes)
      const far = shuffle(layout.groups.filter(g => g.far)).slice(0, count(HOVER.farRoutes))

      s.coreKick = Math.max(s.coreKick, 0.45)
      activateContacts(t + 0.08)
      enqueue(pickGroups(layout.groups, n, 'near', store), t + HOVER.delay, HOVER.stagger, INTERACTIVE)
      enqueue(far, t + HOVER.delay + 0.3, 0.3, { band: 'long', reach: 3, strength: 0.95, wakeEnd: true, hops: 1 })
      wakeNodes(Math.max(0, HOVER.nodes - far.length), t + HOVER.delay + 0.8, 0.8)
      s.nextHoverBurst = t + HOVER.repeatEvery
      s.nextFollow = t + HOVER.delay + 0.9
      s.lastFollowAngle = Math.atan2(store.chipPoint.z, store.chipPoint.x)
    }

    s.hoverWas = store.chipHover

    if (store.chipHover) {
      if (t >= s.nextHoverBurst) {
        s.coreKick = Math.max(s.coreKick, 0.25)
        enqueue(pickGroups(layout.groups, 3, 'near', store), t, [0, 0.14, 0.3], INTERACTIVE)
        s.nextHoverBurst = t + HOVER.repeatEvery
      }

      const angle = Math.atan2(store.chipPoint.z, store.chipPoint.x)

      if (t >= s.nextFollow && angleGap(angle, s.lastFollowAngle) > 0.35) {
        enqueue(byDirection(layout.groups, store.chipPoint.x, store.chipPoint.z).slice(0, 1), t, 0, INTERACTIVE)
        s.lastFollowAngle = angle
        s.nextFollow = t + HOVER.followEvery
      }
    }

    if (store.burstRequest) {
      store.burstRequest = false
      s.coreKick = 0.6
      activateContacts(t)
      enqueue(pickGroups(layout.groups, 6, 'spread', store), t + HOVER.delay, HOVER.stagger, INTERACTIVE)
      wakeNodes(2, t + HOVER.delay + 0.6, 0.9)
    }

    if (boardHover) {
      const bx = store.board.x
      const bz = store.board.z
      const moved = Math.hypot(bx - s.lastLocal.x, bz - s.lastLocal.z)
      const entering = moved > 1.2 && t - s.lastLocalAt > 0.35
      const upper = bz < -4

      if (entering || t >= s.nextLocal) {
        const near = tracesNear(layout.index, bx, bz, CURSOR.radius * (upper ? 1.1 : 0.8))
        const buses = new Set<number>()
        const picked: typeof near = []

        for (const c of near) {
          const tr = layout.traces[c.trace]

          if (tr.length <= 1 || s.recentTraces.includes(c.trace) || buses.has(tr.bus)) continue
          buses.add(tr.bus)
          picked.push(c)
        }

        const want = entering ? count(upper ? LOCAL.enter : [2, 3]) : count(LOCAL.stay)

        picked.slice(0, want).forEach((c, i) => {
          const tr = layout.traces[c.trace]
          const route = tr.group >= 0 && tr.origin === 0

          s.localQueue.push({
            at: t + i * (entering ? LOCAL.enterStagger : 0.3),
            trace: c.trace,
            s: c.s,
            toChip: route && Math.random() < LOCAL.toChip,
            hops: count(LOCAL.hops)
          })
        })

        if (picked.length && t >= s.nextLocalNode) {
          const node = nearestNode(bx, bz, upper ? 4 : 3)

          if (node >= 0) {
            wakeNode(node, t + 0.5, 0.75)
            s.nextLocalNode = t + LOCAL.nodeEvery
          }
        }

        s.lastLocal.x = bx
        s.lastLocal.z = bz
        s.lastLocalAt = t
        s.nextLocal = t + between(LOCAL.every)
      }
    }

    if (mode === 'idle' && t >= s.resumeAt && s.cycleStart < 0 && t >= s.nextCycle) {
      s.cycleStart = t
      s.nextStep = 0
      s.nextCycle = t + SEQUENCE.cycle
    }

    if (s.cycleStart >= 0) {
      const wave: TuningType = { strength: IDLE.strength, idle: true, outward: true }

      const side = (n: number, count: number) =>
        shuffle(layout.groups.filter(g => g.side === n && !g.far)).slice(0, count)

      const upper = (left: boolean) => layout.groups.filter(g => g.uplink && g.side === (left ? 2 : 0))

      while (s.nextStep < STEPS.length && t - s.cycleStart >= STEPS[s.nextStep].at) {
        const { step } = STEPS[s.nextStep++]

        if (step === 'core') {
          s.coreKick = Math.max(s.coreKick, 0.6)
          s.markKick = Math.max(s.markKick, 0.25)
        } else if (step === 'contacts') activateContacts(t)
        else if (step === 'main')
          enqueue(pickGroups(layout.groups, 4, 'spread', store), t, 0.12, { ...wave, reach: 0.7 })
        else if (step === 'left') enqueue(side(2, 2), t, 0.18, { ...wave, hops: SEQUENCE.sideHops })
        else if (step === 'right') enqueue(side(0, 2), t, 0.18, { ...wave, hops: SEQUENCE.sideHops })
        else if (step === 'upperLeft' || step === 'upperRight')
          enqueue(upper(step === 'upperLeft'), t, 0.2, {
            ...wave,
            band: 'medium',
            hops: SEQUENCE.upperHops
          })
        else if (step === 'long')
          enqueue(
            pickGroups(
              layout.groups.filter(g => !g.far),
              2,
              'long',
              store
            ),
            t,
            0.25,
            {
              ...wave,
              band: 'long',
              reach: 1.6,
              wakeEnd: true,
              hops: SEQUENCE.longHops
            }
          )
      }

      if (s.nextStep >= STEPS.length) s.cycleStart = -1
    }

    for (let i = s.queue.length - 1; i >= 0; i--) {
      const item = s.queue[i]

      if (item.at > t) continue
      s.queue.splice(i, 1)
      const group = layout.groups[item.group]
      const tuning = item.tuning
      const main = layout.traces[group.main]

      const reachK = tuning.hops
        ? Math.max(tuning.reach ?? 1, (main.length + 0.6) / (SIGNAL.reach * 0.55))
        : (tuning.reach ?? 1)

      const length = Math.min(SIGNAL.reach * reachK, group.reach)
      const duration = Math.max(0.7, travelTime(length, tuning.band) * (tuning.pace ?? 1))
      const speed = length / duration

      const riders = shuffle(
        group.traces.filter(ti => layout.traces[ti].length > 1.2 && layout.traces[ti].origin === 0)
      )
        .slice(0, store.compact ? 1 : PARTICLES.perPulse)
        .map((trace, k) => ({ trace, lag: 0.05 + k * 0.3 + Math.random() * 0.08 }))

      store.pulses.push({
        group: group.id,
        born: item.at,
        speed,
        strength: tuning.strength,
        reach: SIGNAL.reach * reachK,
        tail: tailFor(length),
        head: SIGNAL.head,
        length,
        fade: speed * SIGNAL.endFade,
        riders
      })

      if (tuning.hops && main.length <= length) {
        const end = main.points[main.points.length - 1]

        s.hopQueue.push({
          at: item.at + main.length / speed + WAVE.junction,
          x: end[0],
          z: end[1],
          bus: main.bus,
          hops: tuning.hops - 1,
          seekChip: false,
          strength: Math.max(tuning.strength, IDLE.strength),
          idle: !!tuning.idle,
          outward: !!tuning.outward,
          band: tuning.idle ? 'idle' : 'local'
        })
      }

      if (tuning.wakeEnd) wakeNode(group.endNode, item.at + duration, 0.9)
      if (store.pulses.length > MAX_PULSES) store.pulses.shift()
    }

    for (let i = s.localQueue.length - 1; i >= 0; i--) {
      const item = s.localQueue[i]

      if (item.at > t) continue
      s.localQueue.splice(i, 1)
      spawnLocal(item.trace, item.s, { toChip: item.toChip, hops: item.hops })
    }

    for (let i = s.hopQueue.length - 1; i >= 0; i--) {
      const item = s.hopQueue[i]

      if (item.at > t) continue
      s.hopQueue.splice(i, 1)
      handOn(item)
    }

    keepWhere(store.pulses, p => (t - p.born) * p.speed < p.length + p.fade + p.tail * 2)

    keepWhere(store.localPulses, p => {
      const tr = layout.traces[p.trace]
      const head = p.s0 + p.dir * (t - p.born) * p.speed

      if (p.toChip && !p.arrived && head <= 0.05) {
        p.arrived = true
        p.landed = true
        store.inbound.at = t
        store.inbound.angle = Math.atan2(tr.points[0][1], tr.points[0][0])
        s.coreKick = Math.max(s.coreKick, 0.22)
        s.markKick = Math.max(s.markKick, 0.3)
      }

      if (!p.landed && (p.dir > 0 ? head >= tr.length : head <= 0)) {
        p.landed = true
        const end = p.dir > 0 ? tr.points[tr.points.length - 1] : tr.points[0]

        s.hopQueue.push({
          at: t + WAVE.junction,
          x: end[0],
          z: end[1],
          bus: tr.bus,
          hops: p.hops - 1,
          seekChip: p.seekChip,
          strength: p.strength,
          idle: p.idle,
          outward: p.outward,
          band: p.idle ? 'idle' : 'local'
        })
      }

      const overshoot = p.dir > 0 ? head - tr.length : -head

      return overshoot < p.fade + p.tail * 2
    })

    keepWhere(store.flashes, f => t - f.born < WAVE.flash * 2)

    for (let i = s.nodeQueue.length - 1; i >= 0; i--) {
      const item = s.nodeQueue[i]

      if (item.at > t) continue
      s.nodeQueue.splice(i, 1)
      store.nodePulses.push({ node: item.node, born: item.at, strength: item.strength })
      if (store.nodePulses.length > MAX_NODE_PULSES) store.nodePulses.shift()
    }

    keepWhere(store.nodePulses, p => t - p.born < NODES.travel * 1.7)
  })

  return null
}
