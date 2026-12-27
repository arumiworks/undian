'use client'

// React Imports
import { Suspense, useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'

// Third-party Imports
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import {
  Color,
  Euler,
  NormalBlending,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  ImageBitmapLoader,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3
} from 'three'
import type { Group, Mesh } from 'three'

// Data Imports
import { ACCENT, ORBIT, PLANET, WORK } from '@/components/shadcn-studio/blocks/hero-section-58/data'
import type { BoxType, PlanetHandleType } from '@/components/shadcn-studio/blocks/hero-section-58/data'

type PlanetSceneProps = {
  handleRef: RefObject<PlanetHandleType | null>

  active: boolean

  radius: number

  logoRefs: RefObject<(HTMLDivElement | null)[]>

  paused: boolean
  reduceMotion: boolean
  onFront: (work: number) => void
  onHover: (work: number | null) => void
  onOpen: (work: number, box: BoxType) => void
}

type PanelType = {
  geometry: SphereGeometry
  material: ShaderMaterial
  work: number

  centre: Vector3
  phi: number
  equator: boolean

  delay: number
}

const IMAGES = WORK.map(item => item.image)

const ROWS = [
  { lat: 66, height: 22, count: 5 },
  { lat: 40, height: 27, count: 9 },
  { lat: 13, height: 25, count: 11 },
  { lat: -13, height: 25, count: 11 },
  { lat: -40, height: 27, count: 9 },
  { lat: -66, height: 22, count: 5 }
]

const GAP = 1.3

const IMAGE_ASPECT = 1.6

const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const shortest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
const easeOut = (t: number) => 1 - (1 - t) ** 4
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

const SETTLE = 0.7
const CARD_OPEN = 0.6
const WAVE = 0.9

const scratchWorld = new Vector3()
const scratchPoint = new Vector3()

const panelMaterial = (map: Texture, aspect: number) => {
  const repeat = aspect < IMAGE_ASPECT ? new Vector2(aspect / IMAGE_ASPECT, 1) : new Vector2(1, IMAGE_ASPECT / aspect)
  const offset = aspect < IMAGE_ASPECT ? new Vector2((1 - repeat.x) / 2, 0) : new Vector2(0, 1 - repeat.y)

  return new ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uRepeat: { value: repeat },
      uOffset: { value: offset },
      uAspect: { value: aspect },
      uReveal: { value: 0 },
      uBright: { value: 1 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uRepeat;
      uniform vec2 uOffset;
      uniform float uAspect;
      uniform float uReveal;
      uniform float uBright;
      varying vec2 vUv;
      void main() {
        vec2 size = vec2(uAspect, 1.0);
        vec2 p = (vUv - 0.5) * size;
        float radius = 0.09 * uReveal;
        vec2 q = abs(p) - (size * 0.5 * uReveal - radius);
        float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
        float soft = max(fwidth(edge) * 1.2, 0.0001);
        float shape = 1.0 - smoothstep(-soft, soft, edge);
        vec2 uv = 0.5 + (vUv - 0.5) * mix(1.35, 1.0, uReveal);
        vec2 at = uv * uRepeat + uOffset;
        vec4 texel = texture2D(uMap, vec2(at.x, 1.0 - at.y));
        gl_FragColor = vec4(texel.rgb * uBright, shape * smoothstep(0.0, 0.25, uReveal));
        #include <colorspace_fragment>
      }
    `,
    transparent: true
  })
}

const shellMaterial = () =>
  new ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 world = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-world.xyz);
        gl_Position = projectionMatrix * world;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = max(dot(vNormal, vView), 0.0);
        float limb = pow(1.0 - facing, 2.6) * 0.42;
        vec3 light = normalize(vec3(-0.55, 0.65, 0.55));
        float shine = pow(max(dot(vNormal, normalize(light + vView)), 0.0), 42.0) * 0.34;
        float rim = pow(1.0 - facing, 9.0) * 0.55;
        float bright = shine + rim;
        float alpha = max(limb, bright);
        gl_FragColor = vec4(vec3(bright / (bright + limb + 0.0001)), alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  })

const glowMaterial = () =>
  new ShaderMaterial({
    uniforms: { uColor: { value: new Color(ACCENT) }, uStrength: { value: 0.3 }, uOpacity: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = smoothstep(1.0, 0.36, d) * uStrength;
        gl_FragColor = vec4(uColor, glow * glow * 1.6 * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending
  })

const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

const buildPanels = (textures: Texture[]): PanelType[] => {
  const panels: PanelType[] = []
  const used = new Array<number>(WORK.length).fill(0)
  let above: { centre: number; width: number; work: number }[] = []

  ROWS.forEach((row, rowIndex) => {
    const width = 360 / row.count
    const thetaStart = toRadians(90 - row.lat - row.height / 2 + GAP / 2)
    const thetaLength = toRadians(row.height - GAP)
    const current: { centre: number; width: number; work: number }[] = []

    for (let i = 0; i < row.count; i++) {
      const start = i * width + GAP / 2 + rowIndex * 17
      const centreDegrees = start + (width - GAP) / 2
      const phiStart = toRadians(start)
      const phiLength = toRadians(width - GAP)
      const phi = phiStart + phiLength / 2
      const theta = thetaStart + thetaLength / 2
      const aspect = ((width - GAP) * Math.cos(toRadians(row.lat))) / (row.height - GAP)

      const taken = new Set<number>()

      if (i > 0) taken.add(current[i - 1].work)
      if (i === row.count - 1) taken.add(current[0].work)

      above.forEach(other => {
        if (apart(other.centre, centreDegrees) < (other.width + width) / 2 + 1) taken.add(other.work)
      })

      let work = -1

      for (let step = 0; step < WORK.length; step++) {
        const candidate = (rowIndex * 5 + i * 7 + step) % WORK.length

        if (taken.has(candidate)) continue
        if (work === -1 || used[candidate] < used[work]) work = candidate
      }

      if (work === -1) work = (rowIndex * 5 + i * 7) % WORK.length

      used[work] += 1
      current.push({ centre: centreDegrees, width, work })

      panels.push({
        geometry: new SphereGeometry(1, 14, 8, phiStart, phiLength, thetaStart, thetaLength),
        material: panelMaterial(textures[work], aspect),
        work,
        centre: new Vector3(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)),
        phi,
        equator: Math.abs(row.lat) < 20,
        delay: (1 - (Math.sin(phi) * Math.sin(theta) + 1) / 2) * WAVE + Math.random() * 0.08
      })
    }

    above = current
  })

  return panels
}

type PlanetProps = Omit<PlanetSceneProps, 'active'> & { pointer: RefObject<{ x: number; y: number; inside: boolean }> }

const Planet = ({
  handleRef,
  radius: radiusPx,
  logoRefs,
  paused,
  reduceMotion,
  onFront,
  onHover,
  onOpen,
  pointer
}: PlanetProps) => {
  const spinRef = useRef<Group>(null)
  const leanRef = useRef<Group>(null)
  const panelRefs = useRef<(Mesh | null)[]>([])
  const liftRefs = useRef<number[]>([])
  const hoveredRef = useRef<number | null>(null)
  const speedRef = useRef((Math.PI * 2) / PLANET.period)
  const targetRef = useRef<number | null>(null)
  const frontRef = useRef(-1)
  const timeRef = useRef(0)
  const coreRef = useRef<Mesh>(null)

  const tilesRef = useRef<(HTMLDivElement | null)[]>([])
  const materialsRef = useRef<ShaderMaterial[]>([])
  const glowRef = useRef<ShaderMaterial | null>(null)
  const dragRef = useRef<{ lastX: number; lastTime: number; velocity: number } | null>(null)

  const bitmaps = useLoader(ImageBitmapLoader, IMAGES, loader => loader.setOptions({ imageOrientation: 'none' }))
  const { size, viewport, camera, gl } = useThree()
  const shell = useMemo(() => shellMaterial(), [])
  const glow = useMemo(() => glowMaterial(), [])
  const glowGeometry = useMemo(() => new PlaneGeometry(1, 1), [])

  const orbitTilt = useMemo(
    () => new Quaternion().setFromEuler(new Euler(toRadians(ORBIT.tiltX), 0, toRadians(ORBIT.tiltZ))),
    []
  )

  const textures = useMemo(
    () =>
      bitmaps.map(bitmap => {
        const texture = new Texture(bitmap)

        texture.flipY = false
        texture.colorSpace = SRGBColorSpace
        texture.anisotropy = 8
        texture.needsUpdate = true

        return texture
      }),
    [bitmaps]
  )

  const panels = useMemo(() => buildPanels(textures), [textures])

  const radius = (radiusPx / size.height) * viewport.height

  useEffect(() => {
    tilesRef.current = logoRefs.current
    materialsRef.current = panels.map(panel => panel.material)
    glowRef.current = glow
  }, [logoRefs, panels, glow])

  useEffect(
    () => () => {
      panels.forEach(panel => {
        panel.geometry.dispose()
        panel.material.dispose()
      })
      textures.forEach(texture => texture.dispose())
      shell.dispose()
      glow.dispose()
      glowGeometry.dispose()
    },
    [panels, textures, shell, glow, glowGeometry]
  )

  useEffect(() => {
    handleRef.current = {
      turnTo: work => {
        const spin = spinRef.current

        const panel = panels.find(item => item.equator && item.work === work) ?? panels.find(item => item.work === work)

        if (!spin || !panel) return

        targetRef.current = spin.rotation.y + shortest(Math.PI / 2 - panel.phi - spin.rotation.y)
      }
    }

    return () => {
      handleRef.current = null
    }
  }, [handleRef, panels])

  useEffect(() => {
    const canvas = gl.domElement

    const handleDown = (event: PointerEvent) => {
      if (event.button !== 0) return

      targetRef.current = null
      dragRef.current = { lastX: event.clientX, lastTime: performance.now(), velocity: 0 }
    }

    const handleMove = (event: PointerEvent) => {
      const drag = dragRef.current
      const spin = spinRef.current

      if (!drag || !spin) return

      const now = performance.now()
      const turned = (event.clientX - drag.lastX) * PLANET.dragSpin

      spin.rotation.y += turned
      drag.velocity = drag.velocity * 0.6 + (turned / Math.max((now - drag.lastTime) / 1000, 0.008)) * 0.4
      drag.lastX = event.clientX
      drag.lastTime = now
    }

    const handleUp = () => {
      const drag = dragRef.current

      if (!drag) return

      speedRef.current = Math.max(-9, Math.min(9, drag.velocity))
      dragRef.current = null
    }

    canvas.addEventListener('pointerdown', handleDown)
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)

    return () => {
      canvas.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [gl])

  useFrame((state, delta) => {
    const spin = spinRef.current
    const lean = leanRef.current

    if (!spin || !lean) return

    const dt = Math.min(delta, 0.05)

    timeRef.current += dt

    const time = reduceMotion ? PLANET.intro + WAVE + CARD_OPEN : timeRef.current
    const settle = easeOut(clamp01(time / SETTLE))
    const core = coreRef.current

    lean.scale.setScalar(radius * (0.86 + 0.14 * settle))
    const glowMaterialNow = glowRef.current

    if (glowMaterialNow) glowMaterialNow.uniforms.uOpacity.value = settle

    if (core) core.scale.setScalar(0.99 * (0.9 + 0.1 * settle))

    if (targetRef.current !== null) {
      const remaining = targetRef.current - spin.rotation.y

      spin.rotation.y += remaining * (1 - Math.exp(-dt * 6))
      speedRef.current = 0

      if (Math.abs(remaining) < 0.001) targetRef.current = null
    } else if (!dragRef.current) {
      const holding = paused || hoveredRef.current !== null
      const cruise = reduceMotion || holding ? 0 : (Math.PI * 2) / PLANET.period
      const settle = holding ? 0.25 : PLANET.glide

      speedRef.current += (cruise - speedRef.current) * (1 - Math.exp(-dt / settle))
      spin.rotation.y += speedRef.current * dt
    }

    const p = pointer.current
    const leanX = p.inside && !reduceMotion ? p.y * toRadians(PLANET.lean) : 0
    const leanY = p.inside && !reduceMotion ? p.x * toRadians(PLANET.lean) : 0

    lean.rotation.x += (leanX - lean.rotation.x) * (1 - Math.exp(-dt * 3))
    lean.rotation.z += (-leanY * 0.4 - lean.rotation.z) * (1 - Math.exp(-dt * 3))

    const tiles = tilesRef.current
    const grow = easeOut(clamp01((time - PLANET.intro * 0.55) / 0.8))

    for (let index = 0; index < tiles.length; index++) {
      const tile = tiles[index]

      if (!tile) continue

      const a = (reduceMotion ? 0 : timeRef.current / ORBIT.period) * Math.PI * 2 + (index / tiles.length) * Math.PI * 2

      scratchPoint
        .set(Math.cos(a) * ORBIT.radius, 0, Math.sin(a) * ORBIT.radius)
        .applyQuaternion(orbitTilt)
        .applyQuaternion(lean.quaternion)
        .multiplyScalar(radius)

      const depth = scratchPoint.z / (ORBIT.radius * radius)

      scratchPoint.project(state.camera)

      const x = ((scratchPoint.x + 1) / 2) * size.width
      const y = ((1 - scratchPoint.y) / 2) * size.height
      const scale = (depth >= 0 ? 0.92 + depth * 0.14 : 0.8 + depth * 0.06) * grow

      tile.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
      tile.style.opacity = String((depth >= 0 ? 1 : 0.6) * grow)
      tile.style.zIndex = depth >= 0 ? '2' : '0'
    }

    let best = -Infinity
    let front = frontRef.current

    for (let index = 0; index < panels.length; index++) {
      const panel = panels[index]
      const mesh = panelRefs.current[index]

      if (!mesh) continue

      const reveal = easeOut(clamp01((time - 0.08 - panel.delay) / CARD_OPEN))
      const lifted = hoveredRef.current === index ? PLANET.lift : 1
      const lift = liftRefs.current[index] ?? 1
      const nextLift = lift + (lifted - lift) * (1 - Math.exp(-dt * 10))

      liftRefs.current[index] = nextLift
      mesh.scale.setScalar(nextLift)
      const material = materialsRef.current[index]

      if (!material) continue

      material.uniforms.uReveal.value = reveal
      material.uniforms.uBright.value = 1 + (nextLift - 1) * 1.2

      if (panel.equator) {
        scratchWorld.copy(panel.centre).applyQuaternion(spin.quaternion)

        if (scratchWorld.z > best) {
          best = scratchWorld.z
          front = panel.work
        }
      }
    }

    if (front !== frontRef.current) {
      frontRef.current = front
      onFront(front)
    }
  })

  const boxOf = (mesh: Mesh): BoxType => {
    mesh.geometry.computeBoundingBox()

    const box = mesh.geometry.boundingBox!
    const point = new Vector3()
    let left = Infinity
    let top = Infinity
    let right = -Infinity
    let bottom = -Infinity

    for (let i = 0; i < 8; i++) {
      point.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
      point.applyMatrix4(mesh.matrixWorld).project(camera)

      const x = ((point.x + 1) / 2) * size.width
      const y = ((1 - point.y) / 2) * size.height

      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }

    return { left, top, width: right - left, height: bottom - top }
  }

  const handleOver = (event: ThreeEvent<PointerEvent>, index: number) => {
    event.stopPropagation()
    hoveredRef.current = index
    onHover(panels[index].work)
  }

  const handleOut = (index: number) => {
    if (hoveredRef.current !== index) return

    hoveredRef.current = null
    onHover(null)
  }

  const handleClick = (event: ThreeEvent<MouseEvent>, index: number) => {
    event.stopPropagation()

    if (event.delta > 6) return

    const mesh = panelRefs.current[index]

    if (mesh) onOpen(panels[index].work, boxOf(mesh))
  }

  return (
    <group ref={leanRef}>
      {}
      <mesh geometry={glowGeometry} material={glow} position={[0, 0, -1.4]} scale={3.4} raycast={() => null} />

      <group ref={spinRef}>
        {}
        <mesh ref={coreRef}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshBasicMaterial color='#1c2350' />
        </mesh>

        {panels.map((panel, index) => (
          <mesh
            key={index}
            ref={node => {
              panelRefs.current[index] = node
            }}
            geometry={panel.geometry}
            material={panel.material}
            onPointerOver={event => handleOver(event, index)}
            onPointerOut={() => handleOut(index)}
            onClick={event => handleClick(event, index)}
          />
        ))}
      </group>

      {}
      <mesh material={shell} raycast={() => null} renderOrder={2}>
        <sphereGeometry args={[1.004, 64, 40]} />
      </mesh>
    </group>
  )
}

const PlanetScene = ({ active, ...props }: PlanetSceneProps) => {
  const pointer = useRef({ x: 0, y: 0, inside: false })

  return (
    <div
      className='absolute inset-0 z-[1] touch-pan-y'
      onPointerMove={event => {
        const rect = event.currentTarget.getBoundingClientRect()

        pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
        pointer.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
        pointer.current.inside = true
      }}
      onPointerLeave={() => {
        pointer.current.inside = false
      }}
    >
      <Canvas
        flat
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ fov: 30, position: [0, 0, 10] }}
        gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          <Planet {...props} pointer={pointer} />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default PlanetScene
