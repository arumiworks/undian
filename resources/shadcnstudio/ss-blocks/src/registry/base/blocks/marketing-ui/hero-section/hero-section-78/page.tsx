import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-78/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-78/hero-section-78'

const navigationData: NavigationType = {
  brand: { name: 'CloudRail', lead: 'Cloud', accent: 'Rail' },
  links: [
    {
      label: 'Services',
      href: '#services',
      menu: {
        items: [
          { id: 'cluster', label: 'GPU Cluster', detail: 'H100 and A100 nodes, 1 to 512 GPUs', href: '#gpu-cluster' },
          {
            id: 'training',
            label: 'Model Training',
            detail: 'Managed fine-tuning with checkpoints',
            href: '#training'
          },
          { id: 'storage', label: 'Secure Storage', detail: 'Encrypted volumes beside your GPUs', href: '#storage' },
          { id: 'api', label: 'API Access', detail: 'Launch and scale jobs from code', href: '#api' }
        ],
        feature: {
          eyebrow: 'New',
          title: 'H200 clusters',
          body: 'Reserve 8 to 512 H200s with 141 GB of memory each, from $2.49 per GPU-hour.',
          cta: { label: 'Reserve now', href: '#h200' }
        },
        footer: { note: 'Billed by the second, no minimums', label: 'All services', href: '#services' }
      }
    },
    {
      label: 'Use cases',
      href: '#use-cases',
      menu: {
        items: [
          {
            id: 'fine-tuning',
            label: 'LLM fine-tuning',
            detail: 'Adapt open models to your data',
            href: '#fine-tuning'
          },
          {
            id: 'inference',
            label: 'Inference at scale',
            detail: 'Serve models on autoscaling GPUs',
            href: '#inference'
          },
          { id: 'media', label: 'Generative media', detail: 'Render images, video and audio', href: '#media' },
          {
            id: 'research',
            label: 'Research and batch',
            detail: 'Run experiments, pay by the second',
            href: '#research'
          }
        ],
        feature: {
          eyebrow: 'Customer story',
          title: 'Fine-tuning for 62% less',
          body: 'How a 12-person AI team moved its training runs to CloudRail and cut its GPU bill.',
          cta: { label: 'Read the story', href: '#story' }
        },
        footer: { note: 'Templates for every workload', label: 'All use cases', href: '#use-cases' }
      }
    },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Docs', href: '#docs' }
  ],
  signIn: { label: 'Log in', href: '#log-in' },
  action: { label: 'Sign up', href: '#sign-up' }
}

const heroData = {
  eyebrow: 'GPU cloud for AI teams',
  headline: ['Rent GPUs', 'by the second'],
  body: 'Powerful GPU servers in the cloud for training, fine-tuning and running AI models. Launch one in seconds, scale to a full cluster, and stop paying the moment your job ends.',
  primary: { label: 'Rent a GPU', href: '#rent' },
  secondary: { label: 'See GPU pricing', href: '#pricing' },
  servicesLabel: 'What CloudRail runs'
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--accent:#eef3ff] [--background:#f3f4f6] [--border:rgb(13_18_32/0.09)] [--card-foreground:#0d1220] [--card:#ffffff] [--cr-accent-deep:#1d4ed8] [--cr-green:#16a34a] [--cr-grey:#8890a2] [--cr-panel:#f3f4f7] [--foreground:#0d1220] [--muted-foreground:#4b5468] [--muted:#f4f5f8] [--primary-foreground:#ffffff] [--primary:#2563eb] [--ring:#2563eb] dark:[color-scheme:dark] dark:[--accent:rgb(79_125_255/0.16)] dark:[--background:#0d1220] dark:[--border:rgb(255_255_255/0.1)] dark:[--card-foreground:#eef2fb] dark:[--card:#171e30] dark:[--cr-accent-deep:#3a68f0] dark:[--cr-grey:#7c869d] dark:[--cr-panel:#0f1524] dark:[--foreground:#eef2fb] dark:[--muted-foreground:#a6b0c6] dark:[--muted:#1d2539] dark:[--primary:#4f7dff] dark:[--ring:#4f7dff]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
