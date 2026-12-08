import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { BacktestRunDto, BacktestStatus } from '@/shared/api/contracts'
import { backtestsApi } from '@/shared/api/endpoints'

/** The universe moves with the month: a new month complete, a new ETF. */
const UNIVERSE_STALE = 30 * 60_000

/** While the job runs: BacktestCompleted refreshes it, this in case the event is missed. */
const RUNNING_POLL = 5_000

export const backtestKeys = {
  all: ['backtests'] as const,
  list: () => [...backtestKeys.all, 'list'] as const,
  universe: () => [...backtestKeys.all, 'universe'] as const,
  backtest: (id: string) => [...backtestKeys.all, 'backtest', id] as const,
  series: (id: string) => [...backtestKeys.all, 'series', id] as const,
  annual: (id: string) => [...backtestKeys.all, 'annual', id] as const,
  contributions: (id: string) => [...backtestKeys.all, 'contributions', id] as const,
}

export const isRunning = (status: BacktestStatus | undefined) =>
  status === 'queued' || status === 'running'

/** GET /backtests: the user's backtests and the account type's limit. */
export function useBacktests() {
  return useQuery({
    queryKey: backtestKeys.list(),
    queryFn: ({ signal }) => backtestsApi.list(signal),
  })
}

/** GET /backtests/universe: the ETFs, BVMAC's shares and CMarket's indices, and the last month. */
export function useBacktestUniverse() {
  return useQuery({
    queryKey: backtestKeys.universe(),
    queryFn: ({ signal }) => backtestsApi.universe(signal),
    staleTime: UNIVERSE_STALE,
  })
}

/** GET /backtests/{id}: polled while its job runs. */
export function useBacktest(id: string | null) {
  return useQuery({
    queryKey: backtestKeys.backtest(id ?? ''),
    queryFn: ({ signal }) => backtestsApi.backtest(id ?? '', signal),
    enabled: id !== null,
    refetchInterval: (query) => (isRunning(query.state.data?.status) ? RUNNING_POLL : false),
  })
}

/** The results of a done backtest: they never change once written. */
function useDone<T>(
  key: readonly unknown[],
  id: string | null,
  done: boolean,
  read: (id: string, signal: AbortSignal) => Promise<T>,
) {
  return useQuery({
    queryKey: key,
    queryFn: ({ signal }) => read(id ?? '', signal),
    enabled: id !== null && done,
    staleTime: Infinity,
  })
}

export const useBacktestSeries = (id: string | null, done: boolean) =>
  useDone(backtestKeys.series(id ?? ''), id, done, backtestsApi.series)

export const useBacktestAnnual = (id: string | null, done: boolean) =>
  useDone(backtestKeys.annual(id ?? ''), id, done, backtestsApi.annual)

export const useBacktestContributions = (id: string | null, done: boolean) =>
  useDone(backtestKeys.contributions(id ?? ''), id, done, backtestsApi.contributions)

/** POST /backtests: queued; the list reads again. */
export function useRunBacktest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: BacktestRunDto) => backtestsApi.run(input),
    onSuccess: (backtest) => {
      queryClient.setQueryData(backtestKeys.backtest(backtest.id), backtest)
      void queryClient.invalidateQueries({ queryKey: backtestKeys.list() })
    },
  })
}

/** DELETE /backtests/{id}: a place freed under the limit. */
export function useDeleteBacktest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => backtestsApi.remove(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: backtestKeys.backtest(id) })
      void queryClient.invalidateQueries({ queryKey: backtestKeys.list() })
    },
  })
}
