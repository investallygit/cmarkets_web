import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'
import { NO_SESSION } from './session.js'

// Opening an account, ROADMAP step 113 (decision 128): a sign-up verifies its address with the
// link e-mailed to it before its first login; an account an Admin opens receives a temporary
// password by e-mail and chooses its own at the first login. The development API e-mails nothing:
// the sign-up's page shows the link, the Admin's dialog the password. axe finds nothing on the new
// pages, in English and French. Named to run after admin.spec.ts, whose USER counters are the
// seeded ones: the accounts it opens would change them.

const axeSource = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axeSource })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const result = await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return result.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`)
  })
}

const panel = (page: Page, title: string) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

test.describe('a visitor', () => {
  test.use({ storageState: NO_SESSION })

  test('signs up, cannot log in before opening the link, then opens it and logs in', async ({
    page,
  }) => {
    const email = `a.mvondo.${Date.now()}@asset-manager.example`
    await page.goto('/signup')
    await page.getByText('Portfolio manager', { exact: true }).click()
    await page.getByLabel('Full name').fill('A. Mvondo')
    await page.getByLabel('E-mail address').fill(email)
    await page.getByLabel('Password', { exact: true }).fill('gerant2026')
    await page.getByLabel('Confirm the password').fill('gerant2026')
    await page.getByRole('checkbox', { name: /^I accept the terms of use/ }).check({ force: true })
    await page.getByRole('button', { name: 'Create the account' }).click()

    await expect(page.getByRole('status')).toContainText(
      'A link to verify your address was sent to a•••@asset-manager.example.',
    )
    await expect(page.getByRole('button', { name: /^New link in \d+ s$/ })).toBeDisabled()
    expect(await axeViolations(page)).toEqual([])
    const link = page.getByRole('link', { name: 'Open the verification link' })
    const href = (await link.getAttribute('href')) ?? ''
    expect(href).toMatch(/\/verify-email\?id=[0-9a-f]{32}&token=/)

    // The login is refused until the link is opened, a new link offered.
    await page.goto('/login')
    await page.getByLabel('E-mail address').fill(email)
    await page.getByLabel('Password', { exact: true }).fill('gerant2026')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toHaveText(
      'Your address is not verified yet: open the link we sent to it.',
    )
    await expect(page.getByRole('button', { name: 'Send the link again' })).toBeVisible()

    // The first link: the new one is sent within the minute only if asked after it, so it holds.
    await page.goto(href)
    await expect(page).toHaveURL(/\/verify-email$/)
    await expect(page.getByRole('status')).toHaveText(
      'Your address is verified: log in to open your account.',
    )
    expect(await axeViolations(page)).toEqual([])
    // Spent: opened again, it says so.
    await page.goto(href)
    await expect(page.getByRole('alert')).toContainText(
      'This link has expired or was used already.',
    )
    await page.getByRole('link', { name: 'Log in' }).click()
    await expect(page.getByLabel('E-mail address')).toHaveValue('')
    await page.getByLabel('E-mail address').fill(email)
    await page.getByLabel('Password', { exact: true }).fill('gerant2026')
    await page.getByRole('button', { name: 'Log in' }).click()
    await page.getByRole('button', { name: 'Fill in' }).click()
    await page.getByRole('button', { name: 'Verify' }).click()
    await expect(page.getByRole('link', { name: 'Trial · 14 days' })).toBeVisible()
  })

  test('opens the verification page in French', async ({ page }) => {
    const email = `b.ebode.${Date.now()}@asset-manager.example`
    await page.goto('/signup')
    await page.getByRole('button', { name: /^FR/ }).click()
    await page.getByText('Gérant de portefeuille', { exact: true }).click()
    await page.getByLabel('Nom complet').fill('B. Ebode')
    await page.getByLabel('Adresse e-mail').fill(email)
    await page.getByLabel('Mot de passe', { exact: true }).fill('gerant2026')
    await page.getByLabel('Confirmer le mot de passe').fill('gerant2026')
    await page.getByRole('checkbox', { name: /^J'accepte les conditions/ }).check({ force: true })
    await page.getByRole('button', { name: 'Créer le compte' }).click()
    await expect(page.getByRole('status')).toContainText('Un lien pour confirmer votre adresse')
    expect(await axeViolations(page)).toEqual([])
    await page.getByRole('link', { name: 'Ouvrir le lien de confirmation' }).click()
    await expect(page.getByRole('status')).toHaveText(
      'Votre adresse est confirmée : connectez-vous pour ouvrir votre compte.',
    )
    expect(await axeViolations(page)).toEqual([])
    await page.getByRole('button', { name: /^EN/ }).click()
    await page.getByRole('link', { name: 'Log in' }).click()
    await expect(page.getByLabel('E-mail address')).toHaveValue(email)
    await page.getByLabel('Password', { exact: true }).fill('gerant2026')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByText(/^A code was sent by e-mail to b•••@/)).toBeVisible()
  })
})

test('an account the Admin opens logs in with the e-mailed password and chooses its own first', async ({
  page,
}) => {
  test.setTimeout(60_000)
  const email = `c.nanga.${Date.now()}@bank.example`
  await page.goto('/cfg')
  const topBar = page.getByRole('banner')
  await topBar.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: 'Admin', exact: true }).click()
  await expect(topBar.getByRole('button', { name: /^admin$/i })).toBeVisible()
  await panel(page, 'Accounts').getByRole('button', { name: 'Create account' }).click()
  const dialog = page.getByRole('dialog', { name: 'Create an account' })
  await expect(dialog).toContainText(
    'A temporary password goes to the user by e-mail; at the first login, the user chooses one of their own.',
  )
  await dialog.getByRole('textbox', { name: 'Name' }).fill('C. Nanga')
  await dialog.getByRole('textbox', { name: 'E-mail (login)' }).fill(email)
  await dialog.getByRole('combobox', { name: 'Account type' }).selectOption('trader')
  // French, the form's default: the e-mail and the first page speak it.
  await dialog.getByRole('button', { name: 'Create the account' }).click()
  await expect(dialog.getByRole('status')).toHaveText(
    'C. Nanga: account created, a temporary password was sent by e-mail.',
  )
  const password = (await dialog.locator('.font-mono').textContent()) ?? ''
  expect(password).toMatch(/^[A-Za-z0-9]{12}$/)
  expect(await axeViolations(page)).toEqual([])
  await dialog.getByRole('button', { name: 'Done' }).click()
  await expect(panel(page, 'Account details')).toContainText('Temporary password not changed yet')

  // The new user's first login: the code, then the password page instead of the app.
  await page.context().clearCookies()
  await page.goto('/login')
  await page.getByLabel('E-mail address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Log in' }).click()
  await page.getByRole('button', { name: 'Fill in' }).click()
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByRole('heading', { name: 'Choisissez votre mot de passe' })).toBeVisible()
  // Not the app: no top bar with the user's badge.
  await expect(page.getByRole('button', { name: /C\. Trader/i })).toHaveCount(0)
  expect(await axeViolations(page)).toEqual([])
  await page.getByLabel("Mot de passe temporaire (de l'e-mail)").fill('wrong-password-1')
  await page.getByLabel('Nouveau mot de passe').fill('trader2026')
  await page.getByLabel('Confirmer le mot de passe').fill('trader2026')
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()
  await expect(page.getByText('Mot de passe incorrect.')).toBeVisible()
  await page.getByLabel("Mot de passe temporaire (de l'e-mail)").fill(password)
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()
  await expect(page.getByRole('banner').getByRole('button', { name: /C\. Trader/i })).toBeVisible()

  // The next login needs the new password alone.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Choisissez votre mot de passe' })).toHaveCount(0)
})
