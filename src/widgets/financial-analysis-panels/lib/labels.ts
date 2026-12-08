import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BANK_RATIO_ROWS,
  RATIO_ROWS,
  type BankRatioRowCode,
  type BankRowCode,
  type FinancialPeriodDto,
  type RatioRowCode,
  type TemplateLineCode,
} from '@/shared/api/contracts'

const isRatio = (code: string): code is RatioRowCode =>
  (RATIO_ROWS as readonly string[]).includes(code)

const isBankRatio = (code: string): code is BankRatioRowCode =>
  (BANK_RATIO_ROWS as readonly string[]).includes(code)

/**
 * A row's words: the template's line ("Revenue", "Net banking income (NBI)", "Earnings per share
 * (XAF)"), a company ratio's or a bank ratio's.
 */
export function useRowLabel() {
  const { t } = useTranslation()
  return useCallback(
    (code: TemplateLineCode | RatioRowCode | BankRowCode, currency: string) => {
      if (isRatio(code)) return t(`fa.ratios.${code}`)
      if (isBankRatio(code)) return t(`fa.bankRatios.${code}`)
      return t(`fa.lines.${code}`, { currency })
    },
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
