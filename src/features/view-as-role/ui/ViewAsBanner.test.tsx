import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sessionKeys } from '@/entities/session'
import { getViewAs, setViewAs } from '@/shared/api'
import type { MeDto } from '@/shared/api/contracts'
import { useViewAsMenuItems } from '../model/useViewAsMenuItems'
import { ViewAsBanner } from './ViewAsBanner'

const admin: MeDto = {
  id: 'user-admin',
  displayName: 'CMarket Admin',
  email: 'admin@cmarket.example',
  accountType: 'admin',
  organization: null,
  language: 'en',
  timeZone: 'Africa/Douala',
  phone: null,
  twoFactorChannel: 'email',
  permissions: ['users:manage'],
  quotas: { portfolios: 0, alerts: 0 },
  verificationStatus: null,
  modules: ['monitoring', 'analysis', 'portfolio'],
  trialEndsAt: null,
  preferences: { rfqMineOnly: false },
  viewedFrom: null,
  viewAsRoles: ['student', 'trader', 'svt', 'dataAdmin'],
  deskRoles: [],
  mustChangePassword: false,
}

const asTrader: MeDto = { ...admin, accountType: 'trader', viewedFrom: 'admin' }

function wrapperFor(user: MeDto) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  queryClient.setQueryData(sessionKeys.me, user)
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

function stubLocation() {
  const assign = vi.fn()
  vi.stubGlobal('location', { ...window.location, assign })
  return assign
}

afterEach(() => {
  setViewAs(null)
  vi.unstubAllGlobals()
})

describe('ViewAsBanner', () => {
  it('says which type the employee views as, that it only reads, and goes back to its own', async () => {
    const assign = stubLocation()
    setViewAs('trader')
    render(<ViewAsBanner />, { wrapper: wrapperFor(asTrader) })

    const region = screen.getByRole('region', { name: 'Viewing as another account type' })
    expect(region).toHaveTextContent('Viewing CMarkets as: Trader.')
    expect(region).toHaveTextContent('Read only')
    await userEvent.click(screen.getByRole('button', { name: 'Back to Admin' }))

    expect(getViewAs()).toBeNull()
    expect(assign).toHaveBeenCalledWith('/app')
  })

  it('shows nothing on the user own type', () => {
    const { container } = render(<ViewAsBanner />, { wrapper: wrapperFor(admin) })
    expect(container).toBeEmptyDOMElement()
  })
})

describe('useViewAsMenuItems', () => {
  it('offers the user own type, ticked, then each type it may view as', () => {
    const { result } = renderHook(() => useViewAsMenuItems(), { wrapper: wrapperFor(admin) })

    const items = result.current.filter((item) => item.kind === undefined)
    expect(items.map((item) => [item.label, item.checked])).toEqual([
      ['My own account (Admin)', true],
      ['Student (read only)', false],
      ['Trader (read only)', false],
      ['SVT (read only)', false],
      ['Data admin (read only)', false],
    ])
  })

  it('views as the type chosen, and ticks it while viewing', () => {
    const assign = stubLocation()
    const { result } = renderHook(() => useViewAsMenuItems(), { wrapper: wrapperFor(asTrader) })

    const trader = result.current.find((item) => item.id === 'view-as-trader')
    expect(trader?.checked).toBe(true)
    result.current.find((item) => item.id === 'view-as-svt')?.onSelect?.()

    expect(getViewAs()).toBe('svt')
    expect(assign).toHaveBeenCalledWith('/app')
  })

  it('offers nothing to a type that views as no other', () => {
    const { result } = renderHook(() => useViewAsMenuItems(), {
      wrapper: wrapperFor({ ...admin, accountType: 'analyst', viewAsRoles: [] }),
    })
    expect(result.current).toEqual([])
  })
})
