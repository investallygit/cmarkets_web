import type {
  AuditReportDto,
  AuditReportInput,
  BankPrudentialDto,
  BankPrudentialInput,
  FreeFloatDto,
  StatementEntryCreateInput,
  StatementEntryDto,
  StatementEntryInput,
  StatementEntrySummaryDto,
  StatementModel,
  StatementState,
  StatementTemplateDto,
  CalendarEntryDto,
  CalendarEntryInputDto,
  CommodityProfileDto,
  CommodityWriteDto,
  CoverageDto,
  DescribedObject,
  DescriptionVersionsDto,
  DescriptionWriteDto,
  DocumentDto,
  DocumentWriteDto,
  EodhdStatusDto,
  ImportDto,
  ImportRowDto,
  ImportRowPatchDto,
  ImportRowStatus,
  ImportStatus,
  ImportType,
  ImportTypeDto,
  NewsArticleDto,
  NewsWriteDto,
  Paged,
  PriceCorrectionDto,
  PriceCorrectionRequestDto,
  PublicOfferDto,
  PublicOfferInput,
  StoredPriceDto,
  PaymentIncidentDto,
  PaymentIncidentInput,
} from '../contracts'
import { answer, route, send, sendBlob, sendForm } from './define'

/** The filters of the upload history (HIST) and of the session's uploads. */
export interface ImportQuery {
  status?: ImportStatus[]
  type?: ImportType
  /** Upload days, both included. */
  from?: string
  to?: string
  sessionDate?: string
  page?: number
  pageSize?: number
}

export interface UploadInput {
  type: ImportType
  sessionDate: string
  file: File
  /** Replace file: the upload not published yet that this one replaces. */
  replacesId?: string
}

/**
 * CMarket.Api/Controllers/DataAdmin: the Data admin's back-office (spec section 11): uploads and
 * their checks, the session's coverage, stored prices and their corrections, a security's
 * description, a commodity's names and links, news and documents entered by hand, the EODHD
 * connector.
 */
export const dataAdminRoutes = {
  importTypes: route('GET', '/data/import-types', answer<ImportTypeDto[]>()),
  template: route('GET', '/data/import-types/{type}/template', answer<Blob>()),
  // The example set (ROADMAP decision 122): one file, or all of them as a zip.
  example: route('GET', '/data/import-types/{type}/example', answer<Blob>()),
  examples: route('GET', '/data/import-examples', answer<Blob>()),
  coverage: route('GET', '/data/coverage', answer<CoverageDto>()),
  imports: route('GET', '/data/imports', answer<Paged<ImportDto>>()),
  upload: route('POST', '/data/imports', answer<ImportDto>()),
  import: route('GET', '/data/imports/{id}', answer<ImportDto>()),
  rows: route('GET', '/data/imports/{id}/rows', answer<Paged<ImportRowDto>>()),
  patchRow: route('PATCH', '/data/imports/{id}/rows/{rowId}', answer<ImportRowDto>()),
  publish: route('POST', '/data/imports/{id}/publish', answer<ImportDto>()),
  rollBack: route('POST', '/data/imports/{id}/rollback', answer<ImportDto>()),
  discard: route('POST', '/data/imports/{id}/discard', answer<ImportDto>()),
  storedPrices: route('GET', '/data/securities/{id}/prices', answer<StoredPriceDto[]>()),
  correctPrice: route('PUT', '/data/securities/{id}/prices/{date}', answer<PriceCorrectionDto>()),
  corrections: route('GET', '/data/corrections', answer<Paged<PriceCorrectionDto>>()),
  descriptions: route('GET', '/admin/descriptions/{type}/{id}', answer<DescriptionVersionsDto>()),
  describe: route('PUT', '/admin/descriptions/{type}/{id}', answer<DescriptionVersionsDto>()),
  describeCommodity: route('PUT', '/data/commodities/{code}', answer<CommodityProfileDto>()),
  createPublicOffer: route('POST', '/data/public-offers', answer<PublicOfferDto>()),
  updatePublicOffer: route('PUT', '/data/public-offers/{id}', answer<PublicOfferDto>()),
  deletePublicOffer: route('DELETE', '/data/public-offers/{id}'),
  calendarEntries: route('GET', '/data/calendar', answer<CalendarEntryDto[]>()),
  createCalendarEntry: route('POST', '/data/calendar', answer<CalendarEntryDto>()),
  updateCalendarEntry: route('PUT', '/data/calendar/{id}', answer<CalendarEntryDto>()),
  deleteCalendarEntry: route('DELETE', '/data/calendar/{id}'),
  paymentIncidents: route('GET', '/data/payment-incidents', answer<PaymentIncidentDto[]>()),
  createPaymentIncident: route('POST', '/data/payment-incidents', answer<PaymentIncidentDto>()),
  updatePaymentIncident: route('PUT', '/data/payment-incidents/{id}', answer<PaymentIncidentDto>()),
  deletePaymentIncident: route('DELETE', '/data/payment-incidents/{id}'),
  eodhdStatus: route('GET', '/data/providers/eodhd/status', answer<EodhdStatusDto>()),
  createNews: route('POST', '/data/news', answer<NewsArticleDto>()),
  updateNews: route('PUT', '/data/news/{id}', answer<NewsArticleDto>()),
  createDocument: route('POST', '/data/documents', answer<DocumentDto>()),
  updateDocument: route('PUT', '/data/documents/{id}', answer<DocumentDto>()),
}

