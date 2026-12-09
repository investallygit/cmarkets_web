import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SLOW_ANSWER_MS, useSlowPending } from './useSlowPending'

describe('useSlowPending', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('turns true once a request has waited long enough, false as soon as it ends', () => {
    const { result, rerender } = renderHook(({ pending }) => useSlowPending(pending), {
      initialProps: { pending: true },
    })
    act(() => void vi.advanceTimersByTime(SLOW_ANSWER_MS - 1))
    expect(result.current).toBe(false)
    act(() => void vi.advanceTimersByTime(1))
    expect(result.current).toBe(true)

    rerender({ pending: false })
    expect(result.current).toBe(false)
  })

  it('waits again for the next request', () => {
    const { result, rerender } = renderHook(({ pending }) => useSlowPending(pending), {
      initialProps: { pending: true },
    })
    act(() => void vi.advanceTimersByTime(SLOW_ANSWER_MS))
    rerender({ pending: false })
    rerender({ pending: true })
    expect(result.current).toBe(false)
    act(() => void vi.advanceTimersByTime(SLOW_ANSWER_MS))
    expect(result.current).toBe(true)
  })

  it('stays false for a request answered in time', () => {
    const { result, rerender } = renderHook(({ pending }) => useSlowPending(pending), {
      initialProps: { pending: true },
    })
    act(() => void vi.advanceTimersByTime(SLOW_ANSWER_MS / 2))
    rerender({ pending: false })
    act(() => void vi.advanceTimersByTime(SLOW_ANSWER_MS))
    expect(result.current).toBe(false)
  })
})
