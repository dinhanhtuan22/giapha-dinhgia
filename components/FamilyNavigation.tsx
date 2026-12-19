'use client'

import { BookOpen, CalendarDays, GitMerge, House, Images, Network, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

import { useI18n } from '@/lib/i18n/useI18n'
import { parseViewMode } from '@/utils/viewMode'

export default function FamilyNavigation() {
  const path = usePathname()
  const params = useSearchParams()
  const { t, locale } = useI18n()
  const vi = locale === 'vi'
  const members = '/dashboard/members'
  const view = parseViewMode(params.get('view'))
  const onMap = path === members && view !== 'list'
  const linkTo = (mode: 'tree' | 'list') => {
    const target = new URLSearchParams({ view: mode })
    if (path === members) {
      const root = params.get('rootId')
      if (root) target.set('rootId', root)
      if (params.get('avatar') === 'hide') target.set('avatar', 'hide')
    }
    return members + '?' + target
  }
  const items = [
    { icon: House, label: vi ? 'Nhà' : 'Home', href: '/dashboard' },
    { icon: Network, label: vi ? 'Cây' : 'Tree', href: linkTo('tree'), current: onMap },
    { icon: Users, label: vi ? 'Danh sách' : 'List', href: linkTo('list'), current: path.startsWith(members) && !onMap },
    { icon: CalendarDays, label: vi ? 'Lịch' : 'Events', href: '/dashboard/events' },
    { icon: GitMerge, label: vi ? 'Vai vế' : 'Kinship', href: '/dashboard/kinship' },
    { icon: Images, label: t('galleryTitle'), href: '/dashboard/gallery', desktop: true },
    { icon: BookOpen, label: t('lineageBookTitle'), href: '/dashboard/lineage/book', desktop: true }
  ]
  return (
    <nav aria-label={vi ? 'Điều hướng chính' : 'Main navigation'} className='family-nav print:hidden'>
      {items.map(({ icon: Icon, label, href, current, desktop }) => {
        const active = current ?? path === href
        return (
          <Link key={href} href={href} prefetch={false}
            aria-current={active ? 'page' : undefined}
            className={`${desktop ? 'hidden xl:flex' : 'flex'} min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center text-sm font-medium xl:flex-row xl:justify-start xl:gap-3 xl:px-4 xl:py-3 xl:text-left ${active ? 'bg-amber-50 text-amber-900' : 'text-secondary hover:bg-neutral'}`}>
            <Icon className='size-5 shrink-0' aria-hidden='true' />
            <span className='leading-tight'>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
