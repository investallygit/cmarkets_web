import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  RfqDraftDto,
  RfqPublicationDto,
  RfqRequestDto,
  RfqSetupDto,
} from '@/shared/api/contracts'
import { rfqApi } from '@/shared/api/endpoints'
import { NewRfqForm } from './NewRfqForm'

const setup: RfqSetupDto = {
  securities: [
    {
      id: 'OTA-CM-3Y',
      code: 'OTA CMR 3 yr 2029',
      name: 'OTA Cameroon 3 years',
      instrument: 'OTA',
      country: 'CM',
      maturityDate: '2029-10-28',
      couponPct: 6,
      isin: null,
      quoteTypes: ['price', 'yield'],
      ciu: 'CM-O-291028',
      lot: 10_000,
    },
  ],
  settlementDates: ['2026-12-08'],
  minimumTradingAmount: 10_000_000,
  svts: [{ id: 'svt-d', name: 'Bank D' }],
  canTrade: true,
  closedReason: null,
}

const draft = { id: 'draft-1', entryStartedAt: '2026-12-07T09:20:05Z' } as RfqDraftDto

const summary: RfqPublicationDto = {
  draftId: 'draft-1',
  confirmationId: 'token-1',
  expiresAt: '2026-12-07T09:31:00Z',
  version: 1,
  side: 'buy',
  mode: 'security',
  security: {
    id: 'OTA-CM-3Y',
    code: 'OTA CMR 3 yr 2029',
    instrument: 'OTA',
    country: 'CM',
    maturityDate: '2029-10-28',
    isin: null,
    ciu: 'CM-O-291028',
  },
  criteria: null,
  faceAmount: 500_000_000,
  quoteType: 'price',
  settlementDate: '2026-12-08',
  durationSeconds: 300,
  svt: { id: 'svt-d', name: 'Bank D' },
  anonymous: true,
  minResponderCompletion: null,
  excludeNewcomers: false,
  reference: { price: 100.05, ratePct: 6.08 },
  endClient: { account: 'own', category: 'bank', residence: 'CM' },
  audience: { traders: 46, organizations: 18 },
}

const published = { id: 'draft-1', number: 'RFQ-261207-0060' } as RfqRequestDto

/** RFQ Trading's New request, a menu link to EQS beside it. */
function openRfq(onPublished = vi.fn()) {
  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <Link to="/eqs">EQS</Link>
            <Outlet />
          </>
        ),
        children: [
          {
            path: '/rfq',
            element: <NewRfqForm setup={setup} onPublished={onPublished} />,
          },
          { path: '/eqs', element: <p>Equity screener</p> },
        ],
      },
    ],
    { initialEntries: ['/rfq'] },
  )
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { user: userEvent.setup(), onPublished }
}

const face = () => screen.getByRole('textbox', { name: 'Face amount requested (XAF)' })

beforeEach(() => {
  vi.spyOn(rfqApi, 'pricing').mockResolvedValue({
    securityId: 'OTA-CM-3Y',
    settlementDate: '2026-12-08',
    reference: null,
    auction: null,
    quote: null,
    accruedInterest: null,
    yieldPct: null,
  })
  vi.spyOn(rfqApi, 'saveDraft').mockResolvedValue(draft)
  vi.spyOn(rfqApi, 'updateDraft').mockResolvedValue(draft)
  vi.spyOn(rfqApi, 'openConfirmation').mockResolvedValue(summary)
  vi.spyOn(rfqApi, 'publish').mockResolvedValue(published)
})

afterEach(() => vi.restoreAllMocks())

describe('New request (RFQ, screen 22c)', () => {
  it('asks for the face amount in whole lots of the security', async () => {
    const { user } = openRfq()
    expect(screen.getByText('In lots of XAF 10,000')).toBeVisible()

    await user.type(face(), '500005000')
    await user.click(screen.getByRole('button', { name: 'Publish request' }))

    expect(
      screen.getByText('OTA trades in lots of XAF 10,000: enter a multiple of it.'),
    ).toBeVisible()
    expect(rfqApi.saveDraft).not.toHaveBeenCalled()
  })

  it('sends nothing on Enter in a field', async () => {
    const { user } = openRfq()

    await user.type(face(), '500000000{Enter}')

    expect(rfqApi.saveDraft).not.toHaveBeenCalled()
    expect(rfqApi.publish).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('publishes only from window ②, its figures the server’s, with one key', async () => {
    const { user, onPublished } = openRfq()
    await user.type(face(), '500000000')

    // The end client is required (eighth version, ROADMAP decision 100): nothing is saved without.
    await user.click(screen.getByRole('button', { name: 'Publish request' }))
    expect(
      screen.getAllByText('Required: the BEAC reporting and the SVT reports state it.'),
    ).toHaveLength(3)
    expect(rfqApi.saveDraft).not.toHaveBeenCalled()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Account' }), 'own')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Client category' }), 'bank')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Client residence' }), 'CM')

    await user.click(screen.getByRole('button', { name: 'Publish request' }))

    const window2 = within(await screen.findByRole('dialog'))
    expect(window2.getByText('Confirm publication of the request')).toBeVisible()
    expect(window2.getByText('46 traders from 18 organisations')).toBeVisible()
    expect(window2.getByText('Own account · Bank · CEMAC resident · Cameroon')).toBeVisible()
    expect(rfqApi.saveDraft).toHaveBeenCalledWith(
      expect.objectContaining({
        securityId: 'OTA-CM-3Y',
        faceAmount: 500_000_000,
        account: 'own',
        clientCategory: 'bank',
        clientResidence: 'CM',
      }),
    )
    expect(rfqApi.publish).not.toHaveBeenCalled()

    await user.click(window2.getByRole('button', { name: 'Publish request' }))

    await vi.waitFor(() => expect(onPublished).toHaveBeenCalledWith(published))
    expect(rfqApi.publish).toHaveBeenCalledWith(
      'draft-1',
      { confirmationId: 'token-1' },
      expect.stringMatching(/^[0-9a-f-]{36}$/),
    )
  })

  it('asks before leaving an entry in progress, and keeps it as a draft', async () => {
    const { user } = openRfq()
    await user.type(face(), '300000000')

    await user.click(screen.getByRole('link', { name: 'EQS' }))

    const window1 = within(await screen.findByRole('dialog'))
    expect(window1.getByText('You are about to leave RFQ Trading for EQS Analysis.')).toBeVisible()
    expect(window1.getByText(/of 12 fields filled/)).toBeVisible()
    // "Stay on the request" has the focus: Enter stays.
    expect(window1.getByRole('button', { name: 'Stay on the request' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.queryByText('Equity screener')).toBeNull()

    await user.click(screen.getByRole('link', { name: 'EQS' }))
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', {
        name: 'Keep as draft and leave',
      }),
    )

    expect(await screen.findByText('Equity screener')).toBeVisible()
    expect(rfqApi.saveDraft).toHaveBeenCalledWith(
      expect.objectContaining({ faceAmount: 300_000_000, entryStartedAt: expect.any(String) }),
    )
    expect(rfqApi.publish).not.toHaveBeenCalled()
  })

  it('lets the trader go without asking before any change', async () => {
    const { user } = openRfq()

    await user.click(screen.getByRole('link', { name: 'EQS' }))

    expect(await screen.findByText('Equity screener')).toBeVisible()
  })
})
