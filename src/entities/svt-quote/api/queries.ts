import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  SvtQuoteHitInput,
  SvtQuoteInput,
  SvtQuotePostInput,
  SvtQuoteQuery,
} from '@/shared/api/contracts'
import { rfqApi } from '@/shared/api/endpoints'

/** Under the RFQ's keys (`['rfq']`): what reads the whole RFQ again reads the quotes too. */
export const svtQuoteKeys = {
  all: ['rfq', 'quotes'] as const,
  lists: () => ['rfq', 'quotes', 'list'] as const,
  list: (query: SvtQuoteQuery) => ['rfq', 'quotes', 'list', query] as const,
  summary: () => ['rfq', 'quotes', 'summary'] as const,
  depth: (securityId: string) => ['rfq', 'quotes', 'depth', securityId] as const,
  desk: () => ['rfq', 'quotes', 'desk'] as const,
  mine: () => ['rfq', 'quotes', 'mine'] as const,
}

/** GET /quotes: the live quotes, filtered, by security then best price. */
export function useSvtQuotes(query: SvtQuoteQuery) {
  return useQuery({
    queryKey: svtQuoteKeys.list(query),
    queryFn: ({ signal }) => rfqApi.quotes(query, signal),
  })
}

/** GET /quotes/summary: the tab's counters. */
export function useSvtQuoteSummary() {
  return useQuery({
    queryKey: svtQuoteKeys.summary(),
    queryFn: ({ signal }) => rfqApi.quoteSummary(signal),
  })
}

/** GET /quotes/depth: the line picked, its quotes, fair value and last agreements. */
export function useSvtQuoteDepth(securityId: string | null) {
  return useQuery({
    queryKey: svtQuoteKeys.depth(securityId ?? ''),
    queryFn: ({ signal }) => rfqApi.quoteDepth(securityId!, signal),
    enabled: securityId !== null,
  })
}

/** GET /quotes/desk: whether the reader quotes, deals, through which SVTs, the value dates. */
export function useSvtQuoteDesk() {
  return useQuery({
    queryKey: svtQuoteKeys.desk(),
    queryFn: ({ signal }) => rfqApi.quoteDesk(signal),
  })
}

/** GET /quotes/mine, for a trader of an SVT only. */
export function useMySvtQuotes(enabled: boolean) {
  return useQuery({
    queryKey: svtQuoteKeys.mine(),
    queryFn: ({ signal }) => rfqApi.myQuotes(signal),
    enabled,
  })
}

/** Every quote's view read again after a change: the list, the counters, the depth, "My quotes". */
function useRefreshQuotes() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: svtQuoteKeys.all })
}

/** POST /quotes */
export function usePostSvtQuote() {
  const refresh = useRefreshQuotes()
  return useMutation({
    mutationFn: (input: SvtQuotePostInput) => rfqApi.postQuote(input),
    onSuccess: refresh,
  })
}

/** PUT /quotes/{id} */
export function useAmendSvtQuote() {
  const refresh = useRefreshQuotes()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SvtQuoteInput }) =>
      rfqApi.amendQuote(id, input),
    onSuccess: refresh,
  })
}

/** DELETE /quotes/{id} */
export function useWithdrawSvtQuote() {
  const refresh = useRefreshQuotes()
  return useMutation({ mutationFn: (id: string) => rfqApi.withdrawQuote(id), onSettled: refresh })
}

/**
 * POST /quotes/{id}/hit: the agreement made at the posted price; the quotes and the agreements
 * read again after it, a 409 included, which says the size moved.
 */
export function useHitSvtQuote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input, key }: { id: string; input: SvtQuoteHitInput; key: string }) =>
      rfqApi.hitQuote(id, input, key),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: svtQuoteKeys.all })
      void queryClient.invalidateQueries({ queryKey: ['rfq', 'agreements'] })
    },
  })
}

/** POST /quotes/import: a file of the template, all rows or none. */
export function useImportSvtQuotes() {
  const refresh = useRefreshQuotes()
  return useMutation({ mutationFn: (file: File) => rfqApi.importQuotes(file), onSuccess: refresh })
}

/** GET /quotes/import/template: the template as a Blob. */
export function useSvtQuoteTemplate() {
  return useMutation({ mutationFn: (format: 'csv' | 'xlsx') => rfqApi.quoteTemplate(format) })
}
