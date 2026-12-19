'use client'

import { m } from 'framer-motion'
import { Circle, List, ListTree, Network } from 'lucide-react'

import { useMemberListView } from '@/context/useMemberListView'
import { useI18n } from '@/lib/i18n/useI18n'
import { toggleButtonProps } from '@/utils/a11y'
import type { ViewMode } from '@/utils/viewMode'

export default function ViewToggle() {
  const { t, locale } = useI18n()
  const { view: currentView, setView } = useMemberListView()

  const tabs = [
    {
      id: 'list',
      label: t('viewList'),
      icon: <List className='size-5 sm:size-4' />
    },
    {
      id: 'tree',
      label: t('viewTree'),
      icon: <Network className='size-5 sm:size-4' />
    },
    {
      id: 'mindmap',
      label: locale === 'vi' ? 'Sơ đồ nhánh' : t('viewMindmap'),
      icon: <ListTree className='size-5 sm:size-4' />
    },
    {
      id: 'bubble',
      label: t('viewBubble'),
      icon: <Circle className='size-5 sm:size-4' />
    }
  ] as const

  return (
    <div className='view-switch relative z-10 mx-auto my-2 grid w-full max-w-2xl shrink-0 grid-cols-4 gap-1 px-2'>
      {tabs.map((tab) => {
        const isActive = currentView === tab.id
        return (
          <button
            key={tab.id}
            type='button'
            {...toggleButtonProps(tab.label, isActive)}
            onClick={() => setView(tab.id as ViewMode)}
            className={`relative z-10 flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-sm leading-tight font-medium transition-colors sm:flex-row sm:gap-2 ${
              isActive
                ? 'text-stone-900'
                : 'text-stone-500 hover:text-stone-800'
            }`}>
            {isActive && (
              <m.div
                layoutId='activeTab'
                className='absolute inset-0 z-[-1] rounded-xl border border-amber-200 bg-amber-50'
                transition={{ type: 'spring', stiffness: 450, damping: 30 }}
              />
            )}
            <span
              aria-hidden='true'
              className={`transition-colors duration-300 ${isActive ? 'text-amber-700' : 'text-stone-600'}`}>
              {tab.icon}
            </span>
            <span className='break-words'>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
