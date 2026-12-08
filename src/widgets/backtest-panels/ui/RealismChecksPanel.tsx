import { Check, CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { realismChecks } from '@/entities/backtest'
import type { BacktestDto } from '@/shared/api/contracts'
import { Panel } from '@/shared/ui/Panel'
import { PanelEmpty } from '@/shared/ui/StatusViews'

/**
 * BT's realism checks (screen 39): no look-ahead, the costs deducted, the ETFs' fees in their
 * prices, no survivorship bias, the NAVs and dividends at their dates; OTA CEMAC's history rebuilt
 * when the run read some; "past results, no guarantee", always.
 */
export function RealismChecksPanel({ backtest }: { backtest: BacktestDto | null }) {
  const { t } = useTranslation()
  return (
    <Panel title={t('bt.realism.title')} code="BT">
      {!backtest ? (
        <PanelEmpty message={t('bt.value.none')} />
      ) : (
        <ul className="flex flex-col gap-1.5 px-3 py-2 font-sans text-data">
          {realismChecks(backtest).map(({ check, met }) => (
            <li key={check} className="flex items-start gap-2">
              {met ? (
                <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-up" />
              ) : (
                <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warning" />
              )}
              <span className="text-primary">
                <span className="sr-only">{t(met ? 'bt.realism.met' : 'bt.realism.warning')} </span>
                {t(`bt.realism.${check}.${met ? 'met' : 'unmet'}`, {
                  until: backtest.results?.rebuiltIndexUntil ?? '',
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
