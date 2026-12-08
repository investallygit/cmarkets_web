import { useTranslation } from 'react-i18next'
import {
  BANK_RATIO_DIRECTIONS,
  bankRatioSeries,
  FIGURE_DECIMALS,
  formatFigure,
  trendTone,
  useRatios,
} from '@/entities/fundamentals'
import type { BankRatioRowCode, CobacThresholdsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { Sparkline } from '@/shared/ui/Sparkline'

/** The groups of the mockup, in its order. */
const GROUPS: readonly {
  key: 'profitability' | 'loanQuality' | 'solvency'
  ratios: BankRatioRowCode[]
}[] = [
  {
    key: 'profitability',
    ratios: ['costToIncomePct', 'roePct', 'roaPct', 'netInterestIncomeToNbiPct'],
  },
  { key: 'loanQuality', ratios: ['nplRatioPct', 'coveragePct', 'costOfRiskPct'] },
  { key: 'solvency', ratios: ['capitalAdequacyPct', 'liquidityPct', 'loansToDepositsPct'] },
]

/** The COBAC minimum a ratio is read against, when it has one. */
const thresholdOf = (code: BankRatioRowCode, thresholds: CobacThresholdsDto | null) =>
  thresholds === null
    ? null
    : code === 'capitalAdequacyPct'
      ? thresholds.capitalMinPct
      : code === 'liquidityPct'
        ? thresholds.liquidityMinPct
        : null

/**
 * Screen 37, bank ratios: profitability and efficiency, loan quality, solvency and liquidity of
 * the latest year, each with its five years' trend (green improved, red worse, grey stable); the
 * capital and one-month liquidity ratios as the bank published them, beside the COBAC thresholds
 * of ADMCFG, shown for guidance (ROADMAP decision 73). API /securities/{id}/ratios?model=bank.
 */
export function BankRatiosPanel({ securityId }: { securityId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const ratios = useRatios(securityId)
  const latest = ratios.data?.bankYears.at(-1)

  return (
    <Panel
      title={t('fa.bankPanel.title')}
      code="FA"
      options={latest ? `${latest.fiscalYear} · ${t('fa.bankPanel.threshold')}` : undefined}
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView
        query={ratios}
        isEmpty={(data) => data.bankYears.length === 0}
        emptyMessage={t('fa.bankPanel.empty')}
      >
        {(data) => (
          <div className="min-h-0 flex-1 px-3 py-1">
            {GROUPS.map((group) => (
              <section key={group.key} aria-label={t(`fa.bankPanel.${group.key}`)} className="mb-2">
                <h3 className="py-1 font-sans text-title font-semibold uppercase tracking-wide text-accent-amber">
                  {t(`fa.bankPanel.${group.key}`)}
                </h3>
                <dl>
                  {group.ratios.map((code) => {
                    const values = bankRatioSeries(data.bankYears, code)
                    const shown = (value: number | null) =>
                      formatFigure(value, 'percent', format, t('fa.days'), FIGURE_DECIMALS[code])
                    const last = values[values.length - 1] ?? null
                    const threshold = thresholdOf(code, data.thresholds)
                    const below = threshold !== null && last !== null && last < threshold
                    const minimum =
                      threshold === null
                        ? null
                        : format.percent(threshold, Number.isInteger(threshold) ? 0 : 1, false)
                    return (
                      <div
                        key={code}
                        className="flex items-center gap-3 border-b border-border/40 py-1"
                      >
                        <dt className="min-w-0 flex-1 truncate font-sans text-data">
                          {t(`fa.bankRatios.${code}`)}
                        </dt>
                        <dd
                          className={`w-16 text-right font-mono text-data font-semibold ${below ? 'text-down' : ''}`}
                          title={below ? t('fa.bankPanel.below', { value: minimum }) : undefined}
                        >
                          {shown(last)}
                        </dd>
                        <dd className="w-16 shrink-0 font-mono text-title text-up">
                          {minimum === null ? '' : t('fa.bankPanel.atLeast', { value: minimum })}
                        </dd>
                        <dd
                          className="w-[72px] shrink-0"
                          title={t('fa.keyRatios.trend', {
                            ratio: t(`fa.bankRatios.${code}`),
                            values: values.map(shown).join(' · '),
                          })}
                        >
                          <Sparkline
                            values={values.filter((value): value is number => value !== null)}
                            tone={trendTone(values, BANK_RATIO_DIRECTIONS[code])}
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
      <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-accent-amber">
        {t('fa.bankPanel.note')}
      </p>
    </Panel>
  )
}
