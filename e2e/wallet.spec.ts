import { expect, test, type Page } from '@playwright/test'
import { panel } from './msg.js'
import { PaymentHub } from './paymentHub.js'
import { ownSession } from './session.js'

// The balance (ROADMAP step 84): a new client tops it up by a mobile money transfer naming their
// reference, which the Payment Hub reads and credits (the hub played by the flow, its requests
// signed), then pays a plan from it at once; on the demo site a transfer is simulated instead.
// New Portfolio managers, so that the demo accounts' plans stay as seeded.
test('a new client tops up through the Payment Hub and pays a plan from the balance', async ({
  page,
  baseURL,
}) => {
  await signUp(page, 'P. Mbarga')
  await page.goto('/cfg')
  const balance = panel(page, 'Balance')
  await expect(balance).toContainText('XAF 0')
  await expect(balance).toContainText('No top-up yet')

  // Where to send money, and the reference to write in the transfer's message.
  await balance.getByRole('button', { name: 'Top up' }).last().click()
  const topUp = page.getByRole('dialog', { name: 'Top up your balance' })
  await expect(topUp.getByRole('list', { name: "CMarkets' mobile money numbers" })).toContainText(
    '+237 6 99 00 00 00',
  )
  const reference = (await topUp.getByText(/^CM[2-9A-Z]{6}$/).textContent()) ?? ''
  expect(reference).toMatch(/^CM[2-9A-HJKMNP-Z]{6}$/)
  await expect(topUp.getByRole('button', { name: 'Copy your reference' })).toBeVisible()
  await topUp.getByRole('button', { name: 'Close' }).last().click()

  // The transfer's SMS reaches the hub: it finds the client by the reference, then credits them.
  const hub = await PaymentHub.connect(baseURL ?? 'http://localhost:5173')
  try {
    const payer = await hub.resolve(reference, '+237677889900')
    expect(payer).toMatchObject({ status: 'found', displayName: 'P*** M***' })
    expect(await hub.credit(payer.userId ?? '', 60_000, reference, '+237677889900')).toBe(201)
  } finally {
    await hub.dispose()
  }
  // The balance updates by itself; the number the money came from now names the client.
  await expect(balance).toContainText('XAF 60,000')
  await expect(balance).toContainText('Mobile money from +237 6 77 88 99 00')
  await expect(balance.getByRole('button', { name: 'Remove +237 6 77 88 99 00' })).toBeVisible()

  // The Analysis plan, paid from the balance at once.
  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  const checkout = page.getByRole('dialog', { name: 'Analysis plan' })
  await expect(checkout).toContainText('Your balance')
  await expect(checkout).toContainText('Taken from your balance at once')
  await checkout.getByRole('button', { name: /^Pay XAF [\d,]+ from the balance$/ }).click()
  await expect(checkout.getByText('Payment confirmed: your new plan is active.')).toBeVisible()
  await checkout.getByRole('button', { name: 'Close' }).last().click()
  await expect(subscription).toContainText('Analysis')
  await expect(subscription).not.toContainText('Trial')
  await expect(panel(page, 'Balance')).toContainText('Analysis plan')
  await expect(panel(page, 'Balance')).toContainText('XAF 6,337')
  await expect(
    panel(page, 'Invoices')
      .getByRole('row', { name: /Analysis/ })
      .first(),
  ).toContainText('Paid')
})

test('a balance short of a plan says what it lacks, and the demo simulates the transfer', async ({
  page,
}) => {
  await signUp(page, 'Q. Ndjock')
  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  const checkout = page.getByRole('dialog', { name: 'Analysis plan' })
  await expect(checkout.getByRole('alert')).toContainText(/It lacks XAF [\d,]+ to pay this\./)
  await expect(checkout.getByRole('button', { name: /from the balance$/ })).toBeDisabled()

  // The top-up form opens over the checkout; the demo's transfer is simulated, no money sent.
  await checkout.getByRole('button', { name: 'Top up' }).click()
  const topUp = page.getByRole('dialog', { name: 'Top up your balance' })
  await expect(topUp).toContainText('Demo site: no money is sent.')
  await topUp.getByRole('textbox', { name: 'Amount (XAF)' }).fill('60000')
  await topUp.getByRole('button', { name: 'Simulate the transfer' }).click()
  await expect(topUp.getByRole('status')).toContainText('Transfer of XAF 60,000 simulated')
  await topUp.getByRole('button', { name: 'Close' }).last().click()

  // Credited by the played hub a few seconds later: the checkout's balance covers the plan.
  await expect(checkout.getByRole('button', { name: /from the balance$/ })).toBeEnabled({
    timeout: 45_000,
  })
  await checkout.getByRole('button', { name: /from the balance$/ }).click()
  await expect(checkout.getByText('Payment confirmed: your new plan is active.')).toBeVisible()
})

