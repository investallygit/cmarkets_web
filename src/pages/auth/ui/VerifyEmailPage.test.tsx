import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api'
import { authApi } from '@/shared/api/endpoints'
import { VerifyEmailPage } from './VerifyEmailPage'

function open(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/verify-email', element: <VerifyEmailPage /> },
      { path: '/login', element: <p>Login page</p> },
    ],
    { initialEntries: [path] },
  )
  render(
    <StrictMode>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
  return router
}

describe('VerifyEmailPage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('verifies the link once, takes the token out of the address and leads to the login', async () => {
    const verify = vi
      .spyOn(authApi, 'verifyEmail')
      .mockResolvedValue({ email: 'desk@bank-f.example' })

    const router = open('/verify-email?id=0a1b&token=secret-token')

    expect(await screen.findByRole('status')).toHaveTextContent('Your address is verified')
    expect(verify).toHaveBeenCalledTimes(1)
    expect(verify).toHaveBeenCalledWith({ id: '0a1b', token: 'secret-token' }, expect.anything())
    expect(router.state.location.search).toBe('')
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/login?email=desk%40bank-f.example',
    )
  })

  it('says a link expired or used already, and still leads to the login', async () => {
    vi.spyOn(authApi, 'verifyEmail').mockRejectedValue(
      new ApiError({ title: 'Code expired', status: 410 }),
    )

    open('/verify-email?id=0a1b&token=old')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This link has expired or was used already.',
    )
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
  })

  it('sends nothing for a link without its token', async () => {
    const verify = vi.spyOn(authApi, 'verifyEmail')

    open('/verify-email?id=0a1b')

    expect(await screen.findByRole('alert')).toHaveTextContent('This link has expired')
    expect(verify).not.toHaveBeenCalled()
  })
})
