'use client'

// React Imports
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'

// Third-party Imports
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Plane,
  PlaneGeometry,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4
} from 'three'
import type { InstancedMesh, Material, Mesh, PerspectiveCamera, PointLight } from 'three'

// Data Imports
import { BRAND, SCENE } from '@/components/shadcn-studio/blocks/hero-section-59/data'

export type SceneEventType = {
  id: number
  at: number
  kind: 'detect' | 'contain'

  threat: string
  host: string
  lead?: number
  byYou?: boolean
}

type Uniform<T = number> = { value: T }

type UniformsType = {
  uTime: Uniform
  uSweep: Uniform<number[]>
  uIntro: Uniform
  uPulse: Uniform<number[]>
  uThreat: Uniform<number[]>
  uThreatOn: Uniform
  uContained: Uniform
  uFlare: Uniform<Color>
  uAmber: Uniform<Color>
  uEmber: Uniform<Color>
}

const RAY = new Raycaster()
const ROOF_PLANE = new Plane(new Vector3(0, 1, 0), -0.5)
const HIT = new Vector3()
const DUMMY = new Object3D()
const DIR = new Vector3()
const TAIL = new Vector3()
const TIP = new Vector3()
const POS = new Vector3()

const THREAT_LIGHT = new Color(BRAND.accent)
const IMPACT_LIGHT = new Color(BRAND.amber)

const THREAT_GLOW = 2.5
const IMPACT_FLASH = 12
const ORIGIN = new Vector3()

const POOL = 3
const PACKETS = 6
const GAP = 0.55
const PACKET_SIZE = 0.13

const SHARDS = 5
const SHARD_LIFE = 0.75

const INTERCEPT_FADE = 2.2

const THREATS = [
  'Suspicious login',
  'Phishing email',
  'Harmful download',
  'Password guessing',
  'Fake software update',
  'Ransomware file'
]

const DEVICES = [
  'Finance laptop',
  'Office Wi-Fi',
  'Team email',
  'Sales phone',
  'Payroll app',
  'Shared drive',
  'Company website',
  'Customer records',
  'Design laptop',
  'Front-desk PC'
]

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453

  return s - Math.floor(s)
}

const deviceOf = (index: number) => DEVICES[Math.floor(hash(index, 5) * DEVICES.length)]

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

const toLinear = (hex: string) => new Color(hex)

const noise = (x: number, y: number) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = smooth(x - xi)
  const v = smooth(y - yi)
  const a = hash(xi, yi)
  const b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1)
  const d = hash(xi + 1, yi + 1)

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

type BlockType = { x: number; z: number; info: [number, number]; sx: number; sz: number }

const buildField = (columns: number, rows: number) => {
  const blocks: BlockType[] = []

  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      const seed = hash(c * 1.7, r * 2.3)

      const height =
        0.2 + Math.pow(noise(c * 0.08, r * 0.08) * 0.7 + noise(c * 0.25, r * 0.25) * 0.3, 1.5) * SCENE.height

      blocks.push({
        x: c - columns / 2 + 0.5,
        z: 6 - r,
        info: [height, seed],
        sx: 0.9 - seed * 0.04,
        sz: 0.9 - hash(r, c) * 0.04
      })
    }
  }

  return blocks
}

