'use client'

import { Share2 } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'

import { useMemberListView } from '@/context/useMemberListView'
import { usePanZoom } from '@/hooks/usePanZoom'
import { useI18n } from '@/lib/i18n/useI18n'
import { Person, Relationship } from '@/types'
import { buildAdjacencyLists } from '@/utils/treeHelpers'

import { MindmapContextData, MindmapNode } from './MindmapNode'
import MindmapToolbar from './MindmapToolbar'
import { TreeToolbarControls } from './TreeToolbar'

const DEFAULT_AUTO_COLLAPSE_LEVEL = 2

interface MindmapTreeProps {
  personsMap: Map<string, Person>
  relationships: Relationship[]
  roots: Person[]
  canEdit?: boolean
}

export default function MindmapTree({
  personsMap,
  relationships,
  roots,
  canEdit
}: MindmapTreeProps) {
  const { showAvatar, setMemberModalId } = useMemberListView()
  const { t } = useI18n()
  const viewport = useRef<HTMLDivElement>(null)
  const { scale, handlers } = usePanZoom(viewport)
  const [hideDaughtersInLaw, setHideDaughtersInLaw] = useState(false)
  const [hideSonsInLaw, setHideSonsInLaw] = useState(false)
  const [hideDaughters, setHideDaughters] = useState(false)
  const [hideSons, setHideSons] = useState(false)
  const [hideMales, setHideMales] = useState(false)
  const [hideFemales, setHideFemales] = useState(false)
  const [hideExpandButtons, setHideExpandButtons] = useState(false)
  const [autoCollapseLevel, setAutoCollapseLevel] = useState(
    DEFAULT_AUTO_COLLAPSE_LEVEL
  )
  const [expandSignal, setExpandSignal] = useState<{
    type: 'expand' | 'collapse'
    ts: number
  } | null>(null)

  // Adjacency lists only depend on the data, not on the view filters
  const adj = useMemo(
    () => buildAdjacencyLists(relationships, personsMap),
    [relationships, personsMap]
  )

  const ctx: MindmapContextData = useMemo(() => {
    return {
      personsMap,
      relationships,
      adj,
      hideDaughtersInLaw,
      hideSonsInLaw,
      hideDaughters,
      hideSons,
      hideMales,
      hideFemales,
      showAvatar,
      hideExpandButtons,
      autoCollapseLevel,
      expandSignal,
      setMemberModalId
    }
  }, [
    personsMap,
    relationships,
    adj,
    hideDaughtersInLaw,
    hideSonsInLaw,
    hideDaughters,
    hideSons,
    hideMales,
    hideFemales,
    showAvatar,
    hideExpandButtons,
    autoCollapseLevel,
    expandSignal,
    setMemberModalId
  ])

  if (roots.length === 0) {
    return (
      <div className='p-12 text-center'>
        <div className='mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-stone-100'>
          <Share2 className='size-8 text-stone-300' />
        </div>
        <p className='font-medium text-stone-500'>{t('emptyFamilyTree')}</p>
      </div>
    )
  }

  return (
    <div ref={viewport} tabIndex={0} role='group' aria-label={t('viewMindmap')}
      onKeyDown={handlers.handleKeyDown}
      onPointerDown={handlers.handlePointerDown}
      onPointerMove={handlers.handlePointerMove}
      onPointerUp={handlers.handlePointerUpOrLeave}
      onPointerCancel={handlers.handlePointerUpOrLeave}
      onPointerLeave={handlers.handlePointerUpOrLeave}
      onClickCapture={handlers.handleClickCapture}
      onDragStart={(event) => event.preventDefault()}
      className='relative h-full w-full cursor-grab overflow-auto overscroll-contain [touch-action:pan-x_pan-y]'>
      <MindmapToolbar
        hideDaughtersInLaw={hideDaughtersInLaw}
        setHideDaughtersInLaw={setHideDaughtersInLaw}
        hideSonsInLaw={hideSonsInLaw}
        setHideSonsInLaw={setHideSonsInLaw}
        hideDaughters={hideDaughters}
        setHideDaughters={setHideDaughters}
        hideSons={hideSons}
        setHideSons={setHideSons}
        hideMales={hideMales}
        setHideMales={setHideMales}
        hideFemales={hideFemales}
        setHideFemales={setHideFemales}
        hideExpandButtons={hideExpandButtons}
        setHideExpandButtons={setHideExpandButtons}
        autoCollapseLevel={autoCollapseLevel}
        setAutoCollapseLevel={setAutoCollapseLevel}
        setExpandSignal={setExpandSignal}
        canEdit={canEdit}>
        <TreeToolbarControls
          scale={scale}
          handleZoomIn={handlers.handleZoomIn}
          handleZoomOut={handlers.handleZoomOut}
          handleResetZoom={handlers.handleResetZoom}
          handleCenter={() => viewport.current?.scrollTo({ left: 0, top: 0 })}
        />
      </MindmapToolbar>

      {/* Root Container */}
      <div
        id='export-container'
        style={{ zoom: scale }}
        className='mx-auto w-max p-4 pb-20 font-sans sm:p-8'>
        {roots.map((root, index) => (
          <MindmapNode
            key={root.id}
            personId={root.id}
            level={0}
            isLast={index === roots.length - 1}
            ctx={ctx}
          />
        ))}
      </div>
    </div>
  )
}
