import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useRealtimeEvent } from '@/shared/realtime'
import { toast } from '@/shared/ui/toast'
import { backtestKeys } from './queries'

/**
 * BacktestCompleted (screen 39): a backtest's job ran; BT reads it and the list again, and a toast
 * says so on any screen. A CEMAC_BOND_INDEX file published reads the universe again. Mounted once
 * by the app shell.
 */
export function useBacktestRealtimeSync() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  useRealtimeEvent('BacktestCompleted', ({ backtestId, status }) => {
    void queryClient.invalidateQueries({ queryKey: backtestKeys.backtest(backtestId) })
    void queryClient.invalidateQueries({ queryKey: backtestKeys.list() })
    if (status === 'done') toast.success(t('bt.toast.done'))
    else toast.error(t('bt.toast.failed'))
  })
  // A CEMAC_BOND_INDEX file published: OTA CEMAC's first month may move.
  useRealtimeEvent('DataPublished', ({ type }) => {
    if (type === 'cemac-bond-index')
      void queryClient.invalidateQueries({ queryKey: backtestKeys.universe() })
  })
}
