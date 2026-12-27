import HeroSection from '@/components/shadcn-studio/blocks/hero-section-75/hero-section-75'

const navigationData = {
  brand: 'Solace',
  links: [
    { label: 'Classes', href: '#classes', menu: 'classes' as const },
    { label: 'Teachers', href: '#teachers' },
    { label: 'Retreats', href: '#retreats', menu: 'retreats' as const },
    { label: 'Journal', href: '#journal' }
  ],
  signIn: { label: 'Sign in', href: '#sign-in' },
  action: { label: 'Book a class', href: '#book' },
  firstClass: {
    eyebrow: 'New here?',
    title: 'Your first class is on us',
    detail: 'Any class, any teacher. Bring nothing but yourself, we have mats.',
    cta: 'Book a free class',
    href: '#book'
  },
  retreats: [
    { place: 'Tulum, Mexico', dates: 'Mar 12–18', detail: 'Jungle shala, cenote swims', href: '#retreat-tulum' },
    { place: 'Ubud, Bali', dates: 'Jun 2–9', detail: 'Rice-field sunrise practice', href: '#retreat-bali' },
    { place: 'Algarve, Portugal', dates: 'Sep 21–27', detail: 'Cliffside flow, slow dinners', href: '#retreat-algarve' }
  ],
  allRetreats: { label: 'See all retreats', href: '#retreats' }
}

const heroData = {
  eyebrow: 'Yoga & breathwork studio',
  headlineTop: 'Move slower.',
  headlineLead: 'Breathe',
  headlineWords: ['deeper.', 'clearer.', 'easier.', 'softer.', 'freely.'],
  headlineCycleMs: 2400,
  subtext: 'Small classes, patient teachers and a practice that fits real life, on the mat, outdoors or one to one.',
  primary: { label: 'Start a free class', href: '#book' },
  secondary: { label: 'Follow us on Instagram', href: '#instagram' },
  stats: [
    { value: '40+', label: 'Weekly classes' },
    { value: '15+', label: 'Teachers & guides' },
    { value: '1:1', label: 'Private coaching' },
    { value: '6am', label: 'First class daily' }
  ],
  ribbon: ['Vinyasa flow', 'Aerial', 'Yin', 'Partner', 'Meditation', 'Hatha', 'Restorative', 'Power']
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--accent:#eef5fb] [--background:#ffffff] [--border:#e1e8ee] [--card-foreground:#1b2a37] [--card:#ffffff] [--foreground:#1b2a37] [--muted-foreground:#5b6b79] [--muted:#e6f0f7] [--primary-foreground:#ffffff] [--primary:#2f72a6] [--ring:#5ea3d6] [--solace-clay-deep:#2f72a6] [--solace-highlight:rgb(255_255_255/0.6)] [--solace-quiet:#8d979c] dark:[color-scheme:dark] dark:[--accent:#1d2a35] dark:[--background:#0f1820] dark:[--border:#26343f] dark:[--card-foreground:#eef4f8] dark:[--card:#17222c] dark:[--foreground:#eef4f8] dark:[--muted-foreground:#a5b4c0] dark:[--muted:#1d2c38] dark:[--primary:#8cc4ec] dark:[--ring:#7cb8e3] dark:[--solace-clay-deep:#3a7db1] dark:[--solace-highlight:rgb(255_255_255/0.08)]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
