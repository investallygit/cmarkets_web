import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ImportIssueDto } from '@/shared/api/contracts'
import { useImportCell, useIssueText } from './useImportText'

describe('useImportCell (B87)', () => {
  it('writes a year as a year, an amount as an amount', () => {
    const { result } = renderHook(() => useImportCell())
    const cell = result.current
    expect(cell({ name: 'year', kind: 'integer' }, 2025)).toBe('2025')
    expect(cell({ name: 'fiscal_year', kind: 'number' }, 2025)).toBe('2025')
    expect(cell({ name: 'value', kind: 'number' }, 18250)).toBe('18,250')
    expect(cell({ name: 'volume', kind: 'integer' }, 12500)).toBe('12,500')
  })
})

describe('useIssueText, the Securities file (ROADMAP decision 117)', () => {
  const issue = (
    code: ImportIssueDto['code'],
    column: string,
    params: ImportIssueDto['params'],
  ): ImportIssueDto => ({ code, severity: 'error', column, params, message: '' })

  it('names the new sector, the bond to list elsewhere and the ISIN another security holds', () => {
    const { result } = renderHook(() => useIssueText())
    const text = result.current
    expect(
      text({ ...issue('newSector', 'sector', { text: 'Réassurance' }), severity: 'alert' }),
    ).toBe('New sector “Réassurance”: added on publication')
    expect(text(issue('unknownValue', 'type', { text: 'bond' }))).toBe(
      'Type: a bond comes with the “Bond list” file',
    )
    expect(text(issue('unknownValue', 'type', { text: 'fund' }))).toBe(
      'Type: “fund” is not expected',
    )
    expect(text(issue('codeTaken', 'isin', { code: 'CM0000010029' }))).toBe(
      'ISIN: the ISIN of another security',
    )
  })
})
