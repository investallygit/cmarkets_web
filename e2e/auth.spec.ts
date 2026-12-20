import { expect, test } from '@playwright/test'
import { cemacPortfolioId } from './demoIds.js'
import { panel } from './msg.js'
import { logIn, NO_SESSION, verifyAndLogIn } from './session.js'

// Login, one-time code, sign-up, password reset and logout of step 7 (ROADMAP.md).

test.use({ storageState: NO_SESSION })

/** The demo Analyst's fund. */
const FUND = cemacPortfolioId('user-analyst')

test('a login needs the password, then the code, and goes back to the page asked for', async ({
  page,
}) => {
  await page.goto(`/port/${FUND}/risk`)
  await expect(page).toHaveURL(new RegExp(`/login\\?next=%2Fport%2F${FUND}%2Frisk$`))
  await page.getByLabel('E-mail address').fill('k.atangana@analyst.example')
  await page.getByLabel('Password', { exact: true }).fill('wrong-password-1')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('alert')).toHaveText('Wrong e-mail address or password.')

  await page.getByLabel('Password', { exact: true }).fill('cmarket2026')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByText('A code was sent by e-mail to k•••@analyst.example.')).toBeVisible()
  const sent = (await page.getByText(/^\d{6}$/).textContent()) ?? ''
  const wrong = sent === '111111' ? '222222' : '111111'
  await page.getByLabel('Code').fill(wrong)
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByText('Wrong code: 4 attempts left.')).toBeVisible()
  await page.getByLabel('Code').fill(sent)
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page).toHaveURL(new RegExp(`/port/${FUND}/risk$`))

  // The refresh cookie restores the session after a reload.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Risk metrics' })).toBeVisible()
})

test('a login kept waiting by a server starting up says why', async ({ page }) => {
  // The server answers after 9 seconds, as one waking up after a quiet while; the page says why
  // it waits from the fifth.
  await page.route('**/api/v1/auth/login', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 9_000))
    await route.continue()
  })
  await page.goto('/login')
  await page.getByLabel('E-mail address').fill('k.atangana@analyst.example')
  await page.getByLabel('Password', { exact: true }).fill('cmarket2026')
  await page.getByRole('button', { name: 'Log in' }).click()
  const note = page.getByRole('status').filter({ hasText: 'taking longer than usual' })
  await expect(note).toHaveCount(0)
  await expect(note).toHaveText(
    'The server is taking longer than usual to answer: it may be starting up, which can take up to a minute.',
    { timeout: 8_000 },
  )
  await expect(page.getByText('A code was sent by e-mail to k•••@analyst.example.')).toBeVisible({
    timeout: 10_000,
  })
  await expect(note).toHaveCount(0)
})

test('a Student signs up with a school address and starts the free trial', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Create an account' }).click()
  await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible()
  await page.getByText('Student', { exact: true }).click()
  await page.getByLabel('Full name').fill('N. Ewane')
  await page.getByLabel('E-mail address').fill('n.ewane@mail.example')
  await page.getByLabel('Password', { exact: true }).fill('etudiant2026')
  await page.getByLabel('Confirm the password').fill('etudiant2026')
  await page.getByRole('checkbox', { name: /^I accept the terms of use/ }).check({ force: true })
  await page.getByRole('button', { name: 'Create the account' }).click()
  // Without a school address, the server asks for a proof of enrolment.
  await expect(
    page.getByText('Use your school e-mail address or add a proof of enrolment.'),
  ).toBeVisible()

  await page.getByLabel('E-mail address').fill('n.ewane@univ-douala.cm')
  await page.getByRole('button', { name: 'Create the account' }).click()
  // A link verifies the address before the first login (ROADMAP decision 128).
  await expect(page.getByRole('status')).toContainText(
    'A link to verify your address was sent to n•••@univ-douala.cm.',
  )
  await verifyAndLogIn(page, 'etudiant2026')
  await expect(page).toHaveURL(/\/mkt$/)
  await expect(page.getByRole('link', { name: 'Trial · 14 days' })).toBeVisible()
  await expect(page.getByRole('button', { name: /N\. Student/i })).toBeVisible()

  await page.getByRole('link', { name: 'Trial · 14 days' }).click()
  await expect(page.getByText(/^Free trial until \d{2}\/\d{2}\/\d{4}$/)).toBeVisible()
  const plans = page.getByRole('table', { name: 'Plans' })
  await expect(plans.getByRole('row', { name: /Student/ })).toContainText('XAF 50,000')
  await expect(page.getByText('No invoice yet.')).toBeVisible()
})

