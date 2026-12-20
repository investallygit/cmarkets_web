import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EmailVerificationDto } from '@/shared/api/contracts'
import { authApi } from '@/shared/api/endpoints'
import { CheckInbox } from './CheckInbox'

const SENT: EmailVerificationDto = {
  destination: 'd•••@bank-f.example',
  expiresAt: '2026-12-21T10:00:00Z',
  resendAt: '2026-12-20T10:01:00Z',
  demoLink: null,
}

function show(sent: EmailVerificationDto) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CheckInbox email="desk@bank-f.example" sent={sent} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

describe('CheckInbox', () => {
  afterEach(() => vi.restoreAllMocks())

  it('says where the link went, with no link of its own where the e-mail goes out', () => {
    show(SENT)

    expect(screen.getByRole('status')).toHaveTextContent(
      'A link to verify your address was sent to d•••@bank-f.example.',
    )
    expect(screen.queryByRole('link', { name: 'Open the verification link' })).toBeNull()
  })

  it('shows the link where no e-mail leaves the server', () => {
    show({ ...SENT, demoLink: 'http://localhost:5173/verify-email?id=1&token=2' })

    expect(screen.getByRole('link', { name: 'Open the verification link' })).toHaveAttribute(
      'href',
      'http://localhost:5173/verify-email?id=1&token=2',
    )
  })

  it('asks for a new link once the minute is over', async () => {
    const resend = vi.spyOn(authApi, 'resendEmailVerification').mockResolvedValue(undefined)
    const user = show({ ...SENT, resendAt: new Date(Date.now() - 1000).toISOString() })

    await user.click(screen.getByRole('button', { name: 'Send the link again' }))

    expect(resend).toHaveBeenCalledWith({ email: 'desk@bank-f.example' }, expect.anything())
    expect(await screen.findByText(/a new one was sent/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /New link in \d+ s/ })).toBeDisabled()
  })
})
