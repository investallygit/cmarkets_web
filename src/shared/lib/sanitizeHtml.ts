import DOMPurify from 'dompurify'

/**
 * What a written document's formatting needs, as CMarket.Api keeps it (ROADMAP step 100): the API
 * cleans the HTML before saving it, and the page cleans it again before drawing it.
 */
const TAGS = [
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
  'ins', 'sub', 'sup', 'small', 'mark', 'code', 'pre', 'blockquote', 'q', 'cite', 'abbr', 'address',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'a', 'table', 'caption', 'colgroup', 'col', 'thead', 'tbody',
  'tfoot', 'tr', 'th', 'td', 'span', 'div', 'section', 'article', 'header', 'footer',
  // The text itself: DOMPurify's list names it too.
  '#text',
] // prettier-ignore

const ATTRIBUTES = ['href', 'title', 'id', 'lang', 'colspan', 'rowspan', 'scope', 'start', 'reversed', 'span'] // prettier-ignore

/** Web pages, e-mail addresses, telephone numbers and the site's own addresses ("/privacy", "#art-2"). */
const LINKS = /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i

/** The HTML with only formatting left: no script, style, class, event, frame, form or image. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: TAGS,
    ALLOWED_ATTR: ATTRIBUTES,
    ALLOWED_URI_REGEXP: LINKS,
    // What is not kept goes with its content, as on the API: a script's code never shows as text.
    KEEP_CONTENT: false,
  })
}

/** Whether anything is left to read once cleaned: "<p></p>" is no document. */
export function hasText(html: string): boolean {
  if (!html.trim()) return false
  const template = document.createElement('template')
  template.innerHTML = sanitizeHtml(html)
  return (template.content.textContent ?? '').replace(/\u00a0/g, ' ').trim() !== ''
}
