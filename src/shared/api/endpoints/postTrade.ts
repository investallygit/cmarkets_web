import type {
  BreakDetailsDto,
  BreakDto,
  BreakFilter,
  BreakUpdateInput,
  ContractNoteInput,
  PostTradeDetailsDto,
  PostTradeImportDto,
  PostTradeQuery,
  PostTradeRowDto,
  PostTradeSettlementInput,
  PostTradeSummaryDto,
  StatementImportDto,
} from '../contracts'
import { answer, route, send, sendBlob, sendForm } from './define'

/**
 * RFQ PTM, the post-trade (CMarket.Api/Controllers/PostTrade; spec section 10, screen 46; ROADMAP
 * step 95): the counters, the agreements and their export, an agreement's confirmations and
 * instruction, the CRCT's statuses keyed in or imported; with step 96, the CRCT statements and their
 * breaks, the contract notes.
 */
export const postTradeRoutes = {
  summary: route('GET', '/posttrade/summary', answer<PostTradeSummaryDto>()),
  agreements: route('GET', '/posttrade/agreements', answer<PostTradeRowDto[]>()),
  exportAgreements: route('GET', '/posttrade/agreements/export', answer<Blob>()),
  agreement: route('GET', '/posttrade/agreements/{id}', answer<PostTradeDetailsDto>()),
  confirm: route('POST', '/posttrade/agreements/{id}/confirm', answer<PostTradeDetailsDto>()),
  reject: route('POST', '/posttrade/agreements/{id}/reject', answer<PostTradeDetailsDto>()),
  reissue: route('POST', '/posttrade/agreements/{id}/instruction', answer<PostTradeDetailsDto>()),
  instructionPdf: route('GET', '/posttrade/agreements/{id}/instruction.pdf', answer<Blob>()),
  instructionXlsx: route('GET', '/posttrade/agreements/{id}/instruction.xlsx', answer<Blob>()),
  settlement: route('PUT', '/posttrade/agreements/{id}/settlement', answer<PostTradeDetailsDto>()),
  importSettlement: route('POST', '/posttrade/settlement/import', answer<PostTradeImportDto>()),
  settlementTemplate: route('GET', '/posttrade/settlement/template', answer<Blob>()),
  importStatement: route('POST', '/posttrade/statements', answer<StatementImportDto>()),
  statementTemplate: route('GET', '/posttrade/statements/template', answer<Blob>()),
  breaks: route('GET', '/posttrade/breaks', answer<BreakDto[]>()),
  break: route('GET', '/posttrade/breaks/{id}', answer<BreakDetailsDto>()),
  updateBreak: route('PUT', '/posttrade/breaks/{id}', answer<BreakDetailsDto>()),
  contractNote: route(
    'POST',
    '/posttrade/agreements/{id}/contract-note',
    answer<PostTradeDetailsDto>(),
  ),
  contractNotePdf: route('GET', '/posttrade/agreements/{id}/contract-note.pdf', answer<Blob>()),
}

export const postTradeApi = {
  summary: (signal?: AbortSignal) => send(postTradeRoutes.summary, { signal }),
  agreements: (query: PostTradeQuery, signal?: AbortSignal) =>
    send(postTradeRoutes.agreements, { query: { ...query }, signal }),
  exportAgreements: (query: PostTradeQuery) =>
    sendBlob(postTradeRoutes.exportAgreements, { query: { ...query } }),
  agreement: (id: string, signal?: AbortSignal) =>
    send(postTradeRoutes.agreement, { params: { id }, signal }),
  /** A signatory of the reader's Back Office confirms its party's terms. */
  confirm: (id: string) => send(postTradeRoutes.confirm, { params: { id } }),
  reject: (id: string, reason: string) =>
    send(postTradeRoutes.reject, { params: { id }, body: { reason } }),
  /** A new version of the instruction, after the CRCT rejected it. */
  reissue: (id: string) => send(postTradeRoutes.reissue, { params: { id } }),
  instruction: (id: string, format: 'pdf' | 'xlsx') =>
    sendBlob(format === 'pdf' ? postTradeRoutes.instructionPdf : postTradeRoutes.instructionXlsx, {
      params: { id },
    }),
  settlement: (id: string, input: PostTradeSettlementInput) =>
    send(postTradeRoutes.settlement, { params: { id }, body: input }),
  /** A CSV or Excel file of the template: all rows or none. */
  importSettlement: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return sendForm(postTradeRoutes.importSettlement, form)
  },
  settlementTemplate: (format: 'csv' | 'xlsx') =>
    sendBlob(postTradeRoutes.settlementTemplate, { query: { format } }),
  /** A statement of CMarket's template, the day it was received and who sent it. */
  importStatement: (file: File, receivedOn: string | null, accountKeeper: string | null) => {
    const form = new FormData()
    form.append('file', file)
    if (receivedOn) form.append('receivedOn', receivedOn)
    if (accountKeeper) form.append('accountKeeper', accountKeeper)
    return sendForm(postTradeRoutes.importStatement, form)
  },
  statementTemplate: (format: 'csv' | 'xlsx') =>
    sendBlob(postTradeRoutes.statementTemplate, { query: { format } }),
  breaks: (status: BreakFilter | null, signal?: AbortSignal) =>
    send(postTradeRoutes.breaks, { query: status ? { status } : {}, signal }),
  break: (id: string, signal?: AbortSignal) =>
    send(postTradeRoutes.break, { params: { id }, signal }),
  updateBreak: (id: string, input: BreakUpdateInput) =>
    send(postTradeRoutes.updateBreak, { params: { id }, body: input }),
  /** The end client written on the note; with an e-mail, the PDF sent there. */
  contractNote: (id: string, input: ContractNoteInput) =>
    send(postTradeRoutes.contractNote, { params: { id }, body: input }),
  contractNotePdf: (id: string) => sendBlob(postTradeRoutes.contractNotePdf, { params: { id } }),
}
