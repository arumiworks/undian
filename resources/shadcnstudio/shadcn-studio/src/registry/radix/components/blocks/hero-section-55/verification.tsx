'use client'

// React Imports
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore
} from 'react'
import type { ComponentProps, ReactNode, RefObject } from 'react'

// Third-party Imports
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react'
import type { AnimationPlaybackControls, MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import { Button } from '@/registry/radix/ui/button'

const WAVE = {
  expandDuration: 0.8,
  contractDuration: 0.55,

  // Pause after the click before the wave leaves the toggle, so the knob lands first
  expandDelay: 0.12,

  // Softness of the wave's edge in px
  feather: 110
}

export type CredentialType = {
  title: string
  recipient: string
  accent: string
  icon: 'pen' | 'chart' | 'type'
  skills: string[]
}

export type CertificateType = {
  kicker: string
  type: string
  sampleLabel: string
  demoNote: string
  recipientLabel: string
  recipientNote: string
  status: { on: string; off: string }
  statusDetail: { on: string; off: string }
  hover: string
  share: { idle: string; done: string; locked: string }

  // Tilt in degrees at rest, once verified and while hovered
  tilt: { rest: number; verified: number; hover: number }
}

type VerificationProviderProps = {
  credentials: CredentialType[]
  certificate: CertificateType
  children: ReactNode
}

// Holds the entrance until the headline's Plus Jakarta Sans faces have loaded, or 1.2s at most, so it rises in its own
// typeface instead of swapping in after. Reads the FontFaceSet rather than fonts.check(), which reports true before
// the Google stylesheet has declared any faces
const useHeadlineFontReady = () => {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const fonts = document.fonts
    let done = false

    const release = () => {
      if (done) return
      done = true
      setReady(true)
    }

    const check = () => {
      const loaded = Array.from(fonts as unknown as Iterable<FontFace>).some(
        face => face.family.replace(/["']/g, '') === 'Plus Jakarta Sans' && face.status === 'loaded'
      )

      if (loaded) release()
    }

    const timer = window.setTimeout(release, 1200)

    if (!fonts) {
      window.setTimeout(release, 0)

      return () => window.clearTimeout(timer)
    }

    fonts.addEventListener('loadingdone', check)
    void Promise.resolve().then(check)

    return () => {
      window.clearTimeout(timer)
      fonts.removeEventListener('loadingdone', check)
    }
  }, [])

  return ready
}

export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    onChange => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )

type GeometryType = { x: number; y: number; max: number }

type WaveTargetType = {
  ref: RefObject<HTMLElement | null>
  notify: (reached: boolean) => void
  reached?: boolean

  centre?: { x: number; y: number }
}

type VerificationContextType = {
  credentials: CredentialType[]
  certificate: CertificateType
  verified: boolean
  interacted: boolean
  credentialOpen: boolean
  setCredentialOpen: (open: boolean) => void

  credentialIndex: number
  setCredentialIndex: (index: number) => void
  toggle: () => void

  scrub: (value: number) => void
  release: (on: boolean) => void

  progress: MotionValue<number>
  rootRef: RefObject<HTMLDivElement | null>
  toggleRef: RefObject<HTMLButtonElement | null>
  layersRef: RefObject<HTMLDivElement | null>
  geometry: RefObject<GeometryType>
  subscribeReach: (ref: RefObject<HTMLElement | null>, notify: (reached: boolean) => void) => () => void
}

const VerificationContext = createContext<VerificationContextType | null>(null)

// Apart from the main context so the font becoming ready doesn't re-render everything that reads it
const ReadyContext = createContext(false)

