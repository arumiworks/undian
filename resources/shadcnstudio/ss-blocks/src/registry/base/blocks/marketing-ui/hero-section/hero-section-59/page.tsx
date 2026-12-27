import HeroSection from '@/components/shadcn-studio/blocks/hero-section-59/hero-section-59'
import type { HeroContentType } from '@/components/shadcn-studio/blocks/hero-section-59/hero-section-59'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-59/header'

const navigation: NavigationType = {
  brand: 'Emberwall',
  links: [
    { label: 'Product', href: '#' },
    { label: 'How it works', href: '#' },
    { label: 'Pricing', href: '#' },
    { label: 'Customers', href: '#' },
    { label: 'Help', href: '#' }
  ],
  action: { label: 'Get started', href: '#' }
}

const content: HeroContentType = {
  eyebrow: 'Always-on protection',
  headline: ['See the attack', 'before it lands.'],
  subtext:
    'Emberwall watches every laptop, phone and account your team uses, day and night. When something harmful heads your way, it is stopped before it can touch your work.',
  primary: { label: 'Get started', href: '#' },
  secondary: { label: 'See how it works', href: '#' },
  updated: 'Oct 23, 2026',
  splashStatus: 'Threat stopped'
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground w-full [color-scheme:dark] [--background:#060304] [--border:rgb(243_237_231/0.1)] [--card:#110c0d] [--ew-action:#d41f00] [--ew-amber:#fbac2d] [--ew-ember:#bb3414] [--ew-grey:#8b817b] [--foreground:#f3ede7] [--muted-foreground:#c5bbb4] [--primary-foreground:#ffffff] [--primary:#ee2301] [--ring:#ee2301]'>
      <HeroSection navigation={navigation} content={content} />
    </div>
  )
}

export default HeroSectionPage
