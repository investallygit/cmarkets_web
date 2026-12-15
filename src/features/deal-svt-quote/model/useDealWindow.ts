import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useHitSvtQuote } from '@/entities/svt-quote'
import type { SvtQuoteHitInput } from '@/shared/api/contracts'
import { newIdempotencyKey } from '@/shared/lib/idempotencyKey'
import type { SummaryRow } from '@/shared/ui/SummaryDialog'
import { toast } from '@/shared/ui/toast'

/** A deal checked in window ②, not sent yet. */
export interface PendingDeal {
  input: SvtQuoteHitInput
  rows: SummaryRow[]
  /** One per window: a double click on its button deals once. */
  key: string
}

/**
 * "Deal at posted price" in two steps, as every action of the RFQ (seventh version, screen 22c,
 * window ②): the form opens the window, whose own button alone deals, once per key. A 409 says the
 * size moved: the window closes and the quotes are read again, the error said under the form.
 */
export function useDealWindow(quoteId: string, onDealt: () => void) {
  const { t } = useTranslation()
  const hit = useHitSvtQuote()
  const [pending, setPending] = useState<PendingDeal | null>(null)
  return {
    pending,
    busy: hit.isPending,
    error: hit.error,
    open: (deal: Omit<PendingDeal, 'key'>) => {
      hit.reset()
      setPending({ ...deal, key: newIdempotencyKey() })
    },
    back: () => setPending(null),
    confirm: () => {
      if (!pending) return
      hit.mutate(
        { id: quoteId, input: pending.input, key: pending.key },
        {
          onSuccess: (deal) => {
            toast.success(t('rfqQuotes.deal.done', { number: deal.number }))
            setPending(null)
            onDealt()
          },
          onError: () => setPending(null),
        },
      )
    },
  }
}
