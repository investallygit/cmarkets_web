import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { securityPath } from '@/shared/routes/paths'
import { Panel } from '@/shared/ui/Panel'
import { PanelEmpty } from '@/shared/ui/StatusViews'

/**
 * Screen 3's "Financial statements" panel, which links to the FA tab of the security selected
 * (screen 36: "This tab replaces the Financial statements panel of screen 3, which now links here").
 */
export function StatementsLinkPanel({ securityId, code }: { securityId?: string; code?: string }) {
  const { t } = useTranslation()
  return (
    <Panel title={t('fa.link.title')} code="FA">
      {securityId && code ? (
        <div className="flex h-full flex-col items-start justify-center gap-3 px-4 font-sans text-data">
          <p className="text-secondary">{t('fa.link.text', { code })}</p>
          <Link
            to={securityPath(securityId, 'fa')}
            className="border border-info px-3 py-1.5 text-info hover:bg-info/10"
          >
            {t('fa.link.open', { code })}
          </Link>
        </div>
      ) : (
        <PanelEmpty message={t('fa.link.noSecurity')} />
      )}
    </Panel>
  )
}
