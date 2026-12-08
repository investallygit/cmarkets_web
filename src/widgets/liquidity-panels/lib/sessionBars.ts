import type { LiquiditySessionDto } from '@/shared/api/contracts'

/** A bar of the value traded per session, in millions; a session without a trade is a red dot. */
export interface SessionBar {
  date: string
  value: number
  traded: boolean
  /** The dot's height on the axis: 0 for a session without a trade, nothing otherwise. */
  dot: number | null
}

/** The sessions as the chart draws them (screen 38): XAF in millions. */
export function sessionBars(sessions: readonly LiquiditySessionDto[]): SessionBar[] {
  return sessions.map((session) => ({
    date: session.date,
    value: session.value / 1_000_000,
    traded: session.traded,
    dot: session.traded ? null : 0,
  }))
}
