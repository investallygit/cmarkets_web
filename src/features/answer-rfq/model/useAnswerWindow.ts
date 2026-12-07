import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useImproveRfqAnswer, useSendRfqAnswer } from '@/entities/rfq'
import type { RfqAnswerInput } from '@/shared/api/contracts'
import { newIdempotencyKey } from '@/shared/lib/idempotencyKey'
import { toast } from '@/shared/ui/toast'
import type { SummaryRow } from '@/shared/ui/SummaryDialog'

/** An answer checked in window ②, not sent yet. */
export interface PendingAnswer {
  input: RfqAnswerInput
  /** The answer in force it improves; null for a new one. */
  responseId: string | null
  rows: SummaryRow[]
  /** One per window: a double click on its button sends once. */
  key: string
}

/**
 * "Send my answer" and "Improve" in two steps (seventh version, screen 22c, point 4; ROADMAP
 * decision 67): the form opens window ② on the answer, whose own button alone sends it, once per
 * key. The answer's errors stay readable under the form once the window is closed.
 */
export function useAnswerWindow(request: { id: string; number: string }, onSent: () => void) {
  const { t } = useTranslation()
  const send = useSendRfqAnswer()
  const improve = useImproveRfqAnswer()
  const [pending, setPending] = useState<PendingAnswer | null>(null)
  const done = (kind: 'sent' | 'improved') => () => {
    toast.success(t(`rfqTrading.answer.${kind}`, { number: request.number }))
    setPending(null)
    onSent()
  }
  return {
    pending,
    busy: send.isPending || improve.isPending,
    error: send.error ?? improve.error,
    open: (answer: Omit<PendingAnswer, 'key'>) => {
      send.reset()
      improve.reset()
      setPending({ ...answer, key: newIdempotencyKey() })
    },
    back: () => setPending(null),
    confirm: () => {
      if (!pending) return
      const { input, key, responseId } = pending
      if (responseId)
        improve.mutate({ id: request.id, responseId, input, key }, { onSuccess: done('improved') })
      else send.mutate({ id: request.id, input, key }, { onSuccess: done('sent') })
    },
  }
}
