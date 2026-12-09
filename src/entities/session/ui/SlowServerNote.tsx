import { useTranslation } from 'react-i18next'
import { useSlowPending } from '@/shared/lib/useSlowPending'

/**
 * Under a login step's button: once its request has waited a few seconds, why it may take up to a
 * minute (a server starting after a quiet while), so that the page does not look stuck.
 */
export function SlowServerNote({ pending }: { pending: boolean }) {
  const { t } = useTranslation()
  const slow = useSlowPending(pending)
  if (!slow) return null
  return (
    <p role="status" className="font-sans text-label text-secondary">
      {t('auth.slowServer')}
    </p>
  )
}
