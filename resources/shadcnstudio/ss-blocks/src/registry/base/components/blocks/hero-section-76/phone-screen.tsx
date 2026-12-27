import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import {
  APP,
  DOCK_APPS,
  FUNDRA_ICON_CENTRE,
  HISTORY,
  HOME,
  HOME_APPS,
  HOME_GRID,
  LINK,
  PAGE_MAX_SCROLL,
  PERMISSION,
  SCREEN,
  VERDICT_ICON,
  WATCHED_BILLS
} from '@/components/shadcn-studio/blocks/hero-section-76/data'
import type { HistoryRowType } from '@/components/shadcn-studio/blocks/hero-section-76/data'
import { CardGlyph, FundraCursor, FundraIcon, Wordmark } from '@/components/shadcn-studio/blocks/hero-section-76/icons'

const WalletCard = () => (
  <div className='fd-app-card relative size-full overflow-hidden rounded-[14px]'>
    <CardGlyph className='fd-card-glyph pointer-events-none absolute -top-[30%] -left-[4%] h-[160%]' />
    <span className='fd-card-glint pointer-events-none absolute inset-0' />

    <FundraIcon name='nfc' className='absolute top-3 right-3.5 size-4 opacity-70' strokeWidth={2.2} />

    <span className='absolute bottom-3 left-3.5 text-[0.72rem] font-bold tracking-[0.16em] tabular-nums'>
      •••• {APP.cardLast4}
    </span>

    <span aria-hidden className='absolute right-3 bottom-2.5 flex'>
      <span className='fd-card-ring-a size-[18px] rounded-full' />
      <span className='fd-card-ring-b -ml-[7px] size-[18px] rounded-full' />
    </span>
  </div>
)

type HistoryRowProps = {
  row: HistoryRowType

  // Times the badge to the moment the scan line passes the row
  revealDelay?: number
  hasBadge?: boolean

  // `focus` while the AI works on this row, `done` after
  phase?: 'focus' | 'done'
  className?: string
}

const HistoryRow = ({ row, revealDelay, hasBadge = true, phase, className }: HistoryRowProps) => (
  <div className={cn('flex items-center gap-3 px-2', className)} style={{ height: SCREEN.list.rowHeight }}>
    <span
      className='fd-merchant-tile flex size-[34px] shrink-0 items-center justify-center rounded-[11px] text-white'
      style={{ background: row.color }}
    >
      <FundraIcon name={row.icon} className='size-4' strokeWidth={2.1} />
    </span>
    <span className='min-w-0 flex-1'>
      <span className='block truncate text-[0.76rem] leading-tight font-semibold text-(--fd-ink)'>{row.merchant}</span>
      {hasBadge && phase === 'focus' && row.working && row.result ? (
        <span key='live' className='relative mt-1 grid text-[0.58rem] font-semibold'>
          <span className='fd-stage fd-stage-check inline-flex w-fit items-center gap-1 rounded-full px-1.5 py-0.5 [grid-area:1/1]'>
            <FundraIcon name='loader-circle' className='fd-spinner size-2.5' strokeWidth={2.6} />
            Checking…
          </span>
          <span className='fd-stage fd-stage-work inline-flex w-fit items-center gap-1 rounded-full px-1.5 py-0.5 [grid-area:1/1]'>
            <FundraIcon name='loader-circle' className='fd-spinner size-2.5' strokeWidth={2.6} />
            {row.working}…
          </span>
          <span className='fd-stage fd-stage-done fd-badge-result inline-flex w-fit items-center gap-1 rounded-full px-1.5 py-0.5 [grid-area:1/1]'>
            <FundraIcon name='check' className='size-2.5' strokeWidth={3} />
            {row.result}
          </span>
        </span>
      ) : hasBadge && phase === 'done' && row.result ? (
        <span className='fd-badge-result mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.58rem] font-semibold'>
          <FundraIcon name='check' className='size-2.5' strokeWidth={3} />
          {row.result}
        </span>
      ) : hasBadge ? (
        <span
          className={cn(
            'fd-row-badge mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.58rem] font-semibold',
            `fd-verdict-${row.verdict}`
          )}
          style={revealDelay === undefined ? undefined : { animationDelay: `${revealDelay}s` }}
        >
          <FundraIcon name={VERDICT_ICON[row.verdict]} className='size-2.5' strokeWidth={2.6} />
          {row.tag}
        </span>
      ) : (
        <span className='mt-1 block text-[0.6rem] font-medium text-(--fd-grey)'>Card payment</span>
      )}
    </span>
    <span className='shrink-0 text-right'>
      <span className='block text-[0.76rem] leading-tight font-semibold text-(--fd-ink) tabular-nums'>
        {row.amount}
      </span>
      <span className='mt-1 block text-[0.58rem] font-medium text-(--fd-grey)'>{row.when}</span>
    </span>
  </div>
)

