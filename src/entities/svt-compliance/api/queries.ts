import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  PrimaryAllocationInput,
  SvtContactDto,
  SvtReportKind,
  SvtStateCriteriaInput,
} from '@/shared/api/contracts'
import { svtApi } from '@/shared/api/endpoints'

/** SVT REP's keys (screen 47): what an approval, an import or an allocation changes reads again. */
export const svtComplianceKeys = {
  all: ['svt-compliance'] as const,
  compliance: (state: string | null, year: number | null) =>
    ['svt-compliance', 'assessment', state, year] as const,
  report: (kind: SvtReportKind, period: string, state: string) =>
    ['svt-compliance', 'report', kind, period, state] as const,
  history: () => ['svt-compliance', 'history'] as const,
  allocations: (state: string, year: number | null) =>
    ['svt-compliance', 'allocations', state, year] as const,
  commitments: () => ['svt-compliance', 'commitments'] as const,
}

/** The Admin's keys start with `admin`: an Admin action reads them all again. */
const settingsKey = ['admin', 'svt-compliance'] as const

function useRefresh() {
  const queryClient = useQueryClient()
  return () => void queryClient.invalidateQueries({ queryKey: svtComplianceKeys.all })
}

/** GET /svt/compliance: the assessment of a State (its first by default) and a year. */
export function useSvtCompliance(state: string | null, year: number | null) {
  return useQuery({
    queryKey: svtComplianceKeys.compliance(state, year),
    queryFn: ({ signal }) => svtApi.compliance(state, year, signal),
  })
}

/** GET /svt/reports/weekly/{week}: "current" for the last week over. */
export function useWeeklyReport(week: string, state: string | null) {
  return useQuery({
    queryKey: svtComplianceKeys.report('weekly', week, state ?? ''),
    queryFn: ({ signal }) => svtApi.weekly(week, state!, signal),
    enabled: state !== null,
  })
}

/** GET /svt/reports/quarterly/{quarter}: "current" for the quarter under way. */
export function useQuarterlyReport(quarter: string, state: string | null) {
  return useQuery({
    queryKey: svtComplianceKeys.report('quarterly', quarter, state ?? ''),
    queryFn: ({ signal }) => svtApi.quarterly(quarter, state!, signal),
    enabled: state !== null,
  })
}

/** GET /svt/reports: the submission history, every State's. */
export function useSvtReports() {
  return useQuery({
    queryKey: svtComplianceKeys.history(),
    queryFn: ({ signal }) => svtApi.reports(null, signal),
  })
}

/** POST .../approve: the reader approves the report's figures as they are. */
export function useApproveSvtReport() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (input: { kind: SvtReportKind; period: string; state: string }) =>
      svtApi.approve(input.kind, input.period, input.state),
    onSettled: refresh,
  })
}

/** POST .../send: the figures two users approved go to the State's addresses. */
export function useSendSvtReport() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (input: { kind: SvtReportKind; period: string; state: string }) =>
      svtApi.send(input.kind, input.period, input.state),
    onSettled: refresh,
  })
}

/** GET .../file: the report's Excel file, a Blob. */
/** GET /admin/svt-reports: the SVTs' sent reports, for CMarket's staff on RFQ REP. */
export function useStaffSvtReports(state: string | null) {
  return useQuery({
    queryKey: [...settingsKey, 'reports', state] as const,
    queryFn: ({ signal }) => svtApi.staffReports(state, signal),
  })
}

/** GET /admin/svt-reports/{id}/file: a sent report's Excel file, its download logged. */
export function useStaffSvtReportFile() {
  return useMutation({ mutationFn: (id: string) => svtApi.staffReportFile(id) })
}

export function useSvtReportFile() {
  return useMutation({
    mutationFn: (input: { kind: SvtReportKind; period: string; state: string }) =>
      svtApi.file(input.kind, input.period, input.state),
  })
}

/** POST /svt/external-trades/import: the SVT_TRADES file, all rows or none. */
export function useImportExternalTrades() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (file: File) => svtApi.importTrades(file), onSuccess: refresh })
}

/** GET /svt/external-trades/template: the template, a Blob. */
export function useExternalTradesTemplate() {
  return useMutation({ mutationFn: (format: 'csv' | 'xlsx') => svtApi.tradesTemplate(format) })
}

/** GET /svt/primary-allocations: the State's auctions of the year and what the SVT keyed. */
export function usePrimaryAllocations(state: string | null, year: number | null) {
  return useQuery({
    queryKey: svtComplianceKeys.allocations(state ?? '', year),
    queryFn: ({ signal }) => svtApi.allocations(state!, year, signal),
    enabled: state !== null,
  })
}

/** POST /svt/primary-allocations: what the SVT bid and was awarded at an auction. */
export function useKeyAllocation() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (input: PrimaryAllocationInput) => svtApi.keyAllocation(input),
    onSuccess: refresh,
  })
}

/** DELETE /svt/primary-allocations/{auctionId}. */
export function useRemoveAllocation() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (auctionId: string) => svtApi.removeAllocation(auctionId),
    onSuccess: refresh,
  })
}

/** GET /svt/contacts: the contacts, their deadline, the code of conduct. */
export function useSvtCommitments() {
  return useQuery({
    queryKey: svtComplianceKeys.commitments(),
    queryFn: ({ signal }) => svtApi.contacts(signal),
  })
}

export function useUpdateSvtContacts() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (contacts: SvtContactDto[]) => svtApi.updateContacts(contacts),
    onSuccess: refresh,
  })
}

export function useMarkContactsSent() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: () => svtApi.contactsSent(), onSuccess: refresh })
}

export function useAcceptCodeOfConduct() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (codeId: string) => svtApi.acceptCode(codeId),
    onSettled: refresh,
  })
}

/** GET /admin/svt-compliance: ADMCFG's criteria per State and the code of conduct. */
export function useSvtComplianceSettings() {
  return useQuery({ queryKey: settingsKey, queryFn: ({ signal }) => svtApi.settings(signal) })
}

export function useUpdateSvtState() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ state, input }: { state: string; input: SvtStateCriteriaInput }) =>
      svtApi.updateState(state, input),
    onSuccess: (settings) => queryClient.setQueryData(settingsKey, settings),
  })
}

export function usePublishCodeOfConduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ version, text }: { version: string; text: string }) =>
      svtApi.publishCode(version, text),
    onSuccess: (settings) => queryClient.setQueryData(settingsKey, settings),
  })
}
