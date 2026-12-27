'use client'

import type { CSSProperties, ReactNode } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CARD_HOVER,
  COMPANY,
  COUNTRIES,
  COUNTRY_IDS,
  EASE_OUT,
  ELEVATE,
  MONO,
  PAYS,
  PEOPLE,
  STEP,
  money,
  monthName,
  payDate,
  pounds
} from '@/components/shadcn-studio/blocks/hero-section-77/data'
import type { CountryId, PayRunType } from '@/components/shadcn-studio/blocks/hero-section-77/data'
import PayslipPanel, {
  CheckIcon,
  CountryFlag,
  Figure
} from '@/components/shadcn-studio/blocks/hero-section-77/payslip-panel'

const MENU_ICON = 'size-4.5 shrink-0'

const MENU: { label: string; icon: (className: string) => ReactNode }[] = [
  {
    label: 'Dashboard',
    icon: className => (
      <IconPlaceholder
        lucide='HouseIcon'
        tabler='IconHome'
        hugeicons='Home03Icon'
        phosphor='HouseIcon'
        remixicon='RiHome4Line'
        className={className}
      />
    )
  },
  {
    label: 'Pay runs',
    icon: className => (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
        className={className}
      />
    )
  },
  {
    label: 'Payslips',
    icon: className => (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className={className}
      />
    )
  },
  {
    label: 'Employees',
    icon: className => (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className={className}
      />
    )
  },
  {
    label: 'Reports',
    icon: className => (
      <IconPlaceholder
        lucide='ChartColumnIcon'
        tabler='IconChartBar'
        hugeicons='ChartColumnIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChartLine'
        className={className}
      />
    )
  }
]

const ACTIVE = 'Pay runs'

const INITIALS = COMPANY.admin
  .split(' ')
  .map(word => word.charAt(0))
  .join('')