const AppSplash = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn('fd-app-splash absolute inset-0 z-[5] flex flex-col items-center justify-center gap-4', className)}
  >
    <Wordmark name={APP.name} className='fd-splash-mark text-[34px]' />
    <span className='fd-splash-track h-[3px] w-16 overflow-hidden rounded-full'>
      <span className='fd-splash-fill block h-full w-full origin-left rounded-full' />
    </span>
  </div>
)

const HomeScreen = ({ onOpen }: { onOpen: () => void }) => (
  <div className='fd-home absolute inset-0'>
    <div className='pt-14 text-center text-(--fd-ink)'>
      <span className='block text-[0.66rem] font-semibold opacity-70'>{HOME.date}</span>
      <span className='block font-(family-name:--font-fd-display) text-[3rem] leading-none font-bold tracking-[-0.03em]'>
        {HOME.time}
      </span>
    </div>

    <ul className='absolute grid grid-cols-4 gap-x-2 gap-y-[28px]' style={{ left: HOME_GRID.left, top: HOME_GRID.top }}>
      {HOME_APPS.map(app => {
        if (app.label === APP.name) {
          return (
            <li key={app.label} className='relative flex flex-col items-center'>
              <button
                type='button'
                onClick={onOpen}
                aria-label='Open the Fundra app'
                className='fd-fundra-icon relative flex size-[46px] cursor-pointer items-center justify-center rounded-[12px]'
              >
                <Wordmark name={APP.name} className='text-[15px]' />
                <span aria-hidden className='fd-home-press absolute inset-0 rounded-[12px]' />
              </button>
              <span className='absolute top-full mt-1 text-[0.56rem] font-bold text-(--fd-ink)'>{app.label}</span>

              <span
                aria-hidden
                className='fd-cursor fd-cursor-home pointer-events-none absolute top-1/2 left-1/2 z-[3]'
              >
                <span className='fd-click-ripple absolute -top-3 -left-3 size-6 rounded-full' />
                <FundraCursor className='relative h-[26px] w-[19px]' />
              </span>
            </li>
          )
        }

        return (
          <li key={app.label} aria-hidden className='relative flex flex-col items-center'>
            <span
              className='flex size-[46px] items-center justify-center rounded-[12px] text-white'
              style={{ background: app.color }}
            >
              <FundraIcon name={app.icon} className='size-5' strokeWidth={2} />
            </span>
            <span className='absolute top-full mt-1 text-[0.56rem] font-medium text-(--fd-soft)'>{app.label}</span>
          </li>
        )
      })}
    </ul>

    <div
      aria-hidden
      className='fd-dock absolute inset-x-3 bottom-4 flex h-[66px] items-center justify-around rounded-[24px] px-2'
    >
      {DOCK_APPS.map((app, index) => (
        <span
          key={index}
          className='flex size-[44px] items-center justify-center rounded-[12px] text-white'
          style={{ background: app.color }}
        >
          <FundraIcon name={app.icon} className='size-5' strokeWidth={2} />
        </span>
      ))}
    </div>
  </div>
)

type PhoneScreenProps = {
  // Counts the story's loops, so the app, the scan and its badges replay each time round
  loop: number

  // Still lying back or standing up on load: the app's splash loads on the screen
  isSplash: boolean
  isOpen: boolean
  isScanned: boolean
  permission: 'ask' | 'leave' | null
  linking: 'ask' | 'leave' | null
  onLink: () => void

  // The row the AI is on, ringed in lime
  focusRow: number | null
  doneRows: number[]
  balance: string

  // How far the app page is scrolled, in px
  scroll: number
  onOpen: () => void
}

