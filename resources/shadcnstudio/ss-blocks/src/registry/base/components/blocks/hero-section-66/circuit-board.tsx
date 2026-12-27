'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { animate, motion, motionValue, useInView, useMotionValueEvent, useTransform } from 'motion/react'
import type { AnimationPlaybackControls, MotionValue, ValueAnimationTransition } from 'motion/react'
import { useMedia } from 'react-use'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import { TerminalCard, useTerminalLog } from '@/components/shadcn-studio/blocks/hero-section-66/terminal'

import {
  BADGES,
  BEAM,
  BOARD,
  BUTTON_BASE,
  CIRCUIT,
  PHONE_CIRCUIT,
  PHONE_ORDER,
  SOURCES,
  TABLET_CIRCUIT,
  TRACES
} from '@/components/shadcn-studio/blocks/hero-section-66/data'
import type { BeamStageType } from '@/components/shadcn-studio/blocks/hero-section-66/data'

import ArbitrumLogo from '@/assets/svg/arbitrum-logo'
import AvalancheLogo from '@/assets/svg/avalanche-logo'
import BaseChainLogo from '@/assets/svg/base-chain-logo'
import BitcoinLogo from '@/assets/svg/bitcoin-logo'
import EthereumLogo from '@/assets/svg/ethereum-logo'
import OptimismLogo from '@/assets/svg/optimism-logo'
import SolanaLogo from '@/assets/svg/solana-logo'
import IndexCircuitBeams from '@/assets/svg/index-circuit-beams'
import IndexCircuitGrooves from '@/assets/svg/index-circuit-grooves'
import IndexHubMark from '@/assets/svg/index-hub-mark'

const CHAIN_LOGOS = {
  arbitrum: ArbitrumLogo,
  avalanche: AvalancheLogo,
  base: BaseChainLogo,
  bitcoin: BitcoinLogo,
  ethereum: EthereumLogo,
  optimism: OptimismLogo,
  solana: SolanaLogo
}

const GROOVES = [...CIRCUIT.decor, ...CIRCUIT.inbound.map(route => route.d), ...CIRCUIT.outbound.map(route => route.d)]

const ROUTES = [...CIRCUIT.inbound, ...CIRCUIT.outbound]

const SOURCE_IDS = new Set<string>(SOURCES.map(source => source.id))

type BeamRouteType = (typeof CIRCUIT.inbound)[number]

type StopType = { at: number; run: () => Promise<void> }

const STAGES: BeamStageType[] = ['start', 'verified', 'hub', 'relayed']

const CIRCUITS = { phone: PHONE_CIRCUIT, tablet: TABLET_CIRCUIT, wide: CIRCUIT }

type LayoutType = keyof typeof CIRCUITS

type Options = { active: boolean; layout: LayoutType; onStage: (stage: BeamStageType, source: string) => void }