const blockMaterial = (uniforms: UniformsType) => {
  const material = new MeshStandardMaterial({ color: '#2d2a2e', roughness: 0.62, metalness: 0.16 })

  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec2 aInfo;
        uniform float uTime;
        uniform vec2 uSweep;
        uniform float uIntro;
        uniform vec4 uPulse;
        uniform vec2 uThreat;
        uniform float uThreatOn;
        varying vec3 vObjNormal;
        varying float vWave;
        varying float vPulse;
        varying float vThreat;
        varying float vLocalY;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 origin = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec2 d = origin.x - uSweep;
        vec2 waves = exp(-d * d / ${SCENE.waveWidth.toFixed(1)});
        float wave = max(waves.x, waves.y);
        float ring = (length(origin.xz - uPulse.xy) - uPulse.z * ${SCENE.pulseSpeed.toFixed(1)}) / 1.1;
        float pulse = exp(-ring * ring) * uPulse.w;
        float rise = clamp(uIntro * 1.4 - (6.0 - origin.z) / 50.0, 0.0, 1.0);
        rise = 1.0 - (1.0 - rise) * (1.0 - rise) * (1.0 - rise);
        float idle = sin(uTime * 0.6 + aInfo.y * 6.2831) * 0.03;
        vObjNormal = normal;
        vLocalY = position.y;
        vWave = wave;
        vPulse = pulse;
        vThreat = 1.0 - smoothstep(0.2, 0.6, length(origin.xz - uThreat));
        transformed.y *= aInfo.x * (1.0 + wave * ${SCENE.breathe.toFixed(2)} + idle + pulse * 1.1 + vThreat * uThreatOn * 0.3) * max(rise, 0.0001);`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uThreatOn;
        uniform float uContained;
        uniform vec3 uFlare;
        uniform vec3 uAmber;
        uniform vec3 uEmber;
        varying vec3 vObjNormal;
        varying float vWave;
        varying float vPulse;
        varying float vThreat;
        varying float vLocalY;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float top = step(0.5, vObjNormal.y);
        float side = 1.0 - step(0.5, abs(vObjNormal.y));
        float facing = side * max(vObjNormal.x, 0.0);
        totalEmissiveRadiance += uAmber * vWave * (top * 0.1 + facing * 0.22);
        totalEmissiveRadiance += mix(uAmber, uFlare, 0.35) * vPulse * (top * 1.6 + side * 0.6);
        totalEmissiveRadiance += mix(uFlare, uAmber, uContained) * vThreat * uThreatOn * (top * 1.8 + side * 0.7);
        float fall = 1.0 - vLocalY;
        float rim = side * (0.3 + 0.7 * fall * fall);
        totalEmissiveRadiance += rim * (uEmber * 0.85 + uAmber * vWave * 1.1 + mix(uFlare, uAmber, uContained) * vThreat * uThreatOn * 1.6 + mix(uAmber, uFlare, 0.35) * vPulse * 1.3);`
      )
  }

  material.customProgramCacheKey = () => 'ew-shield-blocks'

  return material
}

const WALL_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const WALL_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float fall = 1.0 - vUv.y;
    float ends = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
    float a = fall * fall * ends * uOpacity;
    gl_FragColor = vec4(uColor * a * 1.6, a);
  }
