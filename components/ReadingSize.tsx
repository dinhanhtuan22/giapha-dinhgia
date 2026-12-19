'use client'

import { useEffect, useState } from 'react'

import { useI18n } from '@/lib/i18n/useI18n'

const key = 'dinhgia-reading-size'
const sizes = ['100%', '115%', '130%']

function readSize() {
  try {
    const value = localStorage.getItem(key)
    if (value && sizes.includes(value)) return value
  } catch { /* Private browsing */ }
  return sizes[0]
}

export function ReadingPreference() {
  useEffect(() => {
    document.documentElement.dataset.reading = readSize()
  }, [])
  return null
}

export default function ReadingSize() {
  const { locale } = useI18n()
  const [size, setSize] = useState(readSize)
  return (
    <label className='flex min-h-11 flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm text-secondary'>
      {locale === 'vi' ? 'Cỡ chữ' : 'Text size'}
      <select className='min-h-11 rounded-xl border border-border px-2' value={size}
        onChange={(event) => {
          const value = event.target.value
          document.documentElement.dataset.reading = value
          setSize(value)
          try { localStorage.setItem(key, value) } catch { /* Use for this page only */ }
          window.dispatchEvent(new Event('resize'))
        }}>
        {sizes.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  )
}
