'use client'

import { ArrowRight, CalendarDays, GitMerge, Network } from 'lucide-react'
import Link from 'next/link'

import { useI18n } from '@/lib/i18n/useI18n'

export default function LandingHero({ siteName }: { siteName: string }) {
  const { t, locale } = useI18n()
  const vi = locale === 'vi'
  const features = [
    { icon: Network, title: vi ? 'Cây gia phả' : 'Family tree',
      text: vi ? 'Tìm người thân và lần theo từng nhánh từ ông bà đến con cháu.' : 'Find a relative and follow their branch through the generations.' },
    { icon: GitMerge, title: vi ? 'Cách xưng hô' : 'Kinship',
      text: vi ? 'Chọn hai người để biết vai vế và cách gọi nhau trong gia đình.' : 'Select two relatives to see their relationship and terms of address.' },
    { icon: CalendarDays, title: vi ? 'Lịch gia đình' : 'Family calendar',
      text: vi ? 'Xem ngày giỗ, sinh nhật và những dịp sum họp sắp tới.' : 'Check upcoming anniversaries, birthdays and family gatherings.' }
  ]
  return (
    <div className='w-full max-w-5xl text-center'>
      <div className='mx-auto flex max-w-3xl flex-col items-center gap-4'>
        <div className='flex items-center gap-3 text-amber-700' aria-hidden='true'>
          <span className='h-px w-12 bg-amber-300' />
          <Network className='size-6' />
          <span className='h-px w-12 bg-amber-300' />
        </div>
        <h1 className='text-balance font-serif text-4xl leading-tight font-semibold break-words text-primary sm:text-5xl lg:text-6xl'>
          {siteName}
        </h1>
        <p className='text-balance text-sm leading-relaxed text-secondary'>
          {vi ? 'Gìn giữ cội nguồn, kết nối các thế hệ.' : 'Preserving our roots and connecting generations.'}
        </p>
        <Link href='/login' className='btn-primary mt-2 min-w-48'>
          {t('login')} <ArrowRight aria-hidden='true' className='size-4' />
        </Link>
      </div>
      <div className='mt-8 grid gap-3 text-left lg:mt-12 lg:grid-cols-3 lg:gap-6'>
        {features.map(({ icon: Icon, title, text }) => (
          <section key={title} className='flex items-start gap-4 rounded-3xl border border-border bg-white/70 p-4 lg:flex-col lg:p-6'>
            <span className='grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800'>
              <Icon aria-hidden='true' className='size-5' />
            </span>
            <div>
              <h2 className='font-serif text-xl font-semibold text-primary'>{title}</h2>
              <p className='mt-1 text-sm leading-relaxed text-secondary'>{text}</p>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
