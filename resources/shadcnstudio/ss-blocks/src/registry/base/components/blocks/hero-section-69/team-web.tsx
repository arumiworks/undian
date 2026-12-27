'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, ComponentType, PointerEvent as ReactPointerEvent, RefObject, SVGAttributes } from 'react'

import { useInView } from 'motion/react'
import { useMedia } from 'react-use'

import { cn } from '@/lib/utils'

import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  ACCENT,
  APPS,
  BUILD_SECONDS,
  CARD,
  MILESTONES,
  MILESTONE_COLORS,
  MONO,
  PEOPLE,
  TEAM_GRADIENT,
  TIMELINE,
  WEB_COPY
} from '@/components/shadcn-studio/blocks/hero-section-69/data'
import type { AppId } from '@/components/shadcn-studio/blocks/hero-section-69/data'
import {
  buildWeb,
  formatDay,
  highlightFor,
  pointOnEdge
} from '@/components/shadcn-studio/blocks/hero-section-69/web-graph'
import type {
  PointType,
  RectType,
  WebGraphType,
  WebNodeType
} from '@/components/shadcn-studio/blocks/hero-section-69/web-graph'

import GithubIcon from '@/assets/svg/github-round'
import WeftSlackLogo from '@/assets/svg/weft-slack-logo'
import WeftFigmaLogo from '@/assets/svg/weft-figma-logo'
import WeftLinearLogo from '@/assets/svg/weft-linear-logo'
import WeftVercelLogo from '@/assets/svg/weft-vercel-logo'
import WeftNotionLogo from '@/assets/svg/weft-notion-logo'
import WeftSentryLogo from '@/assets/svg/weft-sentry-logo'
import WeftDockerLogo from '@/assets/svg/weft-docker-logo'

// The canvas draws with the block's own colour tokens, so it follows the theme
const readPaint = (element: Element) => {
  const styles = getComputedStyle(element)
  const read = (token: string) => styles.getPropertyValue(token).trim()

  return {
    ink: read('--foreground'),
    ring: read('--wf-dot-ring'),
    track: read('--wf-track'),
    dates: read('--wf-dates'),
    hint: read('--wf-hint'),
    chipInk: read('--wf-chip-ink')
  }
}

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

// Every loop in the block runs only while it is on screen in a visible tab
const useIsActive = (ref: RefObject<Element | null>) => {
  const isInView = useInView(ref, { margin: '80px' })

  const isTabVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => true
  )

  return isInView && isTabVisible
}

const NODE =
  'group/node pointer-events-auto absolute top-0 left-0 opacity-0 [transform:translate3d(var(--x),var(--y),0)_translate(-50%,-50%)_scale(0.4)] [transition:opacity_0.25s_ease,transform_0.55s_cubic-bezier(0.34,1.56,0.64,1)] data-[on=true]:opacity-100 data-[on=true]:[transform:translate3d(var(--x),var(--y),0)_translate(-50%,-50%)_scale(1)] data-[on=true]:data-[dim=true]:opacity-25 motion-reduce:transition-none'

const LOGOS: Record<AppId, ComponentType<SVGAttributes<SVGSVGElement>>> = {
  github: GithubIcon,
  slack: WeftSlackLogo,
  figma: WeftFigmaLogo,
  linear: WeftLinearLogo,
  vercel: WeftVercelLogo,
  notion: WeftNotionLogo,
  sentry: WeftSentryLogo,
  docker: WeftDockerLogo
}

const AppLogo = ({ id, className }: { id: AppId; className?: string }) => {
  const Logo = LOGOS[id]

  return <Logo className={className} />
}

type WebNodeProps = {
  node: WebNodeType
  day: string
  launchDay: string
  flip: boolean
  dim: boolean
  nodeRef: (element: HTMLDivElement | null) => void
  onHover: (id: number) => void
}

const MILESTONE_SIZES = ['size-[22px] lg:size-[26px]', 'size-[26px] lg:size-[30px]', 'size-[30px] lg:size-[34px]']

/**
 * One person, app, milestone, the idea or launch, pinned over the canvas web. The web's loop shows it by setting
 * data-on, and the CSS pops it in, so React never re-renders while the web grows.
 */
