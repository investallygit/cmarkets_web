import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './client'
import { fetchApi } from './fetchApi'
import { getViewAs, setViewAs } from './viewAs'

vi.mock('./fetchApi', () => ({ fetchApi: vi.fn() }))
vi.mock('./session', () => ({
  getAccessToken: vi.fn().mockResolvedValue('token'),
  refreshAccessToken: vi.fn(),
  endSession: vi.fn(),
}))

const fetchMock = vi.mocked(fetchApi)

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function sentHeaders(call = 0) {
  return fetchMock.mock.calls[call][1]?.headers as Record<string, string>
}

beforeEach(() => fetchMock.mockReset())
afterEach(() => {
  setViewAs(null)
  vi.unstubAllGlobals()
})

describe('viewing CMarkets as another account type', () => {
  it('names the type viewed as on every request of the tab, and nothing once left', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(json(200, {})))

    setViewAs('trader')
    await apiClient.get('/me')
    setViewAs(null)
    await apiClient.get('/me')

    expect(getViewAs()).toBeNull()
    expect(sentHeaders(0)['X-View-As']).toBe('trader')
    expect(sentHeaders(0).Authorization).toBe('Bearer token')
    expect(sentHeaders(1)).not.toHaveProperty('X-View-As')
  })

  it('goes back to the user own type when the server refuses the type', async () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign, origin: window.location.origin })
    fetchMock.mockResolvedValue(
      json(403, { title: 'Forbidden', status: 403, code: 'viewAs', detail: 'Not this type.' }),
    )

    setViewAs('admin')
    await expect(apiClient.get('/me')).rejects.toThrow('Not this type.')

    expect(getViewAs()).toBeNull()
    expect(assign).toHaveBeenCalledWith('/app')
  })

  it('keeps the view when a read-only refusal answers a change', async () => {
    fetchMock.mockResolvedValue(
      json(403, { title: 'Forbidden', status: 403, code: 'viewAsReadOnly', detail: 'Read only.' }),
    )

    setViewAs('analyst')
    await expect(apiClient.post('/portfolios', { name: 'P' })).rejects.toThrow('Read only.')

    expect(getViewAs()).toBe('analyst')
  })
})