/** The multipart form of a document; an edit may leave the PDF out to keep the current one. */
function documentForm(document: DocumentWriteDto, file: File | null): FormData {
  const form = new FormData()
  form.set('type', document.type)
  form.set('title', document.title)
  form.set('source', document.source)
  document.securityIds.forEach((securityId) => form.append('securityIds', securityId))
  if (document.indexCode) form.append('indexCode', document.indexCode)
  if (document.countryCode) form.append('countryCode', document.countryCode)
  if (file) form.set('file', file)
  return form
}

const of = (id: string, signal?: AbortSignal) => ({ params: { id }, signal })

/** The Data admin's audited accounts (screen 36, AUDITED_REPORT and FIN_STATEMENTS). */
export const financialEntryRoutes = {
  financialTemplate: route('GET', '/data/financials/template', answer<StatementTemplateDto>()),
  auditReports: route('GET', '/data/financials/reports', answer<AuditReportDto[]>()),
  uploadAuditReport: route('POST', '/data/financials/reports', answer<AuditReportDto>()),
  auditReportFile: route('GET', '/data/financials/reports/{id}/{securityId}', answer<Blob>()),
  statementEntries: route('GET', '/data/financials/entries', answer<StatementEntrySummaryDto[]>()),
  statementEntry: route('GET', '/data/financials/entries/{id}', answer<StatementEntryDto>()),
  createStatementEntry: route('POST', '/data/financials/entries', answer<StatementEntryDto>()),
  importStatementFile: route('POST', '/data/financials/entries/file', answer<StatementEntryDto>()),
  updateStatementEntry: route('PUT', '/data/financials/entries/{id}', answer<StatementEntryDto>()),
  submitStatementEntry: route(
    'POST',
    '/data/financials/entries/{id}/submit',
    answer<StatementEntryDto>(),
  ),
  approveStatementEntry: route(
    'POST',
    '/data/financials/entries/{id}/approve',
    answer<StatementEntryDto>(),
  ),
  returnStatementEntry: route(
    'POST',
    '/data/financials/entries/{id}/return',
    answer<StatementEntryDto>(),
  ),
  discardStatementEntry: route('DELETE', '/data/financials/entries/{id}'),
  bankPrudential: route('GET', '/data/financials/prudential', answer<BankPrudentialDto[]>()),
  saveBankPrudential: route('PUT', '/data/financials/prudential', answer<BankPrudentialDto>()),
  freeFloats: route('GET', '/data/financials/free-float', answer<FreeFloatDto[]>()),
  saveFreeFloat: route('PUT', '/data/financials/free-float', answer<FreeFloatDto>()),
}

