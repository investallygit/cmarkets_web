import { clsx } from 'clsx'
import { useMemo } from 'react'
import { sanitizeHtml } from '@/shared/lib/sanitizeHtml'

interface HtmlContentProps {
  /** HTML written in CMarket (the legal documents): cleaned again here before it is drawn. */
  html: string
  /** Its language, when it differs from the page's ("fr" on an English page). */
  lang?: string
  className?: string
}

/**
 * HTML drawn as a written document: headings, paragraphs, lists, quotes, tables and links in the
 * reader's styles (publication-text), never a script, a style or an image (sanitizeHtml).
 */
export function HtmlContent({ html, lang, className }: HtmlContentProps) {
  const clean = useMemo(() => sanitizeHtml(html), [html])
  return (
    <div
      lang={lang}
      className={clsx('publication-text legal-text', className)}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  )
}
