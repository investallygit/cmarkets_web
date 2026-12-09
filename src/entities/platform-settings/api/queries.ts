import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { ADMIN_QUERY_ROOT, useRefreshAdminData } from '@/shared/api'
import {
  ACCOUNT_TYPES,
  type AccountType,
  type Permission,
  type SpecialtyInputDto,
} from '@/shared/api/contracts'
import { adminApi, subscriptionsApi } from '@/shared/api/endpoints'

export const settingsKeys = {
  all: [...ADMIN_QUERY_ROOT, 'settings'] as const,
  platform: () => [...settingsKeys.all, 'platform'] as const,
  role: (role: AccountType) => [...settingsKeys.all, 'role', role] as const,
  directory: () => [...settingsKeys.all, 'directory'] as const,
  macro: () => [...settingsKeys.all, 'macro'] as const,
  rfq: () => [...settingsKeys.all, 'rfq'] as const,
  specialties: () => [...settingsKeys.all, 'specialties'] as const,
  demoData: () => [...settingsKeys.all, 'demo-data'] as const,
  paymentInformation: () => [...settingsKeys.all, 'payment-information'] as const,
}

/**
 * GET /payments/information (ROADMAP step 82): what the clients pay to, CMarkets' mobile money
 * numbers and bank account, the settings' account until one is entered.
 */
export function usePaymentInformation() {
  return useQuery({
    queryKey: settingsKeys.paymentInformation(),
    queryFn: ({ signal }) => subscriptionsApi.paymentInformation(signal),
  })
}

/** PUT /payments/information: the numbers and the account as a whole, each change audited. */
export function useSavePaymentInformation() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: subscriptionsApi.savePaymentInformation,
    onSuccess: refresh,
  })
}

/** While a demo data action runs, its status is read again this often. */
const DEMO_DATA_POLL_MS = 3_000

/** GET /admin/demo-data: the demo's rows, the action running and the last one. */
export function useDemoData() {
  return useQuery({
    queryKey: settingsKeys.demoData(),
    queryFn: ({ signal }) => adminApi.demoData(signal),
    refetchInterval: (query) => (query.state.data?.running ? DEMO_DATA_POLL_MS : false),
  })
}

/** POST /admin/demo-data/{restore|remove}: the action starts on the server (202). */
export function useStartDemoData() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: adminApi.startDemoData,
    onSuccess: (status) => queryClient.setQueryData(settingsKeys.demoData(), status),
  })
}

/** GET /admin/settings: quotas, research pricing and moderation, risk-free rate. */
export function usePlatformSettings() {
  return useQuery({
    queryKey: settingsKeys.platform(),
    queryFn: ({ signal }) => adminApi.settings(signal),
  })
}

/** PUT /admin/settings: each change is written to the audit log. */
export function useSavePlatformSettings() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.saveSettings,
    onSuccess: refresh,
  })
}

/** GET /admin/roles/{role}/permissions for the eight account types: the permission matrix. */
export function useRolePermissions() {
  return useQueries({
    queries: ACCOUNT_TYPES.map((role) => ({
      queryKey: settingsKeys.role(role),
      queryFn: ({ signal }: { signal: AbortSignal }) => adminApi.rolePermissions(role, signal),
    })),
    combine: (results) => ({
      data: results.every((result) => result.data)
        ? (Object.fromEntries(
            results.map((result) => [result.data?.role, result.data?.permissions ?? []]),
          ) as Record<AccountType, Permission[]>)
        : undefined,
      isPending: results.some((result) => result.isPending),
      error: results.find((result) => result.error)?.error ?? null,
      refetch: () => Promise.all(results.map((result) => result.refetch())),
    }),
  })
}

/** PUT /admin/roles/{role}/permissions */
export function useSaveRolePermissions() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.saveRolePermissions,
    onSuccess: refresh,
  })
}

/** GET /admin/settings/directory, the prototype's: default contact rules, limits, threshold. */
export function useDirectorySettings() {
  return useQuery({
    queryKey: settingsKeys.directory(),
    queryFn: ({ signal }) => adminApi.directorySettings(signal),
  })
}

/** PUT /admin/settings/directory: each change is written to the audit log. */
export function useSaveDirectorySettings() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.saveDirectorySettings,
    onSuccess: refresh,
  })
}

/** GET /admin/macro/settings: FX's currencies against the XAF and those of its matrix. */
export function useMacroSettings() {
  return useQuery({
    queryKey: settingsKeys.macro(),
    queryFn: ({ signal }) => adminApi.macroSettings(signal),
  })
}

/**
 * PUT /admin/macro/settings: each list changed is written to the audit log; a currency added
 * gets its reference rates with CMarket's next load (at once with EODHD's key).
 */
export function useSaveMacroSettings() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.saveMacroSettings,
    onSuccess: refresh,
  })
}

/**
 * GET /admin/rfq/svt: the RFQ's switch, its minimum trading amount, how long a link's confirmation
 * holds, the licensed SVTs (ROADMAP step 43); ADMCFG, and USER for an SVT account's bank.
 */
export function useRfqSettings(enabled = true) {
  return useQuery({
    queryKey: settingsKeys.rfq(),
    queryFn: ({ signal }) => adminApi.rfqSettings(signal),
    enabled,
  })
}

/** PUT /admin/rfq/svt: each value changed is written to the audit log; the switch reaches everyone. */
export function useSaveRfqSettings() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.saveRfqSettings,
    onSuccess: refresh,
  })
}

/**
 * GET /admin/rfq/audit: the RFQ's compliance export (ROADMAP step 44), every event of the days from
 * `from` to `to` as CSV.
 */
export function useExportRfqAudit() {
  return useMutation({
    mutationFn: ({ from, to }: { from: string; to: string }) => adminApi.rfqAudit(from, to),
  })
}

/** GET /admin/specialties, the prototype's: the closed list and the profiles listing each. */
export function useAdminSpecialties() {
  return useQuery({
    queryKey: settingsKeys.specialties(),
    queryFn: ({ signal }) => adminApi.specialties(signal),
  })
}

/** POST /admin/specialties */
export function useAddSpecialty() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.addSpecialty,
    onSuccess: refresh,
  })
}

/** PUT /admin/specialties/{id}: the names in French and English. */
export function useRenameSpecialty() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: ({ id, name }: { id: string } & SpecialtyInputDto) =>
      adminApi.renameSpecialty(id, { name }),
    onSuccess: refresh,
  })
}

/** DELETE /admin/specialties/{id}: one that no profile lists. */
export function useRemoveSpecialty() {
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: adminApi.removeSpecialty,
    onSuccess: refresh,
  })
}
