import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DEFAULT_PARTICIPATION_PCT,
  DEFAULT_POSITION,
  exitMonths,
  useLiquidityBonds,
  useLiquidityEquities,
  useLiquidityExit,
} from '@/entities/liquidity'
import { isApiError } from '@/shared/api'
import type { LiquidityPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'
import { Panel } from '@/shared/ui/Panel'
import { PanelError } from '@/shared/ui/StatusViews'

/**
 * LIQ's position exit calculator (screen 38, spec section 14.8): a security, a position in XAF and
 * the most of a session's volume one may take (25% by default) give the sessions to sell it all
 * and the share sold within a week, a month, three months, on the period's average volume. The
 * security is the page's (a row of the tables), or the profile's. API POST /liquidity/exit.
 */
export function ExitCalculatorPanel({
  months,
  securityId,
  onSecurityChange,
}: {
  months: LiquidityPeriod
  securityId: string | null
  onSecurityChange?: (securityId: string) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const [position, setPosition] = useState<number | null>(DEFAULT_POSITION)
  const [participation, setParticipation] = useState<number | null>(DEFAULT_PARTICIPATION_PCT)
  const equities = useLiquidityEquities(months).data?.items ?? []
  const bonds = useLiquidityBonds(months).data?.items ?? []
  const valid =
    position !== null &&
    position > 0 &&
    participation !== null &&
    participation > 0 &&
    participation <= 100
  const exit = useLiquidityExit(
    securityId !== null && valid
      ? { securityId, position, participationPct: participation, period: `${months}m` }
      : null,
  )
  const bond = bonds.find((item) => item.securityId === securityId)
  const unit = !bond ? 'shares' : bond.market === 'rfq' ? 'face' : 'bonds'
  const options = [...equities, ...bonds].map((item) => ({
    value: item.securityId,
    label: item.code,
  }))
  if (securityId !== null && !options.some((option) => option.value === securityId)) {
    options.unshift({ value: securityId, label: securityId })
  }
  const result = exit.data

  return (
    <Panel title={t('liq.exit.title')} code="LIQ">
      <div className="flex flex-col gap-2 px-3 py-2 font-sans text-data">
        <Field label={t('liq.exit.security')} inline>
          {onSecurityChange ? (
            <Select
              value={securityId ?? ''}
              options={[{ value: '', label: '—', disabled: true }, ...options]}
              onChange={(value) => value && onSecurityChange(value)}
              highlight
              className="w-40"
            />
          ) : (
            <span className="font-mono text-accent-amber">{options[0]?.label ?? securityId}</span>
          )}
        </Field>
        <Field label={t('liq.exit.position')} inline>
          <NumberInput
            value={position}
            onChange={setPosition}
            decimals={0}
            highlight
            className="w-40"
          />
        </Field>
        <Field label={t('liq.exit.participation')} inline>
          <NumberInput
            value={participation}
            onChange={setParticipation}
            decimals={0}
            suffix="%"
            highlight
            className="w-40"
          />
        </Field>
        {securityId === null ? (
          <p className="text-secondary">{t('liq.exit.choose')}</p>
        ) : !valid ? (
          <p role="alert" className="text-down">
            {t('liq.exit.invalid')}
          </p>
        ) : isApiError(exit.error, 404) ? (
          <p className="text-secondary">{t('liq.exit.notRanked')}</p>
        ) : exit.isError ? (
          <PanelError error={exit.error} onRetry={() => void exit.refetch()} />
        ) : result ? (
          <>
            <div aria-live="polite" className="border border-info bg-selected px-3 py-2">
              {result.sessions === null ? (
                <p className="text-warning">{t('liq.exit.never')}</p>
              ) : (
                <>
                  <p className="font-mono text-figure font-semibold text-primary">
                    {t('liq.exit.sessions', { count: result.sessions })}
                  </p>
                  <p className="text-secondary">
                    {t('liq.exit.detail', {
                      count: exitMonths(result.sessions),
                      quantity: format.number(result.quantity, 0),
                      unit: t(`liq.exit.units.${unit}`),
                      perSession: format.number(result.perSession, 0),
                    })}
                  </p>
                </>
              )}
            </div>
            <dl className="font-mono">
              {(['week', 'month', 'quarter'] as const).map((horizon) => (
                <div key={horizon} className="flex justify-between py-0.5">
                  <dt className="font-sans text-primary">{t(`liq.exit.${horizon}`)}</dt>
                  <dd className="text-accent-amber">
                    {format.percent(result[`${horizon}Pct`], 1, false)}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
      </div>
    </Panel>
  )
}
