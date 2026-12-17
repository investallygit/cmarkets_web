import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  daysBetween,
  isoWeekday,
  isWeekend,
  monthGrid,
  startOfWeek,
} from './isoDate'

describe('ISO dates', () => {
  it('adds days across months and years', () => {
    expect(addDays('2026-10-30', 3)).toBe('2026-11-02')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('adds months, keeping the day when the month has it', () => {
    expect(addMonths('2026-10-28', -1)).toBe('2026-09-28')
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28')
    expect(addMonths('2026-01-15', -3)).toBe('2025-10-15')
    expect(addMonths('2026-10-28', -12)).toBe('2025-10-28')
  })

  it('finds the weekday and the Monday of the week', () => {
    expect(isoWeekday('2026-10-30')).toBe(5)
    expect(isoWeekday('2026-11-01')).toBe(7)
    expect(startOfWeek('2026-11-01')).toBe('2026-10-26')
    expect(startOfWeek('2026-10-26')).toBe('2026-10-26')
    expect(isWeekend('2026-10-31')).toBe(true)
    expect(isWeekend('2026-11-02')).toBe(false)
  })

  it('lists the days of a range', () => {
    expect(daysBetween('2026-10-30', '2026-11-02')).toEqual([
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
      '2026-11-02',
    ])
    expect(daysBetween('2026-11-02', '2026-11-01')).toEqual([])
  })

  it('lays out a month in six weeks from a Monday (the calendar of DateInput)', () => {
    const weeks = monthGrid('2026-12')
    expect(weeks).toHaveLength(6)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(weeks[0][0]).toBe('2026-11-30')
    expect(weeks[0][1]).toBe('2026-12-01')
    expect(weeks[5][6]).toBe('2027-01-10')
    // A month starting on a Monday starts the first week.
    expect(monthGrid('2027-02')[0][0]).toBe('2027-02-01')
  })
})
