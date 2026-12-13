import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PaymentDto } from '@/shared/api/contracts'
import { subscriptionsApi } from '@/shared/api/endpoints'
import { CardPaymentReturn } from './CardPaymentReturn'

vi.mock('@/shared/api/endpoints', () => ({
  subscriptionsApi: { payment: vi.fn(), cancelPayment: vi.fn() },
}))

const ID = '0193f0c4-5a6b-7c8d-9e0f-1a2b3c4d5e6f'

function Search() {
  return <output aria-label="search">{useLocation().search}</output>
}

function renderAt(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <CardPaymentReturn />
        <Search />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const payment = (changes: Partial<PaymentDto>): PaymentDto => ({
  id: ID,
  purpose: 'subscription',
  publicationId: null,
  planId: 'analysis',
  amount: 53_663,
  currency: 'XAF',
  method: 'card',
  status: 'pending',
  createdAt: '2026-12-13T09:00:00Z',
  confirmedAt: null,
  failureReason: null,
  transfer: null,
  checkoutUrl: null,
  cardEnded: null,
  ...changes,
})

afterEach(() => vi.clearAllMocks())

describe('CardPaymentReturn (ROADMAP step 88)', () => {
  it('confirms the card payment until the balance has paid the plan, then closes off the address', async () => {
    vi.mocked(subscriptionsApi.payment)
      .mockResolvedValueOnce(payment({}))
      .mockResolvedValue(payment({ status: 'confirmed' }))
    const user = renderAt(`/cfg?payment=${ID}`)

    expect(await screen.findByRole('dialog', { name: 'Card payment' })).toBeInTheDocument()
    expect(
      await screen.findByText(/Confirming your card payment of XAF.53,663…/),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(
        'Payment confirmed: your new plan is active.',
        {},
        { timeout: 4_000 },
      ),
    ).toBeInTheDocument()
    expect(subscriptionsApi.payment).toHaveBeenCalledWith(ID, expect.anything())

    await user.click(screen.getAllByRole('button', { name: 'Close' }).at(-1)!)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('status', { name: 'search' })).toHaveTextContent(/^$/)
  })

  it('says why a card payment ended, a publication’s too', async () => {
    vi.mocked(subscriptionsApi.payment).mockResolvedValue(
      payment({ purpose: 'publication', status: 'failed', cardEnded: 'declined' }),
    )
    renderAt(`/research?payment=${ID}`)
    expect(
      await screen.findByText('The card was declined: nothing was charged.'),
    ).toBeInTheDocument()
  })

  it('cancels the payment the payer left on Stripe’s page, then reads how it stands', async () => {
    vi.mocked(subscriptionsApi.cancelPayment).mockResolvedValue(
      payment({ status: 'failed', cardEnded: 'left' }),
    )
    vi.mocked(subscriptionsApi.payment).mockResolvedValue(
      payment({ status: 'failed', cardEnded: 'left' }),
    )
    renderAt(`/cfg?payment=${ID}&cancelled=1`)

    expect(
      await screen.findByText("You left Stripe's page without paying: nothing was charged."),
    ).toBeInTheDocument()
    expect(subscriptionsApi.cancelPayment).toHaveBeenCalledTimes(1)
    expect(vi.mocked(subscriptionsApi.cancelPayment).mock.calls[0]?.[0]).toBe(ID)
  })

  it('asks nothing of an id that is not a payment’s', async () => {
    renderAt('/cfg?payment=../wallet')
    expect(await screen.findByText('This card payment is not known.')).toBeInTheDocument()
    expect(subscriptionsApi.payment).not.toHaveBeenCalled()
  })
})