const useBeamLoop = ({ active, layout, onStage }: Options) => {
  const [request, setRequest] = useState<{ source: string | null; key: number }>({ source: null, key: 0 })

  const turnRef = useRef(0)
  const stageRef = useRef(onStage)

  const channels = useMemo(
    () => new Map(ROUTES.map(route => [route.id, { head: motionValue(0), lit: motionValue(0) }])),
    []
  )

  const glows = useMemo(
    () => new Map([...CIRCUIT.chips.map(chip => chip.id), 'hub'].map(id => [id, motionValue(0)])),
    []
  )

  const badges = useMemo(
    () => ({
      left: { progress: motionValue(0), phase: motionValue(0) },
      right: { progress: motionValue(0), phase: motionValue(0) }
    }),
    []
  )

  useEffect(() => {
    stageRef.current = onStage
  }, [onStage])

  const send = useCallback(
    (source: string) => {
      // A chain without a line on this layout still reports its pulse in the terminal
      if (active && CIRCUITS[layout].inbound.some(route => route.id === source)) {
        setRequest(current => ({ source, key: current.key + 1 }))

        return
      }

      STAGES.forEach(stage => stageRef.current(stage, source))
    },
    [active, layout]
  )

  useEffect(() => {
    if (!active) return

    let cancelled = false
    const playing = new Set<AnimationPlaybackControls>()
    const timers = new Set<number>()

    const play = (value: MotionValue<number>, to: number, options: ValueAnimationTransition<number>) => {
      const controls = animate(value, to, options)

      playing.add(controls)

      return controls.finished.then(() => {
        playing.delete(controls)
      })
    }

    const wait = (seconds: number) =>
      new Promise<void>(resolve => {
        const id = window.setTimeout(() => {
          timers.delete(id)
          resolve()
        }, seconds * 1000)

        timers.add(id)
      })

    const flare = (id: string, hold: number) => {
      const glow = glows.get(id)!

      play(glow, 1, { duration: 0.22, ease: 'easeOut' }).then(() => {
        if (!cancelled) play(glow, 0, { duration: 1.1, delay: hold, ease: 'easeInOut' })
      })
    }

    const work = async ({ progress, phase }: (typeof badges)['left']) => {
      phase.set(1)
      await play(progress, 1, { duration: BEAM.process, ease: 'easeInOut' })

      if (!cancelled) phase.set(2)
    }

    const travel = async (route: BeamRouteType, landsOn: string, hold: number, stop?: StopType) => {
      const { head, lit } = channels.get(route.id)!

      lit.set(1)

      if (stop) {
        await play(head, stop.at, { duration: stop.at / BEAM.speed, ease: 'linear' })

        if (cancelled) return

        await stop.run()

        if (cancelled) return
      }

      const from = head.get()

      await play(head, route.length, { duration: (route.length - from) / BEAM.speed, ease: 'linear' })

      if (cancelled) return

      flare(landsOn, hold)

      play(head, route.length + BEAM.length, { duration: BEAM.length / BEAM.speed, ease: 'linear' })
    }

    const report = (stage: BeamStageType, source: string) => {
      if (!cancelled) stageRef.current(stage, source)
    }

    const circuit = CIRCUITS[layout]
    const isPhone = layout === 'phone'
    const order: readonly string[] = isPhone ? PHONE_ORDER : BEAM.order
    const longestOut = Math.max(...circuit.outbound.map(route => route.length)) / BEAM.speed

    const run = async () => {
      let chosen = request.source

      if (!chosen) await wait(BEAM.startDelay)

      while (!cancelled) {
        // A chain picked on a wider screen may have no line on the phone board
        const source = chosen && order.includes(chosen) ? chosen : order[turnRef.current % order.length]
        const inbound = circuit.inbound.find(route => route.id === source)!

        chosen = null
        turnRef.current = order.indexOf(source)

        let relaying: Promise<void> | null = null

        const relayOnce = () => (relaying ??= work(badges.right))

        turnRef.current += 1
        report('start', source)
        flare(source, 0.4)
        await wait(0.18)

        const inStop = isPhone
          ? undefined
          : { at: inbound.length - BADGES.reach, run: () => work(badges.left).then(() => report('verified', source)) }

        const outStop = isPhone ? undefined : { at: BADGES.reach, run: relayOnce }

        if (!inStop) report('verified', source)

        await travel(inbound, 'hub', BEAM.hubHold + BEAM.process + longestOut, inStop)
        report('hub', source)
        await wait(BEAM.hubHold)
        await Promise.all(circuit.outbound.map(route => travel(route, route.id, 0.5, outStop)))
        report('relayed', source)
        await wait(0.35)
        await Promise.all([
          ...[...channels.values()].map(({ lit }) => play(lit, 0, { duration: BEAM.fade, ease: 'easeOut' })),
          ...Object.values(badges).map(({ progress }) => play(progress, 0, { duration: BEAM.fade, ease: 'easeOut' }))
        ])
        channels.forEach(({ head }) => head.set(0))
        Object.values(badges).forEach(({ phase }) => phase.set(0))
        await wait(BEAM.rest)
      }
    }

    run()

    return () => {
      cancelled = true
      playing.forEach(controls => controls.stop())
      timers.forEach(id => window.clearTimeout(id))
      channels.forEach(({ head, lit }) => {
        head.set(0)
        lit.set(0)
      })
      glows.forEach(glow => glow.set(0))
      Object.values(badges).forEach(({ progress, phase }) => {
        progress.set(0)
        phase.set(0)
      })
    }
  }, [active, badges, channels, glows, layout, request])

  return { channels, glows, badges, send }
}

