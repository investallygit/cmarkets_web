import { clsx } from 'clsx'
import { Eye, LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser, viewAs } from '@/entities/session'
import { Button } from '@/shared/ui/form/Button'

/**
 * Above the top bar while an Admin or a Data admin views CMarkets as another account type (ROADMAP
 * step 89): which type, that the view only reads, and the way back to the user's own type.
 */
export function ViewAsBanner({ className }: { className?: string }) {
  const { t } = useTranslation()
  const user = useCurrentUser()
  if (!user.viewedFrom) return null

  return (
    <section
      aria-label={t('viewAs.region')}
      className={clsx(
        'flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 border-b border-warning/60 bg-panel-header px-3 py-1',
        className,
      )}
    >
      <Eye aria-hidden className="size-4 shrink-0 text-warning" />
      <p className="font-sans text-data text-primary">
        <span className="font-semibold text-warning">
          {t('viewAs.banner', { type: t(`accountTypes.${user.accountType}`) })}
        </span>{' '}
        <span className="text-secondary">{t('viewAs.readOnly')}</span>
      </p>
      <Button size="sm" icon={LogOut} className="ml-auto" onClick={() => viewAs(null)}>
        {t('viewAs.exit', { type: t(`accountTypes.${user.viewedFrom}`) })}
      </Button>
    </section>
  )
}
