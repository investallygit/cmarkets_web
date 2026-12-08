import { useTranslation } from 'react-i18next'
import {
  formatFigure,
  RATIO_DIRECTIONS,
  RATIO_UNITS,
  ratioSeries,
  trendTone,
  useRatios,
} from '@/entities/fundamentals'
import type { RatioRowCode } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { Sparkline } from '@/shared/ui/Sparkline'

/** The groups of the mockup, in its order. */
const GROUPS: readonly {
  key: 'profitability' | 'strength' | 'operating'
  ratios: RatioRowCode[]
}[] = [
  { key: 'profitability', ratios: ['ebitdaMarginPct', 'netMarginPct', 'roePct', 'roaPct'] },
  { key: 'strength', ratios: ['netDebtToEbitda', 'netDebtToEquityPct', 'interestCover'] },
  { key: 'operating', ratios: ['workingCapitalDays', 'currentRatio', 'capexToRevenuePct'] },
]

/**
 * Screen 36, key ratios: profitability, financial strength and operations of the latest year, each
 * with its five years' trend, green when it improved over one year, red when it worsened, grey
 * when stable (section 14.7). API /securities/{id}/ratios.
 */
export function KeyRatiosPanel({ securityId }: { securityId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const ratios = useRatios(securityId)

  return (
    <Panel
      title={t('fa.keyRatios.title')}
      code="FA"
      options={
        ratios.data ? t('fa.keyRatios.years', { count: ratios.data.years.length }) : undefined
      }
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView
        query={ratios}
        isEmpty={(data) => data.years.length === 0}
        emptyMessage={t('fa.keyRatios.empty')}
      >
        {(data) => (
          <div className="min-h-0 flex-1 px-3 py-1">
            {GROUPS.map((group) => (
              <section key={group.key} aria-label={t(`fa.keyRatios.${group.key}`)} className="mb-2">
                <h3 className="py-1 font-sans text-title font-semibold uppercase tracking-wide text-accent-amber">
                  {t(`fa.keyRatios.${group.key}`)}
                </h3>
                <dl>
                  {group.ratios.map((code) => {
                    const values = ratioSeries(data.years, code)
                    const unit = RATIO_UNITS[code]
                    const shown = (value: number | null) =>
                      formatFigure(value, unit, format, t('fa.days'))
                    const known = values.filter((value): value is number => value !== null)
                    return (
                      <div
                        key={code}
                        className="flex items-center gap-3 border-b border-border/40 py-1"
                      >
                        <dt className="min-w-0 flex-1 truncate font-sans text-data">
                          {t(`fa.ratios.${code}`)}
                        </dt>
                        <dd className="w-20 text-right font-mono text-data font-semibold">
                          {shown(values[values.length - 1] ?? null)}
                        </dd>
                        <dd
                          className="w-[72px] shrink-0"
                          title={t('fa.keyRatios.trend', {
                            ratio: t(`fa.ratios.${code}`),
                            values: values.map(shown).join(' · '),
                          })}
                        >
                          <Sparkline
                            values={known}
                            tone={trendTone(values, RATIO_DIRECTIONS[code])}
                          />
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </section>
            ))}
          </div>
        )}
      </QueryView>
      <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
        {t('fa.keyRatios.legend')}
      </p>
    </Panel>
  )
}
