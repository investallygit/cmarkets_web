import type { IsoDateTime } from './common'

/** The legal documents a visitor reads before signing up (ROADMAP step 100). */
export const LEGAL_DOCUMENT_KINDS = ['terms', 'privacy'] as const
export type LegalDocumentKind = (typeof LEGAL_DOCUMENT_KINDS)[number]

/**
 * GET /legal/{kind}, open without a session: the terms of use or the privacy policy as the Admin
 * last saved them, in both languages, as HTML the API cleaned to formatting (headings, paragraphs,
 * emphasis, lists, quotes, tables, links); an empty text for a language not written yet.
 */
export interface LegalDocumentDto {
  kind: LegalDocumentKind
  fr: string
  en: string
  /** Null while it was never saved. */
  updatedAt: IsoDateTime | null
}

/** GET /admin/legal-documents (ADMCFG): both documents, the terms first, who saved each last. */
export interface AdminLegalDocumentDto extends LegalDocumentDto {
  updatedBy: string | null
}

/** PUT /admin/legal-documents/{kind}: both languages as HTML, an empty text for none. */
export interface LegalDocumentInput {
  fr: string
  en: string
}

/** The API keeps up to this many characters of HTML a language (CMarket.Api's LegalDocument). */
export const LEGAL_HTML_MAX = 200_000