const WebNode = ({ node, day, launchDay, flip, dim, nodeRef, onHover }: WebNodeProps) => {
  const person = PEOPLE[node.kind === 'member' ? node.ref : node.owner]
  const position = { '--x': `${node.x}px`, '--y': `${node.y}px` } as CSSProperties

  const handleEnter = () => {
    onHover(node.id)
  }

  const handleLeave = () => {
    onHover(-1)
  }

  return (
    <div
      ref={nodeRef}
      data-dim={dim}
      style={position}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      className={cn(NODE, node.kind === 'goal' && 'z-20')}
    >
      {node.kind === 'idea' && (
        <img
          src={PEOPLE[0].avatar}
          alt=''
          width={112}
          height={112}
          decoding='async'
          className='size-[44px] rounded-full object-cover shadow-[0_0_0_3px_var(--wf-ring),0_0_0_5.5px_var(--primary),0_16px_32px_-12px_rgb(255_106_43/0.6)] lg:size-[50px]'
        />
      )}

      {node.kind === 'member' && (
        <img
          src={person.avatar}
          alt=''
          width={112}
          height={112}
          decoding='async'
          className='size-[34px] rounded-full object-cover shadow-[0_0_0_2.5px_var(--wf-ring),0_10px_20px_-10px_rgb(var(--wf-shade)/0.55)] lg:size-[40px]'
        />
      )}

      {node.kind === 'app' && (
        <div
          style={{ '--tile': APPS[node.ref].color } as CSSProperties}
          className='grid size-[28px] place-items-center rounded-[9px] bg-(color:--tile) text-white shadow-[0_0_0_2px_var(--wf-ring),0_8px_18px_-8px_rgb(var(--wf-shade)/0.45)] lg:size-[32px] lg:rounded-[10px]'
        >
          <AppLogo id={APPS[node.ref].id} className='size-[13px] lg:size-[15px]' />
        </div>
      )}

      {node.kind === 'milestone' && (
        <div className='relative'>
          <div
            className={cn(
              'bg-card grid place-items-center rounded-full shadow-[0_0_0_2px_var(--foreground),0_0_0_6px_color-mix(in_srgb,var(--background)_90%,transparent),0_10px_24px_-10px_rgb(var(--wf-shade)/0.4)]',
              MILESTONE_SIZES[Math.min(node.ref, MILESTONE_SIZES.length - 1)]
            )}
          >
            <span style={{ backgroundColor: MILESTONE_COLORS[node.ref] }} className='size-[40%] rounded-full' />
          </div>
          <div
            className={cn(
              'bg-background/85 absolute top-1/2 -translate-y-1/2 rounded-[8px] px-1.5 py-0.5 whitespace-nowrap',
              flip ? 'right-full mr-2 text-right' : 'left-full ml-2'
            )}
          >
            <p className='text-foreground text-[13px] leading-tight font-semibold lg:text-[14px]'>
              {MILESTONES[node.ref]}
            </p>
            <p className={cn(MONO, 'text-muted-foreground mt-0.5 text-[11px] font-medium')}>{day}</p>
          </div>
        </div>
      )}

      {node.kind === 'goal' && (
        <div className='relative'>
          <span className='absolute inset-0 rounded-full border-2 border-[rgb(168_85_247/0.55)] opacity-0 group-data-[on=true]/node:animate-[wf-launch_1.6s_cubic-bezier(0.22,1,0.36,1)_0.1s_both] motion-reduce:animate-none!' />
          <span className='absolute -inset-[8px] animate-[wf-spin_9s_linear_infinite] rounded-full bg-[conic-gradient(#ff6a2b,#f5b300,#84cc16,#10b981,#06b6d4,#3b82f6,#6366f1,#a855f7,#ec4899,#ff6a2b)] [mask:radial-gradient(farthest-side,transparent_calc(100%_-_3.5px),#000_calc(100%_-_3px))] group-data-[active=false]/stage:[animation-play-state:paused] motion-reduce:animate-none' />
          <div className='relative grid size-[50px] place-items-center rounded-full bg-[radial-gradient(120%_120%_at_30%_20%,var(--wf-goal-lit),var(--wf-goal-deep)_60%)] text-white shadow-[0_0_0_4px_var(--wf-ring),0_24px_48px_-18px_rgb(99_102_241/0.6)] lg:size-[58px]'>
            <IconPlaceholder
              lucide='RocketIcon'
              tabler='IconRocket'
              hugeicons='Rocket01Icon'
              phosphor='RocketIcon'
              remixicon='RiRocketLine'
              aria-hidden
              strokeWidth={1.75}
              className='size-[20px] lg:size-[23px]'
            />
          </div>
          <div className='absolute bottom-full left-1/2 mb-4 -translate-x-1/2 text-center whitespace-nowrap [text-shadow:0_0_6px_var(--background),0_0_2px_var(--background)]'>
            <p className='text-foreground text-[16px] leading-tight font-semibold tracking-[-0.01em] lg:text-[18px]'>
              {WEB_COPY.launch}
            </p>
            <p className={cn(MONO, 'mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-(--wf-ok)')}>
              <span className='size-1.5 rounded-full bg-(--wf-ok)' />
              Shipped {launchDay} · on time
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// Roughly one task dot per this many square pixels of free space, kept between the two limits
const TASK_AREA = 21000

const TASK_LIMITS = { min: 30, max: 72 }

// The build runs a little past launch day so the launch wave has time to cross the web
const T_END = 1.16

const LAUNCH_DAY = formatDay(1)

const LAUNCH_COLOR = '#6366f1'

// Reused by the frame loop instead of allocating a new array or point every frame
const DASH = [0, 0]
const SOLID: number[] = []
const SCRATCH: PointType = { x: 0, y: 0 }

type EdgeLookType = {
  path: Path2D
  length: number
  stroke: CanvasGradient | string
  color: string
  width: number
  alpha: number
}

type LayoutType = {
  width: number
  height: number
  scale: number
  timelineY: number
  timelineX0: number
  timelineX1: number
  edges: EdgeLookType[]
  milestoneLabels: string[]
  monoFont: string
  monoFontSmall: string
  progress: CanvasGradient
  ideaHalo: CanvasGradient
  goalHalo: CanvasGradient
  ideaX: number
  ideaY: number
  goalX: number
  goalY: number
  haloIdea: number
  haloGoal: number

  // The settled web, drawn once; each frame copies it and adds only the moving pulses
  cache: HTMLCanvasElement
  cacheCtx: CanvasRenderingContext2D
}

type TeamWebProps = { className?: string }

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

const colorOf = (node: WebNodeType) => {
  switch (node.kind) {
    case 'idea':
      return ACCENT
    case 'member':
      return PEOPLE[node.ref].color
    case 'app':
    case 'task':
      return PEOPLE[node.owner].color
    case 'milestone':
      return MILESTONE_COLORS[node.ref]
    default:
      return LAUNCH_COLOR
  }
}

const tooltipFor = (graph: WebGraphType, id: number) => {
  const node = graph.nodes[id]
  const day = formatDay(node.birth)

  switch (node.kind) {
    case 'idea':
      return { kicker: 'The idea', title: `"${WEB_COPY.idea}"`, meta: `${PEOPLE[0].name} · ${PEOPLE[0].role} · ${day}` }
    case 'member':
      return { kicker: 'Teammate', title: PEOPLE[node.ref].name, meta: `${PEOPLE[node.ref].role} · joined ${day}` }
    case 'app':
      return {
        kicker: 'App connected',
        title: APPS[node.ref].name,
        meta: `${APPS[node.ref].detail} · ${PEOPLE[node.owner].name}`
      }
    case 'milestone':
      return { kicker: 'Milestone', title: MILESTONES[node.ref], meta: `Reached ${day}` }
    default:
      return { kicker: 'Launch', title: WEB_COPY.launch, meta: `Shipped ${LAUNCH_DAY}, on time` }
  }
}

/**
 * The web grows from the idea as people, apps and milestones join, every link thin and light so it stays quiet behind
 * the copy. Links, task dots, pulses and the timeline are one canvas; people, apps, milestones, the idea and launch are
 * DOM nodes on top so photos and labels stay sharp.
 */
const TeamWeb = ({ className }: TeamWebProps) => {
  const [graph, setGraph] = useState<WebGraphType | null>(null)
  const [stageWidth, setStageWidth] = useState(0)
  const [hoverId, setHoverId] = useState(-1)

  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const layoutRef = useRef<LayoutType | null>(null)
  const nodeEls = useRef<(HTMLDivElement | null)[]>([])
  const shownRef = useRef<Uint8Array>(new Uint8Array(0))
  const highlightRef = useRef<ReturnType<typeof highlightFor> | null>(null)
  const drawRef = useRef<((clock: number, dt: number) => void) | null>(null)
  const rectRef = useRef({ left: 0, top: 0, stale: true })

  const loopRef = useRef({
    t: 0,
    clock: 0,
    building: true,
    head: 0,
    pointerX: 0,
    pointerY: 0,
    pointerIn: false,
    pointerDown: false,
    inTimeline: false,
    lastDay: -1,
    dayLabel: '',
    dayWidth: 0,
    started: false
  })

  const isActive = useIsActive(stageRef)
  const reduceMotion = useMedia('(prefers-reduced-motion: reduce)', false)

  // Measure the free space and lay the web out to fit it; rebuilt on resize and once fonts settle the copy's size
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')

    if (!stage || !canvas || !ctx) return

    const cache = document.createElement('canvas')
    const cacheCtx = cache.getContext('2d')
    let frame = 0
    let lastKey = ''

    if (!cacheCtx) return

    const measure = () => {
      frame = 0
      const rect = stage.getBoundingClientRect()
      const { width, height } = rect

      if (!width || !height) return

      const isWide = width >= 1000
      const compact = width < 640
      const boxes: DOMRect[] = []
      const section = stage.closest('section')
      const gapBox = section?.querySelector<HTMLElement>('[data-web-gap]')?.getBoundingClientRect()

      section?.querySelectorAll<HTMLElement>('[data-web-avoid]').forEach(element => {
        const box = element.getBoundingClientRect()

        if (box.width && box.bottom >= rect.top && box.top <= rect.bottom) boxes.push(box)
      })

      // Fonts settling or a resize that leaves the stage and the copy the same size needs no new web
      const key = [
        width,
        height,
        gapBox?.right ?? 0,
        ...boxes.flatMap(box => [box.width, box.height, box.top - rect.top])
      ]
        .map(value => Math.round(value))
        .join(',')

      if (key === lastKey) return
      lastKey = key

      // Phones draw at 1.5× at most: the web is soft line work, and it halves the pixels each frame fills
      const dpr = Math.min(isWide ? 2 : 1.5, window.devicePixelRatio || 1)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cache.width = canvas.width
      cache.height = canvas.height
      cacheCtx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const scale = isWide ? clamp(width / 1440, 0.82, 1.15) : clamp(width / 640, 0.72, 1)

      const copyBottom = boxes.reduce((max, box) => Math.max(max, box.bottom - rect.top), 0)
      const inset = isWide ? Math.max(36, width * 0.04) : 20
      const timelineY = height - (isWide ? 46 : 40)
      const top = isWide ? 40 : 30
      const bottom = timelineY - 70 * scale

      const origin = {
        x: inset + 32 * scale,
        y: Math.min(bottom, Math.max(bottom - 22 * scale, copyBottom + 78 * scale))
      }

      const pad = 26 * scale

      // Room to the right of the copy so the headline breathes
      const padRight = 96 * scale

      /**
       * An L-shaped clear zone: the copy and the room beside it from the panel's top edge, plus the gap under the
       * buttons (only as wide as the button row) down to just above the idea's row, so the area right of the buttons
       * stays part of the web
       */
      const avoid: RectType[] = boxes.flatMap(box => {
        const left = box.left - rect.left - pad
        const below = box.bottom - rect.top
        const padBelow = clamp(150 * scale, 0, origin.y - 56 * scale - below)
        const gapRight = gapBox ? gapBox.right - rect.left + 48 * scale : box.right - rect.left

        return [
          { x: left, y: -pad, w: box.width + pad + padRight, h: below + pad * 2 },
          { x: left, y: below, w: gapRight - left, h: padBelow + pad }
        ]
      })

      // One teammate is placed in the open area right of the buttons, so it never looks empty
      const copyBox = boxes[0]

      const focus =
        copyBox && gapBox
          ? {
              x: (gapBox.right + copyBox.right) / 2 - rect.left + 40 * scale,
              y: copyBox.bottom - rect.top + 80 * scale
            }
          : null

      const goal = isWide
        ? { x: width * 0.845, y: clamp(height * 0.3, top + 130, bottom - 220 * scale) }
        : { x: width * (compact ? 0.66 : 0.78), y: top + 96 }

      const freeArea =
        (width - inset * 2) * (bottom - top) -
        avoid.reduce((sum, box) => sum + Math.max(0, Math.min(box.y + box.h, bottom) - Math.max(box.y, top)) * box.w, 0)

      const count = Math.round(clamp(freeArea / TASK_AREA, TASK_LIMITS.min, TASK_LIMITS.max))

      // Nodes keep a little further in than the timeline, so no circle touches the screen's edge
      const next = buildWeb({
        left: inset + 14,
        right: width - inset - 14,
        top,
        bottom,
        avoid,
        origin,
        goal,
        focus,
        count,
        compact
      })

      // Each curve's path, length and colour are fixed per layout, so the frame loop only strokes them
      const edges = next.edges.map(edge => {
        const a = next.nodes[edge.a]
        const b = next.nodes[edge.b]
        const path = new Path2D()

        path.moveTo(a.x, a.y)
        path.quadraticCurveTo(edge.cx, edge.cy, b.x, b.y)

        let length = 0
        let px = a.x
        let py = a.y

        for (let i = 1; i <= 24; i++) {
          const point = pointOnEdge(next, edge, i / 24, SCRATCH)

          length += Math.hypot(point.x - px, point.y - py)
          px = point.x
          py = point.y
        }

        // Cross links take the theme's ink when they are drawn (paintStill), so only coloured strokes are fixed here
        let stroke: CanvasGradient | string = colorOf(b)

        if (edge.kind === 'goal') {
          stroke = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
          stroke.addColorStop(0, colorOf(a))
          stroke.addColorStop(1, LAUNCH_COLOR)
        }

        // Light and thin: colour on the links people joined by, a faint grey on the cross links
        return {
          path,
          length,
          stroke,
          color: colorOf(b),
          width: (edge.kind === 'goal' ? 1.2 : edge.kind === 'tree' ? 0.95 : 0.7) * scale,
          alpha: edge.kind === 'goal' ? 0.32 : edge.kind === 'tree' ? 0.24 : 0.06
        }
      })

      const timelineX0 = inset
      const timelineX1 = width - inset
      const progress = ctx.createLinearGradient(timelineX0, 0, timelineX1, 0)

      TEAM_GRADIENT.forEach((color, i) => progress.addColorStop(i / (TEAM_GRADIENT.length - 1), color))

      const haloIdea = 90 * scale
      const haloGoal = 170 * scale
      const ideaHalo = ctx.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, haloIdea)

      ideaHalo.addColorStop(0, 'rgba(255,106,43,0.18)')
      ideaHalo.addColorStop(1, 'rgba(255,106,43,0)')

      const goalHalo = ctx.createRadialGradient(goal.x, goal.y, 0, goal.x, goal.y, haloGoal)

      goalHalo.addColorStop(0, 'rgba(168,85,247,0.2)')
      goalHalo.addColorStop(0.5, 'rgba(236,72,153,0.08)')
      goalHalo.addColorStop(1, 'rgba(59,130,246,0)')

      layoutRef.current = {
        width,
        height,
        scale,
        timelineY,
        timelineX0,
        timelineX1,
        edges,
        milestoneLabels: MILESTONES.map(name => name.toUpperCase()),
        monoFont: `500 ${Math.max(10, 11 * scale)}px "Geist Mono", ui-monospace, monospace`,
        monoFontSmall: `500 ${Math.max(9, 10 * scale)}px "Geist Mono", ui-monospace, monospace`,
        progress,
        ideaHalo,
        goalHalo,
        ideaX: origin.x,
        ideaY: origin.y,
        goalX: goal.x,
        goalY: goal.y,
        haloIdea,
        haloGoal,
        cache,
        cacheCtx
      }

      shownRef.current = new Uint8Array(next.nodes.length)
      nodeEls.current = []
      rectRef.current.stale = true
      setHoverId(-1)
      setStageWidth(width)
      setGraph(next)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    const observer = new ResizeObserver(schedule)

    observer.observe(stage)
    stage
      .closest('section')
      ?.querySelectorAll('[data-web-avoid]')
      .forEach(element => observer.observe(element))
    document.fonts?.ready.then(schedule)

    const handleScroll = () => {
      rectRef.current.stale = true
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  /**
   * The frame loop: advances the build (or follows the scrub) and shows DOM nodes as they appear. While the web is
   * still changing it draws everything; once it settles, the still parts come from a cached copy and only the pulses
   * are drawn each frame
   */
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const stage = stageRef.current

    if (!graph || !ctx || !stage) return

    const { nodes, edges } = graph
    const goalAt = nodes[nodes.length - 1].birth
    let isCacheValid = false
    let cachedHighlight: ReturnType<typeof highlightFor> | null = null
    let isDomSettled = false

    // The theme's colours, read once per paint: a theme switch takes effect on the next frame
    let paint = readPaint(stage)

    // Halos, curves, task dots and the timeline: everything that only changes while the web grows or is scrubbed
    const paintStill = (
      target: CanvasRenderingContext2D,
      layout: LayoutType,
      t: number,
      showHint: boolean,
      showWave: boolean
    ) => {
      const { scale } = layout
      const highlight = highlightRef.current
      const span = layout.timelineX1 - layout.timelineX0

      // The launch wave plays only as the web reaches launch on its own; scrubbing near launch day would freeze it mid-way
      const waveAt = showWave && t >= goalAt ? ((t - goalAt) * BUILD_SECONDS) / 1.6 : -1

      // Halos: a still glow on the idea, a larger one on launch once it lands
      target.globalAlpha = 0.55
      target.fillStyle = layout.ideaHalo
      target.fillRect(
        layout.ideaX - layout.haloIdea,
        layout.ideaY - layout.haloIdea,
        layout.haloIdea * 2,
        layout.haloIdea * 2
      )

      if (t >= goalAt) {
        target.globalAlpha = 0.8 * clamp(((t - goalAt) * BUILD_SECONDS) / 0.6)
        target.fillStyle = layout.goalHalo
        target.fillRect(
          layout.goalX - layout.haloGoal,
          layout.goalY - layout.haloGoal,
          layout.haloGoal * 2,
          layout.haloGoal * 2
        )
      }

      // Curves draw themselves from start to end with a dash the length of the curve
      target.lineCap = 'round'

      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i]
        const look = layout.edges[i]
        const progress = clamp((t - edge.start) / edge.dur)

        if (progress <= 0) continue

        const isLit = highlight !== null && highlight.edges[i] === 1

        target.globalAlpha = highlight ? (isLit ? 0.95 : 0.07) : look.alpha
        target.strokeStyle = edge.kind === 'web' ? paint.ink : look.stroke
        target.lineWidth = look.width * (isLit ? 1.5 : 1)

        if (progress < 1) {
          DASH[0] = look.length * progress
          DASH[1] = look.length + 2
          target.setLineDash(DASH)
        } else {
          target.setLineDash(SOLID)
        }

        target.stroke(look.path)

        if (waveAt >= 0 && waveAt < 1.5) {
          const reach = nodes[edge.b].d
          const wave = Math.exp(-((waveAt - reach) * (waveAt - reach)) / 0.008)

          if (wave > 0.03) {
            target.globalAlpha = wave * 0.5
            target.lineWidth = look.width + 1.6 * wave * scale
            target.stroke(look.path)
          }
        }

        if (progress < 1) {
          const tip = pointOnEdge(graph, edge, progress, SCRATCH)

          target.setLineDash(SOLID)
          target.globalAlpha = 1
          target.fillStyle = look.color
          target.beginPath()
          target.arc(tip.x, tip.y, 2.4 * scale, 0, Math.PI * 2)
          target.fill()
        }
      }

      target.setLineDash(SOLID)

      // Tasks: small dots in their owner's colour, ringed in white so they sit cleanly on the lines
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]

        if (node.kind !== 'task') continue

        const joined = (t - node.birth) * BUILD_SECONDS

        if (joined < 0) continue

        const wave = waveAt >= 0 && waveAt < 1.5 ? Math.exp(-((waveAt - node.d) * (waveAt - node.d)) / 0.008) : 0
        const radius = 2 * scale * (reduceMotion ? 1 : Math.min(1, joined / 0.25)) * (1 + wave * 0.8)

        target.globalAlpha = highlight && highlight.nodes[i] !== 1 ? 0.15 : 0.7
        target.fillStyle = paint.ring
        target.beginPath()
        target.arc(node.x, node.y, radius + 1.3 * scale, 0, Math.PI * 2)
        target.fill()
        target.fillStyle = colorOf(node)
        target.beginPath()
        target.arc(node.x, node.y, radius, 0, Math.PI * 2)
        target.fill()
      }

      // Timeline: progress in the team's colours, the two end dates, and a marker for each milestone and launch
      const y = layout.timelineY

      target.globalAlpha = 1
      target.fillStyle = paint.track
      target.fillRect(layout.timelineX0, y, span, 1)
      target.fillStyle = layout.progress
      target.fillRect(layout.timelineX0, y - 1, span * clamp(t), 3)
      target.font = layout.monoFont
      target.fillStyle = paint.dates
      target.textAlign = 'left'
      target.fillText(formatDay(0), layout.timelineX0, y + 20 * scale)
      target.textAlign = 'right'
      target.fillText(LAUNCH_DAY, layout.timelineX1, y + 20 * scale)

      if (showHint) {
        // Below the line, between the two dates, where it never meets a milestone label
        target.textAlign = 'center'
        target.font = layout.monoFontSmall
        target.fillStyle = paint.hint
        target.fillText('DRAG TO REWIND', layout.timelineX0 + span / 2, y + 20 * scale)
      }

      target.font = layout.monoFontSmall
      target.textAlign = 'center'

      // Milestone names on the timeline skip any that would print over the previous one
      let lastLabelX = -Infinity

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]

        if ((node.kind !== 'milestone' && node.kind !== 'goal') || t < node.birth) continue

        const x = layout.timelineX0 + span * clamp(node.birth)
        const size = (node.kind === 'goal' ? 6 : 4.5) * scale

        target.globalAlpha = highlight && highlight.nodes[i] !== 1 ? 0.3 : 1
        target.fillStyle = node.kind === 'goal' ? paint.ink : MILESTONE_COLORS[node.ref]
        target.save()
        target.translate(x, y)
        target.rotate(Math.PI / 4)
        target.fillRect(-size, -size, size * 2, size * 2)
        target.restore()

        if (x - lastLabelX > 78 * scale || node.kind === 'goal') {
          target.fillStyle = paint.ink
          target.fillText(node.kind === 'goal' ? 'LAUNCH' : layout.milestoneLabels[node.ref], x, y - 14 * scale)
          lastLabelX = x
        }
      }

      target.globalAlpha = 1
    }

    // Light pulses running toward launch along the links people joined by, each with a fading tail
    const paintPulses = (layout: LayoutType, clock: number, t: number) => {
      const highlight = highlightRef.current

      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i]

        if (edge.kind === 'web' || edge.seed > 0.3 || t < edge.start + edge.dur) continue
        if (highlight && highlight.edges[i] !== 1) continue

        const look = layout.edges[i]
        const k = (clock * (0.3 + edge.seed * 0.4) + edge.seed * 5) % 1
        const fade = Math.sin(k * Math.PI)

        ctx.fillStyle = look.color

        for (let j = 0; j < 6; j++) {
          const at = k - j * 0.016

          if (at < 0) break

          const point = pointOnEdge(graph, edge, at, SCRATCH)

          ctx.globalAlpha = fade * (1 - j / 6) * 0.6
          ctx.beginPath()
          ctx.arc(point.x, point.y, 1.6 * layout.scale * (1 - j * 0.11), 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.globalAlpha = 1
    }

    // Playhead: the current day, shown while the web grows or while it's being scrubbed
    const paintPlayhead = (layout: LayoutType, t: number) => {
      const state = loopRef.current
      const { scale } = layout
      const span = layout.timelineX1 - layout.timelineX0
      const share = clamp(t)
      const day = Math.round(share * TIMELINE.days)
      const y = layout.timelineY

      ctx.font = layout.monoFont

      if (day !== state.lastDay) {
        state.lastDay = day
        state.dayLabel = formatDay(share)
        state.dayWidth = ctx.measureText(state.dayLabel).width
      }

      const x = layout.timelineX0 + span * share
      const chipW = state.dayWidth + 18 * scale
      const chipH = 22 * scale

      ctx.globalAlpha = state.head
      ctx.fillStyle = paint.ink
      ctx.beginPath()
      ctx.roundRect(x - chipW / 2, y - chipH / 2, chipW, chipH, chipH / 2)
      ctx.fill()
      ctx.fillStyle = paint.chipInk
      ctx.textAlign = 'center'
      ctx.fillText(state.dayLabel, x, y + 4 * scale)
      ctx.globalAlpha = 1
    }

    const draw = (clock: number, dt: number) => {
      const layout = layoutRef.current

      if (!layout) return

      const state = loopRef.current
      const { width, height, scale } = layout
      const span = layout.timelineX1 - layout.timelineX0
      const inTimeline = state.pointerIn && state.pointerY > layout.timelineY - 30 * scale
      const isScrubbing = !reduceMotion && inTimeline && (state.pointerDown || !state.building)

      if (reduceMotion) {
        state.t = T_END
        state.building = false

        // Ticks can run before the setting is read, and a still frame has no later tick to fade the playhead out
        state.head = 0
      } else if (isScrubbing) {
        state.t += (clamp((state.pointerX - layout.timelineX0) / span) - state.t) * Math.min(1, dt * 10)
        state.building = false
      } else if (state.building) {
        state.t = Math.min(T_END, state.t + dt / BUILD_SECONDS)
        if (state.t >= T_END) state.building = false
      } else {
        state.t += (T_END - state.t) * Math.min(1, dt * 1.2)

        // Snap the last sliver of the ease, so the web counts as settled and the cache can take over
        if (Math.abs(T_END - state.t) < 0.0005) state.t = T_END
      }

      if (inTimeline !== state.inTimeline) {
        state.inTimeline = inTimeline
        stage.dataset.scrub = inTimeline ? 'true' : 'false'
      }

      const showHead = (isScrubbing || state.building) && state.t < 1

      state.head += ((showHead ? 1 : 0) - state.head) * Math.min(1, dt * 6)
      if (state.head < 0.005) state.head = 0

      const t = state.t
      const showHint = !state.building && state.head < 0.05 && !reduceMotion
      const isSettled = !state.building && !isScrubbing && t === T_END && state.head === 0

      ctx.clearRect(0, 0, width, height)

      if (isSettled) {
        if (!isCacheValid || cachedHighlight !== highlightRef.current) {
          layout.cacheCtx.clearRect(0, 0, width, height)
          paintStill(layout.cacheCtx, layout, t, showHint, true)
          isCacheValid = true
          cachedHighlight = highlightRef.current
        }

        ctx.globalAlpha = 1
        ctx.drawImage(layout.cache, 0, 0, width, height)
      } else {
        isCacheValid = false
        isDomSettled = false
        paintStill(ctx, layout, t, showHint, !isScrubbing)
      }

      if (!reduceMotion) paintPulses(layout, clock, t)
      if (state.head > 0) paintPlayhead(layout, t)

      // DOM nodes: flip data-on as each one appears or, while scrubbing back, disappears; nothing to do once settled
      if (isDomSettled) return

      for (let i = 0; i < nodes.length; i++) {
        const isShown = t >= nodes[i].birth
        const element = nodeEls.current[i]

        if (element && shownRef.current[i] !== (isShown ? 1 : 2)) {
          shownRef.current[i] = isShown ? 1 : 2
          element.dataset.on = isShown ? 'true' : 'false'
        }
      }

      isDomSettled = isSettled
    }

    drawRef.current = draw

    // A theme switch repaints the settled copy too, and draws a still frame straight away when the loop isn't running
    const themeObserver = new MutationObserver(() => {
      paint = readPaint(stage)
      isCacheValid = false
      draw(loopRef.current.clock, 0)
    })

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme']
    })

    const stopTheme = () => themeObserver.disconnect()

    if (reduceMotion || !isActive) {
      draw(loopRef.current.clock, 0)

      return stopTheme
    }

    let frame = 0
    let idle = 0
    let timer = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)

      last = now
      loopRef.current.clock += dt
      draw(loopRef.current.clock, dt)
      frame = requestAnimationFrame(tick)
    }

    const begin = () => {
      loopRef.current.started = true
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    // The growth starts once the browser is idle after first paint, so it never competes with the page loading
    if (loopRef.current.started) {
      begin()
    } else {
      draw(loopRef.current.clock, 0)

      // Safari has no requestIdleCallback; a short timeout stands in
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(begin, { timeout: 1200 })
      else timer = window.setTimeout(begin, 300)
    }

    return () => {
      stopTheme()
      cancelAnimationFrame(frame)
      if (idle) window.cancelIdleCallback(idle)
      window.clearTimeout(timer)
    }
  }, [graph, isActive, reduceMotion])

  // Hovering a node lights its curves and the nodes at their ends
  useEffect(() => {
    highlightRef.current = graph && hoverId >= 0 ? highlightFor(graph, hoverId) : null
    if (reduceMotion || !isActive) drawRef.current?.(loopRef.current.clock, 0)
  }, [graph, hoverId, isActive, reduceMotion])

  const updatePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current

    if (!stage) return

    if (rectRef.current.stale) {
      const rect = stage.getBoundingClientRect()

      rectRef.current = { left: rect.left, top: rect.top, stale: false }
    }

    loopRef.current.pointerX = event.clientX - rectRef.current.left
    loopRef.current.pointerY = event.clientY - rectRef.current.top
    loopRef.current.pointerIn = true
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    rectRef.current.stale = true
    updatePointer(event)
    loopRef.current.pointerDown = true
  }

  const handlePointerUp = () => {
    loopRef.current.pointerDown = false
  }

  const handlePointerLeave = () => {
    loopRef.current.pointerIn = false
    loopRef.current.pointerDown = false
  }

  const highlight = graph && hoverId >= 0 ? highlightFor(graph, hoverId) : null
  const hovered = graph && hoverId >= 0 ? graph.nodes[hoverId] : null
  const tooltip = graph && hovered ? tooltipFor(graph, hovered.id) : null

  // Nodes on the copy's side open their card to the right, so it never covers the buttons
  const tooltipBeside = hovered !== null && hovered.x < stageWidth * 0.42
  const tooltipX = hovered ? (tooltipBeside ? hovered.x + 40 : clamp(hovered.x, 140, stageWidth - 140)) : 0
  const tooltipY = hovered ? (tooltipBeside ? hovered.y : hovered.y - (hovered.kind === 'goal' ? 96 : 34)) : 0

  return (
    <div
      ref={stageRef}
      onPointerEnter={updatePointer}
      onPointerMove={updatePointer}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      data-active={isActive}
      className={cn('group/stage touch-pan-y data-[scrub=true]:cursor-ew-resize', className)}
    >
      <canvas ref={canvasRef} aria-hidden className='absolute inset-0 size-full' />

      <div aria-hidden className='pointer-events-none absolute inset-0'>
        {graph?.nodes
          .filter(node => node.kind !== 'task')
          .map(node => (
            <WebNode
              key={`${node.id}-${node.kind}-${node.ref}-${Math.round(node.x)}`}
              node={node}
              day={formatDay(node.birth)}
              launchDay={LAUNCH_DAY}
              flip={node.flip}
              dim={highlight !== null && highlight.nodes[node.id] !== 1}
              nodeRef={element => {
                nodeEls.current[node.id] = element
              }}
              onHover={setHoverId}
            />
          ))}

        {tooltip && (
          <Card
            style={{ left: tooltipX, top: tooltipY }}
            className={cn(
              CARD,
              'absolute z-30 w-max max-w-65 rounded-[14px] px-3.5 py-2.5',
              tooltipBeside ? '-translate-y-1/2' : '-translate-x-1/2 -translate-y-full'
            )}
          >
            <p className={cn(MONO, 'text-muted-foreground text-[10px] font-medium tracking-[0.08em] uppercase')}>
              {tooltip.kicker}
            </p>
            <p className='mt-1 text-[14px] leading-snug font-medium'>{tooltip.title}</p>
            <p className={cn(MONO, 'mt-1 text-[11px] leading-relaxed font-medium text-(--wf-ink-soft)')}>
              {tooltip.meta}
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}

export default TeamWeb
