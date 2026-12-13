import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { LibraryPublicationDto, PaymentDto, PaymentOptionsDto } from '@/shared/api/contracts'
import { researchApi, subscriptionsApi } from '@/shared/api/endpoints'
import { PaymentDialog } from './PaymentDialog'

vi.mock('@/shared/api/endpoints', () => ({
  subscriptionsApi: { paymentOptions: vi.fn(), cancelPayment: vi.fn(), payment: vi.fn() },
  walletsApi: { wallet: vi.fn(() => new Promise(() => {})) },
  researchApi: { purchase: vi.fn() },
}))

const options = (methods: PaymentOptionsDto['methods']): PaymentOptionsDto => ({
  methods,
  mobileMoney: 'transfer',
  numbers: [{ operator: 'orange', number: '+237699000000', holderName: 'CMarkets SA' }],
  transferWindowHours: 23,
  simulated: false,
  bankTransferWindowHours: 168,
  card: null,
})

const publication = {
  id: 'pub-semc',
  title: 'SEMC: volume growth supports the dividend',
} as LibraryPublicationDto

/** A payment by mobile money that CMarkets cancelled when it moved to the Payment Hub. */
const moved: PaymentDto = {
  id: 'p1',
  purpose: 'publication',
  publicationId: 'pub-semc',
  planId: null,
  amount: 15_000,
  currency: 'XAF',
  method: 'mobileMoney',
  status: 'failed',
  createdAt: '2026-12-10T21:30:00Z',
  confirmedAt: null,
  failureReason: 'Cancelled: mobile money now goes through the balance.',
  transfer: {
    to: [],
    from: '+237 6 70 12 34 56',
    deadline: '2026-12-11T20:30:00Z',
    ended: 'moved',
    reference: 'CMA3K3A3',
    simulated: false,
    bank: null,
  },
  checkoutUrl: null,
  cardEnded: null,
}

afterEach(() => vi.clearAllMocks())

describe('PaymentDialog, a payment cancelled by the move to the Payment Hub (ROADMAP step 86)', () => {
  it('says mobile money goes through the balance, offers no second try and reads the methods again', async () => {
    vi.mocked(subscriptionsApi.paymentOptions).mockResolvedValue(options(['balance', 'transfer']))
    const onClose = vi.fn()
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    // The methods as the reader saw them before the move, read less than five minutes ago.
    queryClient.setQueryData(
      ['payments', 'options'],
      options(['balance', 'mobileMoney', 'transfer']),
    )
    render(
      <QueryClientProvider client={queryClient}>
        <PaymentDialog
          open
          onClose={onClose}
          publication={publication}
          method="mobileMoney"
          amount={15_000}
          payment={moved}
          onStarted={vi.fn()}
        />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()

    expect(
      await screen.findByText(/^Mobile money now goes through your balance: this payment was/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Mobile money number' })).not.toBeInTheDocument()
    await waitFor(() =>
      expect(queryClient.getQueryData(['payments', 'options'])).toEqual(
        options(['balance', 'transfer']),
      ),
    )
    expect(subscriptionsApi.paymentOptions).toHaveBeenCalledTimes(1)

    await user.click(screen.getAllByRole('button', { name: 'Close' }).at(-1)!)
    expect(onClose).toHaveBeenCalled()
  })
})

describe('PaymentDialog by card (ROADMAP step 88)', () => {
  function renderCard(amount: number) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={queryClient}>
        <PaymentDialog
          open
          onClose={vi.fn()}
          publication={publication}
          method="card"
          amount={amount}
          payment={null}
          onStarted={vi.fn()}
        />
      </QueryClientProvider>,
    )
    return userEvent.setup()
  }

  it('sends the reader to Stripe’s page, back to this page', async () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, pathname: '/research', assign })
    vi.mocked(subscriptionsApi.paymentOptions).mockResolvedValue({
      ...options(['balance', 'card', 'transfer']),
      card: { minAmount: 500, maxAmount: 1_000_000 },
    })
    vi.mocked(researchApi.purchase).mockResolvedValue({
      ...moved,
      method: 'card',
      status: 'pending',
      failureReason: null,
      transfer: null,
      checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1',
    })
    const user = renderCard(15_000)

    expect(
      await screen.findByText(
        "You pay on Stripe's secure page; the publication is yours as soon as Stripe confirms the payment.",
      ),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Pay XAF.15,000 by card$/ }))
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/cs_test_1'),
    )
    expect(researchApi.purchase).toHaveBeenCalledWith('pub-semc', {
      method: 'card',
      phone: null,
      returnPath: '/research',
    })
    vi.unstubAllGlobals()
  })

  it('says the card’s limits when the price is out of them', async () => {
    vi.mocked(subscriptionsApi.paymentOptions).mockResolvedValue({
      ...options(['balance', 'card']),
      card: { minAmount: 500, maxAmount: 10_000 },
    })
    renderCard(15_000)
    expect(await screen.findByText(/^A card pays from XAF.500 to XAF.10,000/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /by card$/ })).toBeDisabled()
  })
})
