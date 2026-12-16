import type { AdminLegalDocumentDto, LegalDocumentKind } from '@/shared/api/contracts'
import type { Language } from '@/shared/i18n'

/**
 * The elements the visual editor keeps (StarterKit and tables, editorExtensions.ts): any other is
 * dropped when it opens the HTML, its text kept, its formatting lost.
 */
const VISUAL_TAGS = new Set([
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'strike',
  'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'table', 'thead', 'tbody', 'tfoot', 'tr',
  'th', 'td', 'colgroup', 'col', 'span',
]) // prettier-ignore

/** The elements of the HTML the visual editor would drop, each once, in the order of the page. */
export function unsupportedElements(html: string): string[] {
  if (!html.includes('<')) return []
  const template = document.createElement('template')
  template.innerHTML = html
  const found = new Set<string>()
  template.content.querySelectorAll('*').forEach((element) => {
    const tag = element.tagName.toLowerCase()
    if (!VISUAL_TAGS.has(tag)) found.add(tag)
  })
  return [...found]
}

/** Where a line ends in the HTML view: after a block, and inside lists and tables. */
const BREAK_AFTER =
  /(<\/(?:p|h[1-6]|li|ul|ol|blockquote|pre|table|thead|tbody|tfoot|tr|dl|dt|dd|div|section|article|header|footer|caption)>|<(?:ul|ol|table|thead|tbody|tfoot|tr|dl)(?:\s[^>]*)?>|<hr\s*\/?>)(?!\n)/gi

/** The visual editor's HTML, all on one line, written a block a line for the HTML view. */
export function formatHtml(html: string): string {
  return html.replace(BREAK_AFTER, '$1\n').trim()
}

/** The same document, whatever the line breaks between its tags (formatHtml's or the Admin's). */
export function sameHtml(a: string, b: string): boolean {
  const squash = (html: string) => html.trim().replace(/>\s*\n\s*</g, '><')
  return squash(a) === squash(b)
}

/** Links of a legal document: web pages, e-mail addresses, telephone numbers, the site's pages. */
export const isLegalLinkAllowed = (url: string) =>
  /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url.trim())

export type LegalDrafts = Record<LegalDocumentKind, Record<Language, string>>

/** What the form starts from: each document's two languages as saved. */
export const draftsOf = (documents: readonly AdminLegalDocumentDto[]): LegalDrafts =>
  Object.fromEntries(
    documents.map((document) => [document.kind, { fr: document.fr, en: document.en }]),
  ) as LegalDrafts

/** Whether a language of a document differs from what is saved (line breaks aside). */
export function isChanged(
  drafts: LegalDrafts,
  documents: readonly AdminLegalDocumentDto[],
  kind: LegalDocumentKind,
  language?: Language,
): boolean {
  const saved = documents.find((document) => document.kind === kind)
  if (!saved) return false
  const languages: Language[] = language ? [language] : ['fr', 'en']
  return languages.some((code) => !sameHtml(drafts[kind][code], saved[code]))
}
