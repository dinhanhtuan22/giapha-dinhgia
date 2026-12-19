'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo } from 'react'

import { useI18n } from '@/lib/i18n/useI18n'
import type { FamilyEvent } from '@/utils/eventHelpers'
import { solarToLunar } from '@/utils/lunarCalendar'

export default function MonthCalendar({ events, month, day, onChange }: {
  events: FamilyEvent[]
  month: Date
  day: number | null
  onChange: (month: Date, day: number | null) => void
}) {
  const { locale } = useI18n()
  const vi = locale === 'vi'
  const year = month.getFullYear()
  const index = month.getMonth()
  const days = useMemo(() => {
    const count = new Date(year, index + 1, 0).getDate()
    const totals = new Map<number, number>()
    for (const event of events) {
      const date = event.nextOccurrence
      if (date.getMonth() !== index || date.getFullYear() !== year) continue
      const n = date.getDate()
      totals.set(n, (totals.get(n) ?? 0) + 1)
    }
    return Array.from({ length: count }, (_, i) => {
      const n = i + 1
      const lunar = solarToLunar(year, index + 1, n)
      const label = lunar ? (lunar.day === 1 || n === 1 ? `${lunar.day}/${lunar.month}${lunar.leap ? '*' : ''}` : String(lunar.day)) : ''
      return { n, label, count: totals.get(n) ?? 0 }
    })
  }, [year, index, events])
  const week = vi ? ['T2','T3','T4','T5','T6','T7','CN'] : ['Mo','Tu','We','Th','Fr','Sa','Su']
  const previous = vi ? 'Tháng trước' : 'Previous month'
  const next = vi ? 'Tháng sau' : 'Next month'
  return (
    <section className='rounded-2xl border border-border bg-surface p-2 sm:p-4'>
      <div className='mb-2 flex items-center justify-between'>
        <button type='button' aria-label={previous} title={previous} className='grid size-11 place-items-center rounded-full hover:bg-neutral'
          onClick={() => onChange(new Date(year, index - 1, 1), null)}>
          <ChevronLeft className='size-5' aria-hidden='true' />
        </button>
        <h2 aria-live='polite' className='font-serif text-xl font-semibold'>
          {vi ? 'Tháng ' + (index + 1) + '/' + year : month.toLocaleString('en', { month: 'long', year: 'numeric' })}
        </h2>
        <button type='button' aria-label={next} title={next} className='grid size-11 place-items-center rounded-full hover:bg-neutral'
          onClick={() => onChange(new Date(year, index + 1, 1), null)}>
          <ChevronRight className='size-5' aria-hidden='true' />
        </button>
      </div>
      <div className='grid grid-cols-7 gap-y-1 text-center text-sm'>
        {week.map(name => <span className='py-1 font-medium text-secondary' key={name}>{name}</span>)}
        {days.map(({ n, label, count }) => (
          <button type='button' key={n} aria-pressed={day === n}
            style={n === 1 ? { gridColumnStart: (month.getDay() + 6) % 7 + 1 } : undefined}
            aria-label={`${n}/${index + 1}/${year}, ${vi ? 'âm lịch' : 'lunar'} ${label}, ${count} ${vi ? 'sự kiện' : 'events'}`}
            className={`grid min-h-12 place-items-center rounded-lg py-1 ${day === n ? 'bg-primary text-surface' : count ? 'bg-amber-50 text-amber-900' : 'hover:bg-neutral'}`}
            onClick={() => onChange(month, day === n ? null : n)}>
            <span className='font-medium'>{n}</span>
            <span className='text-sm leading-tight'>{label}</span>
            <span className={`size-1 rounded-full ${count ? 'bg-amber-600' : 'bg-transparent'}`} />
          </button>
        ))}
      </div>
      <p className='mt-3 text-center text-sm text-secondary'>
        {vi ? 'Dòng dưới là ngày âm. Dấu chấm chỉ ngày có sự kiện. Chạm lại để xem cả tháng.' : 'Lunar dates appear below. Dots mark events. Select a date again for the full month.'}
      </p>
    </section>
  )
}
