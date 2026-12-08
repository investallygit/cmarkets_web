import { useTranslation } from 'react-i18next'
import { useFinancials } from '@/entities/fundamentals'
import type { FinancialsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const BALANCE = {
  statement: 'balance',
  period: 'annual',
  published: false,
  version: null,
  model: 'bank',
} as const
const PRUDENTIAL = { ...BALANCE, statement: 'prudential' } as const

/** A row's figure in the latest column; null when it is not reported. */
const latest = (data: FinancialsDto | undefined, code: string) =>
  data?.rows.find((row) => row.code === code)?.values.at(-1) ?? null

/**
 * Screen 37, balance sheet summary at the latest year's end: total assets, net loans, deposits,
 * the government securities held (BTA, OTA), book equity, then the regulatory capital and the
 * risk-weighted assets the bank published; the share of government securities in the assets, its
 * sovereign exposure. API /securities/{id}/financials?statement=balance&model=bank.
 */
export function BalanceSummaryPanel({ securityId }: { securityId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const balance = useFinancials(securityId, BALANCE)
  const prudential = useFinancials(securityId, PRUDENTIAL)
  const year = balance.data?.periods.at(-1)?.fiscalYear

  return (
    <Panel
      title={
        year
          ? t('fa.balanceSummary.title', { date: format.isoDate(`${year}-12-31`) })
          : t('fa.balanceSummary.titleEmpty')
      }
      code="FA"
      options={balance.data ? t('fa.millions', { currency: balance.data.currency }) : undefined}
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView
        query={balance}
        isEmpty={(data) => data.periods.length === 0}
        emptyMessage={t('fa.empty')}
      >
        {(data) => {
          const assets = latest(data, 'totalAssets')
          const sovereign = latest(data, 'governmentSecurities')
          const rows: [string, number | null][] = [
            [t('fa.balanceSummary.totalAssets'), assets],
            [t('fa.balanceSummary.netLoans'), latest(data, 'netLoans')],
            [t('fa.balanceSummary.deposits'), latest(data, 'customerDeposits')],
            [t('fa.balanceSummary.governmentSecurities'), sovereign],
            [t('fa.balanceSummary.equity'), latest(data, 'equity')],
            [
              t('fa.balanceSummary.regulatoryCapital'),
              latest(prudential.data, 'regulatoryCapital'),
            ],
            [
              t('fa.balanceSummary.riskWeightedAssets'),
              latest(prudential.data, 'riskWeightedAssets'),
            ],
          ]
          return (
            <>
              <dl className="min-h-0 flex-1 px-3 py-1">
                {rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 border-b border-border/40 py-1.5"
                  >
                    <dt className="font-sans text-data">{label}</dt>
                    <dd className="font-mono text-data font-semibold">
                      {value === null ? '—' : format.number(value, 0)}
                    </dd>
                  </div>
                ))}
              </dl>
              {assets && sovereign !== null && (
                <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
                  {t('fa.balanceSummary.sovereign', {
                    pct: format.percent((sovereign / assets) * 100, 0, false),
                  })}
                </p>
              )}
            </>
          )
        }}
      </QueryView>
    </Panel>
  )
}