// A smaller board thickens the strokes in step, so the channels and the light keep their look
const DESIGN_WIDTH = 1400
const MAX_WEIGHT = 2.6

const BOARD_BOX =
  'absolute bottom-0 left-[calc(50%_-_var(--dfl-bw)/2)] h-[calc(var(--dfl-board-h)*var(--dfl-u))] w-(--dfl-bw) [--dfl-bw:calc(var(--dfl-board-phone)*1cqw)] [--dfl-u:calc(var(--dfl-bw)/var(--dfl-board-w))]'

const BOARD_WIDE =
  'md:bottom-[max(var(--dfl-base),calc(var(--dfl-base)_+_(var(--dfl-reach)_-_var(--dfl-base))*var(--dfl-board-rise)))] md:[--dfl-base:max(calc(var(--dfl-board-lift)*var(--dfl-u)),var(--dfl-clear))] md:[--dfl-bw:min(100cqw,100cqh*var(--dfl-board-w)/var(--dfl-board-h),var(--dfl-board-max))] md:[--dfl-clear:calc(var(--dfl-term-h)_+_var(--dfl-board-gap)_-_(var(--dfl-board-h)_-_var(--dfl-term-top))*var(--dfl-u))] md:[--dfl-reach:calc(100cqh_-_(var(--dfl-board-h)_-_var(--dfl-hub-y))*var(--dfl-u)_-_max(var(--dfl-hub-min),calc(var(--dfl-hub)*var(--dfl-u)))/2_-_var(--dfl-copy-end)_-_clamp(56px,8dvh,120px))] md:[--dfl-term-h:calc((var(--dfl-term-rows)*1.55_+_8.9)*max(10px,calc(13*var(--dfl-u))))] lg:[@media(max-height:880px)]:[--dfl-base:max(calc(var(--dfl-board-lift-short)*var(--dfl-u)),var(--dfl-clear))]! md:max-lg:[--dfl-board-gap:20px] md:max-lg:[--dfl-board-rise:0.8] md:max-lg:[--dfl-term-h:calc((var(--dfl-term-rows)*1.55_+_8.9)*12px)]!'

// Below md the board is a closer view of its middle, in the page flow under the copy
const BOARD_PHONE =
  'max-md:relative max-md:bottom-auto max-md:mt-[calc(-175*var(--dfl-u))] max-md:h-auto max-md:pt-[calc(800*var(--dfl-u))] max-md:[--dfl-bw:min(calc(var(--dfl-board-w)/1400*100cqw),760px)]'

const LAYER = 'absolute inset-0 max-md:bottom-auto max-md:h-[calc(var(--dfl-board-h)*var(--dfl-u))]'

const SVG = 'absolute inset-0 size-full overflow-visible'

const POINT = 'absolute top-[calc(var(--y)*var(--dfl-u))] left-[calc(var(--x)*var(--dfl-u))] size-0'

const PHONE_POINT = 'max-md:top-[calc(var(--phone-y)*var(--dfl-u))] max-md:left-[calc(var(--phone-x)*var(--dfl-u))]'

const TABLET_POINT =
  'md:max-lg:top-[calc(var(--tablet-y)*var(--dfl-u))] md:max-lg:left-[calc(var(--tablet-x)*var(--dfl-u))]'

const CHIP =
  'absolute inset-(--dfl-well) grid place-items-center justify-normal rounded-full bg-(image:--dfl-chip-bg) [box-shadow:var(--dfl-chip-shadow)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/socket:-translate-y-px group-hover/socket:[box-shadow:var(--dfl-chip-shadow-hover)] motion-reduce:transition-[box-shadow] motion-reduce:group-hover/socket:translate-y-0'

type ChipProps = {
  name: string
  logo: ReactNode
  x: number
  y: number
  phone?: { x: number; y: number }
  tablet: { x: number; y: number }
  glow: MotionValue<number>
  onSelect?: () => void
}

