import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '@/shared/api/endpoints'
import { useLogoutMenu } from './useLogoutMenu'

function Menu() {
  const logout = useLogoutMenu()
  const item = logout.items.find((candidate) => candidate.id === 'logout')
  return (
    <>
      <button type="button" onClick={() => item?.onSelect?.()}>
        {item?.label}
      </button>
      {logout.dialog}
    </>
  )
}

afterEach(() => vi.restoreAllMocks())

describe('useLogoutMenu', () => {
  it('asks before logging out: Cancel keeps the session, Log out ends it (ROADMAP step 105)', async () => {
    const user = userEvent.setup()
    const logout = vi.spyOn(authApi, 'logout').mockResolvedValue(undefined)
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Menu />
      </QueryClientProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Log out' }))
    let dialog = screen.getByRole('dialog', { name: 'Log out?' })
    expect(dialog).toHaveTextContent(
      'You will be logged out of CMarkets, in this tab and in the others open in this browser.',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog', { name: 'Log out?' })).not.toBeInTheDocument()
    expect(logout).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    dialog = screen.getByRole('dialog', { name: 'Log out?' })
    await user.click(within(dialog).getByRole('button', { name: 'Log out' }))
    await waitFor(() => expect(logout).toHaveBeenCalledOnce())
  })
})
