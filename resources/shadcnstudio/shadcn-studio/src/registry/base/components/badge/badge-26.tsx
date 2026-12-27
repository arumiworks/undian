'use client'

import { useState } from 'react'

const filters = ['All', 'Design', 'Development']

const BadgeFilterPillDemo = () => {
  const [active, setActive] = useState('All')

  return (
    <div role='group' aria-label='Filter by category' className='flex items-center gap-2'>
      {filters.map(filter => (
        <button
          key={filter}
          type='button'
          aria-pressed={active === filter}
          onClick={() => setActive(filter)}
          className='text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground h-6 cursor-pointer rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px]'
        >
          {filter}
        </button>
      ))}
    </div>
  )
}

export default BadgeFilterPillDemo
