import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { BAND_TEXT, scoreBand, useLiquidityBonds, useLiquidityEquities } from '@/entities/liquidity'
import type { LiquidityPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'

const PARTS = [
  { weight: 40, key: 'frequency' },
  { weight: 40, key: 'value' },
  { weight: 20, key: 'impact' },
] as const

/**
 * LIQ's score calculation (screen 38, spec section 14.8): the three components and their weights,
 * the colours, when it is worked out; with a security shown, its own components and score.
 */
export function ScoreCalculationPanel({
  months,
  selected,
}: {
  months: LiquidityPeriod
  selected: string | null
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const equities = useLiquidityEquities(months).data?.items ?? []
  const bonds = useLiquidityBonds(months).data?.items ?? []
  const row = [...equities, ...bonds].find((item) => item.securityId === selected)

  return (
    <Panel title={t('liq.score.title')} code="LIQ" options={t('liq.score.options')}>
      <div className="flex h-full flex-col gap-2 px-3 py-2 font-sans text-data">
        <dl className="grid grid-cols-[3rem_8rem_1fr] gap-x-3 gap-y-2">
          {PARTS.map((part) => (
            <div key={part.key} className="contents">
              <dt className="font-mono font-semibold text-accent-amber">{part.weight}%</dt>
              <dt className="font-semibold text-primary">{t(`liq.score.${part.key}`)}</dt>
              <dd className="text-secondary">{t(`liq.score.${part.key}Text`)}</dd>
            </div>
          ))}
        </dl>
        {row && (
          <p className="font-mono">
            <span className={clsx('font-semibold', BAND_TEXT[scoreBand(row.score)])}>
              {t('liq.score.security', { code: row.code, score: row.score })}
            </span>{' '}
            <span className="text-secondary">
              {t('liq.score.parts', {
                frequency: format.number(row.parts.frequencyPct, 1),
                value: format.number(row.parts.valueScore, 1),
                impact: format.number(row.parts.impactScore, 1),
              })}
            </span>
          </p>
        )}
        <p className="mt-auto text-title text-secondary">{t('liq.score.note')}</p>
      </div>
    </Panel>
  )
}
