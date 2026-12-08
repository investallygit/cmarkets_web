import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BAND_TEXT,
  LIQUIDITY_PERIODS,
  millions,
  scoreBand,
  useLiquiditySummary,
} from '@/entities/liquidity'
import type { LiquidityLeaderDto, LiquidityPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { PanelSelect } from '@/shared/ui/PanelSelect'

/**
 * LIQ's indicators (screen 38): the value BVMAC's shares trade a session together, the share of
 * sessions they trade, the most and least liquid share with its score, the RFQ agreements
 * concluded over the period, and the period itself, 1, 3 or 12 months, which the page keeps.
 * API /liquidity/summary.
 */
export function LiquidityIndicators({
  months,
  onMonthsChange,
}: {
  months: LiquidityPeriod
  onMonthsChange: (months: LiquidityPeriod) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const summary = useLiquiditySummary(months).data
  const none = '—'
  const period = (value: LiquidityPeriod) => t(`liq.periods.${value}` as 'liq.periods.3')
  const leader = (entry: LiquidityLeaderDto | null | undefined) =>
    entry ? (
      <span className={BAND_TEXT[scoreBand(entry.score)]}>
        {t('liq.indicators.leader', { code: entry.code, score: entry.score })}
      </span>
    ) : (
      none
    )

  return (
    <section
      aria-label={t('liq.indicators.label')}
      className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 xl:grid-cols-6"
    >
      <Tile title={t('liq.indicators.averageValue')}>
        {summary?.asOf
          ? t('liq.millions', { value: format.number(millions(summary.averageValue), 1) })
          : none}
      </Tile>
      <Tile title={t('liq.indicators.traded')}>
        {summary?.asOf ? format.percent(summary.tradedSessionsPct, 0, false) : none}
      </Tile>
      <Tile title={t('liq.indicators.most')}>{leader(summary?.mostLiquid)}</Tile>
      <Tile title={t('liq.indicators.least')}>{leader(summary?.leastLiquid)}</Tile>
      <Tile title={t('liq.indicators.rfq', { period: period(months) })}>
        <span className="text-info">
          {summary ? format.number(summary.rfqAgreements, 0) : none}
        </span>
      </Tile>
      <Tile title={t('liq.period')}>
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
          <PanelSelect
            value={String(months)}
            aria-label={t('liq.period')}
            options={LIQUIDITY_PERIODS.map((value) => ({
              value: String(value),
              label: period(value),
            }))}
            onChange={(value) => onMonthsChange(Number(value) as LiquidityPeriod)}
            className="normal-case"
          />
          {summary?.asOf && (
            <span className="font-sans text-data text-secondary">
              {t('liq.sessionsCount', { count: summary.sessions })}
            </span>
          )}
        </span>
      </Tile>
    </section>
  )
}

function Tile({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 border bg-panel px-3 py-2">
      <p className="truncate font-mono text-title font-semibold tracking-title text-secondary uppercase">
        {title}
      </p>
      <div className="font-mono text-figure break-words text-primary tabular-nums">{children}</div>
    </div>
  )
}
