import Image from 'next/image'
import Link from 'next/link'

import config from '@/app/config'
import GlobalMemberSearch from '@/components/GlobalMemberSearch'
import HeaderMenu from '@/components/HeaderMenu'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export default function DashboardHeader() {
  return (
    <header className='sticky top-0 z-30 border-b border-border bg-surface/80 backdrop-blur-xl transition-colors duration-200 print:hidden'>
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8'>
        <div className='flex min-w-0 items-center'>
          <Link
            href='/dashboard'
            className='group flex min-w-0 items-center gap-2 sm:gap-3'>
            <div className='relative size-10 shrink-0 overflow-hidden rounded-xl transition-colors'>
              <Image
                src='/icon.png'
                alt=''
                fill
                className='object-contain'
                sizes='40px'
              />
            </div>
            <span className='truncate font-serif text-xl font-semibold text-stone-800 transition-colors group-hover:text-amber-700 sm:text-2xl'>
              {config.siteName}
            </span>
          </Link>
        </div>
        <div className='flex shrink-0 items-center gap-1 sm:gap-3'>
          <GlobalMemberSearch />
          <div className='hidden md:block'><LanguageSwitcher /></div>
          <HeaderMenu />
        </div>
      </div>
    </header>
  )
}
