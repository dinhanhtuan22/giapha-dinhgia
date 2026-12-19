'use client'

import { Map as MapIcon } from 'lucide-react'
import { type RefObject, useEffect, useRef, useState } from 'react'

import { useI18n } from '@/lib/i18n/useI18n'

interface Props {
  viewport: RefObject<HTMLDivElement | null>
  tree: RefObject<HTMLDivElement | null>
  scale: number
}

// Keep a bounded sample on a separate layer so panning only moves the frame.
export default function TreeOverview({ viewport, tree, scale }: Props) {
  const { locale } = useI18n()
  const [open, setOpen] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLSpanElement>(null)
  const label = locale === 'vi' ? 'Bản đồ thu nhỏ' : 'Tree overview'

  useEffect(() => {
    const el = viewport.current
    const content = tree.current
    const surface = canvas.current
    const rect = frame.current
    if (!open || !el || !content || !surface || !rect) return
    const context = surface.getContext('2d')
    if (!context) return
    function move() {
      if (!el || !rect) return
      rect.style.left = 100 * el.scrollLeft / el.scrollWidth + '%'
      rect.style.top = 100 * el.scrollTop / el.scrollHeight + '%'
      rect.style.width = 100 * el.clientWidth / el.scrollWidth + '%'
      rect.style.height = 100 * el.clientHeight / el.scrollHeight + '%'
    }
    function draw() {
      if (!el || !context || !surface || !content) return
      const box = el.getBoundingClientRect()
      const nodes = content.querySelectorAll('.node-container')
      const step = Math.max(1, Math.ceil(nodes.length / 500))
      context.clearRect(0, 0, surface.width, surface.height)
      context.fillStyle = getComputedStyle(surface).color
      for (let i = 0; i < nodes.length; i += step) {
        const node = nodes[i].getBoundingClientRect()
        const x = node.left + node.width / 2 - box.left + el.scrollLeft
        const y = node.top + node.height / 2 - box.top + el.scrollTop
        context.fillRect(x * surface.width / el.scrollWidth - 3, y * surface.height / el.scrollHeight - 2, 6, 4)
      }
      move()
    }
    const observer = new ResizeObserver(draw)
    const changes = new MutationObserver(draw)
    changes.observe(content, { childList: true, subtree: true })
    observer.observe(el)
    observer.observe(content)
    el.addEventListener('scroll', move, { passive: true })
    draw()
    return () => {
      changes.disconnect()
      observer.disconnect()
      el.removeEventListener('scroll', move)
    }
  }, [open, viewport, tree, scale])

  return (
    <div className='absolute right-3 bottom-3 z-10 flex flex-col items-end gap-2'>
      {open && (
        <button type='button' aria-label={locale === 'vi' ? 'Di chuyển trong cây' : 'Move within the tree'}
          title={locale === 'vi' ? 'Di chuyển trong cây' : 'Move within the tree'}
          className='relative h-24 w-40 overflow-hidden rounded-xl border border-border bg-surface/95'
          onClick={event => {
            const el = viewport.current
            if (!el) return
            const box = event.currentTarget.getBoundingClientRect()
            const x = event.detail ? (event.clientX - box.left) / box.width : 0.5
            const y = event.detail ? (event.clientY - box.top) / box.height : 0.5
            el.scrollTo(x * el.scrollWidth - el.clientWidth / 2, y * el.scrollHeight - el.clientHeight / 2)
          }}>
          <canvas ref={canvas} width={320} height={192} aria-hidden='true' className='size-full text-secondary' />
          <span ref={frame} aria-hidden='true' className='absolute border-2 border-amber-700 bg-amber-100/40' />
        </button>
      )}
      <button type='button' title={label} aria-label={label} aria-pressed={open}
        className='grid size-11 place-items-center rounded-full border border-border bg-surface text-secondary aria-pressed:bg-amber-50'
        onClick={() => setOpen(!open)}>
        <MapIcon className='size-5' aria-hidden='true' />
      </button>
    </div>
  )
}