const PhoneScreen = ({
  loop,
  isSplash,
  isOpen,
  isScanned,
  permission,
  linking,
  onLink,
  focusRow,
  doneRows,
  balance,
  scroll,
  onOpen
}: PhoneScreenProps) => (
  <div className='fd-screen absolute inset-[9px] overflow-hidden rounded-[36px]'>
    <div
      aria-hidden
      className='fd-island absolute top-[9px] left-1/2 h-[24px] w-[84px] -translate-x-1/2 rounded-full'
    />

    <div
      aria-hidden
      className='relative z-[6] flex h-[42px] items-center justify-between px-6 pt-1 text-[0.7rem] font-bold text-(--fd-ink)'
    >
      {HOME.time}
      <span className='flex items-center gap-1'>
        <FundraIcon name='signal' className='size-3' strokeWidth={2.4} />
        <FundraIcon name='wifi' className='size-3' strokeWidth={2.4} />
        <FundraIcon name='battery-full' className='size-3.5' strokeWidth={2} />
      </span>
    </div>

    {isSplash && <AppSplash className='fd-splash-boot' />}

    {!isSplash && !isOpen && <HomeScreen key={`home-${loop}`} onOpen={onOpen} />}

    {/* The first time, straight after the load splash, the app is already open and the splash just fades to it */}
    {!isSplash && isOpen && (
      <div
        key={`app-${loop}`}
        className={cn('fd-app-open absolute inset-0', loop === 0 && 'fd-app-direct')}
        style={{ transformOrigin: `${FUNDRA_ICON_CENTRE.x}px ${FUNDRA_ICON_CENTRE.y}px` }}
      >
        <AppSplash className={loop === 0 ? 'fd-splash-handoff' : undefined} />

        <div className='fd-page-scroll absolute inset-0 pt-[42px]' style={{ transform: `translateY(${-scroll}px)` }}>
          <div aria-hidden className='absolute top-0 left-0' style={{ width: SCREEN.width, height: SCREEN.height }}>
            <span
              className='fd-pocket-back absolute rounded-t-[14px]'
              style={{ left: SCREEN.card.x + 10, top: SCREEN.card.y - 8, width: SCREEN.card.width - 20, height: 40 }}
            />

            <div
              className='absolute'
              style={{
                left: SCREEN.card.x,
                top: SCREEN.card.y,
                width: SCREEN.card.width,
                height: SCREEN.card.height
              }}
            >
              <WalletCard />
            </div>
          </div>

          <div
            className='fd-pocket absolute rounded-[20px] px-4 pt-6 pb-3 text-white'
            style={{
              left: SCREEN.pocket.x,
              top: SCREEN.pocket.y,
              width: SCREEN.pocket.width,
              height: SCREEN.pocket.height
            }}
          >
            <span aria-hidden className='fd-pocket-stitch absolute inset-1.5 rounded-[15px]' />
            <span className='relative block text-[0.6rem] font-semibold text-white/60'>{APP.balanceLabel}</span>
            <span className='relative mt-0.5 flex items-baseline gap-1'>
              <span
                key={balance}
                className='fd-pop text-[1.35rem] leading-none font-extrabold tracking-[-0.02em] tabular-nums'
              >
                {balance}
              </span>
              <span className='text-[0.6rem] font-bold text-white/55'>{APP.currency}</span>
            </span>
            <span className='relative mt-3 flex items-center justify-between'>
              <span className='fd-pocket-pill inline-flex items-center gap-1 rounded-full py-1 pr-2.5 pl-1.5 text-[0.6rem] font-bold'>
                <FundraIcon name='plus' className='size-3' strokeWidth={2.6} />
                {APP.addBalance}
              </span>
              <span className='flex gap-1.5'>
                <span className='fd-pocket-icon flex size-6 items-center justify-center rounded-full'>
                  <FundraIcon name='arrow-left-right' className='size-3' strokeWidth={2.2} />
                </span>
                <span className='fd-pocket-icon flex size-6 items-center justify-center rounded-full'>
                  <FundraIcon name='eye-off' className='size-3' strokeWidth={2.2} />
                </span>
              </span>
            </span>
          </div>

          <div className='absolute inset-x-3.5' style={{ top: SCREEN.quick.y }}>
            <span className='flex items-center justify-between'>
              <span className='text-[0.74rem] font-extrabold text-(--fd-ink)'>{APP.quickTitle}</span>
              <span className='text-[0.58rem] font-semibold text-(--fd-grey)'>{APP.seeMore}</span>
            </span>
            <span className='mt-2 flex items-start justify-between'>
              <button
                type='button'
                onClick={onLink}
                aria-label='Link another app'
                className='relative flex w-[42px] cursor-pointer flex-col items-center gap-1'
              >
                <span className='fd-add-friend flex size-[34px] items-center justify-center rounded-full text-(--fd-accent)'>
                  <FundraIcon name='plus' className='size-3.5' strokeWidth={2.4} />
                </span>
                <span className='text-[0.54rem] font-semibold whitespace-nowrap text-(--fd-grey)'>{APP.addLabel}</span>
                {linking === 'ask' && (
                  <span
                    aria-hidden
                    className='fd-cursor fd-cursor-link pointer-events-none absolute top-[17px] left-1/2 z-[2]'
                  >
                    <span className='fd-click-ripple absolute -top-3 -left-3 size-6 rounded-full' />
                    <FundraCursor className='relative h-[24px] w-[17px]' />
                  </span>
                )}
              </button>
              {WATCHED_BILLS.map(bill => {
                const isActive = bill.row !== null && bill.row === focusRow
                const isDone = bill.row !== null && doneRows.includes(bill.row)

                return (
                  <span key={bill.label} aria-hidden className='flex w-[42px] flex-col items-center gap-1'>
                    <span
                      className={cn(
                        'fd-bill flex size-[34px] items-center justify-center rounded-full text-white',
                        isActive && 'fd-bill-active'
                      )}
                      style={{ background: bill.color }}
                    >
                      <FundraIcon name={bill.icon} className='size-4' strokeWidth={2.1} />
                    </span>
                    <span className='text-[0.54rem] leading-none font-semibold text-(--fd-ink)'>{bill.label}</span>
                    <span
                      className={cn(
                        'text-[0.5rem] leading-none font-semibold',
                        isDone ? 'fd-bill-done' : 'text-(--fd-grey)'
                      )}
                    >
                      {isDone && bill.doneStatus ? bill.doneStatus : bill.status}
                    </span>
                  </span>
                )
              })}
            </span>
          </div>

          <div
            className='absolute right-3.5 left-3.5 flex items-center justify-between'
            style={{ top: SCREEN.list.y - 24 }}
          >
            <span className='text-[0.74rem] font-extrabold text-(--fd-ink)'>{APP.listTitle}</span>
            <span
              className={cn(
                'fd-ai-pill inline-flex items-center gap-1 rounded-full py-0.5 pr-2 pl-1 text-[0.54rem] font-bold',
                isScanned && 'fd-ai-pill-on'
              )}
            >
              <span className='fd-agent-mark flex size-3.5 items-center justify-center rounded-full'>
                <FundraIcon name='sparkles' className='size-2' strokeWidth={2.8} />
              </span>
              {isScanned ? 'AI scanning' : 'AI ready'}
            </span>
          </div>

          <div className='absolute' style={{ left: SCREEN.list.x, top: SCREEN.list.y, width: SCREEN.list.width }}>
            {HISTORY.map((row, index) => (
              <HistoryRow
                key={`${loop}-${row.merchant}-${isScanned}`}
                row={row}
                hasBadge={isScanned}
                revealDelay={0.35 + index * 0.4}
                phase={index === focusRow ? 'focus' : doneRows.includes(index) ? 'done' : undefined}
                className={cn('fd-history-row', index === focusRow && 'fd-history-row-focus')}
              />
            ))}

            {isScanned && (
              <span
                key={loop}
                aria-hidden
                className='fd-list-scan pointer-events-none absolute inset-x-0 top-0 h-full'
              />
            )}
          </div>
        </div>

        <div
          className={cn(
            'fd-app-header absolute inset-x-0 top-0 z-[2] flex items-center justify-between px-3.5 pt-[46px] pb-2',
            scroll > 0 && 'fd-app-header-scrolled'
          )}
        >
          <span className='fd-round-button flex size-9 items-center justify-center rounded-full p-0.5'>
            <img src={APP.avatar} alt='' width={32} height={32} className='size-full rounded-full object-cover' />
          </span>
          <span className='text-center leading-tight'>
            <span className='block text-[0.82rem] font-extrabold text-(--fd-ink)'>{APP.walletTitle}</span>
            <span className='block text-[0.56rem] font-semibold text-(--fd-grey)'>{APP.walletSubtitle}</span>
          </span>
          <span className='fd-round-button flex size-9 items-center justify-center rounded-full text-(--fd-ink)'>
            <FundraIcon name='plus' className='size-4' strokeWidth={2.2} />
          </span>
        </div>

        {permission && (
          <div
            key={`ask-${loop}`}
            className={cn(
              'fd-ask absolute inset-0 z-[4] flex items-start justify-center px-3 pt-[112px]',
              permission === 'leave' && 'fd-ask-leave'
            )}
          >
            <div className='fd-ask-card w-full rounded-[22px] p-4 text-center'>
              <span className='fd-agent-mark mx-auto flex size-10 items-center justify-center rounded-full'>
                <FundraIcon name='sparkles' className='size-5' strokeWidth={2.2} />
              </span>
              <p className='mt-2.5 text-[0.86rem] leading-tight font-extrabold text-(--fd-ink)'>{PERMISSION.title}</p>
              <p className='mt-1.5 text-[0.62rem] leading-snug text-(--fd-soft)'>{PERMISSION.body}</p>
              <ul className='mt-3 flex flex-col gap-1.5 text-left'>
                {PERMISSION.items.map(item => (
                  <li key={item} className='flex items-center gap-2 text-[0.64rem] font-semibold text-(--fd-ink)'>
                    <span className='fd-ask-tick flex size-4 shrink-0 items-center justify-center rounded-full'>
                      <FundraIcon name='check' className='size-2.5' strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className='mt-3.5 grid grid-cols-2 gap-2'>
                <span className='fd-ask-deny rounded-full py-2 text-[0.68rem] font-bold'>{PERMISSION.deny}</span>
                <span className='relative grid'>
                  <span className='fd-ask-allow rounded-full py-2 text-[0.68rem] font-bold [grid-area:1/1]'>
                    {PERMISSION.allow}
                  </span>
                  <span className='fd-ask-allowed inline-flex items-center justify-center gap-1 rounded-full py-2 text-[0.68rem] font-bold [grid-area:1/1]'>
                    <FundraIcon name='check' className='size-3' strokeWidth={3} />
                    {PERMISSION.allowed}
                  </span>
                  <span
                    aria-hidden
                    className='fd-cursor fd-cursor-allow pointer-events-none absolute top-1/2 left-1/2 z-[2]'
                  >
                    <span className='fd-click-ripple absolute -top-3 -left-3 size-6 rounded-full' />
                    <FundraCursor className='relative h-[24px] w-[17px]' />
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}

        {linking && (
          <div
            key={`link-${loop}`}
            className={cn(
              'fd-ask fd-link absolute inset-0 z-[4] flex items-start justify-center px-3 pt-[112px]',
              linking === 'leave' && 'fd-ask-leave'
            )}
          >
            <div className='fd-ask-card w-full rounded-[22px] p-4'>
              <p className='text-center text-[0.86rem] leading-tight font-extrabold text-(--fd-ink)'>{LINK.title}</p>
              <p className='mt-1 text-center text-[0.62rem] leading-snug text-(--fd-soft)'>{LINK.body}</p>
              <ul className='mt-3 flex flex-col gap-2'>
                {LINK.apps.map((app, index) => (
                  <li
                    key={app.name}
                    className='flex items-center gap-2.5'
                    style={{ '--fd-switch-at': `${2 + index * 0.35}s` } as CSSProperties}
                  >
                    <span
                      className='flex size-7 shrink-0 items-center justify-center rounded-[9px] text-white'
                      style={{ background: app.color }}
                    >
                      <FundraIcon name={app.icon} className='size-3.5' strokeWidth={2.2} />
                    </span>
                    <span className='min-w-0 flex-1 leading-tight'>
                      <span className='block text-[0.68rem] font-semibold text-(--fd-ink)'>{app.name}</span>
                      <span className='block text-[0.56rem] text-(--fd-grey)'>{app.detail}</span>
                    </span>
                    <span className='fd-switch relative h-[16px] w-[28px] shrink-0 rounded-full'>
                      <span className='fd-switch-knob absolute top-[2px] left-[2px] size-3 rounded-full bg-white' />
                    </span>
                  </li>
                ))}
              </ul>
              <p className='fd-link-done mt-3 flex items-center justify-center gap-1 rounded-full py-1.5 text-[0.64rem] font-bold'>
                <FundraIcon name='check' className='size-3' strokeWidth={3} />
                {LINK.done}
              </p>
            </div>
          </div>
        )}

        {scroll > 0 && (
          <span aria-hidden className='fd-scroll-track absolute top-[96px] right-[3px] bottom-[18px] w-[3px]'>
            <span
              className='fd-scroll-thumb absolute inset-x-0 top-0 h-[38%] rounded-full'
              style={{ transform: `translateY(${(scroll / PAGE_MAX_SCROLL) * 163}%)` }}
            />
          </span>
        )}
      </div>
    )}

    <span aria-hidden className='fd-home-bar absolute bottom-2 left-1/2 z-[2] h-1 w-24 -translate-x-1/2 rounded-full' />
  </div>
)

export default PhoneScreen
