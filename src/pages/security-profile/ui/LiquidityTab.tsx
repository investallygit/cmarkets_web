import { DEFAULT_LIQUIDITY_PERIOD } from '@/entities/liquidity'
import { ScreenWorkspace } from '@/features/workspace-layout'
import {
  BondLiquidityPanel,
  EquityLiquidityPanel,
  ExitCalculatorPanel,
  ScoreCalculationPanel,
  SessionValuePanel,
} from '@/widgets/liquidity-panels'
import { LIQ_BOND_LAYOUT, LIQ_BOND_LAYOUT_KEY, LIQ_LAYOUT, LIQ_LAYOUT_KEY } from '../config/layouts'
import type { ProfiledSecurity } from '../model/profiledSecurity'

/**
 * LIQ on a share's or a bond's profile (screen 38, `SEMC LIQ`; ROADMAP decision 74): its value
 * traded over the last 60 sessions, the exit calculator on it, the table it is ranked in with its
 * row marked, and the score's calculation with its components, over 3 months.
 */
export function LiquidityTab({ security }: { security: ProfiledSecurity }) {
  const months = DEFAULT_LIQUIDITY_PERIOD
  const { id } = security
  const bond = security.type === 'bond'
  return (
    <ScreenWorkspace
      screenId={bond ? LIQ_BOND_LAYOUT_KEY : LIQ_LAYOUT_KEY}
      defaultLayout={bond ? LIQ_BOND_LAYOUT : LIQ_LAYOUT}
      panels={{
        sessions: <SessionValuePanel securityId={id} />,
        exit: <ExitCalculatorPanel months={months} securityId={id} />,
        table: bond ? (
          <BondLiquidityPanel months={months} selected={id} />
        ) : (
          <EquityLiquidityPanel months={months} selected={id} />
        ),
        score: <ScoreCalculationPanel months={months} selected={id} />,
      }}
    />
  )
}
