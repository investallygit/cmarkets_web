import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePortfolioLiquidity } from '@/entities/liquidity'
import { usePortfolios } from '@/entities/portfolio'
import { useCurrentUser } from '@/entities/session'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { PanelSelect } from '@/shared/ui/PanelSelect'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelEmpty } from '@/shared/ui/StatusViews'

/**
 * LIQ's "My portfolio liquidity" (screen 38, spec section 14.8): the share of a portfolio's
 * holdings sold within 1 day, 1 week, 1 month and 3 months at 25% of BVMAC's volumes, the
 * government securities and ETFs within ADMCFG's horizon. The user's first portfolio by default;
 * without the portfolio module, the panel says so. API /portfolios/{id}/liquidity.
 */
export function PortfolioLiquidityPanel() {
  const { t } = useTranslation()
  const user = useCurrentUser()
  const allowed = user.modules.includes('portfolio') && user.permissions.includes('portfolios:read')
  const portfolios = usePortfolios({ enabled: allowed })
  const [chosen, setChosen] = useState<string | null>(null)
  const list = portfolios.data ?? []
  const id = chosen ?? list[0]?.id ?? null

  return (
    <Panel
      title={t('liq.portfolio.title')}
      code="PORT"
      options={
        list.length > 1 && id ? (
          <PanelSelect
            value={id}
            aria-label={t('liq.portfolio.choose')}
            options={list.map((portfolio) => ({ value: portfolio.id, label: portfolio.name }))}
            onChange={setChosen}
            className="max-w-48"
          />
        ) : (
          list[0]?.name
        )
      }
    >
      {!allowed ? (
        <PanelEmpty message={t('liq.portfolio.locked')} />
      ) : (
        <QueryView
          query={portfolios}
          isEmpty={(data) => data.length === 0}
          emptyMessage={t('liq.portfolio.none')}
        >
          {() => <Horizons portfolioId={id} />}
        </QueryView>
      )}
    </Panel>
  )
}

function Horizons({ portfolioId }: { portfolioId: string | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const liquidity = usePortfolioLiquidity(portfolioId)
  return (
    <QueryView
      query={liquidity}
      isEmpty={(data) => data.lines.length === 0}
      emptyMessage={t('liq.portfolio.empty')}
    >
      {(data) => (
        <div className="flex h-full flex-col gap-1 px-3 py-2 font-sans text-data">
          <dl className="flex flex-col gap-1.5">
            {data.horizons.map((horizon) => (
              <div
                key={horizon.sessions}
                className="grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-2"
              >
                <dt className="text-primary">
                  {t(`liq.portfolio.horizons.${horizon.sessions}` as 'liq.portfolio.horizons.1')}
                </dt>
                <dd aria-hidden className="h-3 bg-row-alt">
                  <span
                    className="block h-full bg-info"
                    style={{ width: `${Math.min(100, horizon.sellablePct)}%` }}
                  />
                </dd>
                <dd className="text-right font-mono text-primary">
                  {format.percent(horizon.sellablePct, 0, false)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-auto text-title text-secondary">
            {t('liq.portfolio.note', { count: data.liquidWithinSessions })}
          </p>
        </div>
      )}
    </QueryView>
  )
}
