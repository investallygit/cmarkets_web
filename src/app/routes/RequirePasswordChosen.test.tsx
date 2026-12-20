import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { sessionKeys } from '@/entities/session'
import type { MeDto } from '@/shared/api/contracts'
import { RequirePasswordChosen } from './RequirePasswordChosen'

const ME: MeDto = {
  id: 'user-mbarga',
  displayName: 'T. Mbarga',
  email: 't.mbarga@bank.example',
  accountType: 'trader',
  organization: null,
  language: 'en',
  timeZone: 'Africa/Douala',
  phone: null,
  twoFactorChannel: 'email',
  permissions: [],
  quotas: { portfolios: null, alerts: null },
  verificationStatus: null,
  modules: [],
  trialEndsAt: null,
  preferences: { rfqMineOnly: false },
  viewedFrom: null,
  viewAsRoles: [],
  deskRoles: [],
  mustChangePassword: false,
}

function show(me: MeDto) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  queryClient.setQueryData(sessionKeys.me, me)
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RequirePasswordChosen>
          <p>The app</p>
        </RequirePasswordChosen>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('RequirePasswordChosen', () => {
  it('opens the app once the password is the user’s own', () => {
    show(ME)

    expect(screen.getByText('The app')).toBeInTheDocument()
  })

  it('asks for a new password instead of the app while the temporary one holds', async () => {
    show({ ...ME, mustChangePassword: true })

    expect(await screen.findByRole('heading', { name: 'Choose your password' })).toBeInTheDocument()
    expect(screen.queryByText('The app')).toBeNull()
  })
})
