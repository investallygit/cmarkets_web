import { useTranslation } from 'react-i18next'
import { SummaryDialog } from '@/shared/ui/SummaryDialog'
import type { useAnswerWindow } from '../model/useAnswerWindow'

/**
 * Window ② of an answer (seventh version, screen 22c, point 4): the security, the price, the
 * yield, the quantity and the SVT as they will be sent; only its button sends.
 */
export function AnswerWindow({ answer }: { answer: ReturnType<typeof useAnswerWindow> }) {
  const { t } = useTranslation()
  const { pending } = answer
  const improving = pending?.responseId != null
  return (
    <SummaryDialog
      open={pending !== null}
      title={t(improving ? 'rfqEntry.answer.titleImprove' : 'rfqEntry.answer.title')}
      intro={t('rfqEntry.answer.intro')}
      rows={pending?.rows ?? []}
      notice={t('rfqEntry.answer.notice')}
      backLabel={t('rfqEntry.answer.edit')}
      confirmLabel={t(improving ? 'rfqEntry.answer.improve' : 'rfqEntry.answer.send')}
      busy={answer.busy}
      error={answer.error?.message}
      footnote={t('rfqEntry.answer.footnote')}
      onBack={answer.back}
      onConfirm={answer.confirm}
    />
  )
}
