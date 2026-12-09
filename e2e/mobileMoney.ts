import { expect, request, type APIRequestContext } from '@playwright/test'
import { DEMO_PASSWORD } from './session.js'

/**
 * CMarkets Payments in the flows (ROADMAP step 81): the phone that forwards the Orange Money SMS
 * of the transfers to CMarkets' number, played through CMarket.Api as the app does it. The demo
 * Admin manages the payments too: it registers the phone, which then sends the SMS with its key.
 */
export class PaymentsPhone {
  private readonly api: APIRequestContext
  private readonly key: string

  private constructor(api: APIRequestContext, key: string) {
    this.api = api
    this.key = key
  }

  /** Logs the demo Admin in through the API (the development tools give the code), then registers a phone. */
  static async register(baseURL: string): Promise<PaymentsPhone> {
    const api = await request.newContext({ baseURL })
    const login = await api.post('/api/v1/auth/login', {
      data: { email: 'l.mvogo@cmarket.example', password: DEMO_PASSWORD },
    })
    expect(login.ok()).toBe(true)
    const { challengeId } = (await login.json()) as { challengeId: string }
    const sent = await api.get(`/api/v1/_prototype/codes?challengeId=${challengeId}`)
    const { code } = (await sent.json()) as { code: string }
    const verified = await api.post('/api/v1/auth/otp/verify', { data: { challengeId, code } })
    const { accessToken } = (await verified.json()) as { accessToken: string }
    const device = await api.post('/api/v1/mobile-money/devices', {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { name: 'Playwright phone' },
    })
    expect(device.status()).toBe(201)
    const { key } = (await device.json()) as { key: string }
    return new PaymentsPhone(api, key)
  }

  /**
   * The SMS Orange Money sends CMarkets' phone for a transfer of `amount` from `from`, with the
   * `message` the payer wrote in it (the payment's reference, step 82).
   */
  async receive(
    amount: number,
    from: string,
    message?: string,
  ): Promise<{ status: string; duplicate: boolean }> {
    const id = `PP${Date.now()}.E2E`
    const response = await this.api.post('/api/v1/mobile-money/sms', {
      headers: { 'X-CMarket-Device-Key': this.key },
      data: {
        operator: 'orange',
        smsText:
          `Transfert de ${from} E2E PAYER vers 699000000 CMARKETS SA reussi. ID transaction: ${id}, ` +
          `Montant Transaction: ${amount} FCFA, Frais: 0 FCFA, Commission: 0 FCFA, Montant Net: ${amount} FCFA, ` +
          (message ? `Message: ${message}, ` : '') +
          `Nouveau Solde: 1250000 FCFA.`,
        amount,
        senderNumber: from,
        senderName: 'E2E PAYER',
        receivingNumber: '699000000',
        transactionId: id,
        balanceAfter: 1_250_000,
        smsAt: new Date(Date.now() - 60_000).toISOString(),
      },
    })
    expect(response.ok()).toBe(true)
    const { deposit, duplicate } = (await response.json()) as {
      deposit: { status: string }
      duplicate: boolean
    }
    return { status: deposit.status, duplicate }
  }

  async dispose() {
    await this.api.dispose()
  }
}
