import type { FinancialsDto, TemplateLineCode } from '@/shared/api/contracts'

/** The waterfall's steps: a total stands on the axis, a charge hangs from the total before it. */
const STEPS: readonly { code: TemplateLineCode; key: string; total: boolean }[] = [
  { code: 'nbi', key: 'nbi', total: true },
  { code: 'operatingExpenses', key: 'opex', total: false },
  { code: 'grossOperatingIncome', key: 'goi', total: true },
  { code: 'costOfRisk', key: 'costOfRisk', total: false },
  { code: 'incomeTax', key: 'tax', total: false },
  { code: 'netIncome', key: 'netIncome', total: true },
]

export interface WaterfallStep {
  key: string
  /** In billions: positive for a total, negative for a charge. */
  value: number
  /** Where the bar starts and ends, in billions. */
  range: [number, number]
  total: boolean
}

/** The latest year's steps from NBI to net income, in billions (one decimal). */
export function waterfallOf(data: FinancialsDto): WaterfallStep[] {
  const last = data.periods.length - 1
  const steps: WaterfallStep[] = []
  let level = 0
  for (const step of STEPS) {
    const millions = data.rows.find((row) => row.code === step.code)?.values[last] ?? null
    if (millions === null) return []
    const value = Math.round(millions / 100) / 10
    if (step.total) {
      level = value
      steps.push({ key: step.key, value, range: [0, value], total: true })
    } else {
      const after = Math.round((level + value) * 10) / 10
      steps.push({ key: step.key, value, range: [after, level], total: false })
      level = after
    }
  }
  return steps
}
