import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isApiError } from '@/shared/api'
import type { RfqDraftInput } from '@/shared/api/contracts'
import { rfqApi } from '@/shared/api/endpoints'
import { rfqKeys } from './queries'

/** GET /rfq/drafts: the trader's drafts (seventh version, ROADMAP decision 66), last changed first. */
export function useRfqDrafts(enabled = true) {
  return useQuery({
    queryKey: rfqKeys.drafts(),
    queryFn: ({ signal }) => rfqApi.drafts(signal),
    enabled,
  })
}

/** POST /rfq the first time, PUT /rfq/{id} after: the entry kept as a draft, its author's alone. */
export function useSaveRfqDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: RfqDraftInput }) =>
      id ? rfqApi.updateDraft(id, input) : rfqApi.saveDraft(input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: rfqKeys.drafts() }),
  })
}

/** DELETE /rfq/{id} ("Discard the request and leave"): a draft gone already is no error. */
export function useDiscardRfqDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      rfqApi.discardDraft(id).catch((error: unknown) => {
        if (!isApiError(error, 404)) throw error
      }),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: rfqKeys.drafts() }),
  })
}

/**
 * POST /rfq/{id}/confirmation: window ②, the draft checked as publishing would check it, its
 * summary from the server and the token that publishes it.
 */
export function useOpenRfqConfirmation() {
  return useMutation({ mutationFn: rfqApi.openConfirmation })
}
