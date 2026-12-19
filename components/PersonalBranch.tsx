'use client'

import { GitMerge, MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'

import { useUser } from '@/components/UserProvider'
import { useI18n } from '@/lib/i18n/useI18n'
import type { Person } from '@/types'
import { treeViewHref } from '@/utils/viewMode'

const change = 'dinhgia-branch-change'
function subscribe(refresh: () => void) {
  window.addEventListener(change, refresh)
  window.addEventListener('storage', refresh)
  return () => {
    window.removeEventListener(change, refresh)
    window.removeEventListener('storage', refresh)
  }
}

function useBookmarks() {
  const { user } = useUser()
  const [failed, setFailed] = useState(false)
  const key = 'dinhgia-bookmarks-' + user?.id
  const raw = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key) || '' } catch { return null }
  }, () => '')
  // Save IDs only, scoped to this browser and account. Never infer permissions.
  const [self, ...pins] = (raw || '').split('|')
  function save(me: string, ids: string[]) {
    if (!user) return
    try {
      localStorage.setItem(key, [me, ...ids].join('|'))
      setFailed(false)
      window.dispatchEvent(new Event(change))
    } catch { setFailed(true) }
  }
  return { self, pins, save, failed, available: !!user && raw !== null }
}

export function PersonalActions({ person }: { person: Person }) {
  const { self, pins, save, failed, available } = useBookmarks()
  const { locale } = useI18n()
  const vi = locale === 'vi'
  const mine = self === person.id
  const pinned = pins.includes(person.id)
  const params = new URLSearchParams({ p2: person.id, p1: mine ? '' : self })
  return (
    <div className='flex flex-wrap items-center gap-2 border-b border-border px-4 pt-20 pb-3 sm:px-8'>
      {available && (
        <>
          <button type='button' aria-pressed={mine} className='btn-outline min-h-11 py-2!'
            onClick={() => save(mine ? '' : person.id, pins)}>
            <MapPin aria-hidden='true' className={mine ? 'size-4 text-amber-700' : 'size-4'} />
            {mine ? (vi ? 'Bỏ đánh dấu tôi' : 'Unmark me') : (vi ? 'Đây là tôi' : 'This is me')}
          </button>
          <button type='button' aria-pressed={pinned} className='btn-outline min-h-11 py-2!'
            onClick={() => save(self, pinned ? pins.filter(id => id !== person.id) : [person.id, ...pins])}>
            <Star aria-hidden='true' className={pinned ? 'size-4 fill-amber-300 text-amber-700' : 'size-4'} />
            {pinned ? (vi ? 'Bỏ ghim' : 'Unpin') : (vi ? 'Ghim' : 'Pin')}
          </button>
        </>
      )}
      {!mine && (
        <Link className='btn-outline min-h-11 py-2!' prefetch={false} href={`/dashboard/kinship?${params}`}>
          <GitMerge aria-hidden='true' className='size-4' />
          {self ? (vi ? 'Quan hệ với tôi' : 'Relation to me') : (vi ? 'Tra vai vế' : 'Check kinship')}
        </Link>
      )}
      {failed && <p role='alert' className='text-sm text-error'>{vi ? 'Không lưu được trên trình duyệt này.' : 'Could not save in this browser.'}</p>}
      {available && <p className='w-full text-sm text-secondary'>{vi ? 'Dấu ghim và lựa chọn “Đây là tôi” chỉ lưu trên trình duyệt này.' : 'Your pins and identity selection stay in this browser.'}</p>}
    </div>
  )
}

export function SavedBranches({ people }: { people: Map<string, Person> }) {
  const { self, pins } = useBookmarks()
  const { locale } = useI18n()
  const vi = locale === 'vi'
  const ids = [...new Set([self, ...pins])].filter(id => people.has(id))
  if (!ids.length) return null
  return (
    <div className='flex max-w-full gap-2 overflow-x-auto px-3 py-1'>
      {ids.map(id => {
        const person = people.get(id)!
        return (
          <Link key={id} href={treeViewHref(id)} prefetch={false}
            className='flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm text-secondary hover:bg-amber-50'>
            {id === self ? <MapPin aria-hidden='true' className='size-4' /> : <Star aria-hidden='true' className='size-4 text-amber-700' />}
            {id === self ? (vi ? 'Nhánh của tôi' : 'My branch') : person.full_name}
            {id !== self && person.birth_year ? ' (' + person.birth_year + ')' : ''}
          </Link>
        )
      })}
    </div>
  )
}
