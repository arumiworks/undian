import Header from '@/components/shadcn-studio/blocks/hero-section-54/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-54/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-54/hero-section-54'
import IntroGate from '@/components/shadcn-studio/blocks/hero-section-54/intro'

const navigation: NavigationType = {
  brand: { name: 'Uproar', href: '#' },
  links: ['Work', 'Services', 'Studio', 'Thinking'],
  action: 'Start a Project'
}

const HeroSectionPage = () => {
  return (
    <div
      data-up-root
      className='bg-background text-foreground min-h-dvh w-full font-[family-name:"Archivo","Uproar_Fallback",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:light] [--background:#f5f4ef] [--border:#e2dfd7] [--card:#ffffff] [--foreground:#0a0a0a] [--muted-foreground:#4f4d48] [--primary-foreground:#ffffff] [--primary:#fb0000] [--ring:#fb0000] [--up-inset:20px] [text-rendering:auto] sm:[--up-inset:32px] lg:[--up-inset:clamp(56px,9vw,180px)]'
    >
      <IntroGate brandName={navigation.brand.name}>
        <Header navigation={navigation} />
        <HeroSection />
      </IntroGate>
    </div>
  )
}

export default HeroSectionPage
