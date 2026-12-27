'use client'

// React Imports
import type { PointerEvent, ReactElement, ReactNode, SVGProps } from 'react'

// Third-party Imports
import { motion, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import SyntraAirtableLogo from '@/assets/svg/syntra-airtable-logo'
import SyntraClaudeLogo from '@/assets/svg/syntra-claude-logo'
import SyntraGeminiLogo from '@/assets/svg/syntra-gemini-logo'
import SyntraGithubLogo from '@/assets/svg/syntra-github-logo'
import SyntraGoogleAnalyticsLogo from '@/assets/svg/syntra-google-analytics-logo'
import SyntraGoogleDriveLogo from '@/assets/svg/syntra-google-drive-logo'
import SyntraGoogleSheetsLogo from '@/assets/svg/syntra-google-sheets-logo'
import SyntraGoogleSlidesLogo from '@/assets/svg/syntra-google-slides-logo'
import SyntraNotionLogo from '@/assets/svg/syntra-notion-logo'
import SyntraOpenaiLogo from '@/assets/svg/syntra-openai-logo'
import SyntraSalesforceLogo from '@/assets/svg/syntra-salesforce-logo'
import SyntraSlackLogo from '@/assets/svg/syntra-slack-logo'
import SyntraStageConnector from '@/assets/svg/syntra-stage-connector'
import SyntraZapierLogo from '@/assets/svg/syntra-zapier-logo'
import { cornerY, tipX } from '@/assets/svg/syntra-geometry'

type AppName =
  | 'Slack'
  | 'GitHub'
  | 'Salesforce'
  | 'Google Slides'
  | 'Notion'
  | 'Google Drive'
  | 'Zapier'
  | 'Airtable'
  | 'OpenAI'
  | 'Gemini'
  | 'Claude'
  | 'Google Sheets'
  | 'Google Analytics'

export type StageType = {
  title: string
  items: string[]
  apps: AppName[]
  side: 'left' | 'right'
  icon?: ReactNode
  main?: boolean
}

type StageCardProps = {
  index: number
  stage: StageType
  progress: MotionValue<number>
  open: boolean
  lit: boolean
  onHover: (index: number | null) => void
}

type StageCardsProps = {
  stages: StageType[]
  progress: MotionValue<number>
  open: boolean
  hovered: number | null
  onHover: (index: number | null) => void
}

type StageConnectorsProps = {
  stages: StageType[]
  progress: MotionValue<number>
  active: boolean
  hovered: number | null
}

const ARTBOARD = 1000

const STAGE_CARDS = {
  left: { edge: -2, width: 31 },
  right: { edge: 0, width: 29 },
  restInset: 10,
  outward: 2
}

const APP_LOGOS: Record<AppName, (props: SVGProps<SVGSVGElement>) => ReactElement> = {
  Slack: SyntraSlackLogo,
  GitHub: SyntraGithubLogo,
  Salesforce: SyntraSalesforceLogo,
  'Google Slides': SyntraGoogleSlidesLogo,
  Notion: SyntraNotionLogo,
  'Google Drive': SyntraGoogleDriveLogo,
  Zapier: SyntraZapierLogo,
  Airtable: SyntraAirtableLogo,
  OpenAI: SyntraOpenaiLogo,
  Gemini: SyntraGeminiLogo,
  Claude: SyntraClaudeLogo,
  'Google Sheets': SyntraGoogleSheetsLogo,
  'Google Analytics': SyntraGoogleAnalyticsLogo
}

const STAGE_CARD =
  'rounded-[1.3em] border border-(--sy-line) bg-(--sy-card) shadow-[0_1px_2px_rgb(var(--sy-shadow)/0.04),0_14px_34px_-18px_rgb(var(--sy-shadow-2)/0.3),inset_0_1px_0_var(--sy-card-hi)] backdrop-blur-[12px] transition-[border-color,box-shadow] duration-300 ease-[ease]'

const STAGE_CARD_LIT =
  'border-primary/35 shadow-[0_1px_2px_rgb(var(--sy-shadow)/0.04),0_18px_38px_-18px_rgb(255_122_47/0.4),inset_0_1px_0_var(--sy-card-hi)]'

const pct = (n: number) => `${(n / ARTBOARD) * 100}%`

const cardDirection = (stage: StageType) => (stage.side === 'left' ? -1 : 1)

type AppLogosProps = { stage: StageType; tiles: boolean; className?: string }

const AppLogos = ({ stage, tiles, className }: AppLogosProps) => {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center @max-[640px]:hidden',
        tiles ? 'gap-[0.45em]' : 'gap-[0.3em]',
        className
      )}
    >
      {stage.apps.map(app => {
        const Logo = APP_LOGOS[app]

        return tiles ? (
          <span
            key={app}
            className='border-border grid size-[2.15em] place-items-center rounded-[0.6em] border bg-(--sy-tile) shadow-[0_1px_2px_rgb(var(--sy-shadow)/0.06)]'
          >
            <Logo className='size-[1.2em]' />
          </span>
        ) : (
          <Logo key={app} className='size-[1.45em]' />
        )
      })}
      <span className='sr-only'>Works with {stage.apps.join(', ')}</span>
    </div>
  )
}

