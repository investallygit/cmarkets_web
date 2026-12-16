import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { routes } from '@/shared/routes/paths'

interface LegalLinksProps {
  className?: string
  linkClassName?: string
}

/**
 * The terms of use and the privacy policy (ROADMAP step 100), wherever a visitor may ask for them;
 * the page's own link says so (aria-current).
 */
export function LegalLinks({ className, linkClassName }: LegalLinksProps) {
  const { t } = useTranslation()
  const link = clsx('underline-offset-2 hover:underline', linkClassName)
  return (
    <nav aria-label={t('legal.nav')} className={clsx('flex flex-wrap gap-x-4 gap-y-1', className)}>
      {(['terms', 'privacy'] as const).map((kind) => (
        <NavLink key={kind} to={routes[kind]} className={link}>
          {t(`legal.${kind}`)}
        </NavLink>
      ))}
    </nav>
  )
}
