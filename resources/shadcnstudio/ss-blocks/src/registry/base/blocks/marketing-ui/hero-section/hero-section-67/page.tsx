import HeroSection from '@/components/shadcn-studio/blocks/hero-section-67/hero-section-67'

const navigationData = {
  brand: 'Cereon',
  links: [
    { label: 'Technology', href: '#technology' },
    { label: 'Products', href: '#products' },
    { label: 'Solutions', href: '#solutions' },
    { label: 'Research', href: '#research' },
    { label: 'Company', href: '#company' }
  ],
  signIn: { label: 'Sign in', href: '#sign-in' },
  action: { label: 'Get in touch', href: '#contact' }
}

const heroData = {
  label: 'Cereon — engineering the compute core of intelligent systems',
  eyebrow: 'Semiconductor for a smarter tomorrow',
  title: { first: 'Engineering the compute core', second: 'of ', accent: 'intelligent systems.' },
  description: {
    first: 'High-performance silicon engineered for AI acceleration,',
    second: 'advanced compute and the next generation of intelligent systems.'
  },
  primary: { label: 'Explore Our Technology', href: '#technology' }
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground w-full font-["Geist",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:dark] [--background:#07080a] [--card:#0e0f12] [--crn-button-hover:#f5f0e7] [--crn-champagne:#d9c29b] [--crn-ink-soft:#bcb9b2] [--foreground:#edebe6] [--muted-foreground:#8f8d88] [--primary-foreground:#0b0c0e] [--primary:#ece6db] [--ring:#d9c29b]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
