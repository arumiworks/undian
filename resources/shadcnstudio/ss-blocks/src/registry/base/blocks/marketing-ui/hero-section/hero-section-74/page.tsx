import HeroSection from '@/components/shadcn-studio/blocks/hero-section-74/hero-section-74'

const navigationData = {
  brand: { name: 'noor', suffix: '.studio' },

  action: { label: "Let's talk", href: '#contact' }
}

const heroData = {
  status: 'Available for projects',
  meta: 'Booking from January',
  views: {
    home: {
      label: 'Home',
      titleLines: ["HI, I'M", 'NOOR'],

      // "Noor" is Arabic for light: its first O flips to a sparkle
      sparkleLine: 1,
      subtext:
        'I design and build websites, landing pages, scroll films and brands for teams that refuse to blend in. Twelve years in, still curious.',
      primary: { label: 'View work', href: '#work' },
      secondary: { label: 'Get in touch', href: '#contact' }
    },
    work: {
      label: 'Work',
      titleLines: ['THE', 'WORK'],
      subtext:
        'Twelve projects across websites, landing pages, scroll video and branding. Open any tile for the story behind it.',
      primary: { label: 'See all work', href: '#work', action: 'all-work' as const },
      secondary: { label: 'Get in touch', href: '#contact' }
    },
    about: {
      label: 'About me',
      titleLines: ['ABOUT', 'NOOR'],
      subtext:
        'Designer by day, instant-film photographer and pottery regular by weekend. Here’s what keeps me curious, and where I’ve been lately.',
      primary: { label: 'Read the story', href: '#story' },
      secondary: { label: 'Get in touch', href: '#contact' }
    },
    services: {
      label: 'Services',
      titleLines: ['WHAT I', 'DO'],
      subtext:
        'From a one-week launch page to a full website with its own scroll film. Open a service for timelines and prices.',
      primary: { label: 'Start a project', href: '#contact' },
      secondary: { label: 'See the process', href: '#process' }
    }
  }
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--background:#fbfbf8] [--border:rgb(17_17_17/0.1)] [--card-foreground:#111111] [--card:#fbfbf8] [--foreground:#111111] [--muted-foreground:#77776f] [--noor-accent-ink:#e8611f] [--noor-blue:#2f5bea] [--noor-dot:#3a3a36] [--noor-green:#1f5f3d] [--noor-live:#2e9e55] [--noor-on-green:#eef6e9] [--noor-photo:#e2e1dc] [--noor-soft:#3d3d3a] [--primary-foreground:#ffffff] [--primary:#ff6b00] [--ring:#e8611f] dark:[color-scheme:dark] dark:[--background:#141412] dark:[--border:rgb(242_241_236/0.12)] dark:[--card-foreground:#f2f1ec] dark:[--card:#141412] dark:[--foreground:#f2f1ec] dark:[--muted-foreground:#96958d] dark:[--noor-accent-ink:#ff8f45] dark:[--noor-blue:#3f68f2] dark:[--noor-dot:#9a998f] dark:[--noor-green:#2a7a4f] dark:[--noor-live:#45c270] dark:[--noor-photo:#23231f] dark:[--noor-soft:#cfcec7] dark:[--primary:#ff7a1a] dark:[--ring:#ff8f45]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