const SourceChip = ({ name, logo, x, y, phone, tablet, glow, onSelect }: ChipProps) => (
  <li
    style={
      {
        '--x': x,
        '--y': y,
        '--phone-x': phone?.x,
        '--phone-y': phone?.y,
        '--tablet-x': tablet.x,
        '--tablet-y': tablet.y
      } as CSSProperties
    }
    className={cn(POINT, TABLET_POINT, phone ? PHONE_POINT : 'max-md:hidden')}
  >
    <motion.div
      style={{ '--dfl-lit': glow } as unknown as CSSProperties}
      className="group/socket pointer-events-auto absolute top-0 left-0 aspect-square w-[calc(var(--dfl-size)_+_var(--dfl-well)*2)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(image:--dfl-socket-bg) [box-shadow:var(--dfl-carved)] [--dfl-size:max(var(--dfl-chip-min-phone),calc(var(--dfl-chip)*var(--dfl-u)))] [--dfl-well:max(4px,calc(7*var(--dfl-u)))] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:[opacity:var(--dfl-lit,0)] after:[box-shadow:var(--dfl-lit-ring)] after:content-[''] md:[--dfl-size:max(var(--dfl-chip-min),calc(var(--dfl-chip)*var(--dfl-u)))] md:[--dfl-well:max(5px,calc(7*var(--dfl-u)))] md:max-lg:[--dfl-size:max(48px,calc(var(--dfl-chip)*var(--dfl-u)))]!"
    >
      {onSelect ? (
        <Button
          type='button'
          variant='ghost'
          aria-label={`Send a block from ${name}`}
          onClick={onSelect}
          className={cn(
            BUTTON_BASE,
            CHIP,
            "h-auto cursor-pointer max-md:before:absolute max-md:before:-inset-1 max-md:before:content-['']",
            'leading-[1.5]'
          )}
        >
          {logo}
        </Button>
      ) : (
        <span className={CHIP}>{logo}</span>
      )}
      <span
        data-dfl-name
        className='bg-foreground max-md:text-muted-foreground pointer-events-none absolute top-[calc(100%+6px)] left-1/2 z-2 -translate-x-1/2 translate-y-1 rounded-[7px] px-2 py-1 text-[12px] leading-[1.2] font-medium whitespace-nowrap text-(color:--dfl-label-ink) opacity-0 [box-shadow:var(--dfl-label-shadow)] transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/socket:translate-y-0 group-hover/socket:opacity-100 max-[360px]:hidden max-md:top-[calc(100%+1px)] max-md:translate-y-0 max-md:rounded-[5px] max-md:bg-(color:--dfl-panel) max-md:px-1 max-md:py-0 max-md:text-[10px] max-md:opacity-100 max-md:shadow-none!'
      >
        {name}
      </span>
    </motion.div>
  </li>
)

type BadgeStateType = { progress: MotionValue<number>; phase: MotionValue<number> }

const PHASES = ['idle', 'working', 'done'] as const

