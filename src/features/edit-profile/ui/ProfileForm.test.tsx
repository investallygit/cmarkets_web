import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sessionKeys } from '@/entities/session'
import type { MeDto, MeUpdateDto } from '@/shared/api/contracts'
import { meApi } from '@/shared/api/endpoints'
import { ProfileForm } from './ProfileForm'

const ME: MeDto = {
  id: 'user-bekale',
  displayName: 'T. Bekale',
  email: 't.bekale@bank.example',
  accountType: 'trader',
  organization: null,
  language: 'en',
  timeZone: 'Africa/Douala',
  phone: '+237 6 90 00 00 02',
  twoFactorChannel: 'sms',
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

/** CFG's profile, a menu link to MKT beside it. */
function openSettings() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  })
  queryClient.setQueryData(sessionKeys.me, ME)
  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <Link to="/mkt">MKT</Link>
            <Outlet />
          </>
        ),
        children: [
          { path: '/cfg', element: <ProfileForm /> },
          { path: '/mkt', element: <p>Market</p> },
        ],
      },
    ],
    { initialEntries: ['/cfg'] },
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  // The profile changed elsewhere, as the user menu's language or the codes' channel saves it;
  // React Query tells its observers on the next tick.
  const changeElsewhere = (change: Partial<MeDto>) =>
    act(async () => {
      queryClient.setQueryData(sessionKeys.me, { ...ME, ...change })
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  return { user: userEvent.setup(), changeElsewhere }
}

describe('ProfileForm', () => {
  beforeEach(() => {
    vi.spyOn(meApi, 'update').mockImplementation((input: MeUpdateDto) =>
      Promise.resolve({ ...ME, ...input }),
    )
  })
  afterEach(() => vi.restoreAllMocks())

  it('takes a language switched elsewhere: nothing to save, nothing asked on leaving', async () => {
    const { user, changeElsewhere } = openSettings()
    expect(screen.getByRole('radio', { name: 'English' })).toBeChecked()

    await changeElsewhere({ language: 'fr' })

    expect(screen.getByRole('radio', { name: 'Français' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    await user.click(screen.getByRole('link', { name: 'MKT' }))
    expect(screen.getByText('Market')).toBeInTheDocument()
    expect(screen.queryByText('Leave without saving?')).not.toBeInTheDocument()
  })

  it('keeps a change of the form over one made elsewhere, which Save never puts back', async () => {
    const { user, changeElsewhere } = openSettings()
    const name = screen.getByLabelText('Name')
    await user.clear(name)
    await user.type(name, 'T. Bekale (Bank C)')

    await changeElsewhere({ language: 'fr', twoFactorChannel: 'email' })

    expect(name).toHaveValue('T. Bekale (Bank C)')
    expect(screen.getByRole('radio', { name: 'Français' })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(meApi.update).toHaveBeenCalledWith(
      {
        displayName: 'T. Bekale (Bank C)',
        phone: '+237 6 90 00 00 02',
        language: 'fr',
        timeZone: 'Africa/Douala',
        twoFactorChannel: 'email',
      },
      expect.anything(),
    )
    expect(await screen.findByRole('status')).toHaveTextContent('Saved')
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })
})
