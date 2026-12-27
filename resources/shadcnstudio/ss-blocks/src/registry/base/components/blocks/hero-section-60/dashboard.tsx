'use client'

// React Imports
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import BlockmintLogoMark from '@/assets/svg/blockmint-logo-mark'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { AllocationDonut, MarketCards, PortfolioChart } from '@/components/shadcn-studio/blocks/hero-section-60/panels'

// Data Imports
import { DASHBOARD, DISPLAY, FOCUS } from '@/components/shadcn-studio/blocks/hero-section-60/data'
import type { CssVarsType } from '@/components/shadcn-studio/blocks/hero-section-60/data'

// Hook Imports
import { useMediaQuery } from '@/components/shadcn-studio/blocks/hero-section-60/hooks'

const ICON = 'size-[18px]'

const MENU: { label: string; icon: ReactNode }[] = [
  {
    label: 'Dashboard',
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiFunctionLine'
        aria-hidden
        className={ICON}
      />
    )
  },
  {
    label: 'Portfolio',
    icon: (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
        aria-hidden
        className={ICON}
      />
    )
  },
  {
    label: 'Swap',
    icon: (
      <IconPlaceholder
        lucide='ArrowLeftRightIcon'
        tabler='IconArrowsLeftRight'
        hugeicons='ArrowLeftRightIcon'
        phosphor='ArrowsLeftRight'
        remixicon='RiArrowLeftRightLine'
        aria-hidden
        className={ICON}
      />
    )
  },
  {
    label: 'Market trends',
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesCombinedIcon'
        tabler='IconChartAreaLine'
        hugeicons='ChartNoAxesCombinedIcon'
        phosphor='ChartLineIcon'
        remixicon='RiAreaChartLine'
        aria-hidden
        className={ICON}
      />
    )
  },
  {
    label: 'Messages',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareIcon'
        tabler='IconMessage'
        hugeicons='Comment02Icon'
        phosphor='Chat'
        remixicon='RiChat4Line'
        aria-hidden
        className={ICON}
      />
    )
  }
]

const MANAGE: { label: string; icon: ReactNode }[] = [
  {
    label: 'Reports',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        aria-hidden
        className={ICON}
      />
    )
  },
  {
    label: 'Calendar',
    icon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar03Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendar2Line'
        aria-hidden
        className={ICON}
      />
    )
  },
  {
    label: 'Settings',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
        aria-hidden
        className={ICON}
      />
    )
  }
]

const FIELD = 'bg-white/4 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]'

const FOLLOW = { stiffness: 110, damping: 18, mass: 0.7 }

const BEAM =
  'pointer-events-none absolute inset-0 animate-[bm-fade_1s_ease_1.9s_both] overflow-hidden rounded-[20px] p-[2px] [mask-clip:border-box,content-box,border-box] [mask-composite:intersect,exclude,add] [mask-image:linear-gradient(to_bottom,#000_55%,transparent_90%),linear-gradient(#000_0_0),linear-gradient(#000_0_0)] [mask-origin:border-box,content-box,border-box]'

const BEAM_LIGHT =
  'absolute top-1/2 left-1/2 -mt-[800px] -ml-[800px] size-[1600px] animate-[bm-spin_6s_linear_infinite] group-data-[active=false]/hero:[animation-play-state:paused]'

const MenuRow = ({
  label,
  icon,
  active,
  onSelect
}: {
  label: string
  icon: ReactNode
  active: boolean
  onSelect: () => void
}) => {
  return (
    <Button
      type='button'
      variant='ghost'
      onClick={onSelect}
      className={cn(
        FOCUS,
        'h-10 w-full cursor-pointer justify-start gap-3 rounded-xl border-0 bg-transparent px-3! text-[13.5px] font-normal transition-colors duration-200 ease-[ease] active:not-aria-[haspopup]:translate-y-0',
        active
          ? 'bg-primary text-white shadow-[0_8px_22px_-10px_rgb(131_15_255/0.9)] hover:text-white'
          : 'text-[#a7a1b3] hover:bg-white/4 hover:text-white',
        'leading-[1.5]'
      )}
    >
      {icon}
      {label}
    </Button>
  )
}

