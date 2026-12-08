import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { formatFigure, useFinancials } from '@/entities/fundamentals'
import type { FinancialsDto, TemplateLineCode } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const CASH_FLOW = {
  statement: 'cashflow',
  period: 'annual',
  published: false,
  version: null,
} as const
const BALANCE = { statement: 'balance', period: 'annual', published: false, version: null } as const

const LINES: readonly TemplateLineCode[] = [
  'operatingCashFlow',
  'capex',
  'freeCashFlow',
  'dividendsPaid',
  'changeInNetDebt',
]

const latest = (data: FinancialsDto | undefined, code: TemplateLineCode) => {
  const values = data?.rows.find((row) => row.code === code)?.values
  return values ? (values[values.length - 1] ?? null) : null
}

/**
 * Screen 36, cash flow of the latest year: from the operating cash flow to the change in net debt,
 * the net debt at the year's end, and how many times the free cash flow covers the dividends.
 * API /securities/{id}/financials?statement=cashflow.
 */
export function CashFlowPanel({ securityId }: { securityId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const cashFlow = useFinancials(securityId, CASH_FLOW)
  const balance = useFinancials(securityId, BALANCE)
  const year = cashFlow.data?.periods.at(-1)?.fiscalYear

  return (
    <Panel
      title={year ? t('fa.cashFlow.title', { year }) : t('fa.cashFlow.titleEmpty')}
      code="FA"
      options={cashFlow.data ? t('fa.millions', { currency: cashFlow.data.currency }) : undefined}
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView
        query={cashFlow}
        isEmpty={(data) => data.periods.length === 0}
        emptyMessage={t('fa.empty')}
      >
        {(data) => {
          const free = latest(data, 'freeCashFlow')
          const paid = latest(data, 'dividendsPaid')
          const cover = free !== null && paid !== null && paid < 0 ? free / -paid : null
          const rows: [TemplateLineCode | 'netDebtAt', number | null][] = [
            ...LINES.map((code): [TemplateLineCode, number | null] => [code, latest(data, code)]),
            ['netDebtAt', latest(balance.data, 'netDebt')],
          ]
          return (
            <div className="flex min-h-0 flex-1 flex-col">
              <dl className="min-h-0 flex-1 px-3 py-1">
                {rows.map(([code, value]) => {
                  const free = code === 'freeCashFlow'
                  return (
                    <div
                      key={code}
                      className="flex items-center justify-between border-b border-border/40 py-1.5"
                    >
                      <dt
                        className={clsx(
                          'font-sans text-data',
                          free && 'font-semibold text-accent-amber',
                        )}
                      >
                        {code === 'netDebtAt'
                          ? t('fa.cashFlow.netDebtAt')
                          : t(`fa.lines.${code}`, { currency: data.currency })}
                      </dt>
                      <dd
                        className={clsx(
                          'font-mono text-data font-semibold',
                          code !== 'netDebtAt' &&
                            code !== 'changeInNetDebt' &&
                            value !== null &&
                            (value < 0 ? 'text-down' : 'text-up'),
                        )}
                      >
                        {formatFigure(value, 'amount', format)}
                      </dd>
                    </div>
                  )
                })}
              </dl>
              <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
                {cover === null
                  ? t('fa.cashFlow.noCover')
                  : t('fa.cashFlow.cover', { cover: format.number(cover, 1) })}
              </p>
            </div>
          )
        }}
      </QueryView>
    </Panel>
  )
}
