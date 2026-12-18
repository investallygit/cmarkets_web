import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useColumnHelp } from './useColumnHelp'

describe('useColumnHelp (ROADMAP decision 123)', () => {
  it("gives a file's own wording first, then the one the files share", () => {
    const { result } = renderHook(() => useColumnHelp())
    const help = result.current
    expect(help('securities', 'type')).toBe(
      'equity: this file lists shares only; a bond comes with the Bond list.',
    )
    expect(help('corporate-actions', 'type')).toBe('dividend, coupon, amortization or split.')
    expect(help('securities', 'isin')).toMatch(/^The 12-character ISIN/)
    expect(help('auctions', 'offered')).toBe('The amount offered, in millions of XAF.')
    expect(help('beac-operations', 'offered')).toBe('The amount offered, in billions of XAF.')
    expect(help('securities', 'unknown')).toBeNull()
  })
})
