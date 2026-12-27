import HeroSection from '@/components/shadcn-studio/blocks/hero-section-77/hero-section-77'

const navigationData = {
  brand: 'Paylark',
  links: [
    { label: 'Product', href: '#product' },
    { label: 'Countries', href: '#countries' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Customers', href: '#customers' }
  ],
  signIn: { label: 'Sign in', href: '#sign-in' },
  action: { label: 'Start free', href: '#start' }
}

const heroData = {
  label: 'Paylark payroll',
  firstLine: ['Everyone', 'gets', 'paid.'] as [string, string, string],
  secondLine: 'Everywhere',
  promises: ['on time.', 'at once.', 'in sync.'],
  promiseMs: 2600,
  subtext: 'Paylark works out tax, currency and payslips for your whole team, then pays them in one run.',
  primary: { label: 'Run payroll' },
  secondary: { label: 'See pricing', href: '#pricing' }
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--background:#f8f9ff] [--border:#dbe3ee] [--card-foreground:#14213d] [--card:#ffffff] [--foreground:#14213d] [--muted-foreground:#46546f] [--muted:#eef2f8] [--pd-border:#cdd5f3] [--pd-busy-soft:#fdeecf] [--pd-busy:#8a5200] [--pd-canvas:#f4f6fa] [--pd-chart:#c9d4e6] [--pd-glow:rgb(212_55_31/0.42)] [--pd-good-soft:#def3e7] [--pd-good:#116b41] [--pd-halo:rgb(255_255_255/0.5)] [--pd-rim:#ffffff] [--pd-shell:rgb(255_255_255/0.58)] [--pd-slip-blank:#e3e8f1] [--pd-slip-ink:#14213d] [--pd-slip-rule:#c5d0e2] [--pd-slip-soft:#56637d] [--pd-slip:#ffffff] [--pd-wall-opacity:0.2] [--primary-foreground:#ffffff] [--primary:#d4371f] [--ring:#d4371f] dark:[color-scheme:dark] dark:[--background:#0b1020] dark:[--border:#33415f] dark:[--card-foreground:#f3f1ea] dark:[--card:#131c35] dark:[--foreground:#f3f1ea] dark:[--muted-foreground:#b4bfd6] dark:[--muted:#283a63] dark:[--pd-border:#3a4673] dark:[--pd-busy-soft:#47371a] dark:[--pd-busy:#ffcf7a] dark:[--pd-canvas:#162240] dark:[--pd-chart:#41527c] dark:[--pd-glow:rgb(255_107_78/0.45)] dark:[--pd-good-soft:#17402f] dark:[--pd-good:#7fe0ac] dark:[--pd-halo:rgb(120_140_255/0.1)] dark:[--pd-rim:rgb(255_255_255/0.16)] dark:[--pd-shell:rgb(14_21_42/0.62)] dark:[--pd-slip-blank:#2f3c62] dark:[--pd-slip-ink:#f3f1ea] dark:[--pd-slip-rule:#3d4b74] dark:[--pd-slip-soft:#aeb9d2] dark:[--pd-slip:#1f2b4d] dark:[--pd-wall-opacity:0.1] dark:[--primary:#ff6b4e] dark:[--ring:#ff6b4e]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
