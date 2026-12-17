import { expect, test, type Page } from '@playwright/test'
import { PaymentsPhone } from './mobileMoney.js'
import { panel } from './msg.js'
import { ownSession } from './session.js'

// Mobile money paid by a transfer to CMarkets' number (ROADMAP step 81): the checkout shows where
// to send it and the payment's reference (step 82), the phone of CMarkets Payments forwards the
// operator's SMS, the rule confirms the payment and the plan opens. The flows sign new Portfolio
// managers up, whose trial carries nothing over, so that the demo accounts' plans stay as seeded.
test('a new client pays a plan by an Orange Money transfer that CMarkets Payments forwards', async ({
  page,
  baseURL,
}) => {
  await ownSession(page, 'k.atangana@analyst.example')
  await page.goto('/mkt')
  await page.getByRole('button', { name: /K\. Analyst/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await signUp(page, 'M. Ewondo')

  const subscription = panel(page, 'Subscription')
  const dialog = await chooseAnalysis(page)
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
  // The payment's own reference, drawn at random (step 82), to write in the transfer's message.
  const reference = (await dialog.getByText(/^CM[2-9A-Z]{6}$/).textContent()) ?? ''
  expect(reference).toMatch(/^CM[2-9A-HJKMNP-Z]{6}$/)
  await expect(dialog).toContainText("Write it in the transfer's message")
  await expect(dialog.getByRole('button', { name: 'Copy the payment reference' })).toBeVisible()

  // A relative sends it from another number, with the reference; Orange Money's SMS reaches
  // CMarkets' phone, which forwards it, and the reference names the payment.
  const phone = await PaymentsPhone.register(baseURL ?? 'http://localhost:5173')
  try {
    expect(await phone.receive(amount, '677112233', reference)).toEqual({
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

// What the clients pay to (step 82): the Admin enters CMarkets' bank account in ADMCFG, audited; a
// new client's payment by bank transfer shows it (step 83), with the reference drawn for it, no card
// offered. The settings' account comes back at the end, for the flows that read it.
test('the Admin enters the bank account in ADMCFG, and a new client’s bank transfer shows it', async ({
  page,
}) => {
  await ownSession(page, 'l.mvogo@cmarket.example')
  await page.goto('/admin/settings')
  const information = panel(page, 'Payment information')
  await expect(information.getByRole('textbox', { name: 'Number', exact: true })).toHaveValue(
    '+237699000000',
  )
  await expect(information).toContainText(
    'Until one is entered, the bank transfers show the account of the settings',
  )
  await information.getByRole('button', { name: 'Enter a bank account' }).click()
  await information.getByRole('textbox', { name: 'Bank', exact: true }).fill('Afriland First Bank')
  await information.getByRole('textbox', { name: 'Account holder' }).fill('CMarkets SA')
  await information
    .getByRole('textbox', { name: 'IBAN or account number' })
    .fill('cm21 10005 00001 98765432101 55')
  await information.getByRole('textbox', { name: 'BIC (optional)' }).fill('cceicmcx')
  await information.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('Payment information saved.')).toBeVisible()
  await expect(information).toContainText('Bank account updated')

  await page.getByRole('link', { name: /AUDT/ }).click()
  const entry = panel(page, 'Audit log').getByRole('row').nth(1)
  await expect(entry).toContainText('Bank account saved')
  await expect(entry).toContainText(
    'Afriland First Bank, CMarkets SA, CM2110005000019876543210155, CCEICMCX',
  )

  // A new client pays a plan by bank transfer to that account, with the payment's own reference.
  await page.context().clearCookies()
  await signUp(page, 'N. Ebolowa')
  const dialog = await chooseAnalysis(page)
  await expect(dialog.getByText('Card', { exact: true })).toHaveCount(0)
  await dialog.getByText('Bank transfer', { exact: true }).click()
  await expect(dialog).toContainText('within 7 days')
  await dialog.getByRole('button', { name: /^Continue/ }).click()
  await expect(dialog).toContainText("Send XAF 53,663 by bank transfer to CMarkets' account")
  await expect(dialog).toContainText('Afriland First Bank')
  await expect(dialog).toContainText('CMarkets SA')
  await expect(dialog).toContainText('CM21 1000 5000 0198 7654 3210 155')
  await expect(dialog).toContainText('CCEICMCX')
  await expect(dialog.getByText(/^CM[2-9A-HJKMNP-Z]{6}$/)).toBeVisible()
  await expect(dialog).toContainText("Write it in the transfer's description")
  // It waits for the payments team; the client cancels it before sending anything.
  await dialog.getByRole('button', { name: 'Cancel this payment' }).click()
  await expect(dialog).toContainText('You cancelled this payment.')

  // The settings' account again.
  await ownSession(page, 'l.mvogo@cmarket.example')
  await page.goto('/admin/settings')
  await information.getByRole('button', { name: 'Remove the account' }).click()
  await information.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('Payment information saved.')).toBeVisible()
  await expect(information).toContainText(
    'Until one is entered, the bank transfers show the account of the settings',
  )
})

/** A new Portfolio manager, from the sign-up page: a trial that carries nothing over. */
async function signUp(page: Page, name: string) {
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

/** CFG's Analysis plan, monthly: its checkout. */
async function chooseAnalysis(page: Page) {
  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  return page.getByRole('dialog', { name: 'Analysis plan' })
}