export const VerificationProvider = ({ credentials, certificate, children }: VerificationProviderProps) => {
  const ready = useHeadlineFontReady()
  const [verified, setVerified] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [credentialOpen, setCredentialOpen] = useState(false)
  const [credentialIndex, setCredentialIndex] = useState(0)

  const rootRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const layersRef = useRef<HTMLDivElement>(null)
  const geometry = useRef<GeometryType>({ x: 0, y: 0, max: 0 })
  const verifiedRef = useRef(false)
  const waveRef = useRef<AnimationPlaybackControls | null>(null)
  const targetsRef = useRef(new Set<WaveTargetType>())
  const paintedRef = useRef('')

  const progress = useMotionValue(0)

  const paint = useCallback((value: number) => {
    const layers = layersRef.current

    if (!layers) return

    const { x, y, max } = geometry.current

    const key = `${value}|${x}|${y}|${max}`

    if (key === paintedRef.current && layers.dataset.state) return

    paintedRef.current = key
    const radius = value * max

    layers.style.setProperty('--pv-wx', `${x}px`)
    layers.style.setProperty('--pv-wy', `${y}px`)
    layers.style.setProperty('--pv-r0', `${Math.max(0, radius - WAVE.feather)}px`)
    layers.style.setProperty('--pv-r1', `${radius}px`)
    layers.style.setProperty('--pv-band-o', `${Math.sin(Math.min(1, value) * Math.PI)}`)

    layers.dataset.state = value >= 1 ? 'clear' : value <= 0 ? 'mono' : 'moving'
  }, [])

  const updateWave = useCallback(
    (value: number, measuredRoot?: DOMRect) => {
      const root = rootRef.current
      const moving = value > 0 && value < 1
      const { x, y, max } = geometry.current
      const updates: { target: WaveTargetType; reached: boolean }[] = []

      if (!moving) targetsRef.current.forEach(target => (target.centre = undefined))

      let rootBox = measuredRoot ?? null

      targetsRef.current.forEach(target => {
        const el = target.ref.current

        if (!el || !root) return

        let reached = value >= 1

        if (moving) {
          if (!target.centre || measuredRoot) {
            rootBox ??= root.getBoundingClientRect()

            const box = el.getBoundingClientRect()

            target.centre = { x: box.left + box.width / 2 - rootBox.left, y: box.top + box.height / 2 - rootBox.top }
          }

          const distance = Math.hypot(target.centre.x - x, target.centre.y - y)

          reached = value * max - WAVE.feather / 2 >= distance
        }

        if (reached !== target.reached) updates.push({ target, reached })
      })

      paint(value)
      updates.forEach(({ target, reached }) => {
        target.reached = reached
        target.notify(reached)
      })
    },
    [paint]
  )

  const subscribeReach = useCallback(
    (ref: RefObject<HTMLElement | null>, notify: (reached: boolean) => void) => {
      const target: WaveTargetType = { ref, notify }

      targetsRef.current.add(target)
      updateWave(progress.get())

      return () => {
        targetsRef.current.delete(target)
      }
    },
    [progress, updateWave]
  )

  const measure = useCallback(() => {
    const root = rootRef.current
    const toggleEl = toggleRef.current

    if (!root || !toggleEl) return

    const rootBox = root.getBoundingClientRect()
    const box = toggleEl.getBoundingClientRect()
    const x = box.left + box.width / 2 - rootBox.left
    const y = box.top + box.height / 2 - rootBox.top

    const farthest = Math.max(
      Math.hypot(x, y),
      Math.hypot(rootBox.width - x, y),
      Math.hypot(x, rootBox.height - y),
      Math.hypot(rootBox.width - x, rootBox.height - y)
    )

    geometry.current = { x, y, max: farthest + WAVE.feather }
    updateWave(progress.get(), rootBox)
  }, [updateWave, progress])

  useMotionValueEvent(progress, 'change', updateWave)

  useEffect(() => {
    const root = rootRef.current

    if (!root) return

    const observer = new ResizeObserver(measure)

    observer.observe(root)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [measure])

  const settle = useCallback(
    (next: boolean) => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      verifiedRef.current = next
      setVerified(next)
      setInteracted(true)
      measure()
      waveRef.current?.stop()

      if (reduceMotion) {
        progress.set(next ? 1 : 0)

        return
      }

      const distance = Math.abs((next ? 1 : 0) - progress.get())
      const duration = (next ? WAVE.expandDuration : WAVE.contractDuration) * Math.max(0.3, distance)

      waveRef.current = animate(progress, next ? 1 : 0, {
        duration,
        delay: next && progress.get() === 0 ? WAVE.expandDelay : 0,
        ease: next ? [0.33, 0.05, 0.25, 1] : [0.55, 0, 0.3, 1]
      })
    },
    [measure, progress]
  )

  const toggle = useCallback(() => settle(!verifiedRef.current), [settle])

  const scrub = useCallback(
    (value: number) => {
      waveRef.current?.stop()
      setInteracted(true)
      progress.set(Math.min(1, Math.max(0, value)))
    },
    [progress]
  )

  const value = useMemo(
    () => ({
      credentials,
      certificate,
      verified,
      interacted,
      credentialOpen,
      setCredentialOpen,
      credentialIndex,
      setCredentialIndex,
      toggle,
      scrub,
      release: settle,
      progress,
      rootRef,
      toggleRef,
      layersRef,
      geometry,
      subscribeReach
    }),
    [
      credentials,
      certificate,
      verified,
      interacted,
      credentialOpen,
      credentialIndex,
      toggle,
      scrub,
      settle,
      progress,
      subscribeReach
    ]
  )

  return (
    <VerificationContext.Provider value={value}>
      <ReadyContext.Provider value={ready}>{children}</ReadyContext.Provider>
    </VerificationContext.Provider>
  )
}

