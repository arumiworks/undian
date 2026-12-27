import HeroSection from '@/components/shadcn-studio/blocks/hero-section-71/hero-section-71'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const navigationData = {
  brand: 'Relay',
  links: [
    { label: 'Product', href: '#product' },
    { label: 'Docs', href: '#docs' },
    { label: 'Models', href: '#models', badge: 'New' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Changelog', href: '#changelog' }
  ],
  signIn: { label: 'Sign in', href: '#sign-in' },
  action: { label: 'Start free', href: '#start' }
}

const heroData = {
  github: { stars: '24.8k', label: 'GitHub stars', href: '#github' },

  // The rotating phrases are within a few percent of each other's width, so the line stays centred
  headline: {
    first: 'Assign the issue.',
    lead: 'Merge the',
    rotate: ['pull request', 'new feature', 'quick hotfix', 'new release', 'big refactor'],
    tail: '.'
  },
  description:
    'Relay is a coding agent that reads your repo, writes the change, runs your tests and opens a PR, on Claude, GPT or Gemini.',
  primary: { label: 'Start building free', href: '#start' },
  secondary: { label: 'Read the docs', href: '#docs' },
  install: { prefix: 'or run', command: 'npm i -g @relay/cli' },
  trustLine: 'Used by engineers at',
  customers: [
    {
      name: 'Northbeam',
      icon: (
        <IconPlaceholder
          lucide='HexagonIcon'
          tabler='IconHexagon'
          hugeicons='HexagonIcon'
          phosphor='HexagonIcon'
          remixicon='RiHexagonLine'
          strokeWidth={2.4}
          aria-hidden
          className='size-[1.05em]'
        />
      )
    },
    {
      name: 'Kestrel',
      icon: (
        <IconPlaceholder
          lucide='TriangleIcon'
          tabler='IconTriangle'
          hugeicons='TriangleIcon'
          phosphor='TriangleIcon'
          remixicon='RiTriangleLine'
          strokeWidth={2.4}
          aria-hidden
          className='size-[1.05em]'
        />
      )
    },
    {
      name: 'Loopwise',
      icon: (
        <IconPlaceholder
          lucide='AsteriskIcon'
          tabler='IconAsterisk'
          hugeicons='Asterisk02Icon'
          phosphor='AsteriskIcon'
          remixicon='RiAsterisk'
          strokeWidth={2.4}
          aria-hidden
          className='size-[1.05em]'
        />
      )
    },
    {
      name: 'Tinplate',
      icon: (
        <IconPlaceholder
          lucide='LayersIcon'
          tabler='IconStack2'
          hugeicons='Layers01Icon'
          phosphor='StackIcon'
          remixicon='RiStackLine'
          strokeWidth={2.4}
          aria-hidden
          className='size-[1.05em]'
        />
      )
    },
    {
      name: 'Oxbow',
      icon: (
        <IconPlaceholder
          lucide='CommandIcon'
          tabler='IconCommand'
          hugeicons='CommandIcon'
          phosphor='CommandIcon'
          remixicon='RiCommandLine'
          strokeWidth={2.4}
          aria-hidden
          className='size-[1.05em]'
        />
      )
    },
    {
      name: 'Ferrous',
      icon: (
        <IconPlaceholder
          lucide='OrbitIcon'
          tabler='IconPlanet'
          hugeicons='Orbit01Icon'
          phosphor='PlanetIcon'
          remixicon='RiPlanetLine'
          strokeWidth={2.4}
          aria-hidden
          className='size-[1.05em]'
        />
      )
    }
  ]
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--background:#ffffff] [--border:#e3e5ea] [--card-foreground:#0c0d10] [--card:#ffffff] [--foreground:#0c0d10] [--muted-foreground:#6b7080] [--muted:#f4f5f7] [--primary-foreground:#ffffff] [--primary:#2f5bff] [--relay-arc-opacity:0.4] [--relay-button-hover:#2248e6] [--relay-button:#2f5bff] [--relay-edge:rgb(16_24_40/0.07)] [--relay-grey:#545866] [--relay-line-strong:#d5d8df] [--relay-logo-invert:0] [--relay-page:#eceef2] [--relay-ring:#e6e8ee] [--relay-shadow-strength:1] [--relay-shadow:16_24_40] [--relay-signal-soft:#eaf0ff] [--relay-strip:#8a8f9c] [--ring:#2f5bff] dark:[color-scheme:dark] dark:[--background:#0a0c11] dark:[--border:#242834] dark:[--card-foreground:#eef0f5] dark:[--card:#12151c] dark:[--foreground:#eef0f5] dark:[--muted-foreground:#8b91a1] dark:[--muted:#171a23] dark:[--primary:#6284ff] dark:[--relay-arc-opacity:0.5] dark:[--relay-edge:rgb(255_255_255/0.1)] dark:[--relay-grey:#a6abb8] dark:[--relay-line-strong:#333847] dark:[--relay-logo-invert:1] dark:[--relay-page:#07080b] dark:[--relay-ring:#1c202a] dark:[--relay-shadow-strength:1.6] dark:[--relay-shadow:0_0_0] dark:[--relay-signal-soft:rgb(98_132_255/0.16)] dark:[--relay-strip:#636a7a] dark:[--ring:#6284ff]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