const TrunkBadge = ({ label, side, progress, phase }: BadgeStateType & { label: string; side: 'left' | 'right' }) => {
  const [state, setState] = useState<(typeof PHASES)[number]>('idle')

  useMotionValueEvent(phase, 'change', value => {
    setState(PHASES[value] ?? 'idle')
  })

  return (
    <Badge
      variant='ghost'
      data-state={state}
      className={cn(
        'absolute top-0 isolate h-[max(28px,calc(46*var(--dfl-u)))] -translate-y-1/2 justify-start gap-[max(6px,calc(10*var(--dfl-u)))] rounded-full border-0 bg-(image:--dfl-badge-bg) py-0 pr-[max(12px,calc(21*var(--dfl-u)))] pl-[max(10px,calc(16*var(--dfl-u)))] text-[length:max(11px,calc(17*var(--dfl-u)))] font-medium tracking-[-0.01em] text-white/72 [box-shadow:var(--dfl-badge-shadow)] transition-[color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[state=done]:text-white data-[state=done]:[box-shadow:var(--dfl-badge-shadow-active)] data-[state=working]:text-white data-[state=working]:[box-shadow:var(--dfl-badge-shadow-active)] max-md:hidden md:max-lg:h-8 md:max-lg:text-[13px]',
        side === 'left'
          ? 'right-[calc(var(--dfl-hub-px)/2_+_var(--dfl-badge-gap)*var(--dfl-u))]'
          : 'left-[calc(var(--dfl-hub-px)/2_+_var(--dfl-badge-gap)*var(--dfl-u))]',
        'leading-[1.5]'
      )}
    >
      <motion.span
        aria-hidden
        style={{ scaleX: progress }}
        className={cn(
          'absolute inset-0 -z-1',
          side === 'left'
            ? 'origin-left bg-[linear-gradient(90deg,var(--dfl-wash-from),var(--dfl-wash-to))]'
            : 'origin-right bg-[linear-gradient(270deg,var(--dfl-wash-from),var(--dfl-wash-to))]'
        )}
      />
      <span aria-hidden className='relative grid size-[0.9em] flex-none'>
        <span className='rounded-full shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.4)] transition-[opacity,background-color,box-shadow] duration-200 [grid-area:1/1] group-data-[state=done]/badge:bg-(color:--dfl-beam-halo) group-data-[state=done]/badge:shadow-none group-data-[state=working]/badge:opacity-0' />
        <span className='rounded-full border-2 border-white/18 border-t-(--dfl-beam-halo) opacity-0 transition-opacity duration-200 [grid-area:1/1] group-data-[state=working]/badge:animate-[dfl-spin_0.7s_linear_infinite] group-data-[state=working]/badge:opacity-100 motion-reduce:animate-none!' />
      </span>
      <span>{label}</span>
    </Badge>
  )
}

type HubProps = {
  glow: MotionValue<number>
  badges: { left: BadgeStateType; right: BadgeStateType }
}

const HubKey = ({ glow, badges }: HubProps) => {
  const [lit, setLit] = useState(false)

  const scale = useTransform(glow, [0, 1], [1, 1.03])

  useMotionValueEvent(glow, 'change', value => {
    setLit(value > 0.5)
  })

  return (
    <div
      style={{ '--x': BOARD.hub.x, '--y': BOARD.hub.y } as CSSProperties}
      data-lit={lit || undefined}
      className={cn('group/hub [--dfl-hub-px:max(var(--dfl-hub-min),calc(var(--dfl-hub)*var(--dfl-u)))]', POINT)}
    >
      <div className='absolute top-0 left-0 aspect-square w-(--dfl-hub-px) -translate-x-1/2 -translate-y-1/2 rounded-[24%] bg-[rgb(16_16_18/0.88)] [box-shadow:var(--dfl-hub-shadow)] backdrop-blur-[8px] backdrop-saturate-[1.2]'>
        <motion.div style={{ scale }} className='absolute inset-[8%]'>
          <IndexHubMark className='block size-full [filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.45))_drop-shadow(0_4px_6px_rgb(0_0_0/0.35))]' />
        </motion.div>
        <span
          aria-hidden
          className="absolute top-[15%] left-[85%] aspect-square w-[max(5px,6%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#34403a] shadow-[inset_0_1px_1px_rgb(0_0_0/0.6),0_0.5px_0_rgb(255_255_255/0.12)] group-data-lit/hub:animate-[dfl-beep_0.32s_steps(1,end)_4] group-data-lit/hub:bg-(color:--dfl-beam-halo) group-data-lit/hub:shadow-[inset_0_0_1px_rgb(255_255_255/0.8),0_0_6px_1px_rgb(74_222_128/0.8)] after:absolute after:inset-0 after:rounded-[inherit] after:opacity-0 after:content-[''] group-data-lit/hub:after:animate-[dfl-ping_0.9s_ease-out] motion-reduce:animate-none! motion-reduce:after:animate-none!"
        />
      </div>
      <TrunkBadge label={BADGES.left} side='left' {...badges.left} />
      <TrunkBadge label={BADGES.right} side='right' {...badges.right} />
    </div>
  )
}