/** The calls of the audited accounts. */
export const financialEntryApi = {
  template: (model: StatementModel, signal?: AbortSignal) =>
    send(financialEntryRoutes.financialTemplate, { query: { model }, signal }),
  auditReports: (securityId: string | null, signal?: AbortSignal) =>
    send(financialEntryRoutes.auditReports, {
      query: { securityId: securityId ?? undefined },
      signal,
    }),
  /** AUDITED_REPORT: the PDF with its fields. */
  uploadAuditReport: (input: AuditReportInput) => {
    const form = new FormData()
    form.set('securityId', input.securityId)
    form.set('fiscalYear', String(input.fiscalYear))
    form.set('publishedOn', input.publishedOn)
    form.set('auditor', input.auditor)
    form.set('opinion', input.opinion)
    if (input.standard) form.set('standard', input.standard)
    form.set('file', input.file)
    return sendForm(financialEntryRoutes.uploadAuditReport, form)
  },
  reportFile: (id: string, securityId: string) =>
    sendBlob(financialEntryRoutes.auditReportFile, { params: { id, securityId } }),
  entries: (state: StatementState | null, signal?: AbortSignal) =>
    send(financialEntryRoutes.statementEntries, { query: { state: state ?? undefined }, signal }),
  entry: (id: string, signal?: AbortSignal) =>
    send(financialEntryRoutes.statementEntry, { params: { id }, signal }),
  create: (input: StatementEntryCreateInput) =>
    send(financialEntryRoutes.createStatementEntry, { body: input }),
  /** FIN_STATEMENTS as a CSV: a new draft, or the lines of the draft named. */
  importFile: (file: File, entryId: string | null) => {
    const form = new FormData()
    form.set('file', file)
    if (entryId) form.set('entryId', entryId)
    return sendForm(financialEntryRoutes.importStatementFile, form)
  },
  update: (id: string, input: StatementEntryInput) =>
    send(financialEntryRoutes.updateStatementEntry, { params: { id }, body: input }),
  submit: (id: string) => send(financialEntryRoutes.submitStatementEntry, { params: { id } }),
  approve: (id: string) => send(financialEntryRoutes.approveStatementEntry, { params: { id } }),
  sendBack: (id: string, reason: string) =>
    send(financialEntryRoutes.returnStatementEntry, { params: { id }, body: { reason } }),
  discard: (id: string) => send(financialEntryRoutes.discardStatementEntry, { params: { id } }),
  /** BANK_PRUDENTIAL: the disclosures entered, the latest year first. */
  prudential: (signal?: AbortSignal) => send(financialEntryRoutes.bankPrudential, { signal }),
  savePrudential: (input: BankPrudentialInput) =>
    send(financialEntryRoutes.saveBankPrudential, { body: input }),
  /** BVMAC's shares and their free float (LIQ's turnover, ROADMAP decision 74). */
  freeFloats: (signal?: AbortSignal) => send(financialEntryRoutes.freeFloats, { signal }),
  /** A share's free float in percent of its capital; null clears it. */
  saveFreeFloat: (securityId: string, freeFloatPct: number | null) =>
    send(financialEntryRoutes.saveFreeFloat, { body: { securityId, freeFloatPct } }),
}