test('a password is reset with the code sent by e-mail', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Forgot your password?' }).click()
  await expect(page.getByRole('heading', { name: 'Reset the password' })).toBeVisible()
  await page.getByLabel('E-mail address').fill('p.owona@asset-manager.example')
  await page.getByRole('button', { name: 'Send the code' }).click()
  await expect(page.getByText(/If an account uses p\.owona@asset-manager\.example/)).toBeVisible()
  await page.getByRole('button', { name: 'Fill in' }).click()
  await page.getByLabel('New password').fill('nouveau2026')
  await page.getByLabel('Confirm the password').fill('nouveau2026')
  await page.getByRole('button', { name: 'Set the password' }).click()
  await expect(page.getByText('Your password is changed')).toBeVisible()

  await page.getByRole('link', { name: 'Back to the login' }).click()
  await expect(page.getByRole('heading', { name: 'Log in to CMarkets' })).toBeVisible()
  await page.getByLabel('E-mail address').fill('p.owona@asset-manager.example')
  await page.getByLabel('Password', { exact: true }).fill('cmarket2026')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('alert')).toHaveText('Wrong e-mail address or password.')
  await logIn(page, 'p.owona@asset-manager.example', 'nouveau2026')
  await expect(page.getByRole('button', { name: /P\. Manager/i })).toBeVisible()
})

test('logging out closes every tab of the browser', async ({ page, context }) => {
  await page.goto('/login')
  await logIn(page, 'k.atangana@analyst.example')
  const other = await context.newPage()
  await other.goto('/eqs')
  await expect(other.getByRole('heading', { name: /^Results/ })).toBeVisible()

  await page.getByRole('button', { name: /K\. Analyst/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await expect(page).toHaveURL(/\/login/)
  await expect(page.getByText('You are logged out.')).toBeVisible()
  await expect(other).toHaveURL(/\/login\?next=%2Feqs$/)
  await page.goto('/mkt')
  await expect(page).toHaveURL(/\/login\?next=%2Fmkt$/)
})

test('after a logout, an account that may not open the last page starts on its home screen', async ({
  page,
}) => {
  const forbidden = page.getByText('This screen is not open to your account', { exact: false })
  await page.goto('/login')
  await logIn(page, 'a.mbarga@cmarket.example')
  await page.goto('/data/history')
  await expect(panel(page, 'Upload history')).toBeVisible()
  await page.getByRole('button', { name: /^data admin$/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await expect(page).toHaveURL(/\/login\?next=%2Fdata%2Fhistory$/)

  // The Admin may not open HIST: USER, the Admin's home screen, opens instead of a locked page.
  await logIn(page, 'l.mvogo@cmarket.example')
  await expect(page).toHaveURL(/\/admin\/users$/)
  await expect(panel(page, 'Accounts')).toBeVisible()
  await expect(forbidden).toBeHidden()

  // The page asked for stays the way back for an account that may open it.
  await page.getByRole('button', { name: /^admin$/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await page.goto('/data/history')
  await expect(page).toHaveURL(/\/login\?next=%2Fdata%2Fhistory$/)
  await logIn(page, 'a.mbarga@cmarket.example')
  await expect(page).toHaveURL(/\/data\/history$/)
  await expect(panel(page, 'Upload history')).toBeVisible()
})

test("after a logout, a screen outside the next account's plan gives way to its home screen", async ({
  page,
}) => {
  await page.goto('/login')
  await logIn(page, 'k.atangana@analyst.example')
  await page.goto(`/port/${FUND}/risk`)
  await expect(page.getByRole('heading', { name: 'Risk metrics' })).toBeVisible()
  await page.getByRole('button', { name: /K\. Analyst/i }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  // Log out asks first (ROADMAP step 105).
  await page
    .getByRole('dialog', { name: 'Log out?' })
    .getByRole('button', { name: 'Log out' })
    .click()
  await expect(page).toHaveURL(new RegExp(`/login\\?next=%2Fport%2F${FUND}%2Frisk$`))

  // Bank C's Analysis plan, as seeded, has no Portfolio module: MKT opens, not the plans offer.
  await logIn(page, 't.bekale@bank.example')
  await expect(page).toHaveURL(/\/mkt$/)
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await expect(page.getByText('The Portfolio module is not in your plan.')).toBeHidden()
})

test('30 minutes without activity log the user out, after a warning', async ({ page }) => {
  await page.clock.install()
  await page.goto('/login')
  await logIn(page, 't.bekale@bank.example')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()

  await page.clock.fastForward('29:15')
  const warning = page.getByRole('dialog', { name: 'Still there?' })
  await expect(warning).toBeVisible()
  await expect(warning).toContainText(/logged out in \d+ seconds/)
  await page.clock.fastForward('01:00')
  await expect(page).toHaveURL(/\/login\?next=%2Fmkt$/)
  await expect(
    page.getByText('You were logged out after 30 minutes without activity.'),
  ).toBeVisible()
})