export const useReady = () => useContext(ReadyContext)

export const useVerification = () => {
  const context = useContext(VerificationContext)

  if (!context) throw new Error('useVerification must be used inside VerificationProvider')

  return context
}

export const useWaveReach = (ref: RefObject<HTMLElement | null>) => {
  const [reached, setReached] = useState(false)

  const { subscribeReach } = useVerification()

  useEffect(() => subscribeReach(ref, setReached), [ref, subscribeReach])

  return reached
}

const BASE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal hover:bg-transparent focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-foreground'

const SWEEP =
  'relative isolate inline-flex items-center justify-center overflow-hidden rounded-full transition-[translate,box-shadow,background-color,scale] duration-[350ms,350ms,300ms,200ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[3px] focus-visible:-translate-y-[3px] active:scale-[0.98] active:not-aria-[haspopup]:-translate-y-0 hover:active:not-aria-[haspopup]:-translate-y-[3px] after:pointer-events-none after:absolute after:inset-0 after:-translate-x-[120%] after:bg-[linear-gradient(105deg,transparent_35%,var(--pv-glint)_50%,transparent_65%)] hover:after:translate-x-[120%] hover:after:transition-[translate] hover:after:duration-800 hover:after:ease-[cubic-bezier(0.65,0,0.35,1)] focus-visible:after:translate-x-[120%] focus-visible:after:transition-[translate] focus-visible:after:duration-800 focus-visible:after:ease-[cubic-bezier(0.65,0,0.35,1)] disabled:translate-y-0 disabled:after:hidden motion-reduce:duration-10 motion-reduce:after:hidden'

const GRADIENT = '[--pv-gradient:linear-gradient(110deg,#6d7bff,var(--primary)_50%,#8a4ff0)]'

const SOLID = `${GRADIENT} [--pv-glint:rgb(255_255_255/0.55)] bg-(image:--pv-gradient) text-white shadow-[0_16px_30px_-16px_rgb(90_79_240/0.8)] hover:bg-(image:--pv-gradient) hover:shadow-[0_22px_34px_-16px_rgb(90_79_240/0.9)] focus-visible:shadow-[0_22px_34px_-16px_rgb(90_79_240/0.9)]`

const OUTLINE = `${GRADIENT} [--pv-glint:rgb(90_79_240/0.14)] border-[1.5px] border-solid border-transparent text-(--pv-violet-deep) [background:linear-gradient(#fff,#fff)_padding-box,var(--pv-gradient)_border-box] hover:[background:linear-gradient(#f6f5ff,#f6f5ff)_padding-box,var(--pv-gradient)_border-box] hover:shadow-[0_14px_26px_-16px_rgb(90_79_240/0.55)] focus-visible:[background:linear-gradient(#f6f5ff,#f6f5ff)_padding-box,var(--pv-gradient)_border-box] focus-visible:shadow-[0_14px_26px_-16px_rgb(90_79_240/0.55)]`

const APPEARANCE = {
  plain: '',
  sweep: SWEEP,
  solid: cn(SWEEP, SOLID),
  outline: cn(SWEEP, OUTLINE)
}

type SweepButtonProps = ComponentProps<typeof Button> & {
  appearance?: keyof typeof APPEARANCE
}

export const SweepButton = ({ appearance = 'plain', className, ...props }: SweepButtonProps) => (
  <Button className={cn(BASE, APPEARANCE[appearance], className)} {...props} />
)
