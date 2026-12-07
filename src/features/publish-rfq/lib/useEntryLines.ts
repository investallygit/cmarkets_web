import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useDescribeCriteria, type RfqEntry } from '@/entities/rfq'
import type { RfqSetupDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'

/** A request being entered in two lines, as window ① and the drafts write it. */
export interface EntryLines {
  /** "BUY · 500,000,000 XAF · OTA CMR 3 yr 2029". */
  head: string
  /** "Clean price · settlement 02/11/2026 · 5 min · SVT Bank D · anonymous". */
  details: string
}

/** The lines of an entry, its security and SVT named as the setup names them. */
export function useEntryLines(setup: RfqSetupDto): (entry: RfqEntry) => EntryLines {
  const { t } = useTranslation()
  const format = useFormat()
  const describe = useDescribeCriteria()
  return useCallback(
    (entry) => {
      const byCriteria = entry.mode === 'criteria'
      const security = setup.securities.find((candidate) => candidate.id === entry.securityId)
      const svt = setup.svts.find((candidate) => candidate.id === entry.svtId)
      const what = byCriteria
        ? describe({ ...entry.criteria, eligible: 0 }).short
        : (security?.code ?? '')
      const head = [
        t(`rfqTrading.sideUpper.${byCriteria ? 'buy' : entry.side}`),
        entry.faceAmount !== null
          ? `${format.number(entry.faceAmount, 0)} XAF`
          : t('rfqEntry.drafts.noAmount'),
        what,
      ]
      const details = [
        byCriteria ? t('rfqEntry.drafts.byCriteria') : t(`rfqTrading.quoteType.${entry.quoteType}`),
        entry.settlementDate &&
          t('rfqEntry.summary.settlement', { date: format.isoDate(entry.settlementDate) }),
        t('rfqEntry.summary.minutes', { count: entry.duration }),
        svt && t('rfqEntry.summary.svt', { name: svt.name }),
        t(entry.anonymous ? 'rfqEntry.summary.anonymous' : 'rfqEntry.summary.named'),
      ]
      return {
        head: head.filter(Boolean).join(' · '),
        details: details.filter(Boolean).join(' · '),
      }
    },
    [describe, format, setup, t],
  )
}
