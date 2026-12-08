import { expect, test } from '@playwright/test'
import { PaymentsPhone } from './mobileMoney.js'
import { panel } from './msg.js'
import { ownSession } from './session.js'

// Mobile money paid by a transfer to CMarkets' number (ROADMAP step 81): the checkout shows where
// to send it, the phone of CMarkets Payments forwards the operator's SMS, the rule confirms the
// payment and the plan opens. The flow signs a new Portfolio manager up, whose trial carries nothing
// over, so that the demo accounts' plans stay as seeded.
test('a new client pays a plan by an Orange Money transfer that CMarkets Payments forwards', async ({
  page,
  baseURL,
}) => {
  await ownSession(page, 'k.atangana@analyst.example')
  await page.goto('/mkt')
  await page.getByRole('button', { name: /K\. Analyst/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  await page.goto('/signup')
  await page.getByText('Portfolio manager', { exact: true }).click()
  await page.getByLabel('Full name').fill('M. Ewondo')
  await page.getByLabel('E-mail address').fill(`m.ewondo.${Date.now()}@asset-manager.example`)
  await page.getByLabel('Password', { exact: true }).fill('gerant2026')
  await page.getByLabel('Confirm the password').fill('gerant2026')
  await page.getByText('I accept the terms of use').click()
  await page.getByRole('button', { name: 'Create the account' }).click()
  await page.getByRole('button', { name: 'Fill in' }).click()
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByRole('link', { name: 'Trial · 14 days' })).toBeVisible()

  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  const dialog = page.getByRole('dialog', { name: 'Analysis plan' })
  await dialog.getByText('Mobile money', { exact: true }).click()
  await expect(dialog).toContainText('Next you send the amount by Orange Money')
  await dialog.getByRole('textbox', { name: 'Mobile money number' }).fill('+237 6 91 22 33 44')
  const total =
    (await dialog
      .getByText(/^XAF [\d,]+$/)
      .last()
      .textContent()) ?? ''
  const amount = Number(total.replace(/[^\d]/g, ''))
  await dialog.getByRole('button', { name: /^Continue — XAF/ }).click()

  // Where to send it: CMarkets' number of the demo, from the number given, before the deadline.
  const numbers = dialog.getByRole('list', { name: "CMarkets' mobile money numbers" })
  await expect(numbers).toContainText('Orange Money')
  await expect(numbers).toContainText('+237 6 99 00 00 00')
  await expect(numbers).toContainText('CMarkets SA')
  await expect(dialog).toContainText('+237 6 91 22 33 44')
  await expect(dialog.getByRole('button', { name: 'Cancel this payment' })).toBeVisible()

  // The payer sends it; Orange Money's SMS reaches CMarkets' phone, which forwards it.
  const phone = await PaymentsPhone.register(baseURL ?? 'http://localhost:5173')
  try {
    expect(await phone.receive(amount, '691223344')).toEqual({
      status: 'autoConfirmed',
      duplicate: false,
    })
  } finally {
    await phone.dispose()
  }
  await expect(dialog.getByText('Payment confirmed: your new plan is active.')).toBeVisible({
    timeout: 10_000,
  })
  await dialog.getByRole('button', { name: 'Close' }).last().click()
  await expect(subscription).toContainText('Analysis')
  await expect(subscription).not.toContainText('Trial')
})
