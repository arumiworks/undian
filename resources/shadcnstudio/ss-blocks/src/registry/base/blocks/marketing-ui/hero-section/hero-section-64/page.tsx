import HeroSection from '@/components/shadcn-studio/blocks/hero-section-64/hero-section-64'

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground w-full [color-scheme:light] [--background:#ffffff] [--foreground:#111111] [--mr-accent-soft:#fff0eb] [--mr-grey:#9a9a9a] [--mr-grid:rgb(17_17_17/0.06)] [--mr-line:rgb(17_17_17/0.09)] [--mr-mist:#f3f3f2] [--muted-foreground:#5f5f5f] [--primary-foreground:#ffffff] [--primary:#ff4d2e] [--ring:#ff4d2e] dark:[color-scheme:dark] dark:[--background:#0e0e0d] dark:[--foreground:#f3f3f1] dark:[--mr-accent-soft:rgb(255_77_46/0.16)] dark:[--mr-grey:#6f6f6b] dark:[--mr-grid:rgb(255_255_255/0.05)] dark:[--mr-line:rgb(255_255_255/0.1)] dark:[--mr-mist:#1a1a19] dark:[--muted-foreground:#a3a3a0]'>
      <HeroSection />
    </div>
  )
}

export default HeroSectionPage
