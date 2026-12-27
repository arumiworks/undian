'use client'

import { useLayoutEffect, useMemo, useRef, useEffect, useState } from 'react'
import type { RefObject } from 'react'

import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import {
  ExtrudeGeometry,
  Path,
  Shape,
  Matrix4,
  Quaternion,
  Vector3,
  AdditiveBlending,
  Color,
  Euler,
  MathUtils,
  DataTexture,
  RepeatWrapping
} from 'three'
import type {
  InstancedMesh,
  MeshBasicMaterial,
  ShaderMaterial,
  Group,
  MeshPhysicalMaterial,
  MeshStandardMaterial
} from 'three'

import {
  heroClock,
  CONTACTS,
  PALETTE,
  ASSEMBLY,
  HOTSPOTS,
  HOVER,
  IDLE,
  INTRO,
  PARALLAX,
  SCROLL
} from '@/components/shadcn-studio/blocks/hero-section-67/data'
import type { SceneStoreRef, HotspotId } from '@/components/shadcn-studio/blocks/hero-section-67/data'

const SOCKET = { size: 3.2, h: 0.05, rim: 0.07 }

// x, y, z, w, h, d
type Box = [number, number, number, number, number, number]

const squareShape = <T extends Path>(half: number, target: T): T => {
  target.moveTo(-half, -half)
  target.lineTo(half, -half)
  target.lineTo(half, half)
  target.lineTo(-half, half)
  target.closePath()

  return target
}

const chamferedSlab = (outer: number, height: number, bevel: number, inner = 0) => {
  const shape = squareShape(outer / 2 - bevel, new Shape())

  if (inner) shape.holes.push(squareShape(inner / 2 + bevel, new Path()))

  const geo = new ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 1
  })

  geo.rotateX(-Math.PI / 2)
  geo.translate(0, bevel, 0)
  geo.computeVertexNormals()

  return geo
}

const alongSide = (from: number, to: number, pitch: number, skip: [number, number][] = []) => {
  const out: number[] = []

  for (let a = from; a <= to + 1e-6; a += pitch) if (!skip.some(([s0, s1]) => a > s0 && a < s1)) out.push(a)

  return out
}

const onSides = (dist: number, along: number[], make: (x: number, z: number, alongX: boolean) => Box | null) => {
  const out: Box[] = []

  for (let side = 0; side < 4; side++)
    for (const a of along) {
      const alongX = side % 2 === 1
      const x = alongX ? a : side === 0 ? dist : -dist
      const z = alongX ? (side === 1 ? dist : -dist) : a
      const b = make(x, z, alongX)

      if (b) out.push(b)
    }

  return out
}

const instanceMatrix = new Matrix4()
const instanceQuaternion = new Quaternion()
const instancePosition = new Vector3()
const instanceScale = new Vector3()

