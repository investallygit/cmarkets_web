import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SessionState } from '@/shared/api'
import { useVisitorStatus, VISITOR_PATIENCE_MS } from './useVisitorStatus'

const session = vi.hoisted(() => ({
  state: { status: 'unknown', endReason: null } as SessionState,
  restoreFailed: false,
}))

vi.mock('./useSessionState', () => ({ useSessionState: () => session.state }))
vi.mock('../api/auth', () => ({
  useRestoreSession: () => ({ isError: session.restoreFailed }),
}))

describe('useVisitorStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    session.state = { status: 'unknown', endReason: null }
    session.restoreFailed = false
  })
  afterEach(() => vi.useRealTimers())

  it('waits for the session a second at most, then invites to log in', () => {
    const { result } = renderHook(() => useVisitorStatus())
    expect(result.current).toBe('pending')
    act(() => vi.advanceTimersByTime(VISITOR_PATIENCE_MS - 1))
    expect(result.current).toBe('pending')
    // A server starting up answers in a minute or more: the home page keeps its way in meanwhile.
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('anonymous')
  })

  it('turns to the terminal when the session comes back late', () => {
    const { result, rerender } = renderHook(() => useVisitorStatus())
    act(() => vi.advanceTimersByTime(VISITOR_PATIENCE_MS))
    expect(result.current).toBe('anonymous')
    session.state = { status: 'authenticated', endReason: null }
    rerender()
    expect(result.current).toBe('authenticated')
  })

  it('knows at once without a session to restore', () => {
    session.restoreFailed = true
    const { result } = renderHook(() => useVisitorStatus())
    expect(result.current).toBe('anonymous')
    session.state = { status: 'anonymous', endReason: null }
    session.restoreFailed = false
    const { result: after } = renderHook(() => useVisitorStatus())
    expect(after.current).toBe('anonymous')
  })
})
