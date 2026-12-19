import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportColumnDto, ImportIssueDto, ImportValues } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { isChangeField, isImportColumn } from '../config/importTypes'

type Value = ImportValues[string]

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** The bond list's columns whose dates must fall in order: after the issue, by maturity. */
const BOND_DATE_COLUMNS: ReadonlySet<string> = new Set([
  'maturity_date',
  'first_coupon_date',
  'call_schedule',
  'put_schedule',
])

/** The "ETF profiles" columns of weights, each list at most 100% (screen 19's portfolio). */
const WEIGHT_COLUMNS: ReadonlySet<string> = new Set([
  'top_holdings',
  'sector_weights',
  'region_weights',
])

/** The name of a template column in the user's language; the file's name when not a template one. */
export function useColumnLabel() {
  const { t } = useTranslation()
  return useCallback(
    (name: string) => (isImportColumn(name) ? t(`dataImport.columns.${name}`) : name),
    [t],
  )
}

/** A cell of an upload as the screen shows it: dates and figures in the user's format. */
/** The templates' year columns: the macro file's "year", the financial statements' "fiscal_year". */
export const isYearColumn = (name: string) => /(^|_)year$/.test(name)

export function useImportCell() {
  const format = useFormat()
  return useCallback(
    (column: Pick<ImportColumnDto, 'name' | 'kind'>, value: Value): string => {
      if (value === null || value === undefined || value === '') return ''
      if (typeof value === 'string') {
        if (column.kind === 'date' && ISO_DATE.test(value)) return format.isoDate(value)
        if (column.name === 'country' && /^[A-Z]{2}$/.test(value)) return format.country(value)
        return value
      }
      if (column.kind === 'rate') return format.percent(value, 2, false)
      // A year is no amount: "2025", not "2,025" (B87).
      if (isYearColumn(column.name)) return String(value)
      if (column.kind === 'integer') return format.number(value, 0)
      return format.number(value, Number.isInteger(value) ? 0 : 2)
    },
    [format],
  )
}

/** The reason of a check in the user's language, from its code and its figures (spec section 11). */
export function useIssueText() {
  const { t } = useTranslation()
  const format = useFormat()
  const columnLabel = useColumnLabel()
  return useCallback(
    (issue: ImportIssueDto): string => {
      const { params } = issue
      const column = issue.column ? columnLabel(issue.column) : ''
      const number = (key: string, decimals = 2) =>
        format.number(Number(params[key] ?? 0), decimals)
      const day = (key: string) => format.isoDate(String(params[key] ?? ''))
      switch (issue.code) {
        case 'changeAboveThreshold': {
          const pct = params.unit === 'pct'
          const field = String(params.field)
          return t('dataImport.issues.changeAboveThreshold', {
            field: isChangeField(field) ? t(`dataImport.issueFields.${field}`) : field,
            change: pct
              ? format.percent(Number(params.change), 2, true)
              : t('dataImport.points', { value: format.signed(Number(params.change), 2) }),
            threshold: pct
              ? format.percent(Number(params.threshold), 0, false)
              : number('threshold'),
          })
        }
        // The CEMAC sovereign yields' (spec section 11): a row replaces the point stored, once confirmed.
        case 'replacesStored': {
          const field = String(params.field)
          return t('dataImport.issues.replacesStored', {
            field: isChangeField(field) ? t(`dataImport.checkFields.${field}`) : field,
            previous: format.percent(Number(params.previous ?? 0), 2, false),
          })
        }
        // A figure Excel saved as 2E+11 (ROADMAP decision 125): read, its full figure to check.
        case 'scientificNotation':
          return t('dataImport.issues.scientificNotation', {
            column,
            text: String(params.text ?? ''),
            value: number('value', 0),
          })
        case 'zeroVolumeChanged':
          return t('dataImport.issues.zeroVolumeChanged', { previous: number('previous') })
        case 'duplicate':
          // Rows count from the first line after the header.
          return t('dataImport.issues.duplicate', {
            row: format.number(Number(params.line) - 1, 0),
          })
        // What the file names must be listed first (ROADMAP decision 121): an ETF by the ETF
        // profiles; a payment incident's security, known but not a bond, by the Bond list.
        case 'unknownSecurity':
          if (params.code === undefined) return t('dataImport.issues.notABond')
          return t(
            issue.column === 'ticker'
              ? 'dataImport.issues.unknownEtf'
              : 'dataImport.issues.unknownSecurity',
            { code: String(params.code) },
          )
        case 'notASession':
          return t('dataImport.issues.notASession', { date: day('date') })
        case 'otherSession':
          return t('dataImport.issues.otherSession', { date: day('date'), session: day('session') })
        // The Securities file lists shares (ROADMAP decision 117): a bond comes with the bond list.
        case 'unknownValue':
          if (
            issue.column === 'type' &&
            String(params.text ?? '')
              .trim()
              .toLowerCase() === 'bond'
          ) {
            return t('dataImport.issues.bondThroughList', {
              column,
              file: t('dataImport.types.bond-master'),
            })
          }
          return t('dataImport.issues.unknownValue', { column, text: String(params.text ?? '') })
        // The bond list's and the Securities file's (spec section 11): a ticker or an ISIN another
        // security holds; the bond list's schedules and dates.
        // The index list's (ROADMAP decision 118): an index never takes a security's code.
        case 'codeTaken':
          if (issue.column === 'isin') return t('dataImport.issues.isinTaken', { column })
          return params.subject === 'index'
            ? t('dataImport.issues.indexCodeTaken', { code: String(params.code ?? '') })
            : t('dataImport.issues.codeTaken', { code: String(params.code ?? '') })
        // The NAV file's (spec section 11): an ask below its bid.
        case 'inconsistentPrices':
          return issue.column === 'ask'
            ? t('dataImport.issues.askBelowBid')
            : t('dataImport.issues.inconsistentPrices')
        // The ETF profiles' portfolio (screen 19): weights adding up past 100%.
        case 'inconsistentAmounts':
          if (issue.column && WEIGHT_COLUMNS.has(issue.column)) {
            return t('dataImport.issues.weightsOver', {
              column,
              total: format.percent(Number(params.total ?? 0), 1, false),
            })
          }
          return issue.column === 'amortization_schedule'
            ? t('dataImport.issues.scheduleShares')
            : t('dataImport.issues.inconsistentAmounts')
        case 'inconsistentDates':
          return issue.column && BOND_DATE_COLUMNS.has(issue.column)
            ? t('dataImport.issues.bondDates', { column })
            : t('dataImport.issues.inconsistentDates')
        default:
          return t(`dataImport.issues.${issue.code}`, {
            column,
            text: String(params.text ?? ''),
            code: String(params.code ?? ''),
          })
      }
    },
    [t, format, columnLabel],
  )
}
