import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { BRAND_TYPE, WORDMARK, photoPlacement } from '@/components/shadcn-studio/blocks/hero-section-70/data'
import type { CampaignType, FocusType, FormatId } from '@/components/shadcn-studio/blocks/hero-section-70/data'

type CampaignPhotoProps = {
  campaign: CampaignType
  focus: FocusType
  alt?: string
  isPriority?: boolean
}

export const CampaignPhoto = ({ campaign, focus, alt = '', isPriority = false }: CampaignPhotoProps) => {
  return (
    <img
      src={campaign.photo}
      alt={alt}
      width={campaign.photoWidth}
      height={campaign.photoHeight}
      fetchPriority={isPriority ? 'high' : 'auto'}
      decoding='async'
      draggable={false}
      className='absolute inset-0 size-full max-w-none object-cover select-none'
      style={photoPlacement(focus)}
    />
  )
}

type ArtProps = { campaign: CampaignType }

const BrandAvatar = ({ campaign, className }: ArtProps & { className: string }) => {
  return (
    <span
      className={cn(
        BRAND_TYPE,
        'grid shrink-0 place-items-center rounded-full bg-(--b-primary) leading-none text-(--b-on-primary)',
        className
      )}
    >
      {campaign.wordmark.text.charAt(0)}
    </span>
  )
}

const StoryArt = ({ campaign }: ArtProps) => {
  return (
    <div className='@container relative size-full overflow-hidden bg-(--b-secondary)'>
      <CampaignPhoto campaign={campaign} focus={campaign.focus.story} />
      <div className='absolute inset-x-0 top-0 h-[24%] bg-linear-to-b from-black/45 to-transparent' />
      <div className='absolute inset-x-0 bottom-0 h-[60%] bg-linear-to-t from-(--b-scrim) to-transparent' />

      <div className='absolute inset-x-0 top-0 px-[3.6cqw] pt-[3.4cqw]'>
        <div className='flex gap-[1.4cqw]'>
          <span className='h-[0.9cqw] flex-1 rounded-full bg-white' />
          <span className='h-[0.9cqw] flex-1 overflow-hidden rounded-full bg-white/35'>
            <span className='block h-full w-[45%] rounded-full bg-white' />
          </span>
          <span className='h-[0.9cqw] flex-1 rounded-full bg-white/35' />
        </div>
        <div className='mt-[3cqw] flex items-center gap-[2.2cqw] text-white'>
          <BrandAvatar campaign={campaign} className='size-[8cqw] text-[4cqw]' />
          <span className='text-[4.3cqw] leading-none font-semibold'>{campaign.handle}</span>
          <span className='text-[3.7cqw] leading-none text-white/75'>Sponsored</span>
          <IconPlaceholder
            lucide='EllipsisIcon'
            tabler='IconDots'
            hugeicons='MoreHorizontalIcon'
            phosphor='DotsThreeIcon'
            remixicon='RiMoreLine'
            className='ml-auto size-[5cqw]'
            aria-hidden
          />
        </div>
      </div>

      <div className='absolute inset-x-0 bottom-0 px-[7cqw] pb-[6cqw] text-(--b-on-photo)'>
        <p className='text-[3.7cqw] font-medium tracking-[0.12em] uppercase opacity-85'>{campaign.season}</p>
        <p className={cn(WORDMARK, 'mt-[2.4cqw] [--wm-size:17cqw]')}>{campaign.wordmark.text}</p>
        <p className={cn(BRAND_TYPE, 'mt-[2.4cqw] text-[7cqw] leading-[1.05]')}>{campaign.campaign}</p>
        <p className='mt-[2cqw] text-[3.9cqw] leading-snug opacity-85'>{campaign.copy.tagline}</p>
        <div className='mt-[6cqw] flex flex-col items-center gap-[0.6cqw]'>
          <IconPlaceholder
            lucide='ChevronUpIcon'
            tabler='IconChevronUp'
            hugeicons='ArrowUp01Icon'
            phosphor='CaretUpIcon'
            remixicon='RiArrowUpSLine'
            className='size-[5cqw]'
            aria-hidden
          />
          <span className='grid h-[10cqw] place-items-center rounded-full bg-(--b-primary) px-[8cqw] text-[4.4cqw] font-semibold text-(--b-on-primary)'>
            {campaign.copy.cta}
          </span>
        </div>
      </div>
    </div>
  )
}

