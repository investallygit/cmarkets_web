import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useImportNeeds } from './useImportNeeds'

describe('useImportNeeds (ROADMAP decision 121)', () => {
  it('names the files to publish first, one of each group', () => {
    const { result } = renderHook(() => useImportNeeds())
    const needs = result.current
    expect(needs('daily-prices')).toBe('Upload after: Securities or Bond list')
    expect(needs('index-constituents')).toBe('Upload after: Index list; Securities or Bond list')
    expect(needs('descriptions')).toBe('Upload after: Securities, Bond list or ETF profiles')
    expect(needs('indices')).toBe('Upload after: Index list')
  })

  it('says nothing of a file that waits for none', () => {
    const { result } = renderHook(() => useImportNeeds())
    expect(result.current('securities')).toBeNull()
    expect(result.current('macro')).toBeNull()
  })
})