export const dataAdminApi = {
  importTypes: (signal?: AbortSignal) => send(dataAdminRoutes.importTypes, { signal }),
  /** The template of a file type, in CSV or Excel. */
  template: (type: ImportType, format: 'csv' | 'xlsx') =>
    sendBlob(dataAdminRoutes.template, { params: { type }, query: { format } }),
  /** A file of the example set, fictitious companies and illustrative figures, in CSV or Excel. */
  example: (type: ImportType, format: 'csv' | 'xlsx') =>
    sendBlob(dataAdminRoutes.example, { params: { type }, query: { format } }),
  /** The example set as a zip of CSV files, numbered in the order of the uploads. */
  examples: () => sendBlob(dataAdminRoutes.examples),
  /** What a session has received; the latest one when no date is given. */
  coverage: (date: string | null, signal?: AbortSignal) =>
    send(dataAdminRoutes.coverage, { query: { date }, signal }),
  imports: (query: ImportQuery, signal?: AbortSignal) =>
    send(dataAdminRoutes.imports, { query: { ...query }, signal }),
  /** A file to check; a job then runs its checks, followed on the hub. */
  upload: ({ type, sessionDate, file, replacesId }: UploadInput) => {
    const form = new FormData()
    form.set('type', type)
    form.set('sessionDate', sessionDate)
    form.set('file', file)
    if (replacesId) form.set('replacesId', replacesId)
    return sendForm(dataAdminRoutes.upload, form)
  },
  import: (id: string, signal?: AbortSignal) => send(dataAdminRoutes.import, of(id, signal)),
  rows: (
    id: string,
    query: { status: ImportRowStatus | null; page: number; pageSize: number },
    signal?: AbortSignal,
  ) => send(dataAdminRoutes.rows, { ...of(id, signal), query }),
  /** A fix of a row, or its alert ticked. */
  patchRow: (id: string, rowId: string, patch: ImportRowPatchDto) =>
    send(dataAdminRoutes.patchRow, { params: { id, rowId }, body: patch }),
  publish: (id: string) => send(dataAdminRoutes.publish, { params: { id } }),
  rollBack: (id: string, reason: string) =>
    send(dataAdminRoutes.rollBack, { params: { id }, body: { reason } }),
  discard: (id: string) => send(dataAdminRoutes.discard, { params: { id } }),
  storedPrices: (id: string, from: string, to: string, signal?: AbortSignal) =>
    send(dataAdminRoutes.storedPrices, { ...of(id, signal), query: { from, to } }),
  /** A manual correction of a stored session, with its reason. */
  correctPrice: (id: string, date: string, correction: PriceCorrectionRequestDto) =>
    send(dataAdminRoutes.correctPrice, { params: { id, date }, body: correction }),
  corrections: (
    query: { securityId: string | null; page: number; pageSize: number },
    signal?: AbortSignal,
  ) => send(dataAdminRoutes.corrections, { query, signal }),
  /** Every version CMarket wrote of a description, EODHD's English apart (CORR, DES's Edit). */
  descriptions: (type: DescribedObject, id: string, signal?: AbortSignal) =>
    send(dataAdminRoutes.descriptions, { params: { type, id }, signal }),
  /** A new version of one language, an empty text removing it (`descriptions:write`). */
  describe: (type: DescribedObject, id: string, description: DescriptionWriteDto) =>
    send(dataAdminRoutes.describe, { params: { type, id }, body: description }),
  /** A commodity's names, texts, CEMAC countries and related securities (CORR). */
  describeCommodity: (code: string, commodity: CommodityWriteDto) =>
    send(dataAdminRoutes.describeCommodity, { params: { code }, body: commodity }),
  /** APE's public bond issues entered in CORR (sixth version): a new one, or a change. */
  savePublicOffer: (id: string | null, offer: PublicOfferInput) =>
    id
      ? send(dataAdminRoutes.updatePublicOffer, { params: { id }, body: offer })
      : send(dataAdminRoutes.createPublicOffer, { body: offer }),
  deletePublicOffer: (id: string) => send(dataAdminRoutes.deletePublicOffer, { params: { id } }),
  /** CORR's calendar (screen 32, sixth version): the events entered or loaded of a range. */
  calendarEntries: (from: string, to: string, signal?: AbortSignal) =>
    send(dataAdminRoutes.calendarEntries, { query: { from, to }, signal }),
  saveCalendarEntry: (id: string | null, entry: CalendarEntryInputDto) =>
    id
      ? send(dataAdminRoutes.updateCalendarEntry, { params: { id }, body: entry })
      : send(dataAdminRoutes.createCalendarEntry, { body: entry }),
  deleteCalendarEntry: (id: string) =>
    send(dataAdminRoutes.deleteCalendarEntry, { params: { id } }),
  /** CORR's payment incidents of the Treasuries (eighth version, ROADMAP decision 112). */
  paymentIncidents: (signal?: AbortSignal) => send(dataAdminRoutes.paymentIncidents, { signal }),
  savePaymentIncident: (id: string | null, incident: PaymentIncidentInput) =>
    id
      ? send(dataAdminRoutes.updatePaymentIncident, { params: { id }, body: incident })
      : send(dataAdminRoutes.createPaymentIncident, { body: incident }),
  deletePaymentIncident: (id: string) =>
    send(dataAdminRoutes.deletePaymentIncident, { params: { id } }),
  eodhdStatus: (signal?: AbortSignal) => send(dataAdminRoutes.eodhdStatus, { signal }),
  /** News entered by the Data admin: a new item, or an edit of one. */
  saveNews: (id: string | null, news: NewsWriteDto) =>
    id
      ? send(dataAdminRoutes.updateNews, { params: { id }, body: news })
      : send(dataAdminRoutes.createNews, { body: news }),
  saveDocument: (id: string | null, document: DocumentWriteDto, file: File | null) =>
    id
      ? sendForm(dataAdminRoutes.updateDocument, documentForm(document, file), { params: { id } })
      : sendForm(dataAdminRoutes.createDocument, documentForm(document, file)),
}
