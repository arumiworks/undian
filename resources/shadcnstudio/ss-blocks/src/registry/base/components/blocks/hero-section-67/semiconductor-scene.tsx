'use client'

import { useRef, useLayoutEffect, useMemo, useEffect, Component, Suspense, useState } from 'react'
import type { ReactNode } from 'react'

import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree, Canvas } from '@react-three/fiber'
import {
  MathUtils,
  Euler,
  Matrix4,
  Quaternion,
  Vector3,
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Vector4
} from 'three'
import type {
  AmbientLight,
  PointLight,
  SpotLight,
  InstancedMesh,
  ShaderMaterial,
  Fog,
  Group,
  PerspectiveCamera
} from 'three'

import { pointAt, generateBoardLayout } from '@/components/shadcn-studio/blocks/hero-section-67/board-layout'
import type { BoardLayoutType, PartType, Vec2 } from '@/components/shadcn-studio/blocks/hero-section-67/board-layout'
import {
  PALETTE,
  heroClock,
  CURSOR,
  FRAMING,
  WAVE,
  NODES,
  PARALLAX,
  SCROLL,
  SIGNAL,
  breakpointFor
} from '@/components/shadcn-studio/blocks/hero-section-67/data'
import type { SceneStoreRef } from '@/components/shadcn-studio/blocks/hero-section-67/data'
import ProcessorChip, { ContactLayer } from '@/components/shadcn-studio/blocks/hero-section-67/processor-chip'
import {
  CircuitPaths,
  DataParticles,
  PulseLights,
  SignalDirector
} from '@/components/shadcn-studio/blocks/hero-section-67/signals'

const LIGHT = {
  ambient: 0.14,

  key: 240,

  rim: 170,

  core: 2.5,

  spec: 4
}

const SceneLighting = ({ storeRef, shadows }: { storeRef: SceneStoreRef; shadows: boolean }) => {
  const ambient = useRef<AmbientLight>(null)
  const key = useRef<SpotLight>(null)
  const rim = useRef<SpotLight>(null)
  const core = useRef<PointLight>(null)
  const spec = useRef<PointLight>(null)

  useFrame((_, delta) => {
    const store = storeRef.current
    const L = store.level
    const i = L.intro
    const dt = Math.min(delta, 0.05)

    if (ambient.current) ambient.current.intensity = LIGHT.ambient * i
    if (key.current) key.current.intensity = LIGHT.key * i
    if (rim.current) rim.current.intensity = LIGHT.rim * i
    if (core.current) core.current.intensity = LIGHT.core * i * (0.4 + L.core * 2.2)

    const s = spec.current

    if (s) {
      const tx = store.chipHover ? store.chipPoint.x * 0.85 : L.pointerX * 2.2
      const tz = store.chipHover ? store.chipPoint.z * 0.85 + 0.55 : 1.4 + L.pointerY * 1.2

      s.position.x = MathUtils.damp(s.position.x, tx, 5, dt)
      s.position.z = MathUtils.damp(s.position.z, tz, 5, dt)
      s.position.y = MathUtils.damp(s.position.y, store.chipHover ? 1.05 : 2.3, 3, dt)
      s.intensity = LIGHT.spec * i * (0.5 + L.hover * 2.4)
    }
  })

  return (
    <>
      <ambientLight ref={ambient} color='#efe8dc' intensity={0} />
      <spotLight
        ref={key}
        position={[3.5, 10, 5.5]}
        angle={0.44}
        penumbra={1}
        decay={2}
        color='#fff0dc'
        intensity={0}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={6}
        shadow-camera-near={4}
        shadow-camera-far={24}
      />
      <spotLight
        ref={rim}
        position={[-7, 5, -7]}
        angle={0.5}
        penumbra={1}
        decay={2}
        color={PALETTE.champagne}
        intensity={0}
      />
      <directionalLight position={[-4, 6, 8]} intensity={0.2} color='#e6e7e9' />
      <pointLight ref={core} position={[0, 0.11, 0]} distance={5} decay={2} color='#ffcb8e' intensity={0} />
      <pointLight ref={spec} position={[0, 2.3, 1.4]} distance={7} decay={2} color='#ffffff' intensity={0} />

      {/**
       * Reflections for the metals, built from code rather than an HDRI: a warm overhead
       * softbox, a champagne strip, a clean white strip, and a faint back light.
       */}
      <Environment resolution={128} frames={1} environmentIntensity={0.65}>
        <Lightformer
          form='rect'
          intensity={2.2}
          color='#f4e7d2'
          position={[0, 6, 1]}
          rotation-x={Math.PI / 2}
          scale={[9, 4, 1]}
        />
        <Lightformer
          form='rect'
          intensity={3}
          color={PALETTE.champagne}
          position={[-5, 2, 0.5]}
          rotation-y={Math.PI / 2}
          scale={[8, 0.45, 1]}
        />
        <Lightformer
          form='rect'
          intensity={2.4}
          color='#ffffff'
          position={[5, 2.5, -1]}
          rotation-y={-Math.PI / 2}
          scale={[8, 0.3, 1]}
        />
        <Lightformer form='rect' intensity={2.4} color='#e9dfcf' position={[0, 3.2, -6]} scale={[9, 2.4, 1]} />
      </Environment>
    </>
  )
}

