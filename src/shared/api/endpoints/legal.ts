import type {
  AdminLegalDocumentDto,
  LegalDocumentDto,
  LegalDocumentInput,
  LegalDocumentKind,
} from '../contracts'
import { answer, route, send } from './define'

/**
 * The terms of use and the privacy policy (ROADMAP step 100): read by anyone
 * (CMarket.Api/Controllers/Content/LegalDocumentsController).
 */
export const legalRoutes = {
  legalDocument: route('GET', '/legal/{kind}', answer<LegalDocumentDto>()),
}

/** Written by the Admin in ADMCFG (CMarket.Api/Controllers/Admin/AdminLegalDocumentsController). */
export const adminLegalRoutes = {
  legalDocuments: route('GET', '/admin/legal-documents', answer<AdminLegalDocumentDto[]>()),
  saveLegalDocument: route('PUT', '/admin/legal-documents/{kind}', answer<AdminLegalDocumentDto>()),
}

export const legalApi = {
  /**
   * Both languages; empty texts while the Admin has written nothing. Without the session: the same
   * for everyone, and not waiting on the session's start, whose end clears the queries (App.tsx).
   */
  document: (kind: LegalDocumentKind, signal?: AbortSignal) =>
    send(legalRoutes.legalDocument, { params: { kind }, signal, anonymous: true }),
  /** ADMCFG: the terms, then the privacy policy, with who saved each last. */
  adminDocuments: (signal?: AbortSignal) => send(adminLegalRoutes.legalDocuments, { signal }),
  /** Both languages at once; the answer holds the HTML as the API cleaned and kept it. */
  save: ({ kind, input }: { kind: LegalDocumentKind; input: LegalDocumentInput }) =>
    send(adminLegalRoutes.saveLegalDocument, { params: { kind }, body: input }),
}
