import { describe, expect, it } from 'vitest'
import type { SvtComplianceDto, SvtCriterionDto, SvtReportStateDto } from '@/shared/api/contracts'
import { alertsOf, criterionTone, isLate, periodParts, reportStatusTone } from './complianceDisplay'

const criterion = (partial: Partial<SvtCriterionDto>): SvtCriterionDto => ({
  criterion: 'attendance',
  value: 72,
  threshold: 60,
  met: true,
  needed: null,
  ...partial,
})

describe('the compliance counters', () => {
  it('colour a minimum met up and missed down, the incidents amber before the suspension', () => {
    expect(criterionTone(criterion({}))).toBe('text-up')
    expect(criterionTone(criterion({ criterion: 'resale', value: 27, met: false }))).toBe(
      'text-down',
    )
    expect(criterionTone(criterion({ criterion: 'incidents', value: 0 }))).toBe('text-up')
    expect(criterionTone(criterion({ criterion: 'incidents', value: 1 }))).toBe('text-accent-amber')
    expect(criterionTone(criterion({ criterion: 'incidents', value: 3, met: false }))).toBe(
      'text-down',
    )
    expect(criterionTone(criterion({ value: null }))).toBe('text-secondary')
  })

  it('alert on the criteria measured below their threshold, not on the incidents', () => {
    const compliance = {
      criteria: [
        criterion({}),
        criterion({ criterion: 'resale', value: 27, met: false, needed: 1_900_000_000 }),
        criterion({ criterion: 'secondaryShare', value: null, met: true }),
        criterion({ criterion: 'incidents', value: 3, threshold: 3, met: false }),
      ],
    } as SvtComplianceDto
    expect(alertsOf(compliance).map((item) => item.criterion)).toEqual(['resale'])
  })
})

describe('the reports', () => {
  it('colour their status and say when one is late', () => {
    expect(reportStatusTone('sent')).toBe('text-up')
    expect(reportStatusTone('resent')).toBe('text-accent-amber')
    expect(reportStatusTone('changed')).toBe('text-down')
    const report = { status: 'approving', dueAt: '2026-12-14T11:00:00Z' } as SvtReportStateDto
    expect(isLate(report, new Date('2026-12-14T12:00:00Z'))).toBe(true)
    expect(isLate({ ...report, status: 'sent' }, new Date('2026-12-14T12:00:00Z'))).toBe(false)
    expect(isLate(report, new Date('2026-12-14T10:00:00Z'))).toBe(false)
  })

  it('read a period', () => {
    expect(periodParts('2026-W49')).toEqual({ year: 2026, number: 49 })
    expect(periodParts('2026-Q4')).toEqual({ year: 2026, number: 4 })
  })
})
