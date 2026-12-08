import type {
  StatementEntryDto,
  StatementEntryInput,
  TemplateLineCode,
} from '@/shared/api/contracts'

/** A line of the grid as the Data admin types it. */
export interface DraftLine {
  value: number | null
  page: number | null
  prior: number | null
}

export interface DraftAdjustment {
  lineItem: TemplateLineCode
  amount: number | null
  explanation: string
}

export type DraftLines = Partial<Record<TemplateLineCode, DraftLine>>

/** The grid of an entry as it was saved. */
export function draftOf(entry: StatementEntryDto): {
  lines: DraftLines
  adjustments: DraftAdjustment[]
} {
  const lines: DraftLines = {}
  for (const line of entry.lines)
    lines[line.lineItem] = { value: line.value, page: line.sourcePage, prior: line.priorYear }
  return {
    lines,
    adjustments: entry.adjustments.map((adjustment) => ({
      lineItem: adjustment.lineItem,
      amount: adjustment.amount,
      explanation: adjustment.explanation,
    })),
  }
}

/**
 * What PUT /data/financials/entries/{id} takes: the lines with a value, in the template's order;
 * the adjustments with an amount and an explanation.
 */
export function inputOf(
  entry: Pick<StatementEntryDto, 'auditStatus' | 'auditReportId'>,
  order: readonly TemplateLineCode[],
  lines: DraftLines,
  adjustments: readonly DraftAdjustment[],
): StatementEntryInput {
  return {
    auditStatus: entry.auditStatus,
    auditReportId: entry.auditReportId,
    lines: order.flatMap((code) => {
      const line = lines[code]
      return line && line.value !== null
        ? [{ lineItem: code, value: line.value, sourcePage: line.page, priorYear: line.prior }]
        : []
    }),
    adjustments: adjustments.flatMap((adjustment) =>
      adjustment.amount !== null && adjustment.amount !== 0 && adjustment.explanation.trim()
        ? [
            {
              lineItem: adjustment.lineItem,
              amount: adjustment.amount,
              explanation: adjustment.explanation.trim(),
            },
          ]
        : [],
    ),
  }
}

/** The fiscal years offered: the last ten, the latest first. */
export const FISCAL_YEARS: readonly number[] = Array.from(
  { length: 10 },
  (_, index) => new Date().getFullYear() - index,
)