const BOARD = { width: 46, depth: 42, z: -5 }

const FLAT = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0))
const _m = new Matrix4()
const _q = new Quaternion()
const _p = new Vector3()
const _s = new Vector3()

type PartsProps = {
  parts: PartType[]
  shape?: 'box' | 'cylinder'
  shadows: boolean
  children: ReactNode
}

const Parts = ({ parts, shape = 'box', shadows, children }: PartsProps) => {
  const ref = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = ref.current

    if (!mesh) return

    parts.forEach((p, i) => {
      const base = p.y ?? 0

      _p.set(p.x, base + p.h / 2, p.z)

      // A cylinder's w is its radius, so it scales both horizontal axes.
      _s.set(p.w, p.h, shape === 'cylinder' ? p.w : p.d)
      mesh.setMatrixAt(i, _m.compose(_p, _q, _s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [parts, shape])

  if (!parts.length) return null

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, parts.length]} castShadow={shadows} receiveShadow>
      {shape === 'cylinder' ? <cylinderGeometry args={[1, 1, 1, 20]} /> : <boxGeometry args={[1, 1, 1]} />}
      {children}
    </instancedMesh>
  )
}

const aoVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * p;
  }
`

const aoFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 q = abs(vUv - 0.5) * 2.0;
    float edge = max(q.x, q.y);
    float a = (1.0 - smoothstep(0.55, 1.0, edge)) * 0.6;
    gl_FragColor = vec4(0.0, 0.0, 0.0, a);
  }
`

const ContactShadows = ({ parts }: { parts: PartType[] }) => {
  const ref = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = ref.current

    if (!mesh) return

    parts.forEach((p, i) => {
      const spread = 0.08 + p.h * 1.4

      mesh.setMatrixAt(i, _m.compose(_p.set(p.x, 0.0025, p.z), FLAT, _s.set(p.w + spread, p.d + spread, 1)))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [parts])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, parts.length]} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={aoVertex} fragmentShader={aoFragment} transparent depthWrite={false} />
    </instancedMesh>
  )
}

const PcbBoard = ({ layout, shadows }: { layout: BoardLayoutType; shadows: boolean }) => {
  const raised = useMemo(
    () => [
      ...layout.parts.ics,
      ...layout.parts.memory,
      ...layout.parts.chokes,
      ...layout.parts.modules,
      ...layout.parts.slots,

      // A cap's w is its radius: its footprint is twice that.
      ...layout.parts.caps.map(c => ({ ...c, w: c.w * 2, d: c.d * 2 }))
    ],
    [layout.parts]
  )

  const { parts, vias } = layout

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-z={BOARD.z} receiveShadow>
        <planeGeometry args={[BOARD.width, BOARD.depth]} />
        <meshStandardMaterial color={PALETTE.board} roughness={0.62} metalness={0.3} envMapIntensity={0.12} />
      </mesh>
      <ContactShadows parts={raised} />

      <Parts parts={parts.memory} shadows={shadows}>
        <meshStandardMaterial color='#141518' roughness={0.36} metalness={0.45} envMapIntensity={0.35} />
      </Parts>
      <Parts parts={parts.ics} shadows={shadows}>
        <meshStandardMaterial color='#101113' roughness={0.42} metalness={0.3} envMapIntensity={0.28} />
      </Parts>
      <Parts parts={parts.chokes} shadows={shadows}>
        <meshStandardMaterial color='#1a1b1e' roughness={0.46} metalness={0.6} envMapIntensity={0.32} />
      </Parts>
      <Parts parts={parts.modules} shadows={shadows}>
        <meshStandardMaterial color='#15161a' roughness={0.34} metalness={0.7} envMapIntensity={0.3} />
      </Parts>
      <Parts parts={parts.slots} shadows={shadows}>
        <meshStandardMaterial color='#0d0e10' roughness={0.6} metalness={0.2} envMapIntensity={0.2} />
      </Parts>
      <Parts parts={parts.smd} shadows={false}>
        <meshStandardMaterial color='#211e1a' roughness={0.5} metalness={0.2} envMapIntensity={0.25} />
      </Parts>
      <Parts parts={parts.caps} shape='cylinder' shadows={shadows}>
        <meshStandardMaterial color='#1c1d20' roughness={0.28} metalness={0.85} envMapIntensity={0.4} />
      </Parts>
      <Parts parts={parts.metal} shadows={false}>
        <meshStandardMaterial color='#a58a62' roughness={0.36} metalness={1} envMapIntensity={0.7} />
      </Parts>
      <Parts parts={vias} shape='cylinder' shadows={false}>
        <meshStandardMaterial color='#7a6649' roughness={0.42} metalness={1} envMapIntensity={0.5} />
      </Parts>
    </group>
  )
}

