import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sessionKeys } from '@/entities/session'
import { meApi } from '@/shared/api/endpoints'
import { FirstPasswordForm } from './FirstPasswordForm'

function show() {
  const queryClient = new QueryClient()
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  render(
    <QueryClientProvider client={queryClient}>
      <FirstPasswordForm />
    </QueryClientProvider>,
  )
  return { user: userEvent.setup(), invalidate }
}

describe('FirstPasswordForm', () => {
  afterEach(() => vi.restoreAllMocks())

  it('refuses the temporary password again, then saves the new one and reads /me again', async () => {
    const change = vi.spyOn(meApi, 'changePassword').mockResolvedValue(undefined)
    const { user, invalidate } = show()

    await user.type(screen.getByLabelText('Temporary password (from the e-mail)'), 'Temp2345abcd')
    await user.type(screen.getByLabelText('New password'), 'Temp2345abcd')
    await user.type(screen.getByLabelText('Confirm the password'), 'Temp2345abcd')
    await user.click(screen.getByRole('button', { name: 'Save and continue' }))
    expect(screen.getByText('Choose a password other than the temporary one.')).toBeInTheDocument()
    expect(change).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('New password'))
    await user.type(screen.getByLabelText('New password'), 'choisi2026')
    await user.clear(screen.getByLabelText('Confirm the password'))
    await user.type(screen.getByLabelText('Confirm the password'), 'choisi2026')
    await user.click(screen.getByRole('button', { name: 'Save and continue' }))

    expect(change).toHaveBeenCalledWith(
      { currentPassword: 'Temp2345abcd', newPassword: 'choisi2026' },
      expect.anything(),
    )
    await vi.waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: sessionKeys.me }))
  })
})
