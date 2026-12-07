import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { formatFace, REJECTION_REASONS } from '@/entities/rfq'
import type { RfqRejectionReason, RfqTimelineEventDto } from '@/shared/api/contracts'
import type { Locale } from '@/shared/lib/format'

/**
 * A tracking line as the mockup writes it: "Published after confirmation · 46 traders", "4
 * responses received", "Selection confirmed: 3 agreements, 500 M", "Bank D (SVT): approved".
 */
export function useTimelineText(): (event: RfqTimelineEventDto, locale: Locale) => string {
  const { t } = useTranslation()
  return useCallback(
    (event, locale) => {
      const name = event.name ?? ''
      const count = event.count ?? 0
      switch (event.kind) {
        case 'published':
          return event.confirmed && event.count !== null
            ? t('rfqOrg.timeline.publishedConfirmed', { count })
            : t('rfqOrg.timeline.published')
        case 'responses':
          return t('rfqOrg.timeline.responses', { count })
        case 'selectionConfirmed':
          return t('rfqOrg.timeline.selectionConfirmed', {
            count,
            amount: event.amount === null ? '—' : formatFace(event.amount, locale),
          })
        case 'svtRejected': {
          const reason = REJECTION_REASONS.find((known) => known === event.detail) as
            RfqRejectionReason | undefined
          return t('rfqOrg.timeline.svtRejected', {
            name,
            reason: reason ? t(`svt.reasons.${reason}`) : '',
          })
        }
        case 'svtApproved':
        case 'svtExpired':
        case 'svtPending':
        case 'ticketSent':
        case 'agreementCancelled':
          return t(`rfqOrg.timeline.${event.kind}`, { name })
        default:
          return t(`rfqOrg.timeline.${event.kind}`)
      }
    },
    [t],
  )
}
