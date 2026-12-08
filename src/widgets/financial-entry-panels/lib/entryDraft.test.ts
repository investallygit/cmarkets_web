import { describe, expect, it } from 'vitest'
import type { StatementEntryDto } from '@/shared/api/contracts'
import { draftOf, inputOf } from './entryDraft'

const entry = {
  auditStatus: 'audited',
  auditReportId: 'report-1',
  lines: [
    { lineItem: 'revenue', value: 24000, sourcePage: 12, priorYear: 22640 },
    { lineItem: 'staffCosts', value: -5380, sourcePage: 12, priorYear: null },
  ],
  adjustments: [{ id: 'a', lineItem: 'staffCosts', amount: 100, explanation: 'Restructuring.' }],
} as unknown as StatementEntryDto

describe('the entry grid of FIN_STATEMENTS', () => {
  it('starts from the lines saved', () => {
    const draft = draftOf(entry)
    expect(draft.lines.revenue).toEqual({ value: 24000, page: 12, prior: 22640 })
    expect(draft.adjustments).toEqual([
      { lineItem: 'staffCosts', amount: 100, explanation: 'Restructuring.' },
    ])
  })

  it('sends the lines with a value in the template order, and the adjustments complete', () => {
    const draft = draftOf(entry)
    const input = inputOf(
      entry,
      ['revenue', 'externalCharges', 'staffCosts'],
      { ...draft.lines, externalCharges: { value: null, page: 12, prior: null } },
      [
        ...draft.adjustments,
        { lineItem: 'revenue', amount: null, explanation: 'x' },
        { lineItem: 'revenue', amount: 5, explanation: ' ' },
      ],
    )
    expect(input.lines.map((line) => line.lineItem)).toEqual(['revenue', 'staffCosts'])
    expect(input.adjustments).toEqual([
      { lineItem: 'staffCosts', amount: 100, explanation: 'Restructuring.' },
    ])
    expect(input.auditReportId).toBe('report-1')
  })
})
