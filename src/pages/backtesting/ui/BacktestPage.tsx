import { useSearchParams } from 'react-router'
import { useBacktest } from '@/entities/backtest'
import { ScreenWorkspace } from '@/features/workspace-layout'
import {
  AnnualReturnsPanel,
  BacktestIndicators,
  BacktestSettingsPanel,
  ContributionsPanel,
  PortfolioValuePanel,
  RealismChecksPanel,
} from '@/widgets/backtest-panels'
import { BT_LAYOUT } from '../config/layout'

/**
 * BT, backtesting (screen 39, seventh version; ROADMAP step 78 and decision 75): an allocation of
 * ETFs and CEMAC securities tested on history. The settings, the indicators against the benchmark,
 * the value and its drawdown, the annual returns, the contributions and the realism checks of the
 * backtest shown (?id=, kept in the address); PORT's "Backtest" brings a portfolio's lines
 * (?portfolio=), OPT RES's an optimised allocation (?scenario=).
 */
export function BacktestPage() {
  const [params, setParams] = useSearchParams()
  const id = params.get('id')
  const backtest = useBacktest(id).data ?? null
  const open = (next: string | null) => setParams(next ? { id: next } : {}, { replace: !next })

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-2">
        <BacktestIndicators backtest={id ? backtest : null} />
      </div>
      <div className="min-h-0 flex-1">
        <ScreenWorkspace
          screenId="BT"
          defaultLayout={BT_LAYOUT}
          panels={{
            settings: (
              <BacktestSettingsPanel
                backtest={backtest}
                portfolioId={params.get('portfolio')}
                scenarioId={params.get('scenario')}
                onOpen={open}
              />
            ),
            value: <PortfolioValuePanel backtest={backtest} />,
            annual: <AnnualReturnsPanel backtest={backtest} />,
            contributions: <ContributionsPanel backtest={backtest} />,
            realism: <RealismChecksPanel backtest={backtest} />,
          }}
        />
      </div>
    </div>
  )
}
