import HeroSection from '@/components/shadcn-studio/blocks/hero-section-58/hero-section-58'
import type { HeroContentType } from '@/components/shadcn-studio/blocks/hero-section-58/hero-section-58'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-58/header'

const navigation: NavigationType = {
  brand: 'Orrery',
  links: [
    { label: 'Work', href: '#work' },
    { label: 'Services', href: '#services' },
    { label: 'Studio', href: '#studio' },
    { label: 'Journal', href: '#journal' }
  ],
  action: { label: 'Start a project', href: '#contact' },
  city: 'Lisbon',
  timeZone: 'Europe/Lisbon'
}

const content: HeroContentType = {
  eyebrow: { lead: 'Independent', rest: 'design studio', meta: 'Est. 2014 · Lisbon & remote' },
  lines: ['Brands with', 'real gravity.'],
  subtext:
    'Orrery is a small studio for ambitious teams. Hero sections, brands and products that pull people in and keep them in orbit.',
  primary: { label: 'Book a free call', href: '#contact' },
  secondary: { label: 'Browse sections', href: '#work' },
  booking: {
    title: 'Booking spring projects',
    note: 'A real person replies within a day',
    action: { label: 'Pick a time', href: '#contact' }
  },
  workLabel: 'Facing you',
  services: ['Brand identity', 'Product design', 'Hero sections', 'Motion & 3D'],
  library: { label: 'The library', title: 'hero sections in orbit', action: 'Browse them all', href: '#work' },
  hint: 'Drag to spin · click a section'
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground w-full [--background:#f5f4f0] [--border:rgb(17_17_20/0.1)] [--card:#ffffff] [--foreground:#111114] [--muted-foreground:#50515a] [--or-grey:#8a8b93] [--primary-foreground:#ffffff] [--primary:#3d5afe] [--ring:#3d5afe]'>
      <HeroSection navigation={navigation} content={content} />
    </div>
  )
}

export default HeroSectionPage
