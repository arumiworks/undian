// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/registry/radix/ui/avatar'
import { Badge } from '@/registry/radix/ui/badge'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'
import { Separator } from '@/registry/radix/ui/separator'

const additions = 128
const deletions = 37

const checks = [
  { name: 'Build', status: 'passed', duration: '1m 42s' },
  { name: 'Unit tests', status: 'passed', duration: '3m 08s' },
  { name: 'E2E tests', status: 'running', duration: 'In progress' }
]

const reviewers = [
  {
    name: 'Olivia Sparks',
    fallback: 'OS',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png?width=48&format=auto'
  },
  {
    name: 'Howard Lloyd',
    fallback: 'HL',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png?width=48&format=auto'
  }
]

const HoverCardPullRequestDemo = () => {
  return (
    <div className='bg-muted/50 flex w-full max-w-sm items-center gap-2 rounded-lg border px-3 py-2 font-mono text-sm'>
      <span className='text-muted-foreground'>a3f9c21</span>
      <span className='min-w-0 truncate'>fix(auth): refresh tokens early</span>
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='text-primary focus-visible:ring-ring/50 shrink-0 cursor-pointer rounded-sm font-medium outline-none hover:underline focus-visible:ring-2'
          >
            #482
          </button>
        </HoverCardTrigger>
        <HoverCardContent collisionPadding={8} align='start' className='w-64 overflow-hidden p-0 font-sans sm:w-80'>
          <div className='space-y-3 p-4'>
            <div className='flex items-center justify-between gap-2'>
              <span className='text-muted-foreground min-w-0 truncate text-xs'>acme/web-app · opened 2 days ago</span>
              <Badge>
                <IconPlaceholder
                  lucide='GitPullRequestIcon'
                  tabler='IconGitPullRequest'
                  hugeicons='GitPullRequestIcon'
                  phosphor='GitPullRequestIcon'
                  remixicon='RiGitPullRequestLine'
                />
                Open
              </Badge>
            </div>
            <p className='text-sm leading-snug font-medium'>
              Refresh access tokens before they expire <span className='text-muted-foreground font-normal'>#482</span>
            </p>
            <div className='flex items-center gap-1.5 font-mono text-xs'>
              <span className='bg-muted rounded-sm px-1.5 py-0.5'>main</span>
              <IconPlaceholder
                lucide='ArrowLeftIcon'
                tabler='IconArrowLeft'
                hugeicons='ArrowLeft02Icon'
                phosphor='ArrowLeftIcon'
                remixicon='RiArrowLeftLine'
                className='text-muted-foreground size-3'
              />
              <span className='bg-muted rounded-sm px-1.5 py-0.5'>fix/token-refresh</span>
            </div>
          </div>
          <Separator />
          <div className='space-y-2 p-4'>
            <div className='flex items-center justify-between text-xs'>
              <span className='text-muted-foreground'>4 files changed</span>
              <span className='font-mono'>
                <span className='text-primary'>+{additions}</span>{' '}
                <span className='text-destructive'>−{deletions}</span>
              </span>
            </div>
            <div className='flex h-1.5 gap-0.5' aria-hidden='true'>
              <span
                className='bg-primary rounded-full'
                style={{ width: `${(additions / (additions + deletions)) * 100}%` }}
              />
              <span className='bg-destructive flex-1 rounded-full' />
            </div>
          </div>
          <Separator />
          <ul className='space-y-2 p-4'>
            {checks.map(check => (
              <li key={check.name} className='flex items-center gap-2 text-sm'>
                {check.status === 'passed' ? (
                  <IconPlaceholder
                    lucide='CircleCheckIcon'
                    tabler='IconCircleCheck'
                    hugeicons='CheckmarkCircle02Icon'
                    phosphor='CheckCircleIcon'
                    remixicon='RiCheckboxCircleLine'
                    className='text-primary size-4'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='LoaderCircleIcon'
                    tabler='IconLoader2'
                    hugeicons='RefreshIcon'
                    phosphor='CircleNotchIcon'
                    remixicon='RiLoader4Line'
                    className='text-muted-foreground size-4 animate-spin'
                  />
                )}
                <span className='flex-1'>{check.name}</span>
                <span className='text-muted-foreground text-xs'>{check.duration}</span>
              </li>
            ))}
          </ul>
          <div className='bg-muted/50 flex items-center justify-between gap-2 border-t px-4 py-3'>
            <span className='text-muted-foreground text-xs'>Review requested</span>
            <AvatarGroup>
              {reviewers.map(reviewer => (
                <Avatar key={reviewer.name} size='sm'>
                  <AvatarImage src={reviewer.src} alt={reviewer.name} loading='lazy' />
                  <AvatarFallback>{reviewer.fallback}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  )
}

export default HoverCardPullRequestDemo
