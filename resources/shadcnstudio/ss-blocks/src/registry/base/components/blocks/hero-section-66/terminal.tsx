'use client'

import { useCallback, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import {
  BOARD,
  BUTTON_BASE,
  MONO,
  SOURCES,
  TARGETS,
  TERMINAL
} from '@/components/shadcn-studio/blocks/hero-section-66/data'
import type { BeamStageType } from '@/components/shadcn-studio/blocks/hero-section-66/data'

type ToneType = 'command' | 'info' | 'muted' | 'done' | 'error'

export type TerminalLineType = { id: number; tone: ToneType; text: string; delay: number }

type DraftType = { tone: ToneType; text: string }

const CHAINS = SOURCES.map(source => source.id as string)
const RELAY_TO = TARGETS.map(target => target.name.toLowerCase()).join(', ')

const TYPE_MS = 9
const LINE_GAP_MS = 50

const GREETING: TerminalLineType = {
  id: 0,
  tone: 'muted',
  text: `connected · ${SOURCES.length} chains in, ${TARGETS.length} out · type help`,
  delay: 0
}

const HELP: DraftType[] = [
  { tone: 'muted', text: 'status          chain heads and sync lag' },
  { tone: 'muted', text: 'latest [chain]  the newest indexed block' },
  { tone: 'muted', text: 'events          tail decoded contract events' },
  { tone: 'muted', text: 'send <chain>    push a block through the pipeline' },
  { tone: 'muted', text: 'clear           wipe the screen' }
]

const mix = (seed: number) => {
  let x = (seed ^ 0x9e3779b9) >>> 0

  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0

  return (x ^ (x >>> 16)) >>> 0
}

const hex = (seed: number, length: number) =>
  Array.from({ length }, (_, index) => (mix(seed + index * 131) & 15).toString(16)).join('')

const address = (seed: number) => `0x${hex(seed, 4)}…${hex(seed + 7, 4)}`

const height = (block: number) => `#${block.toLocaleString('en-US')}`

export const useTerminalLog = () => {
  const [lines, setLines] = useState<TerminalLineType[]>([GREETING])

  const nextIdRef = useRef(0)
  const blocksRef = useRef<Record<string, number>>({ ...TERMINAL.blocks })
  const lastRef = useRef<string>(CHAINS[0])

  const print = useCallback((drafts: DraftType[]) => {
    let delay = 0

    const batch = drafts.map(draft => {
      nextIdRef.current += 1

      const line = { id: nextIdRef.current, delay, ...draft }

      delay += draft.text.length * TYPE_MS + LINE_GAP_MS

      return line
    })

    setLines(current => [...current, ...batch].slice(-TERMINAL.lines))
  }, [])

  const log = useCallback(
    (stage: BeamStageType, source: string) => {
      if (stage === 'start') {
        blocksRef.current[source] = (blocksRef.current[source] ?? 0) + 1
        lastRef.current = source
      }

      const block = blocksRef.current[source] ?? 0
      const seed = mix(block)

      const drafts: Record<BeamStageType, DraftType[]> = {
        start: [
          { tone: 'command', text: `index stream --chain ${source}` },
          { tone: 'muted', text: `fetching block ${height(block)} from rpc` }
        ],
        verified: [{ tone: 'info', text: `block ${height(block)} · ${(seed % 180) + 40} txs · proof ok` }],
        hub: [{ tone: 'info', text: `decoded ${(seed % 6) + 2} events · indexed in ${(seed % 240) + 120}ms` }],
        relayed: [{ tone: 'done', text: `relayed → ${RELAY_TO}` }]
      }

      print(drafts[stage])
    },
    [print]
  )

  const run = useCallback(
    (input: string, send: (source: string) => void) => {
      const words = input.trim().toLowerCase().split(/\s+/).filter(Boolean)

      if (words[0] === 'index') words.shift()

      const [command, argument] = words

      if (!command) return

      if (command === 'clear') {
        setLines([])

        return
      }

      const echo: DraftType = { tone: 'command', text: `index ${words.join(' ')}` }
      const chain = argument ?? lastRef.current
      const unknownChain = !CHAINS.includes(chain)

      const answer = (): DraftType[] => {
        if (command === 'help') return HELP

        if (command === 'status') {
          return CHAINS.map(id => {
            const block = blocksRef.current[id] ?? 0

            return {
              tone: 'info',
              text: `${id.padEnd(10)} ● synced  ${height(block).padEnd(13)} lag ${((mix(block) % 9) + 1) / 10}s`
            }
          })
        }

        if ((command === 'latest' || command === 'send') && unknownChain) {
          return [{ tone: 'error', text: `unknown chain "${chain}" · try ${CHAINS.join(', ')}` }]
        }

        if (command === 'latest') {
          const block = blocksRef.current[chain] ?? 0
          const seed = mix(block)

          return [
            { tone: 'info', text: `${chain} ${height(block)} · 0x${hex(seed, 12)}` },
            {
              tone: 'muted',
              text: `${(seed % 180) + 40} txs · ${((seed % 900) / 100 + 6).toFixed(2)}M gas · finalized`
            }
          ]
        }

        if (command === 'events') {
          const block = blocksRef.current[lastRef.current] ?? 0

          return ['Transfer', 'Swap', 'Approval'].map((name, index) => {
            const seed = mix(block + index * 17)

            return {
              tone: index === 0 ? 'info' : 'muted',
              text: `${name.padEnd(9)} ${address(seed)} → ${address(seed + 3)}  ${((seed % 9000) / 100).toFixed(2)}`
            }
          })
        }

        if (command === 'send') {
          send(chain)

          return []
        }

        return [{ tone: 'error', text: `command not found: ${command} · type help` }]
      }

      print([echo, ...answer()])
    },
    [print]
  )

  return { lines, log, run }
}

const MARK = 'flex-none text-white/35'

const LIVE =
  "ml-auto inline-flex items-center gap-[0.45em] text-[0.85em] tracking-[0.06em] text-[rgb(74_222_128/0.8)] uppercase before:size-[0.5em] before:animate-[dfl-live_1.6s_ease-in-out_infinite] before:rounded-full before:bg-(color:--dfl-beam-halo) before:content-[''] motion-reduce:before:animate-none"

const TerminalLine = ({ line }: { line: TerminalLineType }) => (
  <li
    data-tone={line.tone}
    style={{ '--chars': line.text.length, '--delay': `${line.delay}ms` } as CSSProperties}
    className='group/line flex min-w-0 flex-none animate-[dfl-appear_0s_var(--delay,0ms)_both] gap-[0.7em] whitespace-pre text-(color:--dfl-beam-halo) data-[tone=command]:text-[#e8f5ec] data-[tone=error]:text-[#fca5a5] data-[tone=muted]:text-[rgb(74_222_128/0.6)] motion-reduce:animate-none max-md:whitespace-pre-wrap'
  >
    <span aria-hidden className={cn(MARK, 'group-data-[tone=done]/line:text-(color:--dfl-beam-halo)')}>
      {line.tone === 'command' ? '$' : '›'}
    </span>
    <span className='animate-[dfl-type_calc(var(--chars)*9ms)_steps(var(--chars),end)_var(--delay,0ms)_both] overflow-hidden text-ellipsis motion-reduce:animate-none max-md:wrap-anywhere'>
      {line.text}
    </span>
  </li>
)

// On phones the terminal sits in the page under the hub; from md up it hangs from the hub on the board
const DOCKED_SLOT =
  'relative z-1 mx-3 mt-3 md:hidden [@media(max-height:860px)]:[--dfl-term-rows:5] [@media(max-height:760px)]:[--dfl-term-rows:4]'

const DOCKED_CARD =
  'w-full rounded-[12px] bg-(color:--dfl-panel) bg-[linear-gradient(var(--dfl-term-bg),var(--dfl-term-bg))] text-[12px]'

const HUNG_SLOT = 'absolute top-[calc(var(--y)*var(--dfl-u))] left-[calc(var(--x)*var(--dfl-u))] size-0 max-md:hidden'

const HUNG_CARD =
  'absolute top-0 left-0 w-[max(320px,calc(var(--dfl-term-w)*var(--dfl-u)))] -translate-x-1/2 rounded-[max(10px,calc(16*var(--dfl-u)))] bg-(color:--dfl-term-bg) text-[length:var(--dfl-term-fs)] backdrop-blur-[8px] backdrop-saturate-[1.2] [--dfl-term-fs:max(10px,calc(13*var(--dfl-u)))] md:max-lg:w-[440px] md:max-lg:[--dfl-term-fs:12px]'

type Props = {
  docked?: boolean
  lines: TerminalLineType[]
  onRun: (command: string) => void
}

export const TerminalCard = ({ docked = false, lines, onRun }: Props) => {
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [recall, setRecall] = useState(-1)

  const inputRef = useRef<HTMLInputElement>(null)

  const place = {
    '--x': BOARD.hub.x,
    '--y': TERMINAL.top,
    '--dfl-term-w': TERMINAL.width
  } as CSSProperties

  const submit = (command: string) => {
    if (!command.trim()) return

    onRun(command)
    setHistory(current => [command, ...current.filter(item => item !== command)].slice(0, 20))
    setRecall(-1)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit(value)
    setValue('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return

    event.preventDefault()

    const next = Math.min(Math.max(recall + (event.key === 'ArrowUp' ? 1 : -1), -1), history.length - 1)

    setRecall(next)
    setValue(next === -1 ? '' : history[next])
  }

  const handlePick = (command: string) => () => {
    submit(command)

    // Focusing the docked input would raise the phone keyboard over the log on every tap
    if (!docked) inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div style={place} data-dfl-terminal className={docked ? DOCKED_SLOT : HUNG_SLOT}>
      <Card
        className={cn(
          'pointer-events-auto gap-0 overflow-hidden py-0 text-white ring-0 [box-shadow:var(--dfl-term-shadow)]',
          docked ? DOCKED_CARD : HUNG_CARD,
          MONO,
          'leading-[1.55]'
        )}
      >
        <div className='flex items-center gap-2.5 border-b border-white/6 px-[0.9em] py-[0.55em]'>
          <span aria-hidden className='flex gap-[0.4em]'>
            {[0, 1, 2].map(light => (
              <span key={light} className='size-[0.6em] rounded-full bg-white/16' />
            ))}
          </span>
          <span className='text-white/45'>{TERMINAL.title}</span>
          <span className={LIVE}>live</span>
        </div>

        <ol
          aria-live='polite'
          className='flex h-[calc(var(--dfl-term-rows)*1.55em_+_1em)] flex-col justify-end overflow-hidden px-[0.9em] py-[0.5em]'
        >
          {lines.map(line => (
            <TerminalLine key={line.id} line={line} />
          ))}
        </ol>

        <form
          onSubmit={handleSubmit}
          className='flex items-center gap-[0.7em] border-t border-white/6 px-[0.9em] py-[0.45em] focus-within:bg-white/3'
        >
          <span aria-hidden className={MARK}>
            $
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={event => setValue(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label='Run a command, for example status, latest, events or send solana'
            placeholder='type a command, or help'
            autoComplete='off'
            autoCapitalize='off'
            spellCheck={false}
            className={cn(
              'min-w-0 flex-1 border-0 bg-transparent p-0 text-[#e8f5ec] caret-(--dfl-beam-halo) outline-none placeholder:text-white/28',
              docked ? '[font-family:inherit] text-[16px] leading-[1.4] placeholder:text-[12px]' : '[font:inherit]'
            )}
          />
        </form>

        <div className='flex flex-wrap gap-[0.45em] px-[0.9em] pb-[0.75em]'>
          {TERMINAL.commands.map(command => (
            <Button
              key={command}
              type='button'
              variant='ghost'
              onClick={handlePick(command)}
              className={cn(
                BUTTON_BASE,
                'cursor-pointer rounded-[0.45em] bg-white/5 px-[0.65em]! py-[0.2em]! text-[0.92em] text-white/62 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] transition-[color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[rgb(74_222_128/0.08)] hover:text-(color:--dfl-beam-halo) hover:shadow-[inset_0_0_0_1px_rgb(74_222_128/0.3)]',
                docked && 'py-[0.45em]!',
                'leading-[1.55]'
              )}
            >
              {command}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  )
}
