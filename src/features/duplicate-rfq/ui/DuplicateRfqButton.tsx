import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useDuplicateRfq } from '@/entities/rfq'
import { routes } from '@/shared/routes/paths'
import { Button } from '@/shared/ui/form/Button'
import { toast } from '@/shared/ui/toast'

/**
 * Screen 22c's "Duplicate" (spec: "opens a new pre-filled request in RFQ Trading, as a draft";
 * POST /rfq/{id}/duplicate): a draft of the author's request or draft, its settlement date moved
 * when it has passed, opened in the new request (`?draft=`).
 */
export function DuplicateRfqButton({ id, number }: { id: string; number: string | null }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const duplicate = useDuplicateRfq()
  return (
    <Button
      variant="info"
      className="flex-1"
      busy={duplicate.isPending}
      onClick={() =>
        duplicate.mutate(id, {
          onSuccess: (draft) => {
            toast.info(
              t('rfqOrg.detail.duplicated', { number: number ?? t('rfqOrg.detail.draft') }),
            )
            void navigate(`${routes.rfq}?draft=${draft.id}`)
          },
          onError: (error) =>
            toast.error(t('rfqOrg.detail.duplicateFailed', { message: error.message })),
        })
      }
    >
      {t('rfqOrg.detail.duplicate')}
    </Button>
  )
}
