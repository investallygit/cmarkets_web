import { useSearchParams } from 'react-router'
import { liquidityPeriod, useLiquidityEquities } from '@/entities/liquidity'
import { ScreenWorkspace } from '@/features/workspace-layout'
import type { LiquidityPeriod } from '@/shared/api/contracts'
import {
  BondLiquidityPanel,
  EquityLiquidityPanel,
  ExitCalculatorPanel,
  LiquidityIndicators,
  PortfolioLiquidityPanel,
  ScoreCalculationPanel,
  SessionValuePanel,
} from '@/widgets/liquidity-panels'
import { LIQ_LAYOUT } from '../config/layout'

/**
 * LIQ, the securities' liquidity (screen 38, seventh version; ROADMAP step 77 and decision 74):
 * the indicators and the period (?period=1, 3 or 12 months, 3 by default), BVMAC's shares and the
 * government securities and bonds ranked by score, the score's calculation, the exit calculator
 * and the value traded per session of the security shown (?security=, the best-ranked share by
 * default; a row's code shows another), the user's portfolio's liquidity.
 */
export function LiquidityPage() {
  const [params, setParams] = useSearchParams()
  const months = liquidityPeriod(params.get('period'))
  const equities = useLiquidityEquities(months).data
  const selected = params.get('security') ?? equities?.items[0]?.securityId ?? null

  const update = (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) next.set(key, value)
        return next
      },
      { replace: true },
    )
  const select = (securityId: string) => update({ security: securityId })
  const setMonths = (value: LiquidityPeriod) => update({ period: String(value) })

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-2">
        <LiquidityIndicators months={months} onMonthsChange={setMonths} />
      </div>
      <div className="min-h-0 flex-1">
        <ScreenWorkspace
          screenId="LIQ"
          defaultLayout={LIQ_LAYOUT}
          panels={{
            equities: (
              <EquityLiquidityPanel months={months} selected={selected} onSelect={select} />
            ),
            exit: (
              <ExitCalculatorPanel
                months={months}
                securityId={selected}
                onSecurityChange={select}
              />
            ),
            bonds: <BondLiquidityPanel months={months} selected={selected} onSelect={select} />,
            sessions: <SessionValuePanel securityId={selected} />,
            score: <ScoreCalculationPanel months={months} selected={selected} />,
            portfolio: <PortfolioLiquidityPanel />,
          }}
        />
      </div>
    </div>
  )
}
