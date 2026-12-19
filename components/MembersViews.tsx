'use client'

import { CornerUpLeft, Maximize2, Minimize2, TreeDeciduous } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import MemberList from '@/components/MemberList'
import RootSelector from '@/components/RootSelector'
import { useMemberListView } from '@/context/useMemberListView'
import { useI18n } from '@/lib/i18n/useI18n'
import { memberSearchCache } from '@/utils/memberSearchCache'
import { Person, Relationship } from '@/types'
import {
  pickDefaultRootId,
  resolveRootId,
  ROOT_STORAGE_KEY,
  savedRootAction
} from '@/utils/treeRoot'

const FamilyTree = dynamic(() => import('@/components/FamilyTree'))
const MindmapTree = dynamic(() => import('@/components/MindmapTree'))
const BubbleMapTree = dynamic(
  () =>
    import('@/components/BubbleMapTree').catch((err) => {
      console.error('Failed to load BubbleMapTree:', err)
      return {
        default: function BubbleMapFallback() {
          const { t } = useI18n()

          return (
            <div className='absolute inset-0 flex items-center justify-center rounded-2xl border border-stone-200/60 bg-stone-50 p-4 text-center text-stone-500'>
              {t('unsupportedBrowserNoDetails')}
            </div>
          )
        }
      }
    }),
  { ssr: false }
)

interface MembersViewsProps {
  persons: Person[]
  relationships: Relationship[]
  canEdit?: boolean
}

export default function MembersViews({
  persons,
  relationships,
  canEdit = false
}: MembersViewsProps) {
  const { view: currentView, rootId, setRootId } = useMemberListView()
  const searchParams = useSearchParams()
  const { locale } = useI18n()
  const vi = locale === 'vi'
  const [focused, setFocused] = useState(false)
  const [previousRoot, setPreviousRoot] = useState<string | null>(null)
  const focusLabel = focused
    ? (vi ? 'Thoát toàn màn hình' : 'Exit full screen')
    : (vi ? 'Toàn màn hình' : 'Full screen')

  useEffect(() => {
    if (!focused) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setFocused(false)
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [focused])

  // Reuse the already authorized list for quick search. Never cache avatar URLs.
  useEffect(() => {
    memberSearchCache.set(persons.map(({ id, full_name, other_names, birth_year, death_year, death_lunar_year, is_deceased }) =>
      ({ id, full_name, other_names, birth_year, death_year, death_lunar_year, is_deceased })
    ))
  }, [persons])

  const ancestor = useMemo(() => pickDefaultRootId(persons, relationships), [persons, relationships])

  // Prepare map and roots for tree views
  const { personsMap, roots, defaultRootId } = useMemo(() => {
    const pMap = new Map<string, Person>()
    persons.forEach((p) => pMap.set(p.id, p))

    let finalRootId = rootId

    // If no rootId is provided, open on the earliest ancestor
    if (!finalRootId || !pMap.has(finalRootId)) {
      finalRootId = ancestor ?? null
    }

    let calculatedRoots: Person[] = []
    if (finalRootId && pMap.has(finalRootId)) {
      calculatedRoots = [pMap.get(finalRootId)!]
    }

    return {
      personsMap: pMap,
      roots: calculatedRoots,
      defaultRootId: finalRootId
    }
  }, [persons, ancestor, rootId])

  const activeRootId = resolveRootId(rootId, personsMap, defaultRootId)

  // Restore the root picked earlier whenever the URL names none: on the first
  // render and after a client navigation from a `?rootId=` link.
  useEffect(() => {
    try {
      const action = savedRootAction(
        searchParams.get('rootId'),
        rootId,
        localStorage.getItem(ROOT_STORAGE_KEY),
        (id) => personsMap.has(id)
      )
      if (action && 'restore' in action) setRootId(action.restore)
      else if (action) localStorage.removeItem(ROOT_STORAGE_KEY)
    } catch (e) {
      console.warn('Failed to read from localStorage:', e)
    }
  }, [rootId, personsMap, searchParams, setRootId])

  return (
    <>
      <main className={`flex flex-1 flex-col overflow-auto bg-stone-50/50 ${currentView !== 'list' && activeRootId ? (focused ? 'family-map is-focused' : 'family-map') : ''}`}>
        {currentView !== 'list' && persons.length > 0 && activeRootId && (
          <div className='relative z-20 mx-auto flex w-full max-w-7xl shrink-0 flex-wrap items-center justify-center gap-2 px-2 py-2 md:justify-between md:px-4'>
            <div className='flex w-full min-w-0 items-center gap-1 md:w-auto'>
              <RootSelector persons={persons} currentRootId={activeRootId}
                onBeforeChange={() => setPreviousRoot(activeRootId)} />
              {ancestor && activeRootId !== ancestor && (
                <button type='button' className='grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface'
                  title={vi ? 'Về tổ tiên đầu tiên' : 'Earliest ancestor'}
                  aria-label={vi ? 'Về tổ tiên đầu tiên' : 'Earliest ancestor'}
                  onClick={() => { setPreviousRoot(activeRootId); setRootId(ancestor) }}>
                  <TreeDeciduous className='size-5' aria-hidden='true' />
                </button>
              )}
              {previousRoot && previousRoot !== activeRootId && personsMap.has(previousRoot) && (
                <button type='button' className='grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface'
                  title={vi ? 'Nhánh trước' : 'Previous branch'} aria-label={vi ? 'Nhánh trước' : 'Previous branch'}
                  onClick={() => { setRootId(previousRoot); setPreviousRoot(activeRootId) }}>
                  <CornerUpLeft className='size-5' aria-hidden='true' />
                </button>
              )}
              <button type='button' className='grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface'
                aria-label={focusLabel} title={focusLabel} aria-pressed={focused}
                onClick={() => setFocused(!focused)}>
                {focused ? <Minimize2 className='size-5' aria-hidden='true' /> : <Maximize2 className='size-5' aria-hidden='true' />}
              </button>
            </div>
            <div
              id='tree-toolbar-portal'
              className='flex max-w-full flex-wrap items-center justify-center gap-2'
            />
          </div>
        )}

        {currentView === 'list' && (
          <div className='relative z-10 mx-auto w-full max-w-7xl px-3 py-3 sm:px-6 lg:px-8'>
            <MemberList
              initialPersons={persons}
              relationships={relationships}
              canEdit={canEdit}
            />
          </div>
        )}

        <div className='map-stage relative z-10 w-full flex-1'>
          {currentView === 'tree' && (
            <FamilyTree
              personsMap={personsMap}
              relationships={relationships}
              roots={roots}
              canEdit={canEdit}
            />
          )}
          {currentView === 'mindmap' && (
            <MindmapTree
              personsMap={personsMap}
              relationships={relationships}
              roots={roots}
              canEdit={canEdit}
            />
          )}
          {currentView === 'bubble' && (
            <BubbleMapTree
              personsMap={personsMap}
              relationships={relationships}
              roots={roots}
              canEdit={canEdit}
            />
          )}
        </div>
      </main>
    </>
  )
}
