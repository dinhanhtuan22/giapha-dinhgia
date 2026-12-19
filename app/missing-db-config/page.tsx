'use client'

import { useI18n } from '@/lib/i18n/useI18n'

export default function MissingDBConfigPage() {
  const { locale, t } = useI18n()
  const vi = locale === 'vi'
  return (
    <main className='grid min-h-dvh place-items-center bg-neutral p-4'>
      <section className='max-w-md space-y-4 rounded-3xl border border-border bg-surface p-6 text-center'>
        <h1 className='title'>{vi ? 'Gia phả tạm thời chưa sẵn sàng' : 'Family tree temporarily unavailable'}</h1>
        <p className='text-sm text-secondary'>
          {vi ? 'Vui lòng thử lại sau. Nếu vẫn chưa truy cập được, hãy báo cho người quản lý gia phả.' : 'Please try again later. If the issue persists, contact the family administrator.'}
        </p>
        <button type='button' className='btn-primary' onClick={() => window.location.assign('/')}>{t('tryAgain')}</button>
      </section>
    </main>
  )
}