`

const LINE_VERTEX = `
  varying float vAlong;
  void main() {
    vAlong = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const TRACER_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlong;
  void main() {
    float a = vAlong * vAlong * uOpacity;
    gl_FragColor = vec4(uColor * a * 2.0, a);
  }
`

const FORECAST_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uLength;
  uniform float uTime;
  varying float vAlong;
  void main() {
    float dash = step(0.5, fract(vAlong * uLength * 2.4 - uTime * 1.6));
    float a = dash * uOpacity * (0.45 + vAlong * 0.55);
    gl_FragColor = vec4(uColor * a * 1.4, a);
  }
`

const SHIELD_VERTEX = `
  varying vec2 vXZ;
  void main() {
    vXZ = (modelMatrix * vec4(position, 1.0)).xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_VERTEX = `
  varying vec3 vWorld;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT = `
  uniform vec3 uEmber;
  uniform vec3 uAmber;
  uniform float uTime;
  uniform float uIntro;
  uniform vec2 uSweep;
  varying vec3 vWorld;
  void main() {
    float y = (vWorld.y - 0.4) / 1.8;
    float x = vWorld.x / 34.0;
    float band = exp(-y * y) * exp(-x * x);
    float wash = exp(-max(vWorld.y, 0.0) / 5.0) * exp(-x * x * 0.6) * 0.14;
    vec2 d = (vWorld.x - uSweep) / 7.0;
    float scan = max(exp(-d.x * d.x), exp(-d.y * d.y)) * band;
    float breathe = 0.9 + sin(uTime * 0.35) * 0.1;
    vec3 color = uEmber * (band * 0.38 + wash) * breathe + uAmber * (band * band * 0.12 + scan * 0.25);
    gl_FragColor = vec4(color * uIntro, 1.0);
  }
`

const FLOOR_VERTEX = `
  varying vec2 vXZ;
  void main() {
    vXZ = (modelMatrix * vec4(position, 1.0)).xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FLOOR_FRAGMENT = `
  uniform vec3 uEmber;
  uniform vec3 uAmber;
  uniform vec3 uFlare;
  uniform vec2 uSweep;
  uniform vec2 uThreat;
  uniform float uThreatOn;
  uniform float uContained;
  uniform vec4 uPulse;
  uniform float uTime;
  uniform float uIntro;
  varying vec2 vXZ;
  void main() {
    float drift = sin(vXZ.x * 0.32 + uTime * 0.4) * sin(vXZ.y * 0.27 - uTime * 0.3);
    float base = 0.3 + 0.18 * drift;
    vec2 d = (vXZ.x - uSweep) / 3.2;
    float scan = max(exp(-d.x * d.x), exp(-d.y * d.y));
    vec2 t = vXZ - uThreat;
    float threat = exp(-dot(t, t) / 2.5) * uThreatOn;
    float ring = (length(vXZ - uPulse.xy) - uPulse.z * ${SCENE.pulseSpeed.toFixed(1)}) / 1.4;
    float pulse = exp(-ring * ring) * uPulse.w;
    vec3 color = uEmber * base + uAmber * scan * 1.4 + mix(uFlare, uAmber, uContained) * threat * 3.0
      + mix(uAmber, uFlare, 0.35) * pulse * 2.2;
    gl_FragColor = vec4(color * uIntro, 1.0);
  }
`

const SHIELD_FRAGMENT = `
  uniform vec3 uColor;
  uniform vec4 uHits[${POOL}];
  varying vec2 vXZ;

  float hexEdge(vec2 p) {
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
    return 0.5 - max(dot(g, vec2(0.8660254, 0.5)), g.x);
  }

  void main() {
    float e = hexEdge(vXZ.yx / 0.5);
    float w = max(fwidth(e), 0.0001) * 1.4;
    float line = 1.0 - smoothstep(0.0, w, e);
    float a = 0.0;
    for (int i = 0; i < ${POOL}; i++) {
      vec4 hit = uHits[i];
      if (hit.w <= 0.0) continue;
      float d = distance(vXZ, hit.xy);
      float fade = exp(-hit.z * 1.6) * hit.w;
      float r = 0.7 + hit.z * 2.6;
      float area = 1.0 - smoothstep(r * 0.35, r, d);
      float edge = (d - r) / 0.14;
      float ring = exp(-edge * edge);
      float core = exp(-d * d * 4.0);
      a += (line * area * 1.2 + ring * 0.45 + core * 0.8) * fade;
    }
    a = clamp(a, 0.0, 1.0);
    gl_FragColor = vec4(uColor * a * 1.5, a);
  }
`

type AttackType = {
  active: boolean
  start: number
  target: number
  kind: number
  from: Vector3
  to: Vector3
  hit: Vector3
  path: number
  speed: number
  lead: number
  stoppedAt: number | null

  cutAt: number | null
  cutHead: number
}

const idleAttack = (): AttackType => ({
  active: false,
  start: 0,
  target: -1,
  kind: 0,
  from: new Vector3(),
  to: new Vector3(),
  hit: new Vector3(),
  path: 1,
  speed: 1,
  lead: 0,
  stoppedAt: null,
  cutAt: null,
  cutHead: 0
})

const endOf = (attack: AttackType) =>
  attack.cutAt !== null ? attack.cutAt - attack.start : (attack.path + (PACKETS - 1) * GAP) / attack.speed

const lineMaterial = (fragmentShader: string, color: string, extra: Record<string, Uniform> = {}) =>
  new ShaderMaterial({
    uniforms: { uColor: { value: toLinear(color) }, uOpacity: { value: 0 }, ...extra },
    vertexShader: LINE_VERTEX,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide
  })

const placeLine = (mesh: Mesh, from: Vector3, to: Vector3) => {
  const length = from.distanceTo(to)

  mesh.visible = length > 0.02
  if (!mesh.visible) return length
  mesh.position.copy(from)
  mesh.lookAt(to)
  mesh.scale.z = length

  return length
}

const hideInstance = (mesh: InstancedMesh, index: number) => {
  DUMMY.position.set(0, -50, 0)
  DUMMY.rotation.set(0, 0, 0)
  DUMMY.scale.setScalar(0.0001)
  DUMMY.updateMatrix()
  mesh.setMatrixAt(index, DUMMY.matrix)
}

type SceneProps = {
  isCompact: boolean
  reduceMotion: boolean
  onEvent: (event: SceneEventType) => void

  areaRef: RefObject<HTMLDivElement | null>

  noteRef: RefObject<HTMLDivElement | null>

  pulseRef: RefObject<(() => void) | null>
}

const Field = ({ isCompact, reduceMotion, onEvent, areaRef, noteRef, pulseRef }: SceneProps) => {
  const blocksRef = useRef<InstancedMesh>(null)
  const wallRefs = useRef<(Mesh | null)[]>([])
  const shieldRef = useRef<Mesh>(null)
  const skyRef = useRef<Mesh>(null)
  const lightRefs = useRef<(PointLight | null)[]>([])
  const pulseLightRef = useRef<PointLight>(null)
  const packetsRef = useRef<InstancedMesh>(null)
  const shardsRef = useRef<InstancedMesh>(null)
  const pointer = useRef({ x: 0, y: 0, cx: 0, cy: 0, ndc: new Vector2(), inside: false, pick: false })
  const press = useRef<{ x: number; y: number } | null>(null)
  const pulse = useRef<{ x: number; z: number; start: number } | null>(null)
  const attacks = useRef<AttackType[]>(Array.from({ length: POOL }, () => idleAttack()))
  const nextAttack = useRef(SCENE.firstAttack)
  const tracerRefs = useRef<(Mesh | null)[]>([])
  const forecastRefs = useRef<(Mesh | null)[]>([])
  const clock = useRef(0)
  const eventId = useRef(0)

  const element = useThree(state => state.gl.domElement)
  const invalidate = useThree(state => state.invalidate)

  const columns = isCompact ? SCENE.mobileColumns : SCENE.columns
  const rows = isCompact ? SCENE.mobileRows : SCENE.rows
  const blocks = useMemo(() => buildField(columns, rows), [columns, rows])

  const targets = useMemo(
    () =>
      blocks
        .map((b, i) => ({ b, i }))
        .filter(({ b }) =>
          isCompact
            ? Math.abs(b.x) < 5 && b.z < -14 && b.z > -22
            : b.x > 0 && b.x < Math.min(11, columns * 0.16) && b.z < -8 && b.z > -19
        ),
    [blocks, columns, isCompact]
  )

  const scene = useMemo(() => {
    const uniforms: UniformsType = {
      uTime: { value: 0 },
      uSweep: { value: [-999, -999] },
      uIntro: { value: 0 },
      uPulse: { value: [0, 0, 0, 0] },
      uThreat: { value: [999, 999] },
      uThreatOn: { value: 0 },
      uContained: { value: 0 },
      uFlare: { value: toLinear(BRAND.accent) },
      uAmber: { value: toLinear(BRAND.amber) },
      uEmber: { value: toLinear(BRAND.ember) }
    }

    const material = blockMaterial(uniforms)

    material.userData.uniforms = uniforms

    return {
      box: new BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
      material,
      wall: new PlaneGeometry(1, 1).rotateY(Math.PI / 2).translate(0, 0.5, 0),
      wallMaterials: Array.from(
        { length: 2 },
        () =>
          new ShaderMaterial({
            uniforms: { uColor: { value: toLinear(BRAND.amber) }, uOpacity: { value: 0 } },
            vertexShader: WALL_VERTEX,
            fragmentShader: WALL_FRAGMENT,
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
            side: DoubleSide
          })
      ),
      shield: new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      shieldMaterial: new ShaderMaterial({
        uniforms: {
          uColor: { value: toLinear(BRAND.amber) },
          uHits: { value: Array.from({ length: POOL }, () => new Vector4()) }
        },
        vertexShader: SHIELD_VERTEX,
        fragmentShader: SHIELD_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide
      }),

      packet: new BoxGeometry(1, 1, 1),
      packetMaterial: new MeshBasicMaterial({ color: toLinear(BRAND.accent).multiplyScalar(2.2), toneMapped: false }),
      shard: new BoxGeometry(1, 1, 1),
      shardMaterial: new MeshBasicMaterial({ color: toLinear('#ff6a3d').multiplyScalar(2), toneMapped: false }),

      line: new CylinderGeometry(1, 1, 1, 6, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      tracerMaterials: Array.from({ length: POOL }, () => lineMaterial(TRACER_FRAGMENT, BRAND.accent)),
      forecastMaterials: Array.from({ length: POOL }, () =>
        lineMaterial(FORECAST_FRAGMENT, BRAND.accent, { uLength: { value: 1 }, uTime: { value: 0 } })
      ),

      ground: new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      groundMaterial: new ShaderMaterial({
        uniforms: {
          uEmber: uniforms.uEmber,
          uAmber: uniforms.uAmber,
          uFlare: uniforms.uFlare,
          uSweep: uniforms.uSweep,
          uThreat: uniforms.uThreat,
          uThreatOn: uniforms.uThreatOn,
          uContained: uniforms.uContained,
          uPulse: uniforms.uPulse,
          uTime: uniforms.uTime,
          uIntro: uniforms.uIntro
        },
        vertexShader: FLOOR_VERTEX,
        fragmentShader: FLOOR_FRAGMENT
      }),

      sky: new PlaneGeometry(1, 1),
      skyMaterial: new ShaderMaterial({
        uniforms: {
          uEmber: { value: toLinear(BRAND.ember) },
          uAmber: { value: toLinear(BRAND.amber) },
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uSweep: { value: [-999, -999] }
        },
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending
      })
    }
  }, [])

  useLayoutEffect(() => {
    const mesh = blocksRef.current

    attacks.current.forEach(attack => {
      attack.active = false
    })

    if (!mesh) return

    DUMMY.rotation.set(0, 0, 0)
    blocks.forEach((b, i) => {
      DUMMY.position.set(b.x, 0, b.z)
      DUMMY.scale.set(b.sx, 1, b.sz)
      DUMMY.updateMatrix()
      mesh.setMatrixAt(i, DUMMY.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.geometry.setAttribute('aInfo', new InstancedBufferAttribute(new Float32Array(blocks.flatMap(b => b.info)), 2))
  }, [blocks])

  useEffect(() => {
    return () => {
      ;[scene.box, scene.wall, scene.shield, scene.packet, scene.shard, scene.line, scene.sky, scene.ground].forEach(
        g => g.dispose()
      )
      ;[
        scene.material,
        ...scene.wallMaterials,
        scene.shieldMaterial,
        scene.skyMaterial,
        scene.groundMaterial,
        scene.packetMaterial,
        scene.shardMaterial,
        ...scene.tracerMaterials,
        ...scene.forecastMaterials
      ].forEach(m => m.dispose())
    }
  }, [scene])

  useEffect(() => {
    const p = pointer.current
    const area: HTMLElement = areaRef.current ?? element
    const isControl = (event: PointerEvent) => !!(event.target as Element | null)?.closest('a, button')

    const locate = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()

      p.ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      p.x = p.ndc.x
      p.y = -p.ndc.y
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      locate(event)
      p.inside = true
    }

    const handleLeave = () => {
      p.inside = false
    }

    const handleDown = (event: PointerEvent) => {
      press.current = isControl(event) ? null : { x: event.clientX, y: event.clientY }
    }

    const handleUp = (event: PointerEvent) => {
      const start = press.current

      press.current = null
      if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return
      locate(event)
      p.pick = true

      invalidate()
    }

    area.addEventListener('pointermove', handleMove)
    area.addEventListener('pointerleave', handleLeave)
    area.addEventListener('pointerdown', handleDown)
    area.addEventListener('pointerup', handleUp)

    return () => {
      area.removeEventListener('pointermove', handleMove)
      area.removeEventListener('pointerleave', handleLeave)
      area.removeEventListener('pointerdown', handleDown)
      area.removeEventListener('pointerup', handleUp)
    }
  }, [areaRef, element, invalidate])

  useEffect(() => {
    const p = pointer.current

    pulseRef.current = () => {
      p.ndc.set(isCompact ? 0 : 0.3, isCompact ? 0.25 : 0.15)
      p.pick = true
      invalidate()
    }

    return () => {
      pulseRef.current = null
    }
  }, [pulseRef, isCompact, invalidate])

  const emit = (event: Omit<SceneEventType, 'id' | 'at'>) => {
    eventId.current += 1
    onEvent({ ...event, id: eventId.current, at: Date.now() })
  }

  useFrame((state, delta) => {
    const mesh = blocksRef.current

    if (!mesh) return

    const u = (mesh.material as Material).userData.uniforms as UniformsType
    const camera = state.camera as PerspectiveCamera

    clock.current += Math.min(delta, 0.1)

    const now = clock.current
    const time = reduceMotion ? 3 : now
    const intro = reduceMotion ? 1 : clamp01(now / SCENE.introDuration)

    u.uTime.value = time
    u.uIntro.value = intro

    const span = columns / 2 + 6
    const elapsed = Math.max(0, time - SCENE.introDuration * 0.6) / SCENE.waveDuration

    for (let w = 0; w < 2; w++) {
      const progress = elapsed - w / SCENE.waves

      u.uSweep.value[w] = reduceMotion || w >= SCENE.waves || progress < 0 ? -999 : -span + (progress % 1) * span * 2
    }

    const p = pointer.current

    if (p.pick) {
      p.pick = false
      RAY.setFromCamera(p.ndc, camera)

      const hit = RAY.ray.intersectPlane(ROOF_PLANE, HIT)

      pulse.current = {
        x: Math.min(columns / 2, Math.max(-columns / 2, hit ? hit.x : RAY.ray.direction.x * 40)),
        z: Math.min(6, Math.max(6 - rows, hit ? hit.z : 6 - rows)),
        start: now
      }

      attacks.current.forEach(attack => {
        const head = (now - attack.start) * attack.speed

        if (!attack.active || attack.stoppedAt !== null || head < 0.4) return

        attack.cutAt = now
        attack.cutHead = head
        attack.stoppedAt = now
        emit({
          kind: 'contain',
          threat: THREATS[attack.kind],
          host: deviceOf(attack.target),
          lead: (attack.path - head) / attack.speed + attack.lead,
          byYou: true
        })
      })
    }

    const sent = pulse.current

    if (sent) {
      const t = now - sent.start

      u.uPulse.value = [sent.x, sent.z, t, 1 - smooth(clamp01(t / SCENE.pulseLife))]
      if (t > SCENE.pulseLife) pulse.current = null
      else if (reduceMotion) state.invalidate()
    } else u.uPulse.value[3] = 0

    const pulseLight = pulseLightRef.current

    if (pulseLight) {
      const t = sent ? now - sent.start : SCENE.pulseLife
      const left = 1 - clamp01(t / (SCENE.pulseLife * 0.6))

      if (sent) pulseLight.position.set(sent.x, 1.6, sent.z)
      pulseLight.intensity = IMPACT_FLASH * left * left
    }

    if (!reduceMotion && intro >= 1 && now > nextAttack.current && targets.length) {
      const slot = attacks.current.find(a => !a.active)

      if (slot) {
        const target = targets[Math.floor(hash(now, 77) * targets.length)]

        const side = hash(now, 13) > 0.75 ? 1 : -1

        slot.active = true
        slot.start = now
        slot.target = target.i
        slot.kind = Math.floor(hash(now, 91) * THREATS.length)
        slot.stoppedAt = null
        slot.cutAt = null
        slot.to.set(target.b.x, target.b.info[0], target.b.z)
        slot.from.set(
          target.b.x + side * (5 + hash(now, 21) * 3),
          SCENE.shieldHeight + 5.6 + hash(now, 23) * 0.8,
          target.b.z - 3 - hash(now, 29) * 3
        )
        slot.hit.lerpVectors(slot.from, slot.to, (slot.from.y - SCENE.shieldHeight) / (slot.from.y - slot.to.y))
        slot.path = slot.from.distanceTo(slot.hit)
        slot.speed = slot.path / SCENE.attackFlight
        slot.lead = slot.hit.distanceTo(slot.to) / slot.speed
        emit({ kind: 'detect', threat: THREATS[slot.kind], host: deviceOf(target.i) })
      }

      nextAttack.current = now + SCENE.attackEvery
    }

    const hits = (shieldRef.current?.material as ShaderMaterial | undefined)?.uniforms.uHits.value as
      | Vector4[]
      | undefined

    const packets = packetsRef.current
    const shards = shardsRef.current

    let latest: AttackType | null = null

    attacks.current.forEach((attack, k) => {
      const tracer = tracerRefs.current[k]
      const forecast = forecastRefs.current[k]

      const light = lightRefs.current[k]

      if (!attack.active) {
        if (light) light.intensity = 0
        if (tracer) tracer.visible = false
        if (forecast) forecast.visible = false
        hits?.[k].set(0, 0, 0, 0)

        for (let j = 0; j < PACKETS; j++) {
          if (packets) hideInstance(packets, k * PACKETS + j)
          for (let m = 0; m < SHARDS; m++) if (shards) hideInstance(shards, (k * PACKETS + j) * SHARDS + m)
        }

        return
      }

      if (!latest || attack.start > latest.start) latest = attack

      const age = now - attack.start
      const cut = attack.cutAt !== null
      const head = cut ? attack.cutHead : age * attack.speed

      if (attack.stoppedAt === null && head >= attack.path) {
        attack.stoppedAt = now
        emit({ kind: 'contain', threat: THREATS[attack.kind], host: deviceOf(attack.target), lead: attack.lead })
      }

      const since = attack.stoppedAt === null ? 0 : now - attack.stoppedAt
      const ending = Math.max(0, age - endOf(attack))

      DIR.subVectors(attack.hit, attack.from).normalize()

      if (light) {
        if (attack.stoppedAt === null) {
          light.color.copy(THREAT_LIGHT)
          light.position.set(attack.to.x, attack.to.y + 1.3, attack.to.z)
          light.intensity = THREAT_GLOW * smooth(clamp01(age / 0.5)) * (0.85 + Math.sin(now * 3) * 0.15)
        } else {
          const flash = Math.exp(-since * 2.4)

          light.color.copy(IMPACT_LIGHT)
          if (cut) light.position.copy(attack.from).addScaledVector(DIR, attack.cutHead)
          else light.position.copy(attack.hit)
          light.intensity = IMPACT_FLASH * flash
        }
      }

      for (let j = 0; j < PACKETS; j++) {
        const along = head - j * GAP

        if (packets) {
          if (!cut && along >= 0 && along < attack.path) {
            DUMMY.position.copy(attack.from).addScaledVector(DIR, along)
            DUMMY.rotation.set(age * 2.4 + j, age * 1.8 + j * 0.6, 0)
            DUMMY.scale.setScalar(PACKET_SIZE * (j === 0 ? 1.3 : 1 - j * 0.07) * smooth(clamp01(along / 0.6)))
            DUMMY.updateMatrix()
            packets.setMatrixAt(k * PACKETS + j, DUMMY.matrix)
          } else hideInstance(packets, k * PACKETS + j)
        }

        const broken = cut ? now - (attack.cutAt as number) : age - (attack.path + j * GAP) / attack.speed
        const existed = !cut || (along >= 0 && along < attack.path)

        if (cut) ORIGIN.copy(attack.from).addScaledVector(DIR, Math.max(0, along))
        else ORIGIN.copy(attack.hit)

        for (let m = 0; m < SHARDS; m++) {
          const index = (k * PACKETS + j) * SHARDS + m

          if (!shards) continue

          if (existed && broken >= 0 && broken < SHARD_LIFE) {
            const angle = (m / SHARDS) * Math.PI * 2 + j * 1.3 + k
            const reach = broken * (1.4 + hash(j + k * 7, m) * 1.4)
            const life = 1 - broken / SHARD_LIFE

            DUMMY.position.set(
              ORIGIN.x + Math.cos(angle) * reach,
              ORIGIN.y + broken * (hash(m, j) - 0.35) * 1.6,
              ORIGIN.z + Math.sin(angle) * reach
            )
            DUMMY.rotation.set(broken * 6 + m, broken * 5 + j, 0)
            DUMMY.scale.setScalar(Math.max(0.0001, 0.06 * life))
            DUMMY.updateMatrix()
            shards.setMatrixAt(index, DUMMY.matrix)
          } else hideInstance(shards, index)
        }
      }

      TIP.copy(attack.from).addScaledVector(DIR, Math.min(attack.path, head))
      TAIL.copy(attack.from).addScaledVector(DIR, Math.min(attack.path, Math.max(0, head - (PACKETS - 1) * GAP - 0.4)))

      if (tracer) {
        if (cut) tracer.visible = false
        else {
          placeLine(tracer, TAIL, TIP)
          ;(tracer.material as ShaderMaterial).uniforms.uOpacity.value = 0.55 * smooth(clamp01(age / 0.3))
        }
      }

      if (forecast) {
        const length = placeLine(forecast, TIP, attack.to)
        const uniforms = (forecast.material as ShaderMaterial).uniforms

        uniforms.uLength.value = length
        uniforms.uTime.value = now
        uniforms.uOpacity.value =
          attack.stoppedAt === null ? 0.32 * smooth(clamp01(age / 0.5)) : 0.32 * (1 - smooth(clamp01(since / 0.9)))
      }

      if (attack.stoppedAt === null || cut) hits?.[k].set(0, 0, 0, 0)
      else hits?.[k].set(attack.hit.x, attack.hit.z, ending, 1)

      if (ending > INTERCEPT_FADE) attack.active = false
    })

    if (packets) packets.instanceMatrix.needsUpdate = true
    if (shards) shards.instanceMatrix.needsUpdate = true

    const focus = latest as AttackType | null
    const note = noteRef.current

    if (focus) {
      const age = now - focus.start
      const ending = Math.max(0, age - endOf(focus))
      const fade = 1 - smooth(clamp01(ending / INTERCEPT_FADE))

      u.uThreat.value = [focus.to.x, focus.to.z]
      u.uContained.value = focus.stoppedAt === null ? 0 : 1
      u.uThreatOn.value = focus.stoppedAt === null ? 0.7 + Math.sin(now * 3) * 0.2 : fade

      if (note) {
        if (focus.cutAt !== null)
          POS.copy(focus.from).addScaledVector(DIR.subVectors(focus.hit, focus.from).normalize(), focus.cutHead)
        else POS.copy(focus.hit)
        POS.project(camera)

        const x = (POS.x * 0.5 + 0.5) * state.size.width
        const y = (-POS.y * 0.5 + 0.5) * state.size.height

        note.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        note.style.opacity = (smooth(clamp01((age - 0.15) / 0.3)) * fade).toFixed(3)
        const side = x > state.size.width * 0.62 ? 'left' : 'right'
        const below = String(y < 160)

        if (note.dataset.side !== side) note.dataset.side = side
        if (note.dataset.below !== below) note.dataset.below = below
      }
    } else {
      u.uThreatOn.value = 0
      if (note) note.style.opacity = '0'
    }

    const sky = skyRef.current

    if (sky) {
      const uniforms = (sky.material as ShaderMaterial).uniforms

      uniforms.uTime.value = time
      uniforms.uIntro.value = smooth(intro)
      uniforms.uSweep.value = u.uSweep.value
    }

    wallRefs.current.forEach((wall, w) => {
      if (!wall) return

      const at = u.uSweep.value[w]

      wall.position.set(at, 0, 6 - rows / 2)
      wall.scale.set(1, SCENE.wallHeight, rows + 4)
      ;(wall.material as ShaderMaterial).uniforms.uOpacity.value =
        at > -900 ? SCENE.wallGlow * smooth(clamp01((intro - 0.6) / 0.4)) : 0
    })

    const ease = 1 - Math.exp(-delta * 2.5)

    p.cx += ((reduceMotion || !p.inside ? 0 : p.x) - p.cx) * ease
    p.cy += ((reduceMotion || !p.inside ? 0 : p.y) - p.cy) * ease

    const portrait = state.size.width / state.size.height < 1

    camera.fov = portrait ? 48 : 32
    camera.position.set(
      (reduceMotion ? 0 : Math.sin(time * 0.05) * 1.2) + p.cx * SCENE.parallax,
      (portrait ? 13 : 10.5) - p.cy * SCENE.parallax * 0.4,
      portrait ? 16 : 15.5
    )
    camera.lookAt(0, 0.3, -9)
    camera.updateProjectionMatrix()
  })

  return (
    <>
      <instancedMesh ref={blocksRef} args={[scene.box, scene.material, blocks.length]} frustumCulled={false} />
      {scene.wallMaterials.map((material, w) => (
        <mesh
          key={w}
          ref={node => {
            wallRefs.current[w] = node
          }}
          geometry={scene.wall}
          material={material}
          frustumCulled={false}
        />
      ))}
      <mesh
        geometry={scene.ground}
        material={scene.groundMaterial}
        position={[0, 0.001, 6.5 - rows / 2]}
        scale={[columns, 1, rows]}
      />
      <mesh
        ref={skyRef}
        geometry={scene.sky}
        material={scene.skyMaterial}
        position={[0, 4, 6 - rows - 10]}
        scale={[150, 26, 1]}
        frustumCulled={false}
      />
      {Array.from({ length: POOL }, (_, k) => (
        <pointLight
          key={k}
          ref={node => {
            lightRefs.current[k] = node
          }}
          intensity={0}
          decay={2}
        />
      ))}
      <pointLight ref={pulseLightRef} color={BRAND.amber} intensity={0} decay={2} />
      <mesh
        ref={shieldRef}
        geometry={scene.shield}
        material={scene.shieldMaterial}
        position={[0, SCENE.shieldHeight, 6 - rows / 2]}
        scale={[columns + 8, 1, rows + 8]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={packetsRef}
        args={[scene.packet, scene.packetMaterial, POOL * PACKETS]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={shardsRef}
        args={[scene.shard, scene.shardMaterial, POOL * PACKETS * SHARDS]}
        frustumCulled={false}
      />
      {Array.from({ length: POOL }, (_, k) => (
        <group key={k}>
          <mesh
            ref={node => {
              tracerRefs.current[k] = node
            }}
            geometry={scene.line}
            material={scene.tracerMaterials[k]}
            scale={[0.018, 0.018, 1]}
            visible={false}
            frustumCulled={false}
          />
          <mesh
            ref={node => {
              forecastRefs.current[k] = node
            }}
            geometry={scene.line}
            material={scene.forecastMaterials[k]}
            scale={[0.016, 0.016, 1]}
            visible={false}
            frustumCulled={false}
          />
        </group>
      ))}
    </>
  )
}

type HeroSceneProps = SceneProps & { active: boolean; onReady: () => void }

const HeroScene = ({ active, onReady, ...props }: HeroSceneProps) => {
  return (
    <Canvas
      dpr={props.isCompact ? [1, 1.5] : [1, 1.75]}
      frameloop={active ? (props.reduceMotion ? 'demand' : 'always') : 'never'}
      gl={{ antialias: false, powerPreference: 'default' }}
      camera={{ fov: 32, near: 0.5, far: 90, position: [0, 10.5, 15.5] }}
      onCreated={onReady}
    >
      <color attach='background' args={['#060405']} />
      <fog attach='fog' args={['#060405', 24, 62]} />
      <hemisphereLight args={['#6a6674', '#0a0809', 1.3]} />
      <directionalLight position={[-8, 14, -14]} intensity={1.5} color='#ffb489' />
      <directionalLight position={[8, 12, 10]} intensity={1.1} color='#9a9db2' />
      <Field {...props} />
      {}
      <EffectComposer multisampling={props.isCompact ? 0 : 2}>
        <Bloom mipmapBlur intensity={SCENE.bloom} luminanceThreshold={0.72} luminanceSmoothing={0.12} radius={0.4} />
        <Vignette offset={0.3} darkness={0.45} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  )
}

export default HeroScene