const SocialArt = ({ campaign }: ArtProps) => {
  return (
    <div className='@container flex size-full flex-col overflow-hidden bg-white text-[#141414]'>
      <div className='flex h-[13cqw] shrink-0 items-center gap-[2.4cqw] px-[3.6cqw]'>
        <BrandAvatar campaign={campaign} className='size-[7.6cqw] text-[3.8cqw]' />
        <div className='leading-none'>
          <p className='text-[4.1cqw] font-semibold'>{campaign.handle}</p>
          <p className='mt-[1cqw] text-[3.3cqw] text-black/55'>Sponsored</p>
        </div>
        <IconPlaceholder
          lucide='EllipsisIcon'
          tabler='IconDots'
          hugeicons='MoreHorizontalIcon'
          phosphor='DotsThreeIcon'
          remixicon='RiMoreLine'
          className='ml-auto size-[5cqw] text-black/70'
          aria-hidden
        />
      </div>

      <div className='relative aspect-square shrink-0 overflow-hidden'>
        <CampaignPhoto campaign={campaign} focus={campaign.focus.social} />
        <div className='absolute inset-x-0 top-0 h-[30%] bg-linear-to-b from-(--b-scrim) to-transparent opacity-70' />
        <div className='absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-(--b-scrim) to-transparent' />
        <p className={cn(WORDMARK, 'absolute top-[5cqw] left-[5.5cqw] text-(--b-on-photo) [--wm-size:9cqw]')}>
          {campaign.wordmark.text}
        </p>
        <div className='absolute inset-x-[5.5cqw] bottom-[5cqw] text-(--b-on-photo)'>
          <p className={cn(BRAND_TYPE, 'text-[8.4cqw] leading-[1.02]')}>{campaign.campaign}</p>
          <p className='mt-[1.6cqw] text-[3.6cqw] opacity-85'>{campaign.copy.offer}</p>
        </div>
      </div>

      <div className='flex h-[10cqw] shrink-0 items-center justify-between bg-(--b-surface) px-[3.6cqw] text-[3.9cqw] font-semibold text-(--b-on-surface)'>
        {campaign.copy.cta}
        <IconPlaceholder
          lucide='ChevronRightIcon'
          tabler='IconChevronRight'
          hugeicons='ArrowRight01Icon'
          phosphor='CaretRightIcon'
          remixicon='RiArrowRightSLine'
          className='size-[4.6cqw]'
          aria-hidden
        />
      </div>

      <div className='flex shrink-0 items-center gap-[3.4cqw] px-[3.6cqw] pt-[3cqw]'>
        <IconPlaceholder
          lucide='HeartIcon'
          tabler='IconHeart'
          hugeicons='FavouriteIcon'
          phosphor='HeartIcon'
          remixicon='RiHeartLine'
          className='size-[5.2cqw]'
          strokeWidth={1.8}
          aria-hidden
        />
        <IconPlaceholder
          lucide='MessageCircleIcon'
          tabler='IconMessageCircle'
          hugeicons='MessageIcon'
          phosphor='ChatCircleIcon'
          remixicon='RiChat3Line'
          className='size-[5.2cqw]'
          strokeWidth={1.8}
          aria-hidden
        />
        <IconPlaceholder
          lucide='SendIcon'
          tabler='IconSend'
          hugeicons='SentIcon'
          phosphor='PaperPlaneTiltIcon'
          remixicon='RiSendPlaneLine'
          className='size-[5.2cqw]'
          strokeWidth={1.8}
          aria-hidden
        />
        <IconPlaceholder
          lucide='BookmarkIcon'
          tabler='IconBookmark'
          hugeicons='Bookmark02Icon'
          phosphor='BookmarkSimpleIcon'
          remixicon='RiBookmarkLine'
          className='ml-auto size-[5.2cqw]'
          strokeWidth={1.8}
          aria-hidden
        />
      </div>
      <p className='truncate px-[3.6cqw] pt-[2cqw] text-[3.4cqw]'>
        <span className='font-semibold'>{campaign.handle}</span> {campaign.copy.tagline}
      </p>
    </div>
  )
}