test('a new client buys a note of the library from the balance', async ({ page, baseURL }) => {
  await signUp(page, 'R. Ayissi')
  await page.goto('/cfg')
  const reference =
    (await panel(page, 'Balance')
      .getByText(/^CM[2-9A-Z]{6}$/)
      .textContent()) ?? ''
  const hub = await PaymentHub.connect(baseURL ?? 'http://localhost:5173')
  try {
    const payer = await hub.resolve(reference, '+237677001122')
    expect(await hub.credit(payer.userId ?? '', 20_000, reference, '+237677001122')).toBe(201)
  } finally {
    await hub.dispose()
  }

  await page.goto('/pub')
  await panel(page, /^Publications: \d+ results$/)
    .getByRole('button', { name: /SEMC: volume growth/ })
    .click()
  const preview = panel(page, 'Preview')
  // The balance is the first method offered.
  await preview.getByRole('button', { name: 'Buy this report — XAF 15,000' }).click()
  const dialog = page.getByRole('dialog', { name: 'Pay from your balance' })
  await expect(dialog).toContainText('XAF 20,000')
  await dialog.getByRole('button', { name: 'Pay XAF 15,000 from the balance' }).click()
  // Owned at once: a toast says so, and the preview gives way to the note, its form with it. The
  // dialog says so too until then, out of the page's root, where dialogs are drawn.
  await expect(
    page.locator('#root').getByText(/^Payment confirmed: SEMC: volume growth/),
  ).toBeVisible()
  await expect(preview.getByText('Purchased')).toBeVisible()
  await page.goto('/cfg')
  await expect(panel(page, 'Balance')).toContainText('XAF 5,000')
  await expect(panel(page, 'Balance')).toContainText('Research: SEMC: volume growth')
})

// A card top-up (ROADMAP step 85): on the demo site no card is charged, the payment is simulated
// and credited a few seconds later by Stripe's test card; back from Stripe's page, the client hears
// how it went, on the screen they left.
test('a client tops up by card on the demo site and hears how it went', async ({ page }) => {
  await signUp(page, 'S. Owona')
  await page.goto('/cfg')
  const balance = panel(page, 'Balance')
  await balance.getByRole('button', { name: 'Top up' }).last().click()
  const topUp = page.getByRole('dialog', { name: 'Top up your balance' })
  // The choice's radio is hidden behind its label, which takes the click.
  await topUp
    .locator('label')
    .filter({ hasText: /^Card$/ })
    .click()
  await expect(topUp.getByRole('radio', { name: 'Card' })).toBeChecked()
  await expect(topUp).toContainText('Demo site: no card is charged.')
  await expect(topUp).toContainText('From 500 to 1,000,000 XAF.')
  const amount = topUp.getByRole('textbox', { name: 'Amount (XAF)' })
  await amount.fill('100')
  await topUp.getByRole('button', { name: 'Simulate the card payment' }).click()
  await expect(topUp.getByText('An amount from 500 to 1,000,000 XAF.')).toBeVisible()
  await amount.fill('25000')
  const opened = page.waitForResponse(
    (response) => response.url().endsWith('/api/v1/wallet/card-top-ups') && response.ok(),
  )
  await topUp.getByRole('button', { name: 'Simulate the card payment' }).click()
  const { topUpId } = (await (await opened).json()) as { topUpId: string }
  await expect(topUp.getByRole('status')).toContainText('Card payment of XAF 25,000 simulated')
  await topUp.getByRole('button', { name: 'Close' }).last().click()

  await expect(balance).toContainText('XAF 25,000', { timeout: 45_000 })
  await expect(balance).toContainText('Card ending in 4242')

  // As Stripe's page brings the client back: the top-up is credited, then the address is clean.
  await page.goto(`/cfg?topUp=${topUpId}`)
  const back = page.getByRole('dialog', { name: 'Card top-up' })
  await expect(back).toContainText('Your balance was topped up with XAF 25,000.')
  await back.getByRole('button', { name: 'Close' }).last().click()
  await expect(back).toBeHidden()
  await expect(page).toHaveURL(/\/cfg$/)
  await page.goto(`/cfg?topUp=${topUpId}&cancelled=1`)
  await expect(page.getByRole('dialog', { name: 'Card top-up' })).toContainText(
    'You left the card payment: nothing was charged.',
  )
})

