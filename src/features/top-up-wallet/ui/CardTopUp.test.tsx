import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CardTopUpStatusDto } from '@/shared/api/contracts'
import { walletsApi } from '@/shared/api/endpoints'
import { CardTopUpForm } from './CardTopUpForm'
import { CardTopUpReturn } from './CardTopUpReturn'

vi.mock('@/shared/api/endpoints', () => ({
  walletsApi: { openCardTopUp: vi.fn(), cardTopUp: vi.fn() },
}))

const TOP_UP = 'ctu_0001ABCDEFGHJK'

function Search() {
  return <output aria-label="search">{useLocation().search}</output>
}

function renderAt(path: string, children: ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        {children}
        <Search />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const status = (changes: Partial<CardTopUpStatusDto>): CardTopUpStatusDto => ({
  topUpId: TOP_UP,
  status: 'pending',
  amount: 25_000,
  currency: 'XAF',
  failureReason: null,
  ...changes,
})

afterEach(() => vi.clearAllMocks())

describe('CardTopUpReturn (ROADMAP step 85)', () => {
  it('confirms the card payment until the balance is credited, then closes off the address', async () => {
    vi.mocked(walletsApi.cardTopUp)
      .mockResolvedValueOnce(status({ status: 'paid' }))
      .mockResolvedValue(status({ status: 'credited' }))
    const user = renderAt(`/settings?topUp=${TOP_UP}`, <CardTopUpReturn />)

    expect(await screen.findByRole('dialog', { name: 'Card top-up' })).toBeInTheDocument()
    expect(await screen.findByText('Payment accepted: crediting your balance…')).toBeInTheDocument()
    expect(
      await screen.findByText(
        /Your balance was topped up with XAF.25,000\./,
        {},
        { timeout: 4_000 },
      ),
    ).toBeInTheDocument()
    expect(walletsApi.cardTopUp).toHaveBeenCalledWith(TOP_UP, expect.anything())

    // The dialog's own button, beside the cross of its title bar.
    await user.click(screen.getAllByRole('button', { name: 'Close' }).at(-1)!)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('status', { name: 'search' })).toHaveTextContent(/^$/)
  })

  it('says why a card payment did not go through, and that nothing was charged when the client left', async () => {
    vi.mocked(walletsApi.cardTopUp).mockResolvedValue(
      status({ status: 'expired', failureReason: 'declined' }),
    )
    renderAt(`/research?topUp=${TOP_UP}`, <CardTopUpReturn />)
    expect(
      await screen.findByText('The card payment did not go through: the card was declined.'),
    ).toBeInTheDocument()
  })

  it('asks nothing of a top-up the client left, nor of an id that is not one', async () => {
    renderAt(`/settings?topUp=${TOP_UP}&cancelled=1`, <CardTopUpReturn />)
    expect(
      await screen.findByText('You left the card payment: nothing was charged.'),
    ).toBeInTheDocument()

    renderAt('/settings?topUp=../wallet', <CardTopUpReturn />)
    expect(await screen.findByText('This card top-up is not known.')).toBeInTheDocument()
    expect(walletsApi.cardTopUp).not.toHaveBeenCalled()
  })
})

describe('CardTopUpForm (ROADMAP step 85)', () => {
  it('takes an amount within the card’s limits and sends the client to Stripe, back to this page', async () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    vi.mocked(walletsApi.openCardTopUp).mockResolvedValue({
      topUpId: TOP_UP,
      checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1',
      simulated: false,
      creditsAt: null,
    })
    const user = renderAt(
      '/settings',
      <CardTopUpForm
        offer={{ minAmount: 500, maxAmount: 1_000_000 }}
        simulated={false}
        initial={120}
      />,
    )

    const amount = screen.getByRole('textbox', { name: 'Amount (XAF)' })
    expect(amount).toHaveValue('500')
    await user.clear(amount)
    await user.type(amount, '2000000')
    await user.click(screen.getByRole('button', { name: 'Pay by card' }))
    expect(screen.getByText('An amount from 500 to 1,000,000 XAF.')).toBeInTheDocument()
    expect(walletsApi.openCardTopUp).not.toHaveBeenCalled()

    await user.clear(amount)
    await user.type(amount, '25000')
    await user.click(screen.getByRole('button', { name: 'Pay by card' }))
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/cs_test_1'),
    )
    expect(walletsApi.openCardTopUp).toHaveBeenCalledWith(25_000, '/settings')
    vi.unstubAllGlobals()
  })
})
