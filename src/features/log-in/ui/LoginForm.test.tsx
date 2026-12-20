import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api'
import { authApi } from '@/shared/api/endpoints'
import { LoginForm } from './LoginForm'

function show(path = '/login') {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <LoginForm />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

describe('LoginForm', () => {
  afterEach(() => vi.restoreAllMocks())

  it('fills in the address the verification page gives', () => {
    show('/login?email=desk%40bank-f.example')

    expect(screen.getByLabelText('E-mail address')).toHaveValue('desk@bank-f.example')
  })

  it('tells a sign-up to open its link and sends a new one on request', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValue(
      new ApiError({ title: 'Address not verified', status: 403, code: 'emailNotVerified' }),
    )
    const resend = vi.spyOn(authApi, 'resendEmailVerification').mockResolvedValue(undefined)
    const user = show('/login?email=desk%40bank-f.example')

    await user.type(screen.getByLabelText('Password', { exact: true }), 'cmarket2026')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your address is not verified yet: open the link we sent to it.',
    )
    await user.click(screen.getByRole('button', { name: 'Send the link again' }))
    expect(resend).toHaveBeenCalledWith({ email: 'desk@bank-f.example' }, expect.anything())
    expect(await screen.findByRole('status')).toHaveTextContent('a new one was sent')
  })

  it('still tells a suspended account as such', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValue(
      new ApiError({ title: 'Account suspended', status: 403 }),
    )
    const user = show('/login?email=desk%40bank-f.example')

    await user.type(screen.getByLabelText('Password', { exact: true }), 'cmarket2026')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('This account is suspended.')
    expect(screen.queryByRole('button', { name: 'Send the link again' })).toBeNull()
  })
})