const CircuitBoard = () => {
  const [weight, setWeight] = useState(1)

  const boardRef = useRef<HTMLDivElement>(null)

  const reduce = useMedia('(prefers-reduced-motion: reduce)', false)
  const isPhone = useMedia('(max-width: 767px)', false)
  const isCompact = useMedia('(max-width: 1023px)', false)
  const layout: LayoutType = isPhone ? 'phone' : isCompact ? 'tablet' : 'wide'
  const inView = useInView(boardRef, { amount: 0.15 })
  const { lines, log, run } = useTerminalLog()
  const { channels, glows, badges, send } = useBeamLoop({ active: inView && !reduce, layout, onStage: log })

  const circuit = CIRCUITS[layout]
  const beams = [...circuit.inbound, ...circuit.outbound].map(route => ({ ...route, ...channels.get(route.id)! }))

  useEffect(() => {
    const board = boardRef.current

    if (!board) return

    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width

      if (width) setWeight(Math.min(Math.max(DESIGN_WIDTH / width, 1), MAX_WEIGHT))
    })

    observer.observe(board)

    return () => observer.disconnect()
  }, [])

  return (
    <div className='[container-type:size] pointer-events-none absolute inset-0 z-0 max-md:[container-type:inline-size] max-md:relative max-md:inset-auto max-md:order-1 max-md:w-full max-md:pb-3'>
      <div ref={boardRef} className={cn(BOARD_BOX, BOARD_WIDE, BOARD_PHONE)}>
        <div className={cn(LAYER, 'max-lg:hidden')}>
          <IndexCircuitGrooves
            viewWidth={BOARD.width}
            viewHeight={BOARD.height}
            paths={GROOVES}
            groove={TRACES.groove * weight}
            className={SVG}
          />
        </div>

        <div className={cn(LAYER, 'max-md:hidden lg:hidden')}>
          <IndexCircuitGrooves
            viewWidth={BOARD.width}
            viewHeight={BOARD.height}
            paths={TABLET_CIRCUIT.grooves}
            groove={TRACES.groove * weight}
            className={SVG}
          />
        </div>

        <div className={cn(LAYER, 'md:hidden')}>
          <IndexCircuitGrooves
            viewWidth={BOARD.width}
            viewHeight={BOARD.height}
            paths={PHONE_CIRCUIT.grooves}
            groove={TRACES.groove * weight}
            className={SVG}
          />
        </div>

        <div className={cn(LAYER, 'max-lg:hidden')}>
          <IndexCircuitGrooves
            viewWidth={BOARD.width}
            viewHeight={BOARD.height}
            paths={CIRCUIT.terminal}
            groove={TRACES.groove * weight}
            className={SVG}
          />
        </div>

        <IndexCircuitBeams
          viewWidth={BOARD.width}
          viewHeight={BOARD.height}
          beams={beams}
          tail={BEAM.length}
          channel={TRACES.groove - 3}
          trail={BEAM.trail}
          weight={weight}
          className={cn(SVG, 'max-md:bottom-auto max-md:h-[calc(var(--dfl-board-h)*var(--dfl-u))]')}
        />

        <ul aria-label='Connected chains' className='absolute inset-0'>
          {CIRCUIT.chips.map(chip => {
            const Logo = CHAIN_LOGOS[chip.id]

            return (
              <SourceChip
                key={chip.id}
                name={chip.name}
                logo={<Logo className='size-[46%] max-lg:size-[52%]' />}
                x={chip.x}
                y={chip.y}
                phone={PHONE_CIRCUIT.chips[chip.id]}
                tablet={TABLET_CIRCUIT.chips[chip.id]}
                glow={glows.get(chip.id)!}
                onSelect={SOURCE_IDS.has(chip.id) ? () => send(chip.id) : undefined}
              />
            )
          })}
        </ul>

        <HubKey glow={glows.get('hub')!} badges={badges} />
        <TerminalCard lines={lines} onRun={command => run(command, send)} />
      </div>
      <TerminalCard docked lines={lines} onRun={command => run(command, send)} />
    </div>
  )
}

export default CircuitBoard