const EmailArt = ({ campaign }: ArtProps) => {
  return (
    <div className='@container size-full overflow-hidden bg-white text-[#141414]'>
      <div className='flex size-full flex-col'>
        <div className='flex items-center justify-between px-[4cqw] pt-[3.4cqw] text-[3.4cqw]'>
          <span className='flex items-center font-medium'>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-[4.4cqw]'
              aria-hidden
            />
            Inbox
          </span>
          <span className='flex items-center gap-[3cqw] text-black/60'>
            <IconPlaceholder
              lucide='ArchiveIcon'
              tabler='IconArchive'
              hugeicons='Archive04Icon'
              phosphor='ArchiveIcon'
              remixicon='RiArchiveLine'
              className='size-[4cqw]'
              aria-hidden
            />
            <IconPlaceholder
              lucide='EllipsisIcon'
              tabler='IconDots'
              hugeicons='MoreHorizontalIcon'
              phosphor='DotsThreeIcon'
              remixicon='RiMoreLine'
              className='size-[4cqw]'
              aria-hidden
            />
          </span>
        </div>
        <p className='mt-[3cqw] truncate px-[4cqw] text-[5.2cqw] leading-tight font-semibold tracking-[-0.01em]'>
          {campaign.copy.emailSubject}
        </p>
        <div className='mt-[2.4cqw] flex items-center gap-[2.2cqw] border-b border-black/[0.07] px-[4cqw] pb-[3cqw]'>
          <BrandAvatar campaign={campaign} className='size-[7cqw] text-[3.4cqw]' />
          <div className='leading-tight'>
            <p className='text-[3.4cqw] font-semibold'>{campaign.name}</p>
            <p className='text-[2.9cqw] text-black/50'>to me</p>
          </div>
          <p className='ml-auto text-[2.9cqw] text-black/45'>9:41 AM</p>
        </div>

        <div className='min-h-0 flex-1 overflow-hidden bg-(--b-surface) text-(--b-on-surface)'>
          <p className={cn(WORDMARK, 'py-[3.6cqw] text-center [--wm-size:6.4cqw]')}>{campaign.wordmark.text}</p>
          <div className='relative aspect-video overflow-hidden'>
            <CampaignPhoto campaign={campaign} focus={campaign.focus.email} />
            <div className='absolute inset-x-0 bottom-0 h-[60%] bg-linear-to-t from-(--b-scrim) to-transparent' />
            <p
              className={cn(
                BRAND_TYPE,
                'absolute bottom-[3.4cqw] left-[4.6cqw] text-[6.6cqw] leading-[1] text-(--b-on-photo)'
              )}
            >
              {campaign.campaign}
            </p>
          </div>
          <p className='truncate px-[4.6cqw] pt-[3.4cqw] text-[3.2cqw] leading-[1.45] opacity-75'>
            {campaign.copy.emailBody}
          </p>
          <span className='mx-[4.6cqw] mt-[3cqw] flex h-[8.6cqw] items-center justify-center rounded-full bg-(--b-primary) text-[3.4cqw] font-semibold text-(--b-on-primary)'>
            {campaign.copy.cta}
          </span>
        </div>
      </div>
    </div>
  )
}

