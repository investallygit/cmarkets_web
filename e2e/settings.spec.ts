import { expect, test, type Page } from '@playwright/test'
import { ownSession } from './session.js'

// CFG of step 7 (ROADMAP.md): profile, security, subscription, organisation and invoices.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

/** The prototype's account switch reloads the app: wait for the new account's badge. */
async function switchAccount(page: Page, account: string, badge: RegExp) {
  await page.goto('/mkt')
  await page.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(page.getByRole('button', { name: badge })).toBeVisible()
}

test('the profile keeps the language and the time zone of the user', async ({ page }) => {
  await page.goto('/cfg')
  const profile = panel(page, 'Profile')
  await expect(profile).toContainText('k.atangana@analyst.example')
  // An approved Analyst has the VERIFIED badge.
  await expect(profile.getByText('Verified', { exact: true })).toBeVisible()
  await profile.getByLabel('Time zone').selectOption('Europe/Paris')
  // Segmented choices are radio buttons hidden behind their labels.
  await profile.getByText('Français', { exact: true }).click()
  await profile.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'Profil', exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Menu principal' })).toContainText('Réglages')

  // The profile, not the browser, carries them to the next session.
  await page.reload()
  await expect(panel(page, 'Profil').getByLabel('Fuseau horaire')).toHaveValue('Europe/Paris')
  await expect(page.getByRole('banner')).toContainText(/Douala \d{2}:\d{2}:\d{2}/)

  // Back to English and Douala: CMarket.Api keeps the profile for the flows that follow.
  const profil = panel(page, 'Profil')
  await profil.getByLabel('Fuseau horaire').selectOption('Africa/Douala')
  await profil.getByText('English', { exact: true }).click()
  await profil.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('heading', { name: 'Profile', exact: true })).toBeVisible()
})

test('codes by SMS go to the phone of the profile', async ({ page }) => {
  await ownSession(page, 'k.atangana@analyst.example')
  await page.goto('/cfg')
  const security = panel(page, 'Security')
  await security.getByText('By SMS', { exact: true }).click()
  await expect(security).toContainText(
    'Each login asks for a code sent by SMS to +237 6 77 41 20 18.',
  )

  await page.getByRole('button', { name: /K\. Analyst/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await page.getByLabel('E-mail address').fill('k.atangana@analyst.example')
  await page.getByLabel('Password', { exact: true }).fill('cmarket2026')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByText('A code was sent by SMS to +237 ••• ••• 18.')).toBeVisible()
})

test("a Trader without the Portfolio module upgrades with the days left of the bank's plan", async ({
  page,
}) => {
  await switchAccount(page, 'Trader', /trader/i)
  await page.getByRole('link', { name: /PORT/ }).click()
  await expect(page.getByText('The Portfolio module is not in your plan.')).toBeVisible()
  await page.getByRole('link', { name: 'See the plans' }).click()

  const subscription = panel(page, 'Subscription')
  // S. Ondoa, Bank C's Back Office on RFQ PTM (ROADMAP step 95), makes 4.
  await expect(subscription).toContainText('Paid by your organisation for 4 users')
  await subscription.getByRole('button', { name: 'Choose Professional' }).click()
  const dialog = page.getByRole('dialog', { name: 'Professional plan' })
  // Bank C's Analysis year buys days of Professional, as SUBS prorates (ROADMAP decision 7; B73:
  // a full year was charged, the days paid lost).
  await expect(dialog).toContainText(/\d+ days left of Analysis, worth XAF [\d,]+ excluding VAT\./)
  await expect(dialog).toContainText(
    /They buy \d+ days of Professional: nothing to pay today; it renews on \d\d\/\d\d\/\d{4}/,
  )
  await expect(dialog.getByText('Mobile money', { exact: true })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Change the plan' }).click()
  await expect(
    page.getByText(/^Plan changed: Professional until \d\d\/\d\d\/\d{4}\.$/),
  ).toBeVisible()
  await expect(dialog).toBeHidden()
  await expect(subscription.getByRole('row', { name: /Professional/ })).toContainText('Current')

  await page.getByRole('link', { name: /PORT/ }).click()
  await expect(page.getByText('The Portfolio module is not in your plan.')).toHaveCount(0)
  await expect(
    page
      .getByRole('heading', { name: 'Model portfolio' })
      .or(page.getByRole('heading', { name: 'Valued positions' }))
      .first(),
  ).toBeVisible()
})

test('a smaller plan takes the days left of the plan in force, nothing to pay', async ({
  page,
}) => {
  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  const dialog = page.getByRole('dialog', { name: 'Analysis plan' })
  // K. Atangana's Professional year buys months of Analysis (B99: a new period at full price, the
  // year just paid replaced at once).
  await expect(dialog).toContainText(/\d+ days left of Professional, worth XAF [\d,]+/)
  await expect(dialog).toContainText(/They buy \d+ days of Analysis: nothing to pay today/)
  await dialog.getByRole('button', { name: 'Change the plan' }).click()
  await expect(page.getByText(/^Plan changed: Analysis until \d\d\/\d\d\/\d{4}\.$/)).toBeVisible()

  await expect(subscription).toContainText('Monitoring, Analysis')
  // The plan has no Portfolio module any more.
  await expect(page.getByRole('link', { name: /PORT/ })).toHaveAttribute(
    'title',
    /not in your plan/,
  )

  // The title bar's PDF button downloads the invoice selected.
  const invoices = panel(page, 'Invoices')
  await invoices
    .getByRole('row', { name: /CM-2025/ })
    .first()
    .click()
  const download = page.waitForEvent('download')
  await invoices.getByRole('button', { name: /Download invoice CM-2025/ }).click()
  expect((await download).suggestedFilename()).toMatch(/^CM-2025-\d{6}\.pdf$/)
})

test('an administrator invites a colleague, then withdraws the invitation', async ({ page }) => {
  await switchAccount(page, 'Portfolio manager', /manager/i)
  await page.goto('/cfg')
  const organization = panel(page, 'Organisation')
  await expect(organization).toContainText('Asset manager A · 4 members · you are an administrator')
  await organization.getByLabel('Invite by e-mail').fill('k.ndzi@asset-manager.example')
  await organization.getByRole('button', { name: 'Invite' }).click()
  const row = organization.getByRole('row', { name: /k\.ndzi@asset-manager\.example/ })
  await expect(row).toContainText(/Invited \d{2}\/\d{2}/)

  await row.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Make administrator' }).click()
  await expect(row).toContainText('Administrator')
  await row.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Withdraw the invitation' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Withdraw the invitation' }).click()
  await expect(row).toHaveCount(0)
})