const StageCardBody = ({ index, stage }: { index: number; stage: StageType }) => {
  const main = Boolean(stage.main)

  return (
    <div className='grid grid-cols-[1.35em_minmax(0,1fr)_auto] items-start gap-x-[0.5em]'>
      <span className='text-muted-foreground col-start-1 row-start-1 flex h-[1.64em] items-center text-[0.8em] font-medium tabular-nums'>
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className={cn(
          'col-start-2 row-start-1 flex flex-wrap items-baseline justify-between gap-x-[0.6em]',
          main && 'col-span-2'
        )}
      >
        <p className='text-foreground text-[1.05em] leading-[1.25] font-semibold tracking-[-0.015em] md:whitespace-nowrap'>
          {stage.title}
        </p>
        {main && (
          <span className='text-primary shrink-0 text-[0.72em] font-semibold tracking-[0.12em] uppercase'>
            Main layer
          </span>
        )}
      </div>

      {stage.icon && (
        <span className='col-start-1 row-start-2 mt-[0.4em] flex h-[1.276em] items-center'>{stage.icon}</span>
      )}
      <div className={cn('col-start-2 row-start-2 mt-[0.4em]', main && 'col-span-2')}>
        <p className='text-muted-foreground text-[0.88em] leading-[1.45]'>{stage.items.join(' · ')}</p>
        {main && <AppLogos stage={stage} tiles className='mt-[0.75em] justify-end' />}
      </div>

      {!main && <AppLogos stage={stage} tiles={false} className='col-start-3 row-span-2 row-start-1 self-center' />}
    </div>
  )
}

const StageCard = ({ index, stage, progress, open, lit, onHover }: StageCardProps) => {
  const opacity = useTransform(progress, [0.35, 0.9], [0, 1])

  const x = useTransform(
    progress,
    [0, 1],
    [-cardDirection(stage) * STAGE_CARDS.restInset, cardDirection(stage) * STAGE_CARDS.outward]
  )

  const { edge, width } = STAGE_CARDS[stage.side]
  const left = stage.side === 'left' ? edge : 100 - edge - width

  return (
    <li
      style={{ top: pct(cornerY(index)), left: `${left}%`, width: `${width}%` }}
      className='absolute -translate-y-1/2'
    >
      <motion.div
        style={{ opacity, x }}
        onPointerEnter={(event: PointerEvent) => {
          if (event.pointerType === 'mouse') onHover(index)
        }}
        onPointerLeave={() => onHover(null)}
        className={cn(STAGE_CARD, 'px-[0.9em] py-[0.85em]', open && 'pointer-events-auto', lit && STAGE_CARD_LIT)}
      >
        <StageCardBody index={index} stage={stage} />
      </motion.div>
    </li>
  )
}

export const StageCards = ({ stages, progress, open, hovered, onHover }: StageCardsProps) => {
  return (
    <ul
      aria-label='How syntra works'
      aria-hidden={!open}
      className='pointer-events-none absolute inset-0 m-0 hidden list-none p-0 text-[clamp(10px,1.7cqw,15px)] md:block'
    >
      {stages.map((stage, index) => (
        <StageCard
          key={stage.title}
          index={index}
          stage={stage}
          progress={progress}
          open={open}
          lit={hovered === index}
          onHover={onHover}
        />
      ))}
    </ul>
  )
}

export const StageConnectors = ({ stages, progress, active, hovered }: StageConnectorsProps) => {
  return (
    <div className='pointer-events-none absolute inset-0 hidden md:block'>
      {stages.map((stage, index) => {
        const { edge, width } = STAGE_CARDS[stage.side]
        const cardEdge = stage.side === 'left' ? (edge + width) * 10 : (100 - edge - width) * 10

        return (
          <SyntraStageConnector
            key={stage.title}
            plate={tipX(index, stage.side)}
            card={cardEdge}
            y={cornerY(index)}
            side={stage.side}
            index={index}
            main={Boolean(stage.main)}
            lit={hovered === index}
            active={active}
            progress={progress}
            className='pointer-events-none absolute inset-0 size-full overflow-visible'
          />
        )
      })}
    </div>
  )
}

export const StageList = ({ stages, reduce }: { stages: StageType[]; reduce: boolean }) => {
  return (
    <motion.ul
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label='How syntra works'
      className='m-0 grid list-none grid-cols-1 gap-2.5 p-0 text-[13px] sm:grid-cols-2 md:hidden'
    >
      {stages.map((stage, index) => (
        <li key={stage.title} className={cn(STAGE_CARD, 'px-[1.05em] py-[0.95em]')}>
          <StageCardBody index={index} stage={stage} />
        </li>
      ))}
    </motion.ul>
  )
}
