import i18next from 'i18next'
import { describe, expect, it } from 'vitest'
import type { WalletEntryDto } from '@/shared/api/contracts'
import { describeEntry } from './describeEntry'

const entry = (overrides: Partial<WalletEntryDto>): WalletEntryDto => ({
  id: 'e1',
  kind: 'topUp',
  amount: 50_000,
  balanceAfter: 50_000,
  currency: 'XAF',
  at: '2026-12-10T09:58:12Z',
  method: 'mobileMoney',
  operator: 'orange_money_cm',
  senderNumber: null,
  cardLast4: null,
  paymentId: null,
  purpose: null,
  label: null,
  ...overrides,
})

describe('a line of the ledger', () => {
  it('says how a top-up came and what a payment bought, the plan in the page language', async () => {
    const t = await i18next.createInstance().init({
      lng: 'fr',
      resources: {
        fr: {
          translation: {
            subscription: { planNames: { analysis: 'Analyse' } },
            wallet: {
              ledger: {
                mobileMoney: 'Mobile money',
                mobileMoneyFrom: 'Mobile money du {{number}}',
                cardEnding: 'Carte se terminant par {{last4}}',
                card: 'Carte',
                bankTransfer: 'Virement bancaire',
                manual: 'Crédité par notre service des paiements',
                plan: 'Formule {{plan}}',
                publication: 'Recherche : {{title}}',
              },
            },
          },
        },
      },
    })

    expect(describeEntry(t, entry({ senderNumber: '+237699112233' }))).toBe(
      'Mobile money du +237 6 99 11 22 33',
    )
    expect(describeEntry(t, entry({}))).toBe('Mobile money')
    expect(describeEntry(t, entry({ method: 'card', cardLast4: '4242' }))).toBe(
      'Carte se terminant par 4242',
    )
    expect(describeEntry(t, entry({ method: 'manual' }))).toBe(
      'Crédité par notre service des paiements',
    )
    expect(
      describeEntry(
        t,
        entry({ kind: 'payment', method: null, purpose: 'subscription', label: 'Analysis' }),
      ),
    ).toBe('Formule Analyse')
    expect(
      describeEntry(
        t,
        entry({ kind: 'payment', method: null, purpose: 'publication', label: 'SEMC: volume' }),
      ),
    ).toBe('Recherche : SEMC: volume')
  })
})
