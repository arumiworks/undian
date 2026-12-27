import HeroSection from '@/components/shadcn-studio/blocks/hero-section-73/hero-section-73'

const navigationData = {
  brand: 'BillForge',
  homeLabel: 'BillForge home',
  links: [
    { label: 'Features', href: '#features' },
    { label: 'Use cases', href: '#use-cases' },
    { label: 'Pricing', href: '#pricing' }
  ],
  action: { label: 'Get started', href: '#get-started' }
}

const heroData = {
  headline: { lead: 'Every sale.', main: 'Beautifully', accent: 'billed.' },
  description: 'Turn every order into a polished invoice with a pay link, ready to send in seconds.',
  action: { label: 'Start for free', href: '#get-started' }
}

// The design is dark in both themes, so one palette is pinned here
const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:dark] [--background:#0c0e0c] [--billforge-lime-text:#c9ef8c] [--billforge-paper-grey:#77756c] [--billforge-paper-ink:#1b1c18] [--billforge-paper-lime:#e1f0c4] [--billforge-paper:#f2f0ea] [--border:rgb(255_255_255/0.12)] [--card-foreground:#f3f4f0] [--card:#111311] [--foreground:#f3f4f0] [--muted-foreground:#a3a79f] [--primary-foreground:#11140d] [--primary:#d5f5a0] [--ring:#d5f5a0]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