const SectionLabel = ({ children }: { children: string }) => (
  <p className='mt-6 flex items-center gap-3 px-2 text-[11.5px] text-[#6f6880]'>
    {children}
    <i className='h-px flex-1 bg-white/[0.08]' />
  </p>
)

const Dashboard = ({
  brand,
  active,
  onTick
}: {
  brand: string
  active: boolean
  onTick: (at: number, price: number) => void
}) => {
  const [scale, setScale] = useState(1)
  const [selected, setSelected] = useState('Dashboard')

  const frameRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef<HTMLDivElement>(null)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, FOLLOW)
  const springY = useSpring(pointerY, FOLLOW)
  const rotateY = useTransform(springX, value => value * DASHBOARD.lean)
  const rotateX = useTransform(springY, value => DASHBOARD.tilt - value * DASHBOARD.lean * 0.7)
  const driftX = useTransform(springX, value => value * -DASHBOARD.drift)
  const driftY = useTransform(springY, value => value * -DASHBOARD.drift * 0.6)
  const lightX = useTransform(springX, value => value * 480)
  const lightY = useTransform(springY, value => value * 220)

  useEffect(() => {
    const frame = frameRef.current

    if (!frame) return

    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / DASHBOARD.width)))

    observer.observe(frame)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!active || reduceMotion || !window.matchMedia('(pointer: fine)').matches) return

    const handleMove = (event: PointerEvent) => {
      const box = frameRef.current?.getBoundingClientRect()

      if (!box) return

      pointerX.set(Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / (box.width / 2))))
      pointerY.set(Math.max(-1, Math.min(1, (event.clientY - box.top - 120) / 360)))
    }

    const handleLeave = () => {
      pointerX.set(0)
      pointerY.set(0)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [active, reduceMotion, pointerX, pointerY])

  const handleTick = useCallback(
    (at: number, price: number) => {
      pulseRef.current?.animate([{ opacity: 0.9 }, { opacity: 0 }], {
        duration: 1100,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
      })
      onTick(at, price)
    },
    [onTick]
  )

  return (
    <div
      ref={frameRef}
      className='relative mx-auto w-full'
      style={{ height: 760 * scale, '--bm-dash-scale': scale } as CssVarsType}
    >
      <div className='absolute top-0 left-1/2 w-[1216px] origin-top -translate-x-1/2 scale-(--bm-dash-scale)'>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 160, rotateX: 34, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: 1.4, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1800, transformOrigin: '50% 0%' }}
        >
          <motion.div
            style={{ transformPerspective: 1800, rotateX, rotateY, transformOrigin: '50% 30%' }}
            className='relative'
          >
            <div
              data-bm-dash
              className='relative flex h-[760px] w-[1216px] overflow-hidden rounded-[20px] bg-[linear-gradient(180deg,rgb(18_14_28/0.96),rgb(10_8_16/0.98))] [mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_0_0_1px_rgb(255_255_255/0.07),0_-20px_80px_-30px_rgb(131_15_255/0.55),0_40px_90px_-30px_rgb(0_0_0/0.9)]'
            >
              <aside className='flex w-[232px] shrink-0 flex-col border-r border-white/[0.06] p-4'>
                <div className='flex items-center gap-2.5 px-2 py-2'>
                  <BlockmintLogoMark className='size-7' />
                  <span className={cn(DISPLAY, 'text-[18px] font-semibold tracking-[-0.01em] text-white')}>
                    {brand}
                  </span>
                </div>
                <SectionLabel>Menu</SectionLabel>
                <div className='mt-2 flex flex-col gap-1'>
                  {MENU.map(item => (
                    <MenuRow
                      key={item.label}
                      label={item.label}
                      icon={item.icon}
                      active={selected === item.label}
                      onSelect={() => setSelected(item.label)}
                    />
                  ))}
                </div>
                <SectionLabel>Manage</SectionLabel>
                <div className='mt-2 flex flex-col gap-1'>
                  {MANAGE.map(item => (
                    <MenuRow
                      key={item.label}
                      label={item.label}
                      icon={item.icon}
                      active={selected === item.label}
                      onSelect={() => setSelected(item.label)}
                    />
                  ))}
                </div>
                <div className='mt-auto rounded-2xl bg-[radial-gradient(120%_120%_at_100%_0%,rgb(131_15_255/0.55),rgb(40_12_70/0.6))] p-4 shadow-[inset_0_0_0_1px_rgb(185_139_255/0.25)]'>
                  <p className='text-[13px] font-medium text-white'>{brand} Pro</p>
                  <p className='mt-1 text-[12px] leading-snug text-[#c9b9ef]'>Lower fees and advanced charts.</p>
                  <span className='mt-3 inline-flex h-8 items-center rounded-lg bg-white px-3 text-[12px] font-semibold text-[#14081f]'>
                    Upgrade
                  </span>
                </div>
              </aside>

              <motion.div style={{ x: driftX, y: driftY }} className='flex min-w-0 flex-1 flex-col gap-4 p-6'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className={cn(DISPLAY, 'text-[20px] font-medium text-white')}>{selected}</p>
                    <p className='mt-0.5 text-[12.5px] text-[#8d869a]'>Your hub for markets, wallets and swaps.</p>
                  </div>
                  <div className='flex items-center gap-3'>
                    <div
                      className={cn(
                        FIELD,
                        'flex h-10 w-[260px] items-center gap-2 rounded-xl px-3 text-[13px] text-[#8d869a]'
                      )}
                    >
                      <IconPlaceholder
                        lucide='SearchIcon'
                        tabler='IconSearch'
                        hugeicons='SearchIcon'
                        phosphor='MagnifyingGlassIcon'
                        remixicon='RiSearchLine'
                        aria-hidden
                        className='size-4'
                      />
                      Search assets
                      <span className='ml-auto rounded-md bg-white/6 px-1.5 py-0.5 text-[11px]'>⌘ K</span>
                    </div>
                    <span className={cn(FIELD, 'relative grid size-10 place-items-center rounded-xl text-[#c9c3d4]')}>
                      <IconPlaceholder
                        lucide='BellIcon'
                        tabler='IconBell'
                        hugeicons='Notification01Icon'
                        phosphor='BellIcon'
                        remixicon='RiNotificationLine'
                        aria-hidden
                        className={ICON}
                      />
                      <i className='bg-primary absolute -top-1 -right-1 grid size-4 place-items-center rounded-full text-[9px] font-semibold text-white not-italic'>
                        3
                      </i>
                    </span>
                  </div>
                </div>

                <MarketCards active={active} onTick={handleTick} />

                <div className='grid grid-cols-[1.75fr_1fr] gap-4'>
                  <PortfolioChart />
                  <AllocationDonut />
                </div>
              </motion.div>

              <motion.div
                aria-hidden
                style={{ x: lightX, y: lightY }}
                className='pointer-events-none absolute top-1/2 left-1/2 -mt-[380px] -ml-[380px] size-[760px] bg-[radial-gradient(closest-side,rgb(185_139_255/0.11),transparent)]'
              />
            </div>

            <div aria-hidden className={cn(BEAM, '-inset-[7px] rounded-[26px] p-[7px] opacity-45')}>
              <i
                className={cn(
                  BEAM_LIGHT,
                  'bg-[conic-gradient(transparent_0deg,transparent_110deg,rgb(52_211_153/0.5)_168deg,transparent_182deg,transparent_280deg,rgb(131_15_255/0.7)_330deg,rgb(201_163_255/0.9)_356deg,transparent_362deg)]'
                )}
              />
            </div>
            <div aria-hidden className={BEAM}>
              <i
                className={cn(
                  BEAM_LIGHT,
                  'bg-[conic-gradient(transparent_0deg,transparent_100deg,rgb(52_211_153/0.35)_130deg,#34d399_172deg,transparent_180deg,transparent_270deg,rgb(131_15_255/0.6)_305deg,#c9a3ff_340deg,#fff_357deg,transparent_360deg)]'
                )}
              />
            </div>
            <div
              ref={pulseRef}
              aria-hidden
              className='pointer-events-none absolute inset-0 rounded-[20px] [mask-image:linear-gradient(to_bottom,#000_40%,transparent_85%)] opacity-0 shadow-[inset_0_0_0_1.5px_rgb(185_139_255/0.85),0_0_46px_-8px_rgb(131_15_255/0.9)]'
            />
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard
