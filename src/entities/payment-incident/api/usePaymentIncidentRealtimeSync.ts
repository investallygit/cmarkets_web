import { useQueryClient } from '@tanstack/react-query'
import { useRealtimeEvent } from '@/shared/realtime'
import { paymentIncidentKeys } from './queries'

/**
 * A PAYMENT_INCIDENTS file published or rolled back, or an incident entered in CORR (both send
 * DataPublished "payment-incidents"): every incident query reads again. Mounted once by the app
 * shell.
 */
export function usePaymentIncidentRealtimeSync() {
  const queryClient = useQueryClient()
  useRealtimeEvent('DataPublished', ({ type }) => {
    if (type === 'payment-incidents')
      void queryClient.invalidateQueries({ queryKey: paymentIncidentKeys.all })
  })
}
