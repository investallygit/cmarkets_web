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

describe('useIssueText, the index list and the session calendar (ROADMAP decision 118)', () => {
  const issue = (
    code: ImportIssueDto['code'],
    column: string,
    params: ImportIssueDto['params'],
  ): ImportIssueDto => ({ code, severity: 'error', column, params, message: '' })

  it('says an index takes no security code, a closed weekend and a closure without its reason', () => {
    const { result } = renderHook(() => useIssueText())
    const text = result.current
    expect(text(issue('codeTaken', 'code', { code: 'SEMC', subject: 'index' }))).toBe(
      "SEMC is a security's code: an index takes another",
    )
    expect(text(issue('codeTaken', 'code', { code: 'ECMR-6.25-2029' }))).toBe(
      "ECMR-6.25-2029 is another security's code",
    )
    expect(text(issue('notASession', 'date', { date: '2026-10-31' }))).toBe(
      '31/10/2026: no session that day',
    )
    expect(text(issue('missingValue', 'reason', {}))).toBe('Reason: a value is needed')
    expect(text(issue('unknownValue', 'members', { text: 'etf' }))).toBe(
      'Members: “etf” is not expected',
    )
  })
})

describe('useIssueText, what to upload first (ROADMAP decision 121)', () => {
  const issue = (column: string, params: ImportIssueDto['params']): ImportIssueDto => ({
    code: 'unknownSecurity',
    severity: 'error',
    column,
    params,
    message: '',
  })

  it('names the file that lists a security, an ETF or an index', () => {
    const { result } = renderHook(() => useIssueText())
    const text = result.current
    expect(text(issue('code', { code: 'SEMC' }))).toBe(
      'Unknown security SEMC: list it first with the Securities file, the Bond list or the ETF profiles',
    )
    expect(text(issue('ticker', { code: 'IWDA.LSE' }))).toBe(
      'Unknown ETF IWDA.LSE: add it first with the ETF profiles',
    )
    expect(text(issue('code', {}))).toBe(
      "Not a bond: a payment incident is a bond's, listed by the Bond list or an auction's result",
    )
    expect(text({ ...issue('index', { code: 'CMK-NEW' }), code: 'unknownIndex' })).toBe(
      'Unknown index CMK-NEW: add it first with the Index list',
    )
  })
})
