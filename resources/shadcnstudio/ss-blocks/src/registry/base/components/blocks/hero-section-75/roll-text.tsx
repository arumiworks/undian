import { cn } from '@/lib/utils'

type RollTextProps = {
  text: string

  // Written by the caller against its own group, e.g. 'group-hover/cta:-translate-y-full'
  rollClassName: string
}

const RollText = ({ text, rollClassName }: RollTextProps) => {
  return (
    <span className='relative block overflow-hidden'>
      <span className={cn('block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]', rollClassName)}>
        {text}
      </span>
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          rollClassName
        )}
      >
        {text}
      </span>
    </span>
  )
}

export default RollText
