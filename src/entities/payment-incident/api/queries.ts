import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PaymentIncidentInput } from '@/shared/api/contracts'
import { bondsApi, dataAdminApi, marketApi } from '@/shared/api/endpoints'

const STALE = 10 * 60_000

/** The Treasuries' payment incidents (ROADMAP decision 112): DEBT's, a bond's and CORR's lists. */
export const paymentIncidentKeys = {
  all: ['payment-incidents'] as const,
  debt: (country: string) => [...paymentIncidentKeys.all, 'debt', country] as const,
  bond: (id: string) => [...paymentIncidentKeys.all, 'bond', id] as const,
  entries: () => [...paymentIncidentKeys.all, 'entries'] as const,
}

/** GET /debt/{country}/incidents: DEBT's payment history, the state's or the zone's. */
export function useDebtIncidents(country: string) {
  return useQuery({
    queryKey: paymentIncidentKeys.debt(country),
    queryFn: ({ signal }) => marketApi.debtIncidents(country, signal),
    staleTime: STALE,
  })
}

/** GET /bonds/{id}/incidents: the bond's payment incidents, the latest due first. */
export function useBondIncidents(id: string) {
  return useQuery({
    queryKey: paymentIncidentKeys.bond(id),
    queryFn: ({ signal }) => bondsApi.incidents(id, signal),
    staleTime: STALE,
  })
}

/** GET /data/payment-incidents: every incident, for CORR. */
export function usePaymentIncidents() {
  return useQuery({
    queryKey: paymentIncidentKeys.entries(),
    queryFn: ({ signal }) => dataAdminApi.paymentIncidents(signal),
  })
}

/** An incident entered or corrected in CORR; every incident query reads again. */
export function useSavePaymentIncident() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, incident }: { id: string | null; incident: PaymentIncidentInput }) =>
      dataAdminApi.savePaymentIncident(id, incident),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentIncidentKeys.all }),
  })
}

export function useDeletePaymentIncident() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => dataAdminApi.deletePaymentIncident(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentIncidentKeys.all }),
  })
}
