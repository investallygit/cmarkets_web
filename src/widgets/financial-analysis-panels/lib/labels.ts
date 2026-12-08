import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  RATIO_ROWS,
  type FinancialPeriodDto,
  type RatioRowCode,
  type TemplateLineCode,
} from '@/shared/api/contracts'

const isRatio = (code: string): code is RatioRowCode =>
  (RATIO_ROWS as readonly string[]).includes(code)

/** A row's words: the template's line ("Revenue", "Earnings per share (XAF)") or the ratio's. */
export function useRowLabel() {
  const { t } = useTranslation()
  return useCallback(
    (code: TemplateLineCode | RatioRowCode, currency: string) =>
      isRatio(code) ? t(`fa.ratios.${code}`) : t(`fa.lines.${code}`, { currency }),
    [t],
  )
}

/** A column's header: "2025", "H1 2025"; unaudited accounts marked "*". */
export function usePeriodLabel() {
  const { t } = useTranslation()
  return useCallback(
    (period: FinancialPeriodDto) =>
      `${period.period === 'halfYear' ? t('fa.half', { year: period.fiscalYear }) : period.fiscalYear}${
        period.auditStatus === 'unaudited' ? '*' : ''
      }`,
    [t],
  )
}
