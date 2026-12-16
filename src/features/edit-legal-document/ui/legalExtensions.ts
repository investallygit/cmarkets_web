import { generateHTML, generateJSON } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import { Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import { isLegalLinkAllowed } from '../lib/html'

/**
 * The visual editor of a legal document (ROADMAP step 100): headings 1 to 4, paragraphs, bold,
 * italic, underline, strike, lists, quotes, code, rules, tables and links; what is pasted from a
 * word processor comes down to them. Its elements are those lib/html.ts says it keeps.
 */
export function legalExtensions(placeholder = '') {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4] },
      link: {
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
        isAllowedUri: (url) => isLegalLinkAllowed(url),
      },
    }),
    TableKit.configure({ table: { resizable: false } }),
    Placeholder.configure({ placeholder }),
  ]
}

/** The HTML as the visual editor would hold it: what it cannot draw is dropped, its text kept. */
export function toVisualHtml(html: string): string {
  const extensions = legalExtensions()
  return generateHTML(generateJSON(html, extensions), extensions)
}