const MAX_HEADS = 28

const viaVertexShader = /* glsl */ `
  #define MAX_HEADS ${MAX_HEADS}
  uniform vec4 uHeads[MAX_HEADS]; // x, z, strength
  uniform vec3 uCursor; // x, z, strength
  uniform vec3 uTrail;
  uniform float uRadius;
  uniform float uScale;
  uniform float uIntro;
  varying float vGlow;

  void main() {
    vec2 p = position.xz;
    vec2 c = p - uCursor.xy;
    vec2 tr = p - uTrail.xy;
    float r2 = uRadius * uRadius;
    float glow = 0.0;
    glow += uCursor.z * exp(-dot(c, c) / (r2 * 0.45)) * 0.8;
    glow += uTrail.z * exp(-dot(tr, tr) / (r2 * 0.6)) * 0.25;

    for (int i = 0; i < MAX_HEADS; i++) {
      vec4 h = uHeads[i];
      if (h.z <= 0.0) continue;
      vec2 d = p - h.xy;
      glow += h.z * exp(-dot(d, d) / 0.12);
    }

    vGlow = glow * uIntro;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = vGlow > 0.004 ? 0.055 * uScale / -mv.z : 0.0;
  }
`

const viaFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float g = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor * g * g * min(vGlow, 1.4), 1.0);
  }
`

const BoardNodes = ({ storeRef, layout }: { storeRef: SceneStoreRef; layout: BoardLayoutType }) => {
  const materialRef = useRef<ShaderMaterial>(null)

  const size = useThree(s => s.size)
  const dpr = useThree(s => s.viewport.dpr)

  const geometry = useMemo(() => {
    const g = new BufferGeometry()

    g.setAttribute(
      'position',
      new Float32BufferAttribute(
        layout.vias.flatMap(v => [v.x, 0.012, v.z]),
        3
      )
    )

    return g
  }, [layout])

  const uniforms = useMemo(
    () => ({
      uHeads: { value: Array.from({ length: MAX_HEADS }, () => new Vector4()) },
      uCursor: { value: new Vector3() },
      uTrail: { value: new Vector3() },
      uRadius: { value: CURSOR.radius },
      uScale: { value: 1 },
      uIntro: { value: 0 },
      uColor: { value: new Color(PALETTE.glowGold) }
    }),
    []
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(() => {
    const material = materialRef.current

    if (!material) return
    const store = storeRef.current
    const L = store.level
    const t = heroClock(store)
    const u = material.uniforms
    const heads = u.uHeads.value as Vector4[]
    const p: Vec2 = [0, 0]
    let n = 0

    for (const f of store.flashes) {
      if (n >= MAX_HEADS) break
      const age = t - f.born

      if (age < 0) continue
      const k = MathUtils.smoothstep(age, 0, 0.06) * Math.exp(-age / (WAVE.flash / 3))

      heads[n++].set(f.x, f.z, f.strength * 1.5 * k, 0)
    }

    for (const lp of store.localPulses) {
      if (n >= MAX_HEADS || lp.arrived) continue
      const tr = layout.traces[lp.trace]
      const s = lp.s0 + lp.dir * (t - lp.born) * lp.speed

      if (s < 0 || s > tr.length) continue
      pointAt(tr, s, p)
      heads[n++].set(p[0], p[1], lp.strength * 0.9, 0)
    }

    for (const pulse of store.pulses) {
      if (n >= MAX_HEADS) break
      const g = layout.groups[pulse.group]
      const tr = layout.traces[g.main]
      const s = (t - pulse.born) * pulse.speed

      if (s <= 0 || s > Math.min(tr.length, pulse.reach)) continue
      pointAt(tr, s, p)
      heads[n++].set(p[0], p[1], pulse.strength * 0.6, 0)
    }

    for (; n < MAX_HEADS; n++) heads[n].z = 0
    ;(u.uCursor.value as Vector3).set(L.cursorX, L.cursorZ, L.cursor)
    ;(u.uTrail.value as Vector3).set(L.trailX, L.trailZ, L.cursor)
    u.uIntro.value = L.intro
    u.uScale.value = (size.height * dpr) / (2 * Math.tan(MathUtils.degToRad(FRAMING.fov / 2)))
  })

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={3}>
      <shaderMaterial
        ref={materialRef}
        args={[{ uniforms, vertexShader: viaVertexShader, fragmentShader: viaFragmentShader }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

const MAX_NODES = 24

const LINE_WIDTH = 0.12

/**
 * Per node: x = resting brightness, y = travel progress (0–1 rising, >1 the cap fading),
 * z = travel strength.
 */
const shared = /* glsl */ `
  #define MAX_NODES ${MAX_NODES}
  uniform vec4 uNode[MAX_NODES];
  uniform float uRest;
