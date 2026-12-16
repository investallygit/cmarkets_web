import { describe, expect, it } from 'vitest'
import type { AdminLegalDocumentDto } from '@/shared/api/contracts'
import {
  draftsOf,
  formatHtml,
  isChanged,
  isLegalLinkAllowed,
  sameHtml,
  unsupportedElements,
} from './html'

const saved: AdminLegalDocumentDto[] = [
  { kind: 'terms', fr: '<p>Conditions</p>', en: '', updatedAt: null, updatedBy: null },
  { kind: 'privacy', fr: '', en: '<p>Policy</p>', updatedAt: null, updatedBy: null },
]

describe('the HTML of a legal document', () => {
  it('names the elements the visual editor would drop', () => {
    expect(unsupportedElements('<h2>Titre</h2><p>Un <strong>texte</strong></p>')).toEqual([])
    expect(
      unsupportedElements(
        '<section><h5>Note</h5><p>x<sup>1</sup></p><dl><dt>a</dt></dl></section>',
      ),
    ).toEqual(['section', 'h5', 'sup', 'dl', 'dt'])
    expect(unsupportedElements('plain text')).toEqual([])
  })

  it('is written a block a line for the HTML view, and compares whatever its line breaks', () => {
    const compact = '<h2>Titre</h2><p>Un</p><ul><li><p>a</p></li></ul><hr><p>Fin</p>'
    const formatted = formatHtml(compact)
    expect(formatted).toBe(
      '<h2>Titre</h2>\n<p>Un</p>\n<ul>\n<li><p>a</p>\n</li>\n</ul>\n<hr>\n<p>Fin</p>',
    )
    expect(formatHtml(formatted)).toBe(formatted)
    expect(sameHtml(formatted, compact)).toBe(true)
    // A space between two words of a line is the text's own.
    expect(sameHtml('<p><b>a</b> <i>b</i></p>', '<p><b>a</b><i>b</i></p>')).toBe(false)
  })

  it('links to web pages, e-mail addresses and the site, nothing else', () => {
    for (const url of ['https://cmarkets.example', 'mailto:dpo@x.example', '/privacy', '#art-2'])
      expect(isLegalLinkAllowed(url)).toBe(true)
    for (const url of ['javascript:alert(1)', '//evil.example', 'data:text/html,x', 'ftp://x'])
      expect(isLegalLinkAllowed(url)).toBe(false)
  })

  it('tells a changed language from the saved one', () => {
    const drafts = draftsOf(saved)
    expect(isChanged(drafts, saved, 'terms')).toBe(false)
    drafts.terms.fr = '<p>Conditions</p>\n'
    expect(isChanged(drafts, saved, 'terms')).toBe(false)
    drafts.terms.en = '<p>Terms</p>'
    expect(isChanged(drafts, saved, 'terms')).toBe(true)
    expect(isChanged(drafts, saved, 'terms', 'fr')).toBe(false)
    expect(isChanged(drafts, saved, 'privacy')).toBe(false)
  })
})