const useInstances = (ref: RefObject<InstancedMesh | null>, items: Box[]) => {
  useLayoutEffect(() => {
    const mesh = ref.current

    if (!mesh) return

    items.forEach(([x, y, z, w, h, d], i) => {
      mesh.setMatrixAt(
        i,
        instanceMatrix.compose(instancePosition.set(x, y, z), instanceQuaternion, instanceScale.set(w, h, d))
      )
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [ref, items])
}

type ContactSpotType = { x: number; y: number; z: number; w: number; d: number }

const FLAT = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0))
const _m = new Matrix4()
const _p = new Vector3()
const _s = new Vector3()
const _c = new Color()

type ContactGlowProps = {
  storeRef: SceneStoreRef
  spots: ContactSpotType[]
  gain?: number

  io?: number
}

const ContactGlow = ({ storeRef, spots, gain = 1, io = 0 }: ContactGlowProps) => {
  const ref = useRef<InstancedMesh>(null)

  const warm = useMemo(() => new Color(PALETTE.glowGold), [])

  const meta = useMemo(
    () =>
      spots.map((s, i) => {
        const r = Math.hypot(s.x, s.z) || 1

        return { r, nx: s.x / r, nz: s.z / r, angle: Math.atan2(s.z, s.x), salt: i * 12.9898 }
      }),
    [spots]
  )

  useLayoutEffect(() => {
    const mesh = ref.current

    if (!mesh) return

    spots.forEach((s, i) => {
      mesh.setMatrixAt(i, _m.compose(_p.set(s.x, s.y, s.z), FLAT, _s.set(s.w, s.d, 1)))
      mesh.setColorAt(i, _c.setRGB(0, 0, 0))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [spots])

  useFrame(() => {
    const mesh = ref.current

    if (!mesh?.instanceColor) return
    const store = storeRef.current
    const L = store.level
    const t = heroClock(store)
    const front = (t - store.contacts.start) * CONTACTS.speed
    const seed = store.contacts.seed
    const px = store.chipPoint.x
    const pz = store.chipPoint.z
    const pr = Math.hypot(px, pz) || 1
    const hotIo = store.hotspot === 'io' ? io : 0

    const since = t - store.inbound.at
    const inbound = since < 0 ? 0 : MathUtils.smoothstep(since, 0, 0.14) * Math.exp(-since * 3.2)
    const inAngle = store.inbound.angle

    for (let i = 0; i < meta.length; i++) {
      const m = meta[i]
      const jitter = (Math.abs(Math.sin(m.salt + seed) * 437.585) % 1) * CONTACTS.jitter
      const reached = Math.min(1, Math.max(0, (front - m.r - jitter) / 0.22))
      const facing = Math.max(0, (m.nx * px + m.nz * pz) / pr) * L.hover
      const lit = L.act * reached * (0.55 + CONTACTS.sideBias * facing)
      const gap = Math.abs(Math.atan2(Math.sin(m.angle - inAngle), Math.cos(m.angle - inAngle)))
      const flash = inbound * Math.max(0, 1 - gap / 0.32) * 1.4
      const v = L.intro * (CONTACTS.rest + L.core * 0.05 + lit * gain + hotIo + flash)

      mesh.setColorAt(i, _c.copy(warm).multiplyScalar(v))
    }

    mesh.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} frustumCulled={false} renderOrder={4}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
    </instancedMesh>
  )
}

const SOCKET_PADS: Box[] = (() => {
  const out: Box[] = []

  for (let row = 0; row < 2; row++)
    out.push(
      ...onSides(1.47 + row * 0.07, alongSide(-1.32, 1.32, 0.12), (x, z, alongX) => [
        x,
        SOCKET.h + 0.002,
        z,
        alongX ? 0.035 : 0.05,
        0.006,
        alongX ? 0.05 : 0.035
      ])
    )

  return out
})()

const SOCKET_GLOW: ContactSpotType[] = SOCKET_PADS.map(([x, y, z, w, , d]) => ({
  x,
  y: y + 0.006,
  z,
  w: w * 1.6,
  d: d * 1.6
}))

export const ContactLayer = ({ storeRef }: { storeRef: SceneStoreRef }) => {
  const padsRef = useRef<InstancedMesh>(null)

  const socket = useMemo(() => chamferedSlab(SOCKET.size, SOCKET.h, 0.008), [])
  const rim = useMemo(() => chamferedSlab(SOCKET.size, SOCKET.rim, 0.008, SOCKET.size - 0.12), [])

  useInstances(padsRef, SOCKET_PADS)

  useEffect(
    () => () => {
      socket.dispose()
      rim.dispose()
    },
    [socket, rim]
  )

  return (
    <group>
      <mesh geometry={socket} receiveShadow>
        <meshStandardMaterial color='#0c0d0f' roughness={0.5} metalness={0.45} envMapIntensity={0.5} />
      </mesh>
      <mesh geometry={rim} receiveShadow>
        <meshStandardMaterial color='#18191c' roughness={0.36} metalness={0.8} envMapIntensity={0.9} />
      </mesh>
      <instancedMesh ref={padsRef} args={[undefined, undefined, SOCKET_PADS.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color='#b99d72' roughness={0.32} metalness={1} envMapIntensity={0.8} />
      </instancedMesh>
      <ContactGlow storeRef={storeRef} spots={SOCKET_GLOW} gain={0.85} io={0.9} />
    </group>
  )
}

const BEAM = {
  height: 2,

  base: 0.45
}

const GLOW_SIZE = 5.4

const glowShader = {
  vertexShader: /* glsl */ `
    varying vec2 vP;
    void main() {
      vP = (uv * 2.0 - 1.0) * ${(GLOW_SIZE / 2).toFixed(2)};
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uIntensity;
    uniform vec3 uColor;
    varying vec2 vP;
    void main() {
      float outside = length(max(abs(vP) - vec2(1.3), 0.0));
      float glow = exp(-outside * 3.4) * 0.55 + exp(-outside * 11.0) * 0.6;
      gl_FragColor = vec4(uColor * glow * uIntensity, 1.0);
    }
  `
}

const beamShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uIntensity;
    uniform vec3 uColor;
    uniform vec3 uWhite;
    varying vec2 vUv;
    void main() {
      float x = (vUv.x - 0.5) * 0.6;
      float line = exp(-(x * x) / (0.0055 * 0.0055));
      float halo = exp(-(x * x) / (0.07 * 0.07)) * 0.16;
      float v = vUv.y;
      float fade = pow(1.0 - v, 2.4) * smoothstep(0.0, 0.015, v);
      vec3 col = mix(uColor, uWhite, line * 0.7) * (line * 0.85 + halo) * fade * uIntensity;
      gl_FragColor = vec4(col, 1.0);
    }
  `
}

const EnergyCore = ({ storeRef }: { storeRef: SceneStoreRef }) => {
  const glowRef = useRef<ShaderMaterial>(null)
  const beamRef = useRef<ShaderMaterial>(null)
  const edgeRef = useRef<MeshBasicMaterial>(null)

  const uniforms = useMemo(() => {
    const warm = new Color(PALETTE.champagne)
    const white = new Color(PALETTE.white)

    return {
      glow: { uIntensity: { value: 0 }, uColor: { value: new Color('#e8b877') } },
      beam: { uIntensity: { value: 0 }, uColor: { value: warm }, uWhite: { value: white } }
    }
  }, [])

  useFrame(() => {
    const L = storeRef.current.level

    if (glowRef.current) glowRef.current.uniforms.uIntensity.value = L.intro * (0.2 + L.core * 0.75)
    if (beamRef.current) beamRef.current.uniforms.uIntensity.value = L.intro * L.beam * 0.9
    if (edgeRef.current) edgeRef.current.opacity = Math.min(1, L.intro * (0.05 + L.core * 0.22))
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.056} renderOrder={1}>
        <planeGeometry args={[GLOW_SIZE, GLOW_SIZE]} />
        <shaderMaterial
          ref={glowRef}
          args={[{ uniforms: uniforms.glow, ...glowShader }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.168}>
        <ringGeometry args={[1.981, 1.994, 4, 1, Math.PI / 4]} />
        <meshBasicMaterial ref={edgeRef} color={PALETTE.glowWarm} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      <mesh position={[0, BEAM.base + BEAM.height / 2, 0]} renderOrder={4}>
        <planeGeometry args={[0.6, BEAM.height]} />
        <shaderMaterial
          ref={beamRef}
          args={[{ uniforms: uniforms.beam, ...beamShader }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

const PKG = { size: 2.8, bottom: 0.17, h: 0.12 }
const INTERPOSER = { size: 2.02, bottom: 0.29, h: 0.025 }
const DIE = { size: 1.9, bottom: 0.315, h: 0.03 }
const GLASS = { size: 1.9, bottom: 0.345, h: 0.03 }

const FRAME = { outer: 1.74, inner: 1.46, bottom: 0.378, h: 0.075 }
const LID = { size: 1.44, bottom: 0.378, h: 0.06 }
const LID_TOP = LID.bottom + LID.h
const FRAME_TOP = FRAME.bottom + FRAME.h

const HOTSPOT_IDS: HotspotId[] = ['ai', 'compute', 'memory', 'io']

const _v = new Vector3()

const easeOut = (x: number) => 1 - Math.pow(1 - x, 4)

const classify = (x: number, z: number): HotspotId => {
  const ax = Math.abs(x)
  const az = Math.abs(z)

  if (ax < 0.35 && az < 0.35) return 'ai'
  if (ax < FRAME.outer / 2 && az < FRAME.outer / 2) return 'compute'
  if (ax > 1.0 && ax < 1.36 && az < 0.72) return 'memory'

  return 'io'
}

const squareRing = (half: number, width: number) =>
  [half * Math.SQRT2, (half + width) * Math.SQRT2, 4, 1, Math.PI / 4] as [number, number, number, number, number]

const brushedTexture = () => {
  const w = 256
  const h = 128
  const data = new Uint8Array(w * h * 4)

  for (let y = 0; y < h; y++) {
    const row = 0.78 + Math.random() * 0.18 + Math.sin(y * 0.09) * 0.03

    for (let x = 0; x < w; x++) {
      const v = Math.min(1, row + (Math.random() - 0.5) * 0.06 + Math.sin(x * 0.02 + y * 0.004) * 0.02)
      const i = (y * w + x) * 4

      data[i] = data[i + 1] = data[i + 2] = Math.round(v * 255)
      data[i + 3] = 255
    }
  }

  const tex = new DataTexture(data, w, h)

  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.needsUpdate = true

  return tex
}

const BGA: Box[] = (() => {
  const out: Box[] = []

  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 15; j++) out.push([-1.19 + i * 0.17, 0.132, -1.19 + j * 0.17, 0.038, 0.038, 0.038])

  return out
})()

const FINGERS: Box[] = onSides(PKG.size / 2 + 0.003, alongSide(-1.26, 1.26, 0.12), (x, z, alongX) => [
  x,
  PKG.bottom + PKG.h * 0.5,
  z,
  alongX ? 0.05 : 0.006,
  0.05,
  alongX ? 0.006 : 0.05
])

const FINGER_GLOW: ContactSpotType[] = onSides(PKG.size / 2 - 0.03, alongSide(-1.26, 1.26, 0.12), (x, z) => [
  x,
  PKG.bottom + PKG.h + 0.002,
  z,
  0.05,
  0,
  0.05
]).map(([x, y, z, w, , d]) => ({ x, y, z, w, d }))

const PKG_PADS: Box[] = (() => {
  const out: Box[] = []
  const y = PKG.bottom + PKG.h + 0.0015

  for (let side = 0; side < 4; side++) {
    const alongX = side % 2 === 1
    const sign = side < 2 ? 1 : -1

    for (const a of alongSide(-1.24, 1.24, 0.062, alongX ? [] : [[-0.74, 0.74]]))
      out.push([alongX ? a : sign * 1.335, y, alongX ? sign * 1.335 : a, 0.024, 0.003, 0.024])
  }

  return out
})()

const PAD_GLOW: ContactSpotType[] = PKG_PADS.map(([x, y, z]) => ({ x, y: y + 0.003, z, w: 0.04, d: 0.04 }))

const PKG_CAPS: Box[] = [-1.22, 1.22].flatMap(z =>
  alongSide(-0.72, 0.72, 0.12).map(x => [x, PKG.bottom + PKG.h + 0.015, z, 0.06, 0.03, 0.1] as Box)
)

const PKG_TRACES: Box[] = (() => {
  const y = PKG.bottom + PKG.h + 0.0012
  const len = 0.3
  const mid = INTERPOSER.size / 2 + len / 2 + 0.03
  const out: Box[] = []

  for (let side = 0; side < 4; side++) {
    const alongX = side % 2 === 1
    const skip: [number, number][] = alongX ? [[-0.8, 0.8]] : [[-0.72, 0.72]]

    for (const a of alongSide(-1.3, 1.3, 0.075, skip)) {
      const sign = side === 0 || side === 1 ? 1 : -1
      const x = alongX ? a : sign * mid
      const z = alongX ? sign * mid : a

      out.push([x, y, z, alongX ? 0.009 : len, 0.002, alongX ? len : 0.009])
      out.push([alongX ? a : sign * (mid + len / 2), y, alongX ? sign * (mid + len / 2) : a, 0.026, 0.003, 0.026])
    }
  }

  return out
})()

const BUMPS: ContactSpotType[] = onSides(INTERPOSER.size / 2 - 0.035, alongSide(-0.94, 0.94, 0.078), (x, z) => [
  x,
  INTERPOSER.bottom + INTERPOSER.h + 0.001,
  z,
  0.03,
  0,
  0.03
]).map(([x, y, z, w, , d]) => ({ x, y, z, w, d }))

const HBM: [number, number][] = [
  [-1.17, -0.37],
  [-1.17, 0.37],
  [1.17, -0.37],
  [1.17, 0.37]
]

const KEY_SIDE = new Vector3(-0.55, 0.83, 0)

const seamShader = {
  vertexShader: /* glsl */ `
    varying vec2 vP;
    void main() {
      // The ring is drawn in x/y and laid flat, so board z is −y.
      vP = vec2(position.x, -position.y);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uIntensity;
    uniform vec3 uKey;
    uniform vec3 uInbound; // direction x, z, strength
    varying vec2 vP;
    void main() {
      vec2 d = normalize(vP + 1e-5);
      float side = 0.25 + 0.75 * smoothstep(-0.7, 1.0, dot(d, uKey.xy));
      float inbound = uInbound.z * smoothstep(0.72, 1.0, dot(d, uInbound.xy));
      gl_FragColor = vec4(uColor * (uIntensity * side + inbound), 1.0);
    }
  `
}

type SeamId = 'lidTop' | 'underLid' | 'frameTop' | 'glass' | 'interposer' | 'package'
type SeamLevels = RefObject<Record<SeamId, number>>

type SeamProps = {
  half: number
  width: number
  y: number
  color: string
  id: SeamId
  levels: SeamLevels
  storeRef: SceneStoreRef
}

const Seam = ({ half, width, y, color, id, levels, storeRef }: SeamProps) => {
  const ref = useRef<ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(color) },
      uIntensity: { value: 0 },
      uKey: { value: KEY_SIDE.clone().normalize() },
      uInbound: { value: new Vector3() }
    }),
    [color]
  )

  useFrame(() => {
    const m = ref.current

    if (!m) return
    const store = storeRef.current
    const t = heroClock(store)
    const since = t - store.inbound.at
    const inbound = since < 0 ? 0 : MathUtils.smoothstep(since, 0, 0.14) * Math.exp(-since * 3) * 0.9

    m.uniforms.uIntensity.value = levels.current[id]
    ;(m.uniforms.uInbound.value as Vector3).set(Math.cos(store.inbound.angle), Math.sin(store.inbound.angle), inbound)
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={4}>
      <ringGeometry args={squareRing(half, width)} />
      <shaderMaterial
        ref={ref}
        args={[{ uniforms, ...seamShader }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

const emblemShapes = () => {
  const o = 0.15

  const w = 0.028

  const c = 0.035

  const gap = 0.05
  const i = o - w
  const ci = c - w * 0.41

  const cShape = new Shape()
    .moveTo(o, gap)
    .lineTo(o, o - c)
    .lineTo(o - c, o)
    .lineTo(-o + c, o)
    .lineTo(-o, o - c)
    .lineTo(-o, -o + c)
    .lineTo(-o + c, -o)
    .lineTo(o - c, -o)
    .lineTo(o, -o + c)
    .lineTo(o, -gap)
    .lineTo(i, -gap)
    .lineTo(i, -i + ci)
    .lineTo(i - ci, -i)
    .lineTo(-i + ci, -i)
    .lineTo(-i, -i + ci)
    .lineTo(-i, i - ci)
    .lineTo(-i + ci, i)
    .lineTo(i - ci, i)
    .lineTo(i, i - ci)
    .lineTo(i, gap)
    .closePath()

  const core = new Shape().moveTo(0.058, 0).lineTo(0, 0.058).lineTo(-0.058, 0).lineTo(0, -0.058).closePath()

  core.holes.push(new Path().moveTo(0.03, 0).lineTo(0, 0.03).lineTo(-0.03, 0).lineTo(0, -0.03).closePath())

  const dot = new Shape().moveTo(0.011, 0).lineTo(0, 0.011).lineTo(-0.011, 0).lineTo(0, -0.011).closePath()

  const geo = new ExtrudeGeometry([cShape, core, dot], {
    depth: 0.0035,
    bevelEnabled: true,
    bevelThickness: 0.0016,
    bevelSize: 0.0014,
    bevelSegments: 1,
    curveSegments: 1
  })

  geo.rotateX(-Math.PI / 2)
  geo.translate(0, 0.0016, 0)
  geo.computeVertexNormals()

  return geo
}

const emblemGlowShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uIntensity;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      vec2 p = (vUv - 0.5) * 0.44;
      float box = max(abs(p.x), abs(p.y));
      float band = exp(-pow((box - 0.136) / 0.022, 2.0)) * (1.0 - step(0.0, p.x) * (1.0 - smoothstep(0.03, 0.06, abs(p.y))));
      float core = exp(-dot(p, p) / (0.05 * 0.05));
      gl_FragColor = vec4(uColor * (band * 0.8 + core * 0.7) * uIntensity, 1.0);
    }
  `
}

const dieShader = {
  vertexShader: /* glsl */ `
    varying vec3 vPos;
    void main() {
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uCore;
    uniform float uWave;
    uniform float uAi;
    uniform float uTime;
    uniform vec3 uWarm;
    uniform vec3 uPale;
    varying vec3 vPos;
    void main() {
      vec2 p = vPos.xz / ${(DIE.size / 2).toFixed(3)};
      vec2 cellPos = p * 11.0;
      vec2 g = abs(fract(cellPos) - 0.5);
      float lines = smoothstep(0.42, 0.5, max(g.x, g.y));
      vec2 cell = floor(cellPos);
      float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
      float edge = smoothstep(0.78, 1.0, max(abs(p.x), abs(p.y)));
      float r = length(p);

      float wave = exp(-pow((r - uWave) * 5.0, 2.0)) * step(0.0, uWave) * (1.0 - smoothstep(1.1, 1.5, uWave));
      float blink = uAi * step(0.86, fract(h * 7.31 + uTime * (1.5 + h * 3.0)));

      vec3 base = vec3(0.028, 0.027, 0.026) + lines * vec3(0.03, 0.027, 0.022) + h * 0.008;
      float light = uCore * (0.18 + 0.82 * edge) * (0.45 + 0.55 * lines) + wave * (0.5 + uCore * 0.6) + blink * 0.9;
      vec3 col = base + mix(uWarm, uPale, clamp(wave + blink, 0.0, 1.0) * 0.6) * light;
      gl_FragColor = vec4(col, 1.0);
    }
  `
}

const ProcessorChip = ({ storeRef, compact }: { storeRef: SceneStoreRef; compact: boolean }) => {
  const [hotspot, setHotspot] = useState<HotspotId | null>(null)

  const root = useRef<Group>(null)
  const pkg = useRef<Group>(null)
  const hbm = useRef<Group>(null)
  const dieLayer = useRef<Group>(null)
  const glass = useRef<Group>(null)
  const frame = useRef<Group>(null)
  const lid = useRef<Group>(null)
  const bgaRef = useRef<InstancedMesh>(null)
  const capsRef = useRef<InstancedMesh>(null)
  const fingersRef = useRef<InstancedMesh>(null)
  const tracesRef = useRef<InstancedMesh>(null)

  const dieMat = useRef<ShaderMaterial>(null)
  const glassMat = useRef<MeshPhysicalMaterial>(null)
  const markMat = useRef<MeshStandardMaterial>(null)
  const hbmMats = useRef<(MeshStandardMaterial | null)[]>([])

  const seams = useRef<Record<SeamId, number>>({
    lidTop: 0,
    underLid: 0,
    frameTop: 0,
    glass: 0,
    interposer: 0,
    package: 0
  })

  const emblem = useRef<Group>(null)
  const emblemGlow = useRef<ShaderMaterial>(null)
  const padsRef = useRef<InstancedMesh>(null)

  const motion = useRef({
    tiltX: 0,
    tiltZ: 0,
    hot: { ai: 0, compute: 0, memory: 0, io: 0 } as Record<HotspotId, number>
  })

  const geo = useMemo(
    () => ({
      pkg: chamferedSlab(PKG.size, PKG.h, 0.012),
      interposer: chamferedSlab(INTERPOSER.size, INTERPOSER.h, 0.004),
      frame: chamferedSlab(FRAME.outer, FRAME.h, 0.012, FRAME.inner),
      lid: chamferedSlab(LID.size, LID.h, 0.014),
      emblem: emblemShapes()
    }),
    []
  )

  const brushed = useMemo(() => brushedTexture(), [])

  const dieUniforms = useMemo(
    () => ({
      uCore: { value: 0 },
      uWave: { value: -1 },
      uAi: { value: 0 },
      uTime: { value: 0 },
      uWarm: { value: new Color(PALETTE.glowWarm) },
      uPale: { value: new Color(PALETTE.glowPale) }
    }),
    []
  )

  const glowUniforms = useMemo(() => ({ uIntensity: { value: 0 }, uColor: { value: new Color(PALETTE.glowGold) } }), [])

  useInstances(bgaRef, BGA)
  useInstances(capsRef, PKG_CAPS)
  useInstances(fingersRef, FINGERS)
  useInstances(tracesRef, PKG_TRACES)
  useInstances(padsRef, PKG_PADS)

  useEffect(
    () => () => {
      Object.values(geo).forEach(g => g.dispose())
      brushed.dispose()
    },
    [geo, brushed]
  )

  useFrame((_, delta) => {
    const store = storeRef.current
    const L = store.level
    const k = motion.current
    const dt = Math.min(delta, 0.05)
    const t = heroClock(store)
    const reduce = store.reducedMotion

    const u = 1 / store.pxPerUnit

    for (const id of HOTSPOT_IDS) k.hot[id] = MathUtils.damp(k.hot[id], store.hotspot === id ? 1 : 0, 9, dt)

    const step = (INTRO.assembleTo - INTRO.assembleFrom - ASSEMBLY.duration) / 4

    const unseated = (i: number) =>
      reduce ? 0 : 1 - easeOut(MathUtils.clamp((t - INTRO.assembleFrom - i * step) / ASSEMBLY.duration, 0, 1))

    const lift = HOVER.hotspotLift * u
    const sep = L.scroll * SCROLL.separate * u

    if (pkg.current) pkg.current.position.y = unseated(0) * ASSEMBLY.package * u + k.hot.io * lift * 0.5
    if (hbm.current) hbm.current.position.y = k.hot.memory * lift
    if (dieLayer.current) dieLayer.current.position.y = unseated(1) * ASSEMBLY.core * u

    if (glass.current) {
      glass.current.position.x = unseated(2) * ASSEMBLY.glassShift * u
      glass.current.position.y = unseated(2) * ASSEMBLY.glass * u
    }

    if (frame.current) frame.current.position.y = unseated(3) * ASSEMBLY.plate * u + k.hot.compute * lift + sep * 0.4

    if (lid.current) {
      lid.current.position.y = unseated(4) * ASSEMBLY.top * u + (k.hot.ai + k.hot.compute) * lift + sep
      lid.current.position.x = L.pointerX * PARALLAX.topLayer * u
      lid.current.position.z = L.pointerY * PARALLAX.topLayer * u * 1.6
    }

    const r = root.current

    if (r) {
      const floatOn = reduce ? 0 : MathUtils.smoothstep(t, INTRO.assembleTo, INTRO.assembleTo + 1.2)
      const hoverX = store.chipHover ? MathUtils.clamp(store.chipPoint.x / 1.6, -1, 1) : 0
      const hoverZ = store.chipHover ? MathUtils.clamp(store.chipPoint.z / 1.6, -1, 1) : 0

      k.tiltX = MathUtils.damp(k.tiltX, -hoverZ * HOVER.tilt, store.chipHover ? 5 : 2.6, dt)
      k.tiltZ = MathUtils.damp(k.tiltZ, hoverX * HOVER.tilt, store.chipHover ? 5 : 2.6, dt)

      r.position.x = L.pointerX * PARALLAX.chip * u
      r.position.z = L.pointerY * PARALLAX.chip * u * 1.6
      r.position.y = floatOn * Math.sin((t / IDLE.floatPeriod) * Math.PI * 2) * (IDLE.float / 2) * u + L.lift * u

      r.rotation.x = MathUtils.degToRad(
        k.tiltX - L.pointerY * PARALLAX.chipTilt * 0.6 + floatOn * Math.sin(t * 0.7) * IDLE.tilt
      )
      r.rotation.z = MathUtils.degToRad(
        k.tiltZ + L.pointerX * PARALLAX.chipTilt + floatOn * Math.cos(t * 0.55) * IDLE.tilt
      )
      r.scale.setScalar((1 + (HOVER.scale - 1) * L.hover) * (1 + SCROLL.chipScale * L.scroll))
    }

    const on = L.intro
    const die = dieMat.current

    if (die) {
      die.uniforms.uCore.value = on * (0.15 + L.core * 0.95 + k.hot.compute * 0.3)
      die.uniforms.uWave.value = reduce ? -1 : (t - store.contacts.start) * 1.5
      die.uniforms.uAi.value = on * L.ai
      die.uniforms.uTime.value = t
    }

    if (glassMat.current) glassMat.current.emissiveIntensity = on * L.core * 0.22

    const sl = seams.current

    sl.lidTop = on * (0.03 + L.core * 0.05 + L.hover * 0.12 + k.hot.ai * 0.3)
    sl.underLid = on * (0.2 + L.core * 0.95 + L.hover * 0.35 + L.mark * 0.2)
    sl.frameTop = on * (0.04 + L.core * 0.08 + k.hot.compute * 0.7)
    sl.glass = on * (0.16 + L.core * 0.6 + L.hover * 0.2)
    sl.interposer = on * (0.1 + L.core * 0.45 + L.act * 0.4)
    sl.package = on * (0.02 + L.core * 0.06)

    if (markMat.current) markMat.current.emissiveIntensity = on * (L.mark * 0.55 + k.hot.ai * 0.5)
    if (emblemGlow.current) emblemGlow.current.uniforms.uIntensity.value = on * (L.mark * 0.9 + k.hot.ai * 0.8)
    if (emblem.current) emblem.current.position.y = (k.hot.ai * 3 + L.hover) * 0.6 * u
    for (const mat of hbmMats.current) if (mat) mat.emissiveIntensity = on * (0.02 + k.hot.memory * 0.32)
  })

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'mouse' || !root.current) return
    const store = storeRef.current

    root.current.worldToLocal(_v.copy(e.point))
    store.chipHover = true
    store.chipPoint.x = _v.x
    store.chipPoint.z = _v.z
    const next = classify(_v.x, _v.z)

    if (next !== store.hotspot) {
      store.hotspot = next
      setHotspot(next)
    }
  }

  const handlePointerOut = () => {
    const store = storeRef.current

    store.chipHover = false
    store.hotspot = null
    setHotspot(null)
  }

  // Touch has no hover: a tap sends a burst out instead.
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'mouse') storeRef.current.burstRequest = true
  }

  return (
    <group ref={root}>
      {/* Hit area over the whole package: never drawn, but still raycast. */}
      <mesh
        position-y={0.3}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
      >
        <boxGeometry args={[3.3, 0.6, 3.3]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
      </mesh>

      <EnergyCore storeRef={storeRef} />

      <group ref={pkg}>
        <mesh geometry={geo.pkg} position-y={PKG.bottom} castShadow receiveShadow>
          <meshStandardMaterial color='#121316' roughness={0.55} metalness={0.35} envMapIntensity={0.6} />
        </mesh>
        <instancedMesh ref={bgaRef} args={[undefined, undefined, BGA.length]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color='#9c8561' roughness={0.3} metalness={1} />
        </instancedMesh>
        <instancedMesh ref={fingersRef} args={[undefined, undefined, FINGERS.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color='#c4a676' roughness={0.28} metalness={1} envMapIntensity={1.1} />
        </instancedMesh>
        <instancedMesh ref={capsRef} args={[undefined, undefined, PKG_CAPS.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color='#a88d65' roughness={0.35} metalness={1} envMapIntensity={0.9} />
        </instancedMesh>
        <instancedMesh ref={tracesRef} args={[undefined, undefined, PKG_TRACES.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color='#8f7651' roughness={0.4} metalness={1} envMapIntensity={0.8} />
        </instancedMesh>
        <instancedMesh ref={padsRef} args={[undefined, undefined, PKG_PADS.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color='#b89a6d' roughness={0.3} metalness={1} envMapIntensity={1} />
        </instancedMesh>
        <ContactGlow storeRef={storeRef} spots={FINGER_GLOW} gain={0.7} io={0.7} />
        <ContactGlow storeRef={storeRef} spots={PAD_GLOW} gain={0.9} io={0.5} />
        <Seam
          half={PKG.size / 2 - 0.022}
          width={0.006}
          y={PKG.bottom + PKG.h + 0.001}
          color={PALETTE.glowWarm}
          id='package'
          levels={seams}
          storeRef={storeRef}
        />
        <group ref={hbm}>
          {HBM.map(([x, z], i) => (
            <mesh key={i} position={[x, PKG.bottom + PKG.h + 0.06, z]} castShadow>
              <boxGeometry args={[0.3, 0.12, 0.6]} />
              <meshStandardMaterial
                ref={mat => {
                  hbmMats.current[i] = mat
                }}
                color='#1b1c1f'
                emissive={PALETTE.glowGold}
                emissiveIntensity={0}
                roughness={0.3}
                metalness={0.85}
                envMapIntensity={1}
              />
            </mesh>
          ))}
        </group>
      </group>

      <group ref={dieLayer}>
        <mesh geometry={geo.interposer} position-y={INTERPOSER.bottom} receiveShadow>
          <meshStandardMaterial color='#17181b' roughness={0.4} metalness={0.6} envMapIntensity={0.7} />
        </mesh>
        <ContactGlow storeRef={storeRef} spots={BUMPS} gain={1.5} />
        <Seam
          half={INTERPOSER.size / 2 - 0.014}
          width={0.01}
          y={INTERPOSER.bottom + INTERPOSER.h + 0.0009}
          color={PALETTE.glowGold}
          id='interposer'
          levels={seams}
          storeRef={storeRef}
        />
        <mesh position-y={DIE.bottom + DIE.h / 2}>
          <boxGeometry args={[DIE.size, DIE.h, DIE.size]} />
          <shaderMaterial ref={dieMat} args={[{ uniforms: dieUniforms, ...dieShader }]} />
        </mesh>
      </group>

      <group ref={glass}>
        <mesh position-y={GLASS.bottom + GLASS.h / 2}>
          <boxGeometry args={[GLASS.size, GLASS.h, GLASS.size]} />
          <meshPhysicalMaterial
            ref={glassMat}
            color='#ebe5da'
            emissive={PALETTE.glowWarm}
            emissiveIntensity={0}
            transparent
            opacity={0.2}
            roughness={0.05}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.06}
            envMapIntensity={1.6}
          />
        </mesh>
        <Seam
          half={GLASS.size / 2 - 0.012}
          width={0.009}
          y={GLASS.bottom + GLASS.h + 0.0008}
          color={PALETTE.glowGold}
          id='glass'
          levels={seams}
          storeRef={storeRef}
        />
      </group>

      <group ref={frame}>
        <mesh geometry={geo.frame} position-y={FRAME.bottom} castShadow>
          <meshStandardMaterial
            color='#34353a'
            roughness={0.28}
            roughnessMap={brushed}
            metalness={0.9}
            envMapIntensity={1.2}
          />
        </mesh>
        <Seam
          half={FRAME.outer / 2 - 0.016}
          width={0.006}
          y={FRAME_TOP + 0.0008}
          color={PALETTE.glowPale}
          id='frameTop'
          levels={seams}
          storeRef={storeRef}
        />
        <Seam
          half={LID.size / 2 + 0.001}
          width={0.008}
          y={LID_TOP - 0.006}
          color={PALETTE.glowPale}
          id='underLid'
          levels={seams}
          storeRef={storeRef}
        />
      </group>

      <group ref={lid}>
        <mesh geometry={geo.lid} position-y={LID.bottom} castShadow>
          <meshStandardMaterial
            color='#2b2c30'
            roughness={0.3}
            roughnessMap={brushed}
            bumpMap={brushed}
            bumpScale={0.04}
            metalness={0.92}
            envMapIntensity={1.6}
          />
        </mesh>
        <Seam
          half={LID.size / 2 - 0.02}
          width={0.005}
          y={LID_TOP + 0.0008}
          color={PALETTE.glowPale}
          id='lidTop'
          levels={seams}
          storeRef={storeRef}
        />

        <group position-y={LID_TOP} scale={[1.4, 1.7, 1.4]}>
          <mesh rotation-x={-Math.PI / 2} position-y={0.0005}>
            <planeGeometry args={[0.44, 0.44]} />
            <shaderMaterial
              ref={emblemGlow}
              args={[{ uniforms: glowUniforms, ...emblemGlowShader }]}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.0006}>
            <ringGeometry args={squareRing(0.192, 0.006)} />
            <meshStandardMaterial color='#101012' roughness={0.7} metalness={0.6} />
          </mesh>
          <group ref={emblem}>
            <mesh geometry={geo.emblem} castShadow>
              <meshStandardMaterial
                ref={markMat}
                color='#5a4d3c'
                emissive={PALETTE.glowGold}
                emissiveIntensity={0}
                roughness={0.2}
                metalness={0.95}
                envMapIntensity={1.9}
              />
            </mesh>
          </group>
        </group>

        <group position-y={LID_TOP + 0.0006} rotation-x={-Math.PI / 2}>
          <mesh position={[-0.6, 0.6, 0]}>
            <circleGeometry args={[0.018, 16]} />
            <meshStandardMaterial color='#3a342c' roughness={0.45} metalness={0.8} />
          </mesh>
          {[0, 1, 2].map(i => (
            <mesh key={i} position={[i === 2 ? 0.42 : 0.46, -0.5 - i * 0.04, 0]}>
              <planeGeometry args={[i === 2 ? 0.16 : 0.24, 0.009]} />
              <meshStandardMaterial color='#34302a' roughness={0.45} metalness={0.8} />
            </mesh>
          ))}
        </group>
      </group>

      {hotspot && !compact && (
        <Html position={HOTSPOTS[hotspot].anchor} center zIndexRange={[30, 0]} pointerEvents='none'>
          <div
            key={hotspot}
            role='status'
            className='bg-card/85 w-max max-w-55 animate-[crn-tip_200ms_cubic-bezier(0.16,1,0.3,1)] rounded-[8px] border border-white/10 px-3 py-2 backdrop-blur-md motion-reduce:animate-none'
          >
            <p className='font-[family-name:"Geist_Mono",ui-monospace,monospace] text-[10px] tracking-[0.16em] text-(--crn-champagne) uppercase'>
              {HOTSPOTS[hotspot].title}
            </p>
            <p className='text-foreground/80 mt-1 text-[12px] leading-snug'>{HOTSPOTS[hotspot].body}</p>
          </div>
        </Html>
      )}
    </group>
  )
}

export default ProcessorChip