`

const lineVertex = /* glsl */ `
  attribute float aNode;
  attribute vec2 aLocal; // x across the quad (−1…1), y up the line (0…1)
  varying vec2 vLocal;
  varying float vNode;
  void main() {
    vLocal = aLocal;
    vNode = aNode;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const lineFragment = /* glsl */ `
  ${shared}
  uniform vec3 uColor;
  uniform vec3 uPale;
  varying vec2 vLocal;
  varying float vNode;
  void main() {
    vec4 n = uNode[int(vNode + 0.5)];
    float x = vLocal.x;
    float v = vLocal.y;
    float line = exp(-(x * x) / (0.07 * 0.07));
    float fade = pow(1.0 - v, 1.5) * smoothstep(0.0, 0.03, v);
    float rest = uRest * n.x * line * fade * 0.42;

    // A light climbing the line with a short trail, gone once it reaches the top.
    float p = n.y;
    float rising = step(p, 1.02);
    float spark = exp(-pow((v - p) / 0.035, 2.0)) * rising;
    float trail = step(v, p) * exp(-(p - v) / 0.16) * 0.45 * rising;
    float travel = n.z * (spark + trail) * (line + exp(-(x * x) / 0.12) * 0.25);

    vec3 col = uColor * rest + mix(uColor, uPale, spark) * travel;
    gl_FragColor = vec4(col, 1.0);
  }
`

const dotVertex = /* glsl */ `
  ${shared}
  attribute float aNode;
  attribute float aCap; // 0 the node on the board, 1 the point at the top of its line
  uniform float uScale;
  varying float vGlow;
  void main() {
    vec4 n = uNode[int(aNode + 0.5)];
    float p = n.y;
    float arrive = aCap * smoothstep(0.88, 1.0, p) * (1.0 - smoothstep(1.0, 1.6, p));
    float launch = (1.0 - aCap) * (1.0 - smoothstep(0.0, 0.25, p)) * step(0.0, p);
    vGlow = uRest * n.x * mix(0.55, 0.22, aCap) + n.z * (arrive * 1.3 + launch * 0.9);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = vGlow > 0.003 ? mix(0.09, 0.075, aCap) * uScale / -mv.z : 0.0;
  }
`

const dotFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float g = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor * g * g * vGlow, 1.0);
  }
