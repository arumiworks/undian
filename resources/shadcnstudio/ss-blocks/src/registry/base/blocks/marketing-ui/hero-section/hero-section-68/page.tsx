import HeroSection from '@/components/shadcn-studio/blocks/hero-section-68/hero-section-68'

const navigationData = {
  brand: { name: 'Arcline', href: '#' },
  links: [
    { label: 'Home', href: '#' },
    { label: 'Platform', href: '#' },
    { label: 'Payments', href: '#' },
    { label: 'Cards', href: '#' },
    { label: 'Company', href: '#' }
  ],
  current: 'Home',
  signIn: { label: 'Sign in', href: '#' },
  action: { label: 'Open Account', href: '#' }
}

const heroData = {
  eyebrow: 'Financial infrastructure',
  title: { first: 'Move money at', lead: 'the', highlight: 'speed of your business.' },
  description:
    'Manage accounts, automate payments, issue cards and monitor every transaction from one secure financial platform.',
  primary: { label: 'Explore Platform', href: '#' },
  secondary: { label: 'See how it works', href: '#' }
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground selection:bg-primary selection:text-primary-foreground w-full font-["Inter_Tight",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:dark] [--arc-hot:#ff6a3d] [--arc-panel:#0a0807] [--background:#070605] [--card-foreground:#f7f2ea] [--card:#16120e] [--foreground:#f7f2ea] [--muted-foreground:#a69c8f] [--primary-foreground:#1c1206] [--primary:#ffb547] [--ring:#ffb547]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
