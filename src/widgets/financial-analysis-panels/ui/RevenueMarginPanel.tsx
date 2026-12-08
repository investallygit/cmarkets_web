import { useTranslation } from 'react-i18next'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import { useFinancials } from '@/entities/fundamentals'
import { useFormat } from '@/shared/i18n'
import { useChartTheme } from '@/shared/ui/charts/chartTheme'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const VIEW = { statement: 'income', period: 'annual', published: false, version: null } as const

/**
 * Screen 36, revenue and net margin: the revenue of the last five years in billions as bars, the
 * net margin as a line on its own axis. API /securities/{id}/financials.
 */
export function RevenueMarginPanel({ securityId, code }: { securityId: string; code: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const theme = useChartTheme()
  const income = useFinancials(securityId, VIEW)

  return (
    <Panel title={t('fa.revenueChart.title')} code="FA" bodyClassName="flex min-h-0 flex-col">
      <QueryView
        query={income}
        isEmpty={(data) => data.periods.length === 0}
        emptyMessage={t('fa.empty')}
      >
        {(data) => {
          const revenue = data.rows.find((row) => row.code === 'revenue')
          const netIncome = data.rows.find((row) => row.code === 'netIncome')
          const points = data.periods.map((period, index) => {
            const sales = revenue?.values[index] ?? null
            const profit = netIncome?.values[index] ?? null
            return {
              year: String(period.fiscalYear),
              revenue: sales === null ? null : Math.round(sales / 100) / 10,
              margin: sales && profit !== null ? Math.round((profit / sales) * 1000) / 10 : null,
            }
          })
          const bn = (value: number | null) => (value === null ? '—' : format.number(value, 1))
          const pct = (value: number | null) =>
            value === null ? '—' : format.percent(value, 1, false)
          return (
            <>
              <div className="flex shrink-0 items-center gap-4 px-3 pt-2 font-sans text-data text-secondary">
                <Legend
                  color={theme.amber}
                  label={t('fa.revenueChart.revenue', { currency: data.currency })}
                />
                <Legend color={theme.info} label={t('fa.revenueChart.margin')} />
              </div>
              <div
                role="img"
                aria-label={t('fa.revenueChart.label', {
                  code,
                  years: points
                    .map((point) =>
                      t('fa.revenueChart.year', {
                        year: point.year,
                        revenue: bn(point.revenue),
                        margin: pct(point.margin),
                      }),
                    )
                    .join('; '),
                })}
                className="min-h-40 flex-1 px-1"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={points} margin={{ top: 24, right: 8, bottom: 0, left: 0 }}>
                    <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="2 4" />
                    <XAxis dataKey="year" tick={theme.tick} stroke={theme.grid} />
                    <YAxis
                      yAxisId="revenue"
                      tick={theme.tick}
                      stroke={theme.grid}
                      width={52}
                      tickFormatter={(value: number) =>
                        t('fa.revenueChart.bn', { value: format.number(value, 0) })
                      }
                    />
                    <YAxis yAxisId="margin" orientation="right" hide domain={[0, 'dataMax + 5']} />
                    <Bar
                      yAxisId="revenue"
                      dataKey="revenue"
                      fill={theme.amber}
                      isAnimationActive={false}
                    >
                      <LabelList
                        dataKey="revenue"
                        position="top"
                        formatter={(value: unknown) => bn(Number(value))}
                        fill={theme.primary}
                        fontSize={11}
                      />
                    </Bar>
                    <Line
                      yAxisId="margin"
                      dataKey="margin"
                      stroke={theme.info}
                      strokeWidth={2}
                      dot={{ r: 3, fill: theme.info }}
                      isAnimationActive={false}
                    >
                      <LabelList
                        dataKey="margin"
                        position="top"
                        formatter={(value: unknown) => pct(Number(value))}
                        fill={theme.info}
                        fontSize={11}
                      />
                    </Line>
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </>
          )
        }}
      </QueryView>
    </Panel>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="size-2.5" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
