import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  AuditReportInput,
  BankPrudentialInput,
  StatementModel,
  StatementEntryCreateInput,
  StatementEntryDto,
  StatementEntryInput,
  StatementState,
} from '@/shared/api/contracts'
import { financialEntryApi } from '@/shared/api/endpoints'
import { fundamentalsKeys } from './queries'

/** The Data admin's entries of audited accounts (screen 36's steps 1 to 5, on IMP). */
export const financialEntryKeys = {
  all: ['financial-entries'] as const,
  template: (model: StatementModel) => [...financialEntryKeys.all, 'template', model] as const,
  prudential: () => [...financialEntryKeys.all, 'prudential'] as const,
  freeFloats: () => [...financialEntryKeys.all, 'free-floats'] as const,
  reports: (securityId: string | null) =>
    [...financialEntryKeys.all, 'reports', securityId] as const,
  list: (state: StatementState | null) => [...financialEntryKeys.all, 'list', state] as const,
  entry: (id: string) => [...financialEntryKeys.all, 'entry', id] as const,
}

/** A template's lines: the company's (SYSCOHADA) or the bank's (COBAC). */
export function useStatementTemplate(model: StatementModel = 'company') {
  return useQuery({
    queryKey: financialEntryKeys.template(model),
    queryFn: ({ signal }) => financialEntryApi.template(model, signal),
    staleTime: Infinity,
  })
}

/** The banks' prudential disclosures entered (BANK_PRUDENTIAL), the latest year first. */
export function useBankPrudential() {
  return useQuery({
    queryKey: financialEntryKeys.prudential(),
    queryFn: ({ signal }) => financialEntryApi.prudential(signal),
  })
}

/** A disclosure entered: the list and the FA tab's figures read again. */
export function useSaveBankPrudential() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: BankPrudentialInput) => financialEntryApi.savePrudential(input),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: financialEntryKeys.prudential() }),
        client.invalidateQueries({ queryKey: fundamentalsKeys.all }),
      ]),
  })
}

/** BVMAC's shares and their free float, which LIQ's turnover reads (ROADMAP decision 74). */
export function useFreeFloats() {
  return useQuery({
    queryKey: financialEntryKeys.freeFloats(),
    queryFn: ({ signal }) => financialEntryApi.freeFloats(signal),
  })
}

/** A share's free float entered, or cleared with null: the list read again. */
export function useSaveFreeFloat() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      securityId,
      freeFloatPct,
    }: {
      securityId: string
      freeFloatPct: number | null
    }) => financialEntryApi.saveFreeFloat(securityId, freeFloatPct),
    onSuccess: () => client.invalidateQueries({ queryKey: financialEntryKeys.freeFloats() }),
  })
}

/** The audited reports uploaded, an issuer's with its id. */
export function useAuditReports(securityId: string | null) {
  return useQuery({
    queryKey: financialEntryKeys.reports(securityId),
    queryFn: ({ signal }) => financialEntryApi.auditReports(securityId, signal),
  })
}

/** The entries, those waiting for an approval first. */
export function useStatementEntries(state: StatementState | null = null) {
  return useQuery({
    queryKey: financialEntryKeys.list(state),
    queryFn: ({ signal }) => financialEntryApi.entries(state, signal),
  })
}

export function useStatementEntry(id: string | null) {
  return useQuery({
    queryKey: financialEntryKeys.entry(id ?? ''),
    queryFn: ({ signal }) => financialEntryApi.entry(id ?? '', signal),
    enabled: id !== null,
  })
}

/**
 * The entry's actions: each answer replaces the entry in the cache and refreshes the lists; an
 * approval refreshes the accounts the FA tab reads.
 */
export function useStatementEntryActions() {
  const client = useQueryClient()
  const settle = (entry: StatementEntryDto) => {
    client.setQueryData(financialEntryKeys.entry(entry.id), entry)
    void client.invalidateQueries({ queryKey: [...financialEntryKeys.all, 'list'] })
    if (entry.state === 'published')
      void client.invalidateQueries({ queryKey: fundamentalsKeys.all })
    return entry
  }
  return {
    /** An audited report's PDF, as the Data admin checks it. */
    reportFile: useMutation({
      mutationFn: ({ id, securityId }: { id: string; securityId: string }) =>
        financialEntryApi.reportFile(id, securityId),
    }),
    uploadReport: useMutation({
      mutationFn: (input: AuditReportInput) => financialEntryApi.uploadAuditReport(input),
      onSuccess: () =>
        client.invalidateQueries({ queryKey: [...financialEntryKeys.all, 'reports'] }),
    }),
    create: useMutation({
      mutationFn: (input: StatementEntryCreateInput) => financialEntryApi.create(input),
      onSuccess: settle,
    }),
    importFile: useMutation({
      mutationFn: ({ file, entryId }: { file: File; entryId: string | null }) =>
        financialEntryApi.importFile(file, entryId),
      onSuccess: settle,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: StatementEntryInput }) =>
        financialEntryApi.update(id, input),
      onSuccess: settle,
    }),
    submit: useMutation({ mutationFn: financialEntryApi.submit, onSuccess: settle }),
    approve: useMutation({ mutationFn: financialEntryApi.approve, onSuccess: settle }),
    sendBack: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) =>
        financialEntryApi.sendBack(id, reason),
      onSuccess: settle,
    }),
    discard: useMutation({
      mutationFn: financialEntryApi.discard,
      onSuccess: (_, id) => {
        client.removeQueries({ queryKey: financialEntryKeys.entry(id) })
        return client.invalidateQueries({ queryKey: [...financialEntryKeys.all, 'list'] })
      },
    }),
  }
}