// A plan paid by card (ROADMAP step 88): the card tops up the balance through the Payment Hub, by
// the plan's amount, and the balance pays the plan as soon as the top-up is credited. On the demo
// site no card is charged: the payment is simulated, credited a few seconds later by Stripe's test
// card. Back from Stripe's page, the client hears how it went, on the screen they left.
test('a new client pays a plan by card and the balance pays it once the card is credited', async ({
  page,
}) => {
  await signUp(page, 'C. Ndongo')
  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  const checkout = page.getByRole('dialog', { name: 'Analysis plan' })
  // The card right after the balance; its radio is hidden behind its label, which takes the click.
  await checkout
    .locator('label')
    .filter({ hasText: /^Card$/ })
    .click()
  await expect(checkout.getByRole('radio', { name: 'Card' })).toBeChecked()
  await expect(checkout).toContainText("You pay on Stripe's secure page")
  const opened = page.waitForResponse(
    (response) => response.url().endsWith('/api/v1/subscription/checkout') && response.ok(),
  )
  await checkout.getByRole('button', { name: /^Pay XAF [\d,]+ by card$/ }).click()
  const { payment } = (await (await opened).json()) as { payment: { id: string } }
  await expect(checkout).toContainText('Payment confirmed: your new plan is active.', {
    timeout: 45_000,
  })
  await checkout.getByRole('button', { name: 'Close' }).last().click()
  await expect(subscription).toContainText('Analysis')
  await expect(subscription).not.toContainText('Trial')
  // The card's money went through the balance: topped up, then the plan paid from it.
  const balance = panel(page, 'Balance')
  await expect(balance).toContainText('Card ending in 4242')
  await expect(balance).toContainText('Analysis plan')
  await expect(balance).toContainText('XAF 0')
  await expect(
    panel(page, 'Invoices')
      .getByRole('row', { name: /Analysis/ })
      .first(),
  ).toContainText('Paid')

  // As Stripe's page brings the client back: the plan is theirs, then the address is clean.
  await page.goto(`/cfg?payment=${payment.id}`)
  const back = page.getByRole('dialog', { name: 'Card payment' })
  await expect(back).toContainText('Payment confirmed: your new plan is active.')
  await back.getByRole('button', { name: 'Close' }).last().click()
  await expect(back).toBeHidden()
  await expect(page).toHaveURL(/\/cfg$/)
})

/** A new Portfolio manager, from the sign-up page: a trial that carries nothing over. */
async function signUp(page: Page, name: string) {
  await ownSession(page, 'k.atangana@analyst.example')
  await page.goto('/mkt')
  await page.getByRole('button', { name: /K\. Analyst/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await page.goto('/signup')
  await page.getByText('Portfolio manager', { exact: true }).click()
  await page.getByLabel('Full name').fill(name)
  const mailbox = name.toLowerCase().replace(/[^a-z]+/g, '.')
  await page.getByLabel('E-mail address').fill(`${mailbox}.${Date.now()}@asset-manager.example`)
  await page.getByLabel('Password', { exact: true }).fill('gerant2026')
  await page.getByLabel('Confirm the password').fill('gerant2026')
  await page.getByRole('checkbox', { name: /^I accept the terms of use/ }).check({ force: true })
  await page.getByRole('button', { name: 'Create the account' }).click()
  await page.getByRole('button', { name: 'Fill in' }).click()
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByRole('link', { name: 'Trial · 14 days' })).toBeVisible()
}
