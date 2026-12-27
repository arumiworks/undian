'use client'

import { useState } from 'react'

const BadgeTogglePillDemo = () => {
  const [checked, setChecked] = useState(true)

  return (
    <button
      type='button'
      role='switch'
      aria-checked={checked}
      onClick={() => setChecked(!checked)}
      className='group text-muted-foreground focus-visible:ring-ring/50 aria-checked:text-foreground inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border py-0.5 pr-2.5 pl-1 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px]'
    >
      <span
        aria-hidden='true'
        className='bg-input group-aria-checked:bg-primary flex h-4 w-7 items-center rounded-full p-0.5 transition-colors'
      >
        <span className='bg-background size-3 rounded-full shadow-sm transition-transform group-aria-checked:translate-x-3 motion-reduce:transition-none' />
      </span>
      Notifications
    </button>
  )
}

export default BadgeTogglePillDemo
