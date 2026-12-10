import { createHmac } from 'node:crypto'
import { expect, request, type APIRequestContext } from '@playwright/test'

/**
 * The secret the Payment Hub played in development signs with (CMarket.Api's
 * appsettings.Development.json, ROADMAP step 84): the flows sign the hub's requests with it.
 */
const DEVELOPMENT_SECRET = 'phs_test_development-only-signing-secret-of-the-played-hub'

/**
 * The Payment Hub in the flows (ROADMAP step 84): it reads a transfer's SMS, asks CMarket.Api who
 * the payment is for, then credits them, each request signed as its contract says (HMAC-SHA256 of
 * "{t}.{body}"), through the same address as the site.
 */
export class PaymentHub {
  private readonly api: APIRequestContext

  private constructor(api: APIRequestContext) {
    this.api = api
  }

  static async connect(baseURL: string): Promise<PaymentHub> {
    return new PaymentHub(await request.newContext({ baseURL }))
  }

  /** POST /payers/resolve of a transfer read from an SMS: the reference first, then the number. */
  async resolve(reference: string, msisdn: string) {
    const response = await this.post('payers/resolve', {
      mode: 'automatic',
      msisdn,
      reference,
      amount: 50_000,
      currency: 'XAF',
      receivingNumber: '+237699000000',
      operator: 'orange_money_cm',
    })
    expect(response.status()).toBe(200)
    return (await response.json()) as { status: string; userId?: string; displayName?: string }
  }

  /** POST /credits of a transfer the hub's rule approved; the status CMarket.Api answered. */
  async credit(userId: string, amount: number, reference: string, senderMsisdn: string) {
    const response = await this.post('credits', {
      hubTransactionId: `htx_e2e${Date.now()}`,
      userId,
      amount,
      currency: 'XAF',
      method: 'mobile_money',
      operator: 'orange_money_cm',
      senderMsisdn,
      operatorTransactionId: `MP${Date.now()}.E2E`,
      reference,
      occurredAt: new Date(Date.now() - 60_000).toISOString(),
      approvedBy: { kind: 'rule', id: 'rul_e2e0000001' },
      linkSenderNumber: false,
    })
    return response.status()
  }

  async dispose() {
    await this.api.dispose()
  }

  /** The body sent as signed, byte for byte. */
  private post(path: string, body: object) {
    const raw = JSON.stringify(body)
    const t = Math.floor(Date.now() / 1000)
    const v1 = createHmac('sha256', DEVELOPMENT_SECRET).update(`${t}.${raw}`).digest('hex')
    return this.api.post(`/api/payment-hub/v1/${path}`, {
      data: raw,
      headers: {
        'Content-Type': 'application/json',
        'X-Hub-Signature': `t=${t},v1=${v1}`,
        'X-Hub-Request-Id': `req_e2e${Date.now()}`,
      },
    })
  }
}
