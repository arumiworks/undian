import HeroSection from '@/components/shadcn-studio/blocks/hero-section-72/hero-section-72'

const navigationData = {
  brand: { label: 'Lintel', href: '#' },
  links: [
    { label: 'Buy', href: '#buy' },
    { label: 'Rent', href: '#rent' },
    { label: 'Sell', href: '#sell' },
    { label: 'New builds', href: '#new-builds' },
    { label: 'Agents', href: '#agents' }
  ],
  activeLink: 'Buy',
  signIn: { label: 'Sign in', href: '#sign-in' },
  action: { label: 'List a property', href: '#list' }
}

const heroData = {
  eyebrow: 'Homes for sale & rent',

  // The open room's photo sits between the two halves of the second line
  headline: { first: 'See the life inside', before: 'every', after: 'floor plan.' },
  description:
    'Tour each home room by room — real photography laid over true measurements, so you know how it lives before you book a viewing.',
  search: {
    action: '#listings',
    modes: [
      { id: 'buy' as const, label: 'Buy', button: 'Search homes', placeholder: 'City, area or ZIP' },
      { id: 'rent' as const, label: 'Rent', button: 'Search rentals', placeholder: 'City, area or ZIP' },
      { id: 'sell' as const, label: 'Sell', button: 'Get a valuation', placeholder: 'Your property address' }
    ]
  },
  stats: [
    { value: '10k+', label: 'Verified listings' },
    { value: '40+', label: 'Cities covered' },
    { value: '4.9', label: 'Buyer rating', isStarred: true }
  ]
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--background:#f3f1ec] [--border:rgb(24_32_28/0.13)] [--card-foreground:#18201c] [--card:#fbfaf6] [--foreground:#18201c] [--lintel-grid:rgb(24_32_28/0.055)] [--lintel-panel:#e6e3da] [--lintel-shadow:rgb(40_46_38/0.16)] [--muted-foreground:#5a615b] [--primary-foreground:#ffffff] [--primary:#245c45] [--ring:#245c45] dark:[color-scheme:dark] dark:[--background:#101311] dark:[--border:rgb(236_235_229/0.12)] dark:[--card-foreground:#ecebe5] dark:[--card:#1e2321] dark:[--foreground:#ecebe5] dark:[--lintel-grid:rgb(236_235_229/0.05)] dark:[--lintel-panel:#161a18] dark:[--lintel-shadow:rgb(0_0_0/0.5)] dark:[--muted-foreground:#9aa19b] dark:[--primary-foreground:#0e1a14] dark:[--primary:#7cc4a0] dark:[--ring:#7cc4a0]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