test('a member of an organisation reads its plan without changing it', async ({ page }) => {
  await switchAccount(page, 'Student', /student/i)
  await page.goto('/cfg')
  const subscription = panel(page, 'Subscription')
  await expect(subscription).toContainText("Your organisation's administrators choose its plan.")
  await expect(panel(page, 'Organisation')).toContainText(
    "The organisation's administrators invite and remove members.",
  )
  await expect(panel(page, 'Invoices')).toContainText('No invoice yet.')
})

test('a new Analyst gets the trial and waits for the approval to publish', async ({ page }) => {
  // Logged out first: the sign-up page sends a logged-in user home.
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
  await page.getByText('Analyst', { exact: true }).click()
  await page.getByLabel('Full name').fill('R. Mintsa')
  await page.getByLabel('E-mail address').fill(`r.mintsa.${Date.now()}@research.example`)
  await page.getByLabel('Password', { exact: true }).fill('analyste2026')
  await page.getByLabel('Confirm the password').fill('analyste2026')
  await page.getByRole('checkbox', { name: /^I accept the terms of use/ }).check({ force: true })
  await page.getByRole('button', { name: 'Create the account' }).click()
  await expect(page.getByText('Identity document', { exact: true }).locator('..')).toContainText(
    'Required.',
  )

  const pdf = { name: 'document.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }
  await page.locator('input[type=file]').nth(0).setInputFiles(pdf)
  await page
    .locator('input[type=file]')
    .nth(1)
    .setInputFiles({ ...pdf, name: 'cv.pdf' })
  await page.getByRole('button', { name: 'Create the account' }).click()
  await page.getByRole('button', { name: 'Fill in' }).click()
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByRole('link', { name: 'Trial · 14 days' })).toBeVisible()
  // The studio waits for an Admin's approval of the Analyst status.
  await page.goto('/pub/new')
  await expect(page.getByText(/approv/i).first()).toBeVisible()
  await page.goto('/cfg')
  await expect(panel(page, 'Profile')).toContainText('Analyst · awaiting approval')

  // A trial carries nothing over: a full month of Analysis. A bank transfer is a payment with its
  // own reference (ROADMAP step 83): the plan changes once the payments team sees the money.
  const subscription = panel(page, 'Subscription')
  await subscription.getByRole('tab', { name: 'Monthly' }).click()
  await subscription.getByRole('button', { name: 'Choose Analysis' }).click()
  const dialog = page.getByRole('dialog', { name: 'Analysis plan' })
  await expect(dialog).toContainText('1 user × XAF')
  await dialog.getByText('Bank transfer', { exact: true }).click()
  await dialog.getByRole('button', { name: /^Continue — XAF/ }).click()
  await expect(dialog).toContainText("by bank transfer to CMarkets' account")
  await expect(dialog.getByText(/^CM[2-9A-HJKMNP-Z]{6}$/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Close and wait' }).click()
  await expect(subscription).toContainText('Free trial until')
  await expect(panel(page, 'Invoices')).toContainText('No invoice yet.')
})
