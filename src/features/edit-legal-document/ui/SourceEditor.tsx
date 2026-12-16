import { useTranslation } from 'react-i18next'
import { hasText } from '@/shared/lib/sanitizeHtml'
import { HtmlContent } from '@/shared/ui/HtmlContent'

interface SourceEditorProps {
  value: string
  onChange: (html: string) => void
  label: string
  /** The language of the text, for the preview read aloud. */
  lang: string
  describedBy?: string
}

/** The HTML as written, beside its preview as the page will draw it, cleaned. */
export function SourceEditor({ value, onChange, label, lang, describedBy }: SourceEditorProps) {
  const { t } = useTranslation()
  return (
    <div className="grid min-h-60 flex-1 grid-rows-[minmax(15rem,1fr)_minmax(10rem,1fr)] gap-2 lg:grid-cols-2 lg:grid-rows-1">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        aria-describedby={describedBy}
        spellCheck={false}
        placeholder={'<h2>Article 1</h2>\n<p>…</p>'}
        className="block h-full min-h-0 w-full resize-none border bg-app px-2 py-1.5 font-mono text-data text-primary outline-none placeholder:text-secondary focus-visible:border-accent-amber focus-visible:ring-1 focus-visible:ring-accent-amber/40"
      />
      <section
        aria-label={t('legal.admin.preview')}
        // Scrolled from the keyboard too: the preview is a region of its own.
        tabIndex={0}
        className="min-h-0 overflow-auto border bg-panel px-3 py-2 focus-visible:border-accent-amber focus-visible:outline-none"
      >
        <p className="mb-2 font-sans text-caption text-secondary uppercase">
          {t('legal.admin.preview')}
        </p>
        {hasText(value) ? (
          <HtmlContent html={value} lang={lang} />
        ) : (
          <p className="font-sans text-data text-secondary">{t('legal.admin.previewEmpty')}</p>
        )}
      </section>
    </div>
  )
}
