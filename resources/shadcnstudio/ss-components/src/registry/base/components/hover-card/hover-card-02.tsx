// React Imports
import { Fragment } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/base/ui/hover-card'
import { Kbd, KbdGroup } from '@/registry/base/ui/kbd'
import { Separator } from '@/registry/base/ui/separator'

type Shortcut = { action: string; keys: string[]; sequence?: boolean }

const shortcutGroups: { title: string; shortcuts: Shortcut[] }[] = [
  {
    title: 'Navigation',
    shortcuts: [
      { action: 'Open command menu', keys: ['⌘', 'K'] },
      { action: 'Go to inbox', keys: ['G', 'I'], sequence: true },
      { action: 'Search', keys: ['/'] }
    ]
  },
  {
    title: 'Editing',
    shortcuts: [
      { action: 'Bold', keys: ['⌘', 'B'] },
      { action: 'Undo', keys: ['⌘', 'Z'] },
      { action: 'Redo', keys: ['⌘', '⇧', 'Z'] }
    ]
  }
]

const HoverCardShortcutsDemo = () => {
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={150}
        closeDelay={150}
        render={<Button variant='outline' size='sm' />}
        className='cursor-pointer gap-2'
      >
        <IconPlaceholder
          lucide='CommandIcon'
          tabler='IconCommand'
          hugeicons='CommandIcon'
          phosphor='CommandIcon'
          remixicon='RiCommandLine'
        />
        Shortcuts
        <Kbd>?</Kbd>
      </HoverCardTrigger>
      <HoverCardContent className='w-64 p-0 sm:w-80'>
        <div className='flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-3'>
          <span className='text-sm font-semibold'>Keyboard shortcuts</span>
          <span className='text-muted-foreground text-xs'>
            Press <Kbd>?</Kbd> anywhere
          </span>
        </div>
        <Separator />
        <div className='space-y-4 p-4'>
          {shortcutGroups.map(group => (
            <div key={group.title} className='space-y-2'>
              <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>{group.title}</span>
              <ul className='space-y-2'>
                {group.shortcuts.map(shortcut => (
                  <li key={shortcut.action} className='flex items-center justify-between gap-4 text-sm'>
                    <span>{shortcut.action}</span>
                    <KbdGroup>
                      {shortcut.keys.map((key, index) => (
                        <Fragment key={key}>
                          {shortcut.sequence && index > 0 && (
                            <span className='text-muted-foreground px-0.5 text-xs'>then</span>
                          )}
                          <Kbd>{key}</Kbd>
                        </Fragment>
                      ))}
                    </KbdGroup>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

export default HoverCardShortcutsDemo