const WebArt = ({ campaign }: ArtProps) => {
  return (
    <div className='@container size-full overflow-hidden'>
      <div className='flex size-full flex-col'>
        <div className='relative min-h-0 flex-1 overflow-hidden bg-(--b-surface) text-(--b-on-surface)'>
          <div className='absolute inset-y-0 right-0 w-[64%] overflow-hidden'>
            <CampaignPhoto campaign={campaign} focus={campaign.focus.web} />
          </div>
          <div className='absolute inset-y-0 left-[36%] w-[24%] bg-linear-to-r from-(--b-surface) to-transparent' />
          <div className='absolute inset-x-0 top-0 flex h-[7cqw] items-center gap-[3cqw] px-[3.6cqw]'>
            <p className={cn(WORDMARK, '[--wm-size:3cqw]')}>{campaign.wordmark.text}</p>
            {campaign.copy.links.map(link => (
              <span key={link} className='text-[1.6cqw] opacity-70'>
                {link}
              </span>
            ))}
            <span className='ml-auto grid size-[3.8cqw] place-items-center rounded-full bg-white/90 text-[#141414]'>
              <IconPlaceholder
                lucide='ShoppingBagIcon'
                tabler='IconShoppingBag'
                hugeicons='ShoppingBag03Icon'
                phosphor='ShoppingBagOpenIcon'
                remixicon='RiShoppingBag3Line'
                className='size-[1.9cqw]'
                aria-hidden
              />
            </span>
          </div>
          <div className='absolute top-[54%] left-[3.6cqw] w-[40%] -translate-y-1/2'>
            <p className='text-[1.5cqw] font-medium tracking-[0.14em] uppercase opacity-65'>{campaign.copy.offer}</p>
            <p className={cn(BRAND_TYPE, 'mt-[1.4cqw] text-[5.4cqw] leading-[0.98]')}>{campaign.campaign}</p>
            <p className='mt-[1.4cqw] text-[1.8cqw] leading-snug opacity-75'>{campaign.copy.tagline}</p>
            <div className='mt-[2.6cqw] flex items-center gap-[1.6cqw]'>
              <span className='flex h-[4.4cqw] items-center gap-[0.8cqw] rounded-full bg-(--b-primary) px-[2.4cqw] text-[1.65cqw] font-semibold text-(--b-on-primary)'>
                {campaign.copy.cta}
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-[1.8cqw]'
                  aria-hidden
                />
              </span>
              <span className='flex h-[4.4cqw] items-center rounded-full border border-current/25 px-[2.4cqw] text-[1.65cqw] font-medium'>
                Lookbook
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const MobileArt = ({ campaign }: ArtProps) => {
  return (
    <div className='@container relative size-full overflow-hidden bg-(--b-secondary)'>
      <CampaignPhoto campaign={campaign} focus={campaign.focus.mobile} />
      <div className='absolute inset-x-0 top-0 h-[28%] bg-linear-to-b from-black/45 to-transparent' />
      <div className='absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-(--b-scrim) via-(--b-scrim) to-transparent' />

      <div className='absolute inset-x-[5cqw] top-[4.6cqw] flex items-center gap-[2.2cqw] text-white'>
        <BrandAvatar campaign={campaign} className='size-[7.6cqw] text-[3.8cqw]' />
        <div className='leading-none'>
          <p className='text-[3.9cqw] font-semibold'>{campaign.name}</p>
          <p className='mt-[1cqw] text-[3.1cqw] text-white/75'>Sponsored</p>
        </div>
        <span className='ml-auto rounded-[1.2cqw] bg-white/90 px-[1.8cqw] py-[0.8cqw] text-[2.9cqw] font-semibold text-[#141414]'>
          Ad
        </span>
      </div>

      <div className='absolute inset-x-[5.5cqw] bottom-[5.5cqw] text-(--b-on-photo)'>
        <p className='text-[3.2cqw] font-medium tracking-[0.12em] uppercase opacity-85'>{campaign.copy.offer}</p>
        <p className={cn(BRAND_TYPE, 'mt-[2cqw] text-[10cqw] leading-[0.98]')}>{campaign.copy.mobileHeadline}</p>
        <span className='mt-[4.6cqw] flex h-[11cqw] items-center justify-center gap-[1.4cqw] rounded-full bg-(--b-primary) text-[4.3cqw] font-semibold text-(--b-on-primary)'>
          {campaign.copy.cta}
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            className='size-[4.4cqw]'
            aria-hidden
          />
        </span>
      </div>
    </div>
  )
}

export const AssetArtwork = ({ format, campaign }: { format: FormatId; campaign: CampaignType }) => {
  if (format === 'story') return <StoryArt campaign={campaign} />
  if (format === 'social') return <SocialArt campaign={campaign} />
  if (format === 'email') return <EmailArt campaign={campaign} />
  if (format === 'web') return <WebArt campaign={campaign} />

  return <MobileArt campaign={campaign} />
}