// The product's own menu, there to show where the payroll page sits, so nothing can be pressed
const Sidebar = () => (
  <div aria-hidden className='hidden flex-col gap-5 px-1 pt-3 pb-4 lg:flex xl:px-2'>
    <div className='flex items-center gap-2.5 max-xl:justify-center xl:px-1'>
      <span className='bg-foreground text-background grid size-8 shrink-0 place-items-center rounded-[10px] text-[14px] font-bold'>
        {COMPANY.name.charAt(0)}
      </span>
      <span className='hidden text-[16px] font-semibold tracking-[-0.02em] whitespace-nowrap xl:block'>
        {COMPANY.name.split(' ')[0]}
      </span>
    </div>
    <ul className='flex flex-col gap-1'>
      {MENU.map(({ label, icon }) => (
        <li
          key={label}
          className={cn(
            'flex h-10 items-center gap-2.5 rounded-[14px] text-[14px] whitespace-nowrap transition-colors duration-200 max-xl:justify-center xl:px-3',
            label === ACTIVE
              ? cn('bg-card text-foreground font-semibold', ELEVATE)
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {icon(cn(MENU_ICON, label === ACTIVE && 'text-primary'))}
          <span className='hidden xl:inline'>{label}</span>
        </li>
      ))}
    </ul>
    <div className='mt-auto flex items-center gap-2.5 max-xl:justify-center xl:px-1'>
      <span className='bg-card grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-bold'>
        {INITIALS}
      </span>
      <span className='hidden text-[14px] font-medium whitespace-nowrap xl:inline'>{COMPANY.admin}</span>
    </div>
  </div>
)

const RunPill = ({ run: { paid, isReady, isDone } }: { run: PayRunType }) => (
  <Badge
    className={cn(
      'flex h-7 items-center gap-2 overflow-visible rounded-full border-0 px-3 text-[12px] leading-[1.5] font-semibold whitespace-nowrap transition-colors duration-300',
      isReady && 'bg-muted text-foreground',
      isDone && 'bg-(--pd-good-soft) text-(--pd-good)',
      !isReady && !isDone && 'bg-(--pd-busy-soft) text-(--pd-busy)'
    )}
  >
    <span aria-hidden className='size-2 rounded-full bg-current' />
    {isReady ? 'Ready' : isDone ? 'All paid' : `Running, ${paid} of ${PEOPLE.length}`}
  </Badge>
)

const PageHead = ({ run }: { run: PayRunType }) => (
  <div className='flex items-center gap-4 px-1'>
    <div className='mr-auto min-w-0'>
      <div className='flex flex-wrap items-center gap-2.5'>
        <p className='text-[20px] leading-7 font-semibold tracking-[-0.025em] whitespace-nowrap'>
          {monthName(run.month)} payroll
        </p>
        <RunPill run={run} />
      </div>
      <p
        className={cn(
          MONO,
          'text-muted-foreground mt-1 flex items-center gap-1.5 text-[12px] leading-4 whitespace-nowrap'
        )}
      >
        <IconPlaceholder
          lucide='CalendarIcon'
          tabler='IconCalendar'
          hugeicons='Calendar04Icon'
          phosphor='CalendarBlankIcon'
          remixicon='RiCalendarLine'
          aria-hidden
          className='size-3.5'
        />
        Pays {payDate(run.month)}
      </p>
    </div>
    {/* The product's search: shown, not used */}
    <span
      aria-hidden
      className='bg-card text-muted-foreground hidden h-9 w-64 items-center gap-2 rounded-full pr-1.5 pl-3.5 text-[14px] whitespace-nowrap shadow-[inset_0_0_0_1px_var(--border)] md:flex xl:w-72'
    >
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-4 shrink-0'
      />
      Search people, payslips…
      <span className={cn(MONO, 'bg-muted text-foreground ml-auto rounded-full px-2 py-0.5 text-[12px]')}>⌘K</span>
    </span>
    <span
      aria-hidden
      className='bg-foreground text-background hidden h-9 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap sm:flex'
    >
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
        className='size-4'
      />
      Add employee
    </span>
  </div>
)

// A ring turns green once paid, and the one being paid now is ringed amber
const PeopleStrip = ({ run: { person, paid, isReady, isDone } }: { run: PayRunType }) => (
  <Card
    className={cn(
      CARD_HOVER,
      ELEVATE,
      'bg-card flex flex-row items-center gap-4 overflow-visible rounded-[18px] px-4 py-3 text-base leading-[1.5] ring-0'
    )}
  >
    <p className='hidden text-[14px] leading-[18px] font-semibold whitespace-nowrap sm:block'>
      Everyone
      <span className={cn(MONO, 'text-muted-foreground block text-[12px] leading-4 font-normal')}>
        <Figure value={`${paid} of ${PEOPLE.length} paid`} />
      </span>
    </p>
    <ul className='flex min-w-0 flex-1 items-center justify-between sm:justify-start sm:gap-2'>
      {PEOPLE.map(({ name, photo, country }, index) => {
        const isPaid = index < paid
        const isNow = index === person && !isReady && !isDone && !isPaid

        return (
          <li key={name} className='relative shrink-0 max-[359px]:-ml-1.5 max-[359px]:first:ml-0'>
            <img
              src={photo}
              alt={name}
              width={160}
              height={160}
              className={cn(
                EASE_OUT,
                'size-8 rounded-full object-cover ring-2 ring-offset-2 ring-offset-(--card) transition-[box-shadow,scale,filter] duration-400 max-sm:size-7 max-sm:ring-offset-1',
                isPaid ? 'ring-(--pd-good)' : isNow ? 'scale-110 ring-(--pd-busy)' : 'ring-border grayscale-[0.6]'
              )}
            />
            <span className='ring-card absolute -right-0.5 -bottom-0.5 block size-3 overflow-hidden rounded-full ring-2'>
              <CountryFlag country={country} className='size-full' />
            </span>
          </li>
        )
      })}
    </ul>
    <p className='text-muted-foreground hidden min-w-0 truncate text-right text-[12px] xl:block'>
      <Figure
        value={isDone ? 'Everyone is paid' : isReady ? 'Starts shortly' : `Paying ${PEOPLE[person].name.split(' ')[0]}`}
      />
    </p>
  </Card>
)

const CODE: Record<CountryId, string> = { uk: 'UK', de: 'DE', in: 'IN', jp: 'JP', br: 'BR' }

// White over each country's colour, apart from on Germany's amber
const ON_INK: Record<CountryId, string> = { uk: '#ffffff', de: '#3b2600', in: '#ffffff', jp: '#ffffff', br: '#ffffff' }

const ARRIVES: Record<CountryId, string> = {
  uk: 'Instant',
  de: 'In 10 s',
  in: 'Within 2 h',
  jp: 'Same day',
  br: 'Instant'
}

const ROUTES = COUNTRY_IDS.map(id => {
  const members = PEOPLE.flatMap(({ country }, index) => (country === id ? [index] : []))

  return {
    id,
    members,
    local: members.reduce((sum, index) => sum + PAYS[index].amount, 0),
    gbp: members.reduce((sum, index) => sum + PAYS[index].inPounds, 0),
    last: members[members.length - 1]
  }
})

const TOTAL = ROUTES.reduce((sum, { gbp }) => sum + gbp, 0)

type RouteStateType = 'waiting' | 'sending' | 'paid'

// The month's take-home split by country: striped until paid, filling while it sends, solid with a tick once paid
const MoneyFlow = ({ run, isStill }: { run: PayRunType; isStill: boolean }) => {
  const { person, step, paid, isReady, isDone } = run
  const isSending = !isReady && !isDone && step >= STEP.send
  const sent = PAYS.slice(0, paid).reduce((sum, { inPounds }) => sum + inPounds, 0)
  const countries = ROUTES.filter(({ last }) => paid > last).length

  const stateOf = (id: CountryId, last: number): RouteStateType =>
    paid > last ? 'paid' : isSending && PEOPLE[person].country === id ? 'sending' : 'waiting'

  // Counts most of a pay already on its way
  const fillOf = (members: number[], gbp: number, state: RouteStateType) => {
    if (state === 'paid') return 1

    const done = members.reduce((sum, index) => sum + (index < paid ? PAYS[index].inPounds : 0), 0)
    const going = state === 'sending' ? PAYS[person].inPounds * 0.85 : 0

    return (done + going) / gbp
  }

  return (
    <Card
      className={cn(
        CARD_HOVER,
        ELEVATE,
        'bg-card flex flex-1 flex-col gap-0 overflow-visible rounded-[18px] px-4 pt-3 pb-4 text-base leading-[1.5] ring-0'
      )}
    >
      <div className='flex items-center gap-2'>
        <p className='mr-auto text-[16px] font-semibold tracking-[-0.015em] whitespace-nowrap'>Money out</p>
        <p
          className={cn(
            MONO,
            'text-muted-foreground bg-muted relative overflow-hidden rounded-full px-2 py-0.5 text-[12px] whitespace-nowrap'
          )}
        >
          {countries > 0 && !isStill && (
            <m.span
              key={countries}
              aria-hidden
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className='absolute inset-0 bg-(--pd-good-soft)'
            />
          )}
          <span className='relative'>
            <Figure value={`${countries}/${ROUTES.length}`} /> countries paid
          </span>
        </p>
      </div>

      <div className='mt-3 flex items-end gap-3'>
        <div className='min-w-0'>
          <p className='text-[32px] leading-9 font-semibold tracking-[-0.04em]'>
            <Figure value={pounds(sent)} />
          </p>
          <p className='text-muted-foreground truncate text-[14px] leading-5'>
            sent of {pounds(TOTAL)}
            <span className='max-sm:hidden'> take-home</span>
          </p>
        </div>
        <Badge className='mb-0.5 ml-auto h-auto shrink-0 gap-1 overflow-visible rounded-full border-0 bg-(--pd-good-soft) py-0.5 pr-2.5 pl-1.5 text-[12px] leading-4 font-medium whitespace-nowrap text-(--pd-good)'>
          <CheckIcon className='size-3.5 shrink-0' strokeWidth={3} />
          Funds ready
        </Badge>
      </div>

      <div aria-hidden className='mt-auto flex h-12 gap-1 pt-3'>
        {ROUTES.map(({ id, members, gbp, last }) => {
          const state = stateOf(id, last)
          const fill = fillOf(members, gbp, state)
          const isPaid = state === 'paid'

          return (
            <span
              key={id}
              style={
                {
                  '--ink': COUNTRIES[id].ink,
                  '--on-ink': ON_INK[id],
                  '--fill': fill,
                  width: `${(gbp / TOTAL) * 100}%`
                } as CSSProperties
              }
              className={cn(
                EASE_OUT,
                'relative min-w-7 overflow-hidden rounded-[10px] bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--ink)_16%,transparent)_0_6px,color-mix(in_srgb,var(--ink)_9%,transparent)_6px_12px)] transition-transform duration-400 group-hover/card:-translate-y-0.5'
              )}
            >
              <span
                className={cn(
                  EASE_OUT,
                  'absolute inset-0 origin-left scale-x-(--fill) bg-(--ink) transition-transform duration-900'
                )}
              />
              {/* The label turns white just where the colour has reached */}
              {[
                'text-[color-mix(in_srgb,var(--ink)_80%,var(--foreground))]',
                'text-(--on-ink) [clip-path:inset(0_calc((1-var(--fill))*100%)_0_0)]'
              ].map(look => (
                <span
                  key={look}
                  className={cn(
                    MONO,
                    EASE_OUT,
                    'absolute inset-0 flex items-center justify-center px-1.5 text-[12px] font-medium transition-[clip-path] duration-900',
                    look
                  )}
                >
                  <AnimatePresence mode='wait' initial={false}>
                    <m.span
                      key={isPaid ? 'paid' : 'code'}
                      initial={{ transform: 'scale(0.4)', opacity: 0 }}
                      animate={{
                        transform: 'scale(1)',
                        opacity: 1,
                        transition: { duration: 0.35, delay: 0.4, ease: [0.34, 1.56, 0.64, 1] }
                      }}
                      exit={{ transform: 'scale(0.4)', opacity: 0, transition: { duration: 0.15 } }}
                      className='flex items-center gap-1'
                    >
                      {isPaid && <CheckIcon className='size-3.5 shrink-0' strokeWidth={3} />}
                      {(!isPaid || gbp / TOTAL >= 0.12) && CODE[id]}
                    </m.span>
                  </AnimatePresence>
                </span>
              ))}
            </span>
          )
        })}
      </div>

      <ul className='mt-auto grid grid-cols-2 gap-x-3 gap-y-4 pt-4 sm:grid-cols-5'>
        {ROUTES.map(({ id, members, local, gbp, last }) => {
          const state = stateOf(id, last)
          const country = COUNTRIES[id]
          const done = members.filter(index => index < paid).length

          return (
            <li
              key={id}
              style={{ '--ink': country.ink, '--fill': Math.max(0.08, fillOf(members, gbp, state)) } as CSSProperties}
              className='min-w-0'
            >
              <span aria-hidden className='bg-border block h-0.75 overflow-hidden rounded-full'>
                <span
                  className={cn(
                    EASE_OUT,
                    'block h-full origin-left scale-x-(--fill) bg-(--ink) transition-transform duration-900'
                  )}
                />
              </span>
              <p className='mt-2.5 flex items-center gap-1.5 text-[14px] leading-5 font-semibold'>
                <CountryFlag country={id} className='ring-border h-3 w-4 shrink-0 rounded-[2px] ring-1' />
                <span className='truncate'>{country.short}</span>
              </p>
              <p className='mt-1 text-[16px] leading-5 font-semibold tracking-[-0.02em] whitespace-nowrap'>
                {money(country, local)}
              </p>
              <p className='text-muted-foreground truncate text-[12px] leading-4'>
                {members.length} {members.length === 1 ? 'person' : 'people'}
                {id !== 'uk' && <span className='lg:max-xl:hidden'> · {pounds(gbp)}</span>}
              </p>
              <p
                className={cn(
                  'mt-1.5 flex items-center gap-1.5 text-[12px] leading-4 whitespace-nowrap',
                  state === 'paid' && 'font-medium text-(--pd-good)',
                  state === 'sending' && 'font-medium text-(--pd-busy)',
                  state === 'waiting' && 'text-muted-foreground'
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-1.5 shrink-0 rounded-full',
                    state === 'paid' ? 'bg-(--pd-good)' : state === 'sending' ? 'bg-(--pd-busy)' : 'bg-(--pd-chart)'
                  )}
                />
                <span className='truncate'>
                  <Figure
                    value={
                      state === 'paid'
                        ? 'Paid'
                        : state === 'sending'
                          ? 'Sending now'
                          : done
                            ? `${done} of ${members.length} paid`
                            : ARRIVES[id]
                    }
                  />
                </span>
              </p>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

const Dashboard = ({ run, isStill }: { run: PayRunType; isStill: boolean }) => (
  <div
    data-app
    className={cn(
      EASE_OUT,
      'group/app relative rounded-t-[22px] shadow-[0_-12px_70px_-26px_var(--pd-glow)] transition-[translate,box-shadow] duration-500 hover:-translate-y-3 hover:shadow-[0_-20px_90px_-24px_var(--pd-glow)] motion-reduce:transition-none'
    )}
  >
    {/* A light runs round the frame's edge while the hero is on screen; desktop only, where it reaches every edge */}
    {['-inset-[5px] rounded-t-[27px] p-[6px] opacity-45', 'inset-0 rounded-t-[22px] p-[2px]'].map(ring => (
      <span
        key={ring}
        aria-hidden
        className={cn(
          'pointer-events-none absolute z-10 overflow-hidden [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] motion-reduce:hidden max-lg:hidden',
          ring
        )}
      >
        <span className='absolute top-1/2 left-1/2 aspect-square w-[115%] bg-[conic-gradient(from_0deg,transparent_0_70%,var(--primary)_86%,#ffa27e_95%,transparent)] group-data-[active=false]/hero:[animation-play-state:paused] motion-safe:animate-[pl-orbit_7s_linear_infinite]' />
      </span>
    ))}
    <div className='grid rounded-t-[22px] border border-b-0 border-(--pd-border) bg-(--pd-shell) p-2 pb-0 shadow-[0_0_0_5px_var(--pd-halo),inset_0_1px_0_var(--pd-rim)] lg:grid-cols-[60px_minmax(0,1fr)] xl:grid-cols-[176px_minmax(0,1fr)]'>
      <Sidebar />
      <div className='min-w-0 rounded-t-[16px] bg-(--pd-canvas) p-3 shadow-[0_0_0_1px_var(--border)] lg:px-4'>
        <PageHead run={run} />
        <div className='grid gap-3 pt-3 lg:grid-cols-[minmax(0,1fr)_316px] lg:pb-3 xl:grid-cols-[minmax(0,1fr)_316px]'>
          <div className='flex min-w-0 flex-col gap-3'>
            <MoneyFlow run={run} isStill={isStill} />
            <PeopleStrip run={run} />
          </div>
          <PayslipPanel run={run} isStill={isStill} />
        </div>
      </div>
    </div>
  </div>
)

export default Dashboard
