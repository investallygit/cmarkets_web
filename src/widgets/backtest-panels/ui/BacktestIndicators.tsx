import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { BacktestDto, BacktestIndicatorsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'

/**
 * BT's indicators (screen 39, spec section 14.9): the annualised return, the volatility, the
 * Sharpe ratio, the max drawdown, the recovery time and the final value (base 100), each with the
 * benchmark's beside it; the run's status until it is done. API GET /backtests/{id}.
 */
export function BacktestIndicators({ backtest }: { backtest: BacktestDto | null | undefined }) {
  const { t } = useTranslation()
  const format = useFormat()
  const results = backtest?.status === 'done' ? backtest.results : null
  const strategy = results?.strategy
  const benchmark = results?.benchmark
  const none = '—'
  const pct = (value: number | undefined) =>
    value === undefined ? none : format.percent(value, 2, false)
  const months = (indicators: BacktestIndicatorsDto | undefined) =>
    !indicators
      ? none
      : indicators.recoveryMonths === null
        ? t('bt.indicators.notRecovered')
        : t('bt.indicators.months', { count: indicators.recoveryMonths })
  const sharpe = (indicators: BacktestIndicatorsDto | undefined) =>
    indicators?.sharpe === null || indicators?.sharpe === undefined
      ? none
      : format.number(indicators.sharpe, 2)

  return (
    <section aria-label={t('bt.indicators.label')} className="flex flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 xl:grid-cols-6">
        <Tile
          title={t('bt.indicators.return')}
          tone={strategy ? (strategy.annualReturnPct >= 0 ? 'text-up' : 'text-down') : undefined}
          benchmark={pct(benchmark?.annualReturnPct)}
        >
          {pct(strategy?.annualReturnPct)}
        </Tile>
        <Tile title={t('bt.indicators.volatility')} benchmark={pct(benchmark?.volatilityPct)}>
          {pct(strategy?.volatilityPct)}
        </Tile>
        <Tile
          title={t('bt.indicators.sharpe')}
          tone="text-accent-amber"
          benchmark={sharpe(benchmark)}
        >
          {sharpe(strategy)}
        </Tile>
        <Tile
          title={t('bt.indicators.drawdown')}
          tone={strategy ? 'text-down' : undefined}
          benchmark={benchmark ? format.percent(benchmark.maxDrawdownPct, 1, false) : none}
        >
          {strategy ? format.percent(strategy.maxDrawdownPct, 1, false) : none}
        </Tile>
        <Tile title={t('bt.indicators.recovery')} benchmark={months(benchmark)}>
          {months(strategy)}
        </Tile>
        <Tile
          title={t('bt.indicators.final')}
          tone={strategy ? 'text-up' : undefined}
          benchmark={benchmark ? format.number(benchmark.finalValue, 0) : none}
        >
          {strategy ? format.number(strategy.finalValue, 0) : none}
        </Tile>
      </div>
      <Status backtest={backtest} />
    </section>
  )
}

/** Where the run stands, when it is not done: queued, running, failed with the reason. */
function Status({ backtest }: { backtest: BacktestDto | null | undefined }) {
  const { t } = useTranslation()
  if (!backtest) return <p className="font-sans text-data text-secondary">{t('bt.status.none')}</p>
  if (backtest.status === 'done') return null
  return (
    <p
      role={backtest.status === 'failed' ? 'alert' : 'status'}
      className={clsx(
        'font-sans text-data',
        backtest.status === 'failed' ? 'text-down' : 'text-info',
      )}
    >
      {backtest.status === 'failed'
        ? t('bt.status.failed', { error: backtest.error ?? '' })
        : t(`bt.status.${backtest.status}`)}
    </p>
  )
}

function Tile({
  title,
  tone,
  benchmark,
  children,
}: {
  title: string
  tone?: string
  benchmark: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="min-w-0 border bg-panel px-3 py-2">
      <p className="truncate font-mono text-title font-semibold tracking-title text-secondary uppercase">
        {title}
      </p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className={clsx('font-mono text-figure tabular-nums', tone ?? 'text-primary')}>
          {children}
        </span>
        <span className="font-mono text-title text-secondary tabular-nums">
          {t('bt.indicators.benchmark', { value: benchmark })}
        </span>
      </div>
    </div>
  )
}
