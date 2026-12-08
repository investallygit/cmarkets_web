import { useTranslation } from 'react-i18next'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import { useFinancials } from '@/entities/fundamentals'
import { useFormat } from '@/shared/i18n'
import { useChartTheme } from '@/shared/ui/charts/chartTheme'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { waterfallOf } from '../lib/waterfall'

const VIEW = {
  statement: 'income',
  period: 'annual',
  published: false,
  version: null,
  model: 'bank',
} as const

/**
 * Screen 37, earnings build-up: the latest year's waterfall from net banking income to net income
 * (operating expenses, gross operating income, cost of risk, tax), in billions. API
 * /securities/{id}/financials?model=bank.
 */
export function EarningsBuildUpPanel({ securityId }: { securityId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const theme = useChartTheme()
  const income = useFinancials(securityId, VIEW)
  const year = income.data?.periods.at(-1)?.fiscalYear

  return (
    <Panel
      title={year ? t('fa.earnings.title', { year }) : t('fa.earnings.titleEmpty')}
      code="FA"
      options={income.data ? t('fa.millions', { currency: income.data.currency }) : undefined}
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView
        query={income}
        isEmpty={(data) => waterfallOf(data).length === 0}
        emptyMessage={t('fa.empty')}
      >
        {(data) => {
          const steps = waterfallOf(data).map((step) => ({
            ...step,
            label: t(`fa.earnings.${step.key}` as 'fa.earnings.nbi'),
          }))
          const bn = (value: number) => format.number(value, 1)
          return (
            <div
              role="img"
              aria-label={t('fa.earnings.label', {
                year,
                currency: data.currency,
                steps: steps.map((step) => `${step.label} ${bn(step.value)}`).join(', '),
              })}
              className="min-h-40 flex-1 px-1 pt-2"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={steps} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="2 4" />
                  <XAxis dataKey="label" tick={theme.tick} stroke={theme.grid} interval={0} />
                  <YAxis
                    tick={theme.tick}
                    stroke={theme.grid}
                    width={48}
                    tickFormatter={(value: number) =>
                      t('fa.earnings.bn', { value: format.number(value, 0) })
                    }
                  />
                  <Bar dataKey="range" isAnimationActive={false}>
                    {steps.map((step) => (
                      <Cell key={step.key} fill={step.total ? theme.amber : theme.down} />
                    ))}
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(value: unknown) => bn(Number(value))}
                      fill={theme.primary}
                      fontSize={11}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )
        }}
      </QueryView>
    </Panel>
  )
}