`

const SignalNodes = ({ storeRef, layout }: { storeRef: SceneStoreRef; layout: BoardLayoutType }) => {
  const lineRef = useRef<ShaderMaterial>(null)
  const dotRef = useRef<ShaderMaterial>(null)

  const size = useThree(s => s.size)
  const dpr = useThree(s => s.viewport.dpr)
  const nodes = useMemo(() => layout.nodes.slice(0, MAX_NODES), [layout])

  const { lines, dots } = useMemo(() => {
    const pos: number[] = []
    const local: number[] = []
    const nodeIdx: number[] = []
    const index: number[] = []
    const dotPos: number[] = []
    const dotNode: number[] = []
    const dotCap: number[] = []
    const w = LINE_WIDTH / 2

    nodes.forEach((n, i) => {
      const b = pos.length / 3

      pos.push(n.x - w, 0, n.z, n.x + w, 0, n.z, n.x - w, n.height, n.z, n.x + w, n.height, n.z)
      local.push(-1, 0, 1, 0, -1, 1, 1, 1)
      nodeIdx.push(i, i, i, i)
      index.push(b, b + 1, b + 2, b + 1, b + 3, b + 2)
      dotPos.push(n.x, 0.02, n.z, n.x, n.height, n.z)
      dotNode.push(i, i)
      dotCap.push(0, 1)
    })

    const lineGeo = new BufferGeometry()

    lineGeo.setAttribute('position', new Float32BufferAttribute(pos, 3))
    lineGeo.setAttribute('aLocal', new Float32BufferAttribute(local, 2))
    lineGeo.setAttribute('aNode', new Float32BufferAttribute(nodeIdx, 1))
    lineGeo.setIndex(index)

    const dotGeo = new BufferGeometry()

    dotGeo.setAttribute('position', new Float32BufferAttribute(dotPos, 3))
    dotGeo.setAttribute('aNode', new Float32BufferAttribute(dotNode, 1))
    dotGeo.setAttribute('aCap', new Float32BufferAttribute(dotCap, 1))

    return { lines: lineGeo, dots: dotGeo }
  }, [nodes])

  const uniforms = useMemo(() => {
    const node = { value: Array.from({ length: MAX_NODES }, () => new Vector4()) }
    const rest = { value: 0 }

    return {
      line: {
        uNode: node,
        uRest: rest,
        uColor: { value: new Color(PALETTE.glowGold) },
        uPale: { value: new Color(PALETTE.glowPale) }
      },
      dot: { uNode: node, uRest: rest, uScale: { value: 1 }, uColor: { value: new Color(PALETTE.glowPale) } }
    }
  }, [])

  useEffect(
    () => () => {
      lines.dispose()
      dots.dispose()
    },
    [lines, dots]
  )

  useFrame(() => {
    const line = lineRef.current
    const dot = dotRef.current

    if (!line || !dot) return
    const store = storeRef.current
    const L = store.level
    const t = heroClock(store)
    const state = line.uniforms.uNode.value as Vector4[]

    line.uniforms.uRest.value = NODES.rest * L.intro * (1 + L.outer * 0.8 + L.hover * 0.3)
    dot.uniforms.uScale.value = (size.height * dpr) / (2 * Math.tan(MathUtils.degToRad(FRAMING.fov / 2)))

    nodes.forEach((n, i) => state[i].set(n.rest, -1, 0, 0))

    for (const p of store.nodePulses) {
      const s = state[p.node]

      if (!s) continue
      s.y = (t - p.born) / NODES.travel
      s.z = p.strength
    }
  })

  return (
    <group>
      <mesh geometry={lines} frustumCulled={false} renderOrder={3}>
        <shaderMaterial
          ref={lineRef}
          args={[{ uniforms: uniforms.line, vertexShader: lineVertex, fragmentShader: lineFragment }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <points geometry={dots} frustumCulled={false} renderOrder={3}>
        <shaderMaterial
          ref={dotRef}
          args={[{ uniforms: uniforms.dot, vertexShader: dotVertex, fragmentShader: dotFragment }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  )
}

const SOCKET_WIDTH = 3.2
const LOOK_Y = 0.25

/**
 * Frames the chip at a designed size and position, whatever the window. The distance
 * comes from how wide the chip should read. A view offset then slides the image so the
 * chip sits at FRAMING.chipY instead of dead centre, which leaves the camera angle alone.
 */
const CameraRig = ({ storeRef }: { storeRef: SceneStoreRef }) => {
  const framed = useRef({ width: 0, height: 0, distance: 14 })

  useFrame(state => {
    const camera = state.camera as PerspectiveCamera
    const { width, height } = state.size
    const f = framed.current

    // Reframe only when the canvas size changes.
    if (width !== f.width || height !== f.height) {
      const bp = breakpointFor(width)
      const halfFov = MathUtils.degToRad(FRAMING.fov / 2)
      const chipPx = Math.min(FRAMING.chipWidth[bp] * width, FRAMING.chipWidthOfHeight * height)

      f.width = width
      f.height = height
      f.distance = (SOCKET_WIDTH * height) / (2 * Math.tan(halfFov) * chipPx)
      storeRef.current.pxPerUnit = chipPx / SOCKET_WIDTH
      camera.fov = FRAMING.fov
      camera.setViewOffset(width, height, 0, -(FRAMING.chipY[bp] - 0.5) * height, width, height)
      camera.updateProjectionMatrix()

      const fog = state.scene.fog as Fog | null

      if (fog) {
        fog.near = f.distance * 0.9
        fog.far = f.distance + 22
      }
    }

    const L = storeRef.current.level
    const pitch = MathUtils.degToRad(FRAMING.pitch)
    const d = f.distance * (1 - SCROLL.dolly * L.scroll)

    camera.position.set(0, LOOK_Y + Math.sin(pitch) * d, Math.cos(pitch) * d)
    camera.lookAt(0, LOOK_Y, 0)
  })

  return null
}

// The board moves least: the back layer of the parallax.
const BoardParallax = ({ storeRef, children }: { storeRef: SceneStoreRef; children: ReactNode }) => {
  const ref = useRef<Group>(null)

  useFrame(() => {
    const store = storeRef.current
    const g = ref.current

    if (!g) return
    const u = PARALLAX.board / store.pxPerUnit

    g.position.x = store.level.pointerX * u
    g.position.z = store.level.pointerY * u * 1.6
  })

  return <group ref={ref}>{children}</group>
}

/**
 * If WebGL is unavailable the hero keeps its copy and dark background rather than crashing.
 * An error boundary has no hook form, so this is the one class in the block.
 */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError = () => ({ failed: true })

  render = () => (this.state.failed ? null : this.props.children)
}

const SemiconductorScene = ({ storeRef, compact }: { storeRef: SceneStoreRef; compact: boolean }) => {
  const [inView, setInView] = useState(true)

  const wrapRef = useRef<HTMLDivElement>(null)

  const layout = useMemo(() => generateBoardLayout(), [])

  // `true` asks R3F for PCFSoftShadowMap, which three removed, so request PCFShadowMap directly
  const shadowMode = compact ? false : 'percentage'

  // Phones: a lower pixel-ratio cap and no MSAA keep frames, and taps, quick on weaker GPUs.

  // The scene's intro (lights, chip assembly) runs on its own clock, from when the canvas exists.
  const handleCreated = () => {
    storeRef.current.mountedAt = performance.now()
  }

  // Stop rendering entirely once the hero has scrolled away.
  useEffect(() => {
    const el = wrapRef.current

    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '120px' })

    io.observe(el)

    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapRef} className='absolute inset-0'>
      <SceneBoundary>
        <Canvas
          dpr={compact ? [1, 1.25] : [1, 1.8]}
          shadows={shadowMode}
          frameloop={inView ? 'always' : 'never'}
          gl={{ antialias: !compact, powerPreference: 'high-performance', alpha: false }}
          camera={{ fov: FRAMING.fov, near: 0.1, far: 120, position: [0, 10, 14] }}
          onCreated={handleCreated}
        >
          <color attach='background' args={[PALETTE.page]} />
          <fog attach='fog' args={[PALETTE.page, 14, 36]} />

          <SignalDirector storeRef={storeRef} layout={layout} />
          <CameraRig storeRef={storeRef} />
          {/* drei's Environment can suspend; this keeps a suspension inside the canvas instead of blanking the whole section */}
          <Suspense fallback={null}>
            <SceneLighting storeRef={storeRef} shadows={!compact} />
          </Suspense>

          <BoardParallax storeRef={storeRef}>
            <PcbBoard layout={layout} shadows={!compact} />
            <CircuitPaths storeRef={storeRef} layout={layout} />
            <DataParticles storeRef={storeRef} layout={layout} compact={compact} />
            <SignalNodes storeRef={storeRef} layout={layout} />
            <BoardNodes storeRef={storeRef} layout={layout} />
            <PulseLights storeRef={storeRef} layout={layout} count={compact ? 1 : SIGNAL.pool} />
            <ContactLayer storeRef={storeRef} />
          </BoardParallax>

          <ProcessorChip storeRef={storeRef} compact={compact} />
        </Canvas>
      </SceneBoundary>
    </div>
  )
}

export default SemiconductorScene
