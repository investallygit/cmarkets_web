import type {
  ExternalTradeImportDto,
  PrimaryAllocationInput,
  SvtAuctionDto,
  SvtCommitmentsDto,
  SvtComplianceDto,
  SvtComplianceSettingsDto,
  StaffSvtReportDto,
  SvtContactDto,
  SvtQuarterlyReportDto,
  SvtReportHistoryDto,
  SvtReportKind,
  SvtReportStateDto,
  SvtStateCriteriaInput,
  SvtWeeklyReportDto,
} from '../contracts'
import { answer, route, send, sendBlob, sendForm } from './define'

/**
 * SVT REP, the SVT's compliance (CMarket.Api/Controllers/Svt; spec section 10, screen 47; ROADMAP
 * step 97): the assessment, the weekly and quarterly reports, their approvals, sending and history,
 * the off-platform trades, the primary allocations, the contacts and the code of conduct.
 */
export const svtRoutes = {
  compliance: route('GET', '/svt/compliance', answer<SvtComplianceDto>()),
  reports: route('GET', '/svt/reports', answer<SvtReportHistoryDto[]>()),
  weekly: route('GET', '/svt/reports/weekly/{week}', answer<SvtWeeklyReportDto>()),
  approveWeekly: route('POST', '/svt/reports/weekly/{week}/approve', answer<SvtReportStateDto>()),
  sendWeekly: route('POST', '/svt/reports/weekly/{week}/send', answer<SvtReportStateDto>()),
  weeklyFile: route('GET', '/svt/reports/weekly/{week}/file', answer<Blob>()),
  quarterly: route('GET', '/svt/reports/quarterly/{quarter}', answer<SvtQuarterlyReportDto>()),
  approveQuarterly: route(
    'POST',
    '/svt/reports/quarterly/{quarter}/approve',
    answer<SvtReportStateDto>(),
  ),
  sendQuarterly: route(
    'POST',
    '/svt/reports/quarterly/{quarter}/send',
    answer<SvtReportStateDto>(),
  ),
  quarterlyFile: route('GET', '/svt/reports/quarterly/{quarter}/file', answer<Blob>()),
  importTrades: route('POST', '/svt/external-trades/import', answer<ExternalTradeImportDto>()),
  tradesTemplate: route('GET', '/svt/external-trades/template', answer<Blob>()),
  allocations: route('GET', '/svt/primary-allocations', answer<SvtAuctionDto[]>()),
  keyAllocation: route('POST', '/svt/primary-allocations', answer<SvtAuctionDto>()),
  removeAllocation: route('DELETE', '/svt/primary-allocations/{auctionId}'),
  contacts: route('GET', '/svt/contacts', answer<SvtCommitmentsDto>()),
  updateContacts: route('PUT', '/svt/contacts', answer<SvtCommitmentsDto>()),
  contactsSent: route('POST', '/svt/contacts/sent', answer<SvtCommitmentsDto>()),
  acceptCode: route('POST', '/svt/code-of-conduct/accept', answer<SvtCommitmentsDto>()),
}

/** The Admin's part in ADMCFG (CMarket.Api/Controllers/Admin/AdminSvtComplianceController). */
export const adminSvtComplianceRoutes = {
  svtCompliance: route('GET', '/admin/svt-compliance', answer<SvtComplianceSettingsDto>()),
  updateSvtState: route(
    'PUT',
    '/admin/svt-compliance/states/{state}',
    answer<SvtComplianceSettingsDto>(),
  ),
  publishSvtCode: route(
    'POST',
    '/admin/svt-compliance/code-of-conduct',
    answer<SvtComplianceSettingsDto>(),
  ),
}

/** The SVTs' sent reports as CMarket's staff read them (Controllers/Admin/AdminSvtReportsController). */
export const adminSvtReportRoutes = {
  staffReports: route('GET', '/admin/svt-reports', answer<StaffSvtReportDto[]>()),
  staffReportFile: route('GET', '/admin/svt-reports/{id}/file', answer<Blob>()),
}

export const svtApi = {
  compliance: (state: string | null, year: number | null, signal?: AbortSignal) =>
    send(svtRoutes.compliance, {
      query: { ...(state ? { state } : {}), ...(year ? { year: String(year) } : {}) },
      signal,
    }),
  reports: (state: string | null, signal?: AbortSignal) =>
    send(svtRoutes.reports, { query: state ? { state } : {}, signal }),
  weekly: (week: string, state: string, signal?: AbortSignal) =>
    send(svtRoutes.weekly, { params: { week }, query: { state }, signal }),
  quarterly: (quarter: string, state: string, signal?: AbortSignal) =>
    send(svtRoutes.quarterly, { params: { quarter }, query: { state }, signal }),
  /** A user of the SVT approves the figures as they are; two different users before the sending. */
  approve: (kind: SvtReportKind, period: string, state: string) =>
    kind === 'weekly'
      ? send(svtRoutes.approveWeekly, { params: { week: period }, query: { state } })
      : send(svtRoutes.approveQuarterly, { params: { quarter: period }, query: { state } }),
  send: (kind: SvtReportKind, period: string, state: string) =>
    kind === 'weekly'
      ? send(svtRoutes.sendWeekly, { params: { week: period }, query: { state } })
      : send(svtRoutes.sendQuarterly, { params: { quarter: period }, query: { state } }),
  /** The report's Excel file, as its figures are now. */
  file: (kind: SvtReportKind, period: string, state: string) =>
    kind === 'weekly'
      ? sendBlob(svtRoutes.weeklyFile, { params: { week: period }, query: { state } })
      : sendBlob(svtRoutes.quarterlyFile, { params: { quarter: period }, query: { state } }),
  /** The SVT_TRADES file: all rows or none; a known reference corrects its trade. */
  importTrades: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return sendForm(svtRoutes.importTrades, form)
  },
  tradesTemplate: (format: 'csv' | 'xlsx') =>
    sendBlob(svtRoutes.tradesTemplate, { query: { format } }),
  allocations: (state: string, year: number | null, signal?: AbortSignal) =>
    send(svtRoutes.allocations, {
      query: { state, ...(year ? { year: String(year) } : {}) },
      signal,
    }),
  keyAllocation: (input: PrimaryAllocationInput) => send(svtRoutes.keyAllocation, { body: input }),
  removeAllocation: (auctionId: string) =>
    send(svtRoutes.removeAllocation, { params: { auctionId } }),
  contacts: (signal?: AbortSignal) => send(svtRoutes.contacts, { signal }),
  updateContacts: (contacts: SvtContactDto[]) =>
    send(svtRoutes.updateContacts, { body: { contacts } }),
  contactsSent: () => send(svtRoutes.contactsSent, {}),
  acceptCode: (codeId: string) => send(svtRoutes.acceptCode, { body: { codeId } }),
  settings: (signal?: AbortSignal) => send(adminSvtComplianceRoutes.svtCompliance, { signal }),
  updateState: (state: string, input: SvtStateCriteriaInput) =>
    send(adminSvtComplianceRoutes.updateSvtState, { params: { state }, body: input }),
  publishCode: (version: string, text: string) =>
    send(adminSvtComplianceRoutes.publishSvtCode, { body: { version, text } }),
  /** The reports the SVTs sent, the latest first, for a State or all. */
  staffReports: (state: string | null, signal?: AbortSignal) =>
    send(adminSvtReportRoutes.staffReports, { query: state ? { state } : {}, signal }),
  /** A sent report's Excel file; the download is logged in the audit log. */
  staffReportFile: (id: string) =>
    sendBlob(adminSvtReportRoutes.staffReportFile, { params: { id } }),
}
