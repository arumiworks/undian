'use client'

// React Imports
import { useEffect, useId, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Data Imports
import {
  ALLOCATION,
  COIN_GLYPHS,
  DASHBOARD,
  DISPLAY,
  FLASH_DOWN,
  FLASH_UP,
  FOCUS,
  MARKETS,
  PORTFOLIO,
  PORTFOLIO_VALUE
} from '@/components/shadcn-studio/blocks/hero-section-60/data'
import type { CssVarsType, RangeType } from '@/components/shadcn-studio/blocks/hero-section-60/data'

const PANEL =
  'gap-0 rounded-[16px] bg-transparent bg-[linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.015))] py-0 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)] ring-0 transition-colors duration-300 hover:shadow-[inset_0_0_0_1px_rgb(185_139_255/0.25)]'

const usd = (value: number) =>
  value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

const usdWhole = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const Spark = ({ points, up }: { points: number[]; up: boolean }) => {
  const min = Math.min(...points)
  const max = Math.max(...points)

  const line = points
    .map(
      (value, i) =>
        `${i === 0 ? 'M' : 'L'} ${(i / (points.length - 1)) * 120} ${36 - ((value - min) / (max - min || 1)) * 30 - 3}`
    )
    .join(' ')

  const tone = up ? 'var(--bm-up)' : 'var(--bm-down)'

  return (
    <svg viewBox='0 0 120 36' className='h-9 w-[120px]' aria-hidden>
      <path d={`${line} L 120 36 L 0 36 Z`} fill={tone} opacity={0.12} />
      <path d={line} fill='none' stroke={tone} strokeWidth={1.6} strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

export const MarketCards = ({ active, onTick }: { active: boolean; onTick: (at: number, price: number) => void }) => {
  const [prices, setPrices] = useState(() => MARKETS.map(market => market.price))
  const [moves, setMoves] = useState<number[]>(() => MARKETS.map(() => 0))
  const [tick, setTick] = useState(0)

  const pricesRef = useRef(MARKETS.map(market => market.price))

  useEffect(() => {
    if (!active) return

    const timer = window.setInterval(() => {
      const current = pricesRef.current
      const next = MARKETS.map(market => market.price * (1 + (Math.random() - 0.5) * 0.0016))

      pricesRef.current = next
      setMoves(next.map((price, i) => Math.sign(price - current[i])))
      setPrices(next)
      setTick(value => value + 1)
      onTick(performance.now(), next[0])
    }, DASHBOARD.tick)

    return () => window.clearInterval(timer)
  }, [active, onTick])

  return (
    <div className='grid grid-cols-3 gap-4'>
      {MARKETS.map((market, i) => {
        const up = market.change >= 0

        return (
          <Card key={market.symbol} className={cn(PANEL, 'p-4 text-base leading-[1.5]')}>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <span className='grid size-9 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#9b4dff,#4a0f9a)] text-[16px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]'>
                  {COIN_GLYPHS[market.symbol]}
                </span>
                <div>
                  <p className='text-[14px] font-medium text-white'>{market.name}</p>
                  <p className='text-[12px] text-[#8d869a]'>{market.network}</p>
                </div>
              </div>
              <span
                className={cn(
                  'rounded-md px-2 py-0.5 text-[11.5px] font-medium tabular-nums',
                  up ? 'bg-(color:--bm-up)/12 text-(--bm-up)' : 'bg-(color:--bm-down)/12 text-(--bm-down)'
                )}
              >
                {up ? '+' : ''}
                {market.change.toFixed(2)}%
              </span>
            </div>

            <div className='mt-4 flex items-end justify-between gap-3'>
              <div>
                <p className='text-[11.5px] text-[#8d869a]'>{market.symbol} / USD</p>
                <p
                  key={tick}
                  className={cn(
                    DISPLAY,
                    'mt-1 text-[21px] font-medium tracking-[-0.02em] tabular-nums',
                    moves[i] > 0 && FLASH_UP,
                    moves[i] < 0 && FLASH_DOWN,
                    moves[i] === 0 && 'text-white'
                  )}
                >
                  {usd(prices[i])}
                </p>
              </div>
              <Spark points={market.spark} up={up} />
            </div>

            <div className='mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3'>
              <span className='text-[11.5px] text-[#8d869a]'>24h volume · demo</span>
              <span className='bg-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-medium text-white'>
                Trade
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  aria-hidden
                  className='size-3.5 transition-transform duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5'
                />
              </span>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

const W = 640
const H = 200
const PAD = 12
const RANGES = Object.keys(PORTFOLIO) as RangeType[]

const LABELS: Record<RangeType, (i: number, n: number) => string> = {
  '1D': (i, n) => `${n - 1 - i}h ago`,
  '1W': (i, n) => `${Math.round(((n - 1 - i) / (n - 1)) * 7)}d ago`,
  '1M': (i, n) => `${Math.round(((n - 1 - i) / (n - 1)) * 30)}d ago`,
  '1Y': (i, n) => `${Math.round(((n - 1 - i) / (n - 1)) * 12)}mo ago`
}

const toPoints = (values: number[]) =>
  values.map((value, i) => ({
    x: PAD + (i / (values.length - 1)) * (W - PAD * 2),
    y: H - PAD - (value / 70) * (H - PAD * 2)
  }))

const toPath = (points: { x: number; y: number }[]) => {
  let d = `M ${points[0].x} ${points[0].y}`

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const cur = points[i]
    const mid = (prev.x + cur.x) / 2

    d += ` C ${mid} ${prev.y} ${mid} ${cur.y} ${cur.x} ${cur.y}`
  }

  return d
}

export const PortfolioChart = () => {
  const [range, setRange] = useState<RangeType>('1W')
  const [hover, setHover] = useState<number | null>(null)

  const svgRef = useRef<SVGSVGElement>(null)

  const gradientId = useId()

  const values = PORTFOLIO[range].points
  const points = toPoints(values)
  const line = toPath(points)
  const area = `${line} L ${points[points.length - 1].x} ${H} L ${points[0].x} ${H} Z`
  const last = values[values.length - 1]
  const focus = hover === null ? null : points[hover]

  const handleMove = (event: PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect()

    if (!rect) return

    const x = ((event.clientX - rect.left) / rect.width) * W

    setHover(Math.max(0, Math.min(values.length - 1, Math.round(((x - PAD) / (W - PAD * 2)) * (values.length - 1)))))
  }

  return (
    <Card className={cn(PANEL, 'p-5 text-base leading-[1.5]')}>
      <div className='flex items-start justify-between'>
        <div>
          <p className='text-muted-foreground text-[13px]'>Portfolio value</p>
          <p className={cn(DISPLAY, 'mt-1 text-[28px] font-medium tracking-[-0.02em] text-white tabular-nums')}>
            {usdWhole(hover === null ? PORTFOLIO_VALUE : (PORTFOLIO_VALUE * values[hover]) / last)}
          </p>
          <p className='mt-0.5 text-[12.5px] text-(--bm-up)'>
            {hover === null ? PORTFOLIO[range].change : LABELS[range](hover, values.length)}
          </p>
        </div>
        <div role='tablist' aria-label='Chart range' className='flex gap-1 rounded-xl bg-white/4 p-1'>
          {RANGES.map(item => (
            <Button
              key={item}
              type='button'
              variant='ghost'
              role='tab'
              aria-selected={item === range}
              onClick={() => setRange(item)}
              className={cn(
                FOCUS,
                'relative h-7 cursor-pointer gap-0 rounded-lg border-0 bg-transparent px-2.5! text-[12px] font-medium transition-colors duration-200 ease-[ease] active:not-aria-[haspopup]:translate-y-0',
                item === range ? 'text-white hover:text-white' : 'text-[#8d869a] hover:text-white',
                'leading-[1.5]'
              )}
            >
              {item === range && (
                <motion.span
                  layoutId='bm-range'
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className='bg-primary absolute inset-0 rounded-lg'
                />
              )}
              <span className='relative'>{item}</span>
            </Button>
          ))}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className='mt-4 h-[200px] w-full cursor-crosshair touch-none'
        onPointerMove={handleMove}
        onPointerLeave={() => setHover(null)}
        aria-label='Portfolio value over time; move across the chart to read a value'
        role='img'
      >
        <defs>
          <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0' stopColor='var(--primary)' stopOpacity='0.45' />
            <stop offset='1' stopColor='var(--primary)' stopOpacity='0' />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map(f => (
          <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke='rgb(255 255 255 / 0.05)' strokeDasharray='3 5' />
        ))}
        <motion.path
          initial={false}
          animate={{ d: area }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          fill={`url(#${gradientId})`}
        />
        <motion.path
          initial={false}
          animate={{ d: line }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          fill='none'
          strokeWidth={2.2}
          strokeLinecap='round'
          className='stroke-(--bm-lilac) [filter:drop-shadow(0_4px_10px_rgb(131_15_255/0.6))]'
        />
        {focus && (
          <g>
            <line x1={focus.x} x2={focus.x} y1={0} y2={H} stroke='rgb(255 255 255 / 0.18)' />
            <circle cx={focus.x} cy={focus.y} r={9} className='fill-primary' opacity={0.25} />
            <circle cx={focus.x} cy={focus.y} r={4.5} fill='#fff' strokeWidth={2.5} className='stroke-primary' />
          </g>
        )}
      </svg>
    </Card>
  )
}

const R = 62
const C = 2 * Math.PI * R

const SLICES = ALLOCATION.reduce<{ start: number; length: number }[]>((list, item) => {
  const start = list.length ? list[list.length - 1].start + list[list.length - 1].length : 0

  return [...list, { start, length: item.share / 100 }]
}, [])

export const AllocationDonut = () => {
  const [hovered, setHovered] = useState<number | null>(null)

  const focus = hovered === null ? null : ALLOCATION[hovered]

  return (
    <Card className={cn(PANEL, 'p-5 text-base leading-[1.5]')}>
      <div className='flex items-center justify-between'>
        <p className='text-muted-foreground text-[13px]'>Allocation</p>
        <span className='text-muted-foreground rounded-md bg-white/5 px-2 py-0.5 text-[11.5px]'>Live</span>
      </div>

      <div className='relative mx-auto mt-3 size-[168px]'>
        <svg viewBox='0 0 168 168' className='size-full -rotate-90' aria-hidden>
          <circle cx='84' cy='84' r={R} fill='none' stroke='rgb(255 255 255 / 0.04)' strokeWidth='18' />
          {ALLOCATION.map((item, i) => (
            <circle
              key={item.label}
              cx='84'
              cy='84'
              r={R}
              fill='none'
              stroke={item.color}
              strokeWidth={hovered === i ? 24 : 18}
              strokeDasharray={`${SLICES[i].length * C - 3} ${C}`}
              strokeDashoffset={-SLICES[i].start * C}
              className='animate-[bm-fade_0.6s_ease_var(--bm-delay)_both] cursor-pointer transition-[stroke-width,opacity] duration-300'
              style={
                {
                  '--bm-delay': `${0.9 + i * 0.12}s`,
                  opacity: hovered === null || hovered === i ? 1 : 0.35
                } as CssVarsType
              }
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
            />
          ))}
        </svg>
        <div className='pointer-events-none absolute inset-0 grid place-items-center text-center'>
          <div>
            <p className='text-[11.5px] text-[#8d869a]'>{focus ? focus.label : 'Total'}</p>
            <p className={cn(DISPLAY, 'text-[19px] font-medium text-white tabular-nums')}>
              {focus ? `${focus.share}%` : usdWhole(PORTFOLIO_VALUE)}
            </p>
          </div>
        </div>
      </div>

      <ul className='mt-4 grid grid-cols-2 gap-x-3 gap-y-2'>
        {ALLOCATION.map((item, i) => (
          <li
            key={item.label}
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => setHovered(null)}
            className={cn(
              'flex cursor-default items-center gap-2 text-[12px] transition-opacity duration-200',
              hovered !== null && hovered !== i && 'opacity-50'
            )}
          >
            <i className='size-2 rounded-full' style={{ background: item.color }} />
            <span className='text-[#c9c3d4]'>{item.label}</span>
            <span className='ml-auto text-[#8d869a] tabular-nums'>{item.share}%</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
