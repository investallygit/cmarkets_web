import { useTranslation } from 'react-i18next'
import { useLegalDocument } from '@/entities/legal-document'
import type { LegalDocumentKind } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { hasText } from '@/shared/lib/sanitizeHtml'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { routes } from '@/shared/routes/paths'
import { ButtonLink } from '@/shared/ui/form/Button'
import { HtmlContent } from '@/shared/ui/HtmlContent'
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch'
import { LegalLinks } from '@/shared/ui/LegalLinks'
import { Logo } from '@/shared/ui/Logo'
import { PanelError, PanelLoading } from '@/shared/ui/StatusViews'

/**
 * /terms and /privacy (ROADMAP step 100): the document as the Admin wrote it in ADMCFG, read
 * without login, in the reader's language, or in the other one while only it is written. Outside
 * the app shell, in the brand colours as the login pages.
 */
export function LegalPage({ kind }: { kind: LegalDocumentKind }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const legal = useLegalDocument(kind)
  const title = t(`legal.${kind}`)
  useDocumentTitle(title)

  const other = locale === 'fr' ? 'en' : 'fr'
  const shown = legal.data
    ? hasText(legal.data[locale])
      ? locale
      : hasText(legal.data[other])
        ? other
        : null
    : null

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-brand-navy">
      <header className="flex shrink-0 items-center justify-between px-6 py-4">
        <Logo />
        <LanguageSwitch />
      </header>
      <main className="flex flex-1 justify-center px-4 py-6">
        <article
          aria-labelledby="legal-title"
          className="flex w-full max-w-200 flex-col gap-4 self-start border bg-panel p-6"
        >
          <header className="flex flex-col gap-1 border-b pb-3">
            <h1 id="legal-title" className="font-sans text-figure font-semibold">
              {title}
            </h1>
            {legal.data?.updatedAt && shown && (
              <p className="font-sans text-data text-secondary">
                {t('legal.updated', { date: format.date(legal.data.updatedAt) })}
              </p>
            )}
          </header>
          {legal.data ? (
            shown ? (
              <>
                {shown !== locale && (
                  <p className="font-sans text-label text-warning">
                    {t('legal.otherLanguage', { language: t(`legal.languages.${shown}`) })}
                  </p>
                )}
                <HtmlContent html={legal.data[shown]} lang={shown !== locale ? shown : undefined} />
              </>
            ) : (
              <p className="font-sans text-label text-secondary">{t('legal.notPublished')}</p>
            )
          ) : legal.isError ? (
            <PanelError error={legal.error} onRetry={() => void legal.refetch()} />
          ) : (
            <PanelLoading />
          )}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <LegalLinks className="font-sans text-label text-info" />
            <ButtonLink to={routes.home} size="sm">
              {t('legal.home')}
            </ButtonLink>
          </footer>
        </article>
      </main>
      <footer className="shrink-0 px-6 py-3 font-sans text-data text-secondary">
        {t('auth.footer')}
      </footer>
    </div>
  )
}
