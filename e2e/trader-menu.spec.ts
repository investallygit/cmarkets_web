import type { Page } from '@playwright/test'
import { demoId } from './demoIds.js'
import { apiAs, expect, test } from './people.js'
import { logIn } from './session.js'

// Spec section 12, seventh version, "Full menu for all traders": every Trader account sees and
// opens the 11 entries of the side menu, with no 403 and none hidden (ROADMAP step 70, decisions
// 62 to 65). A module its plan lacks shows its lock in place of the screen (decision 63).

const ENTRIES = [
  ['MKT', '/mkt'],
  ['EQS', '/eqs'],
  ['YCRV', '/ycrv'],
  ['RFQ', '/rfq'],
  ['PORT', '/port'],
  ['PUB', '/pub'],
  ['NET', '/net'],
  ['MSG', '/msg'],
  ['N', '/n'],
  ['ALRT', '/alrt'],
  ['CFG', '/cfg'],
] as const

const NO_ORGANIZATION =
  'Your account belongs to no organisation: ask the Admin to attach it to yours to publish or answer.'
const NO_SVT = 'Add an SVT to publish or answer.'
const LOCKED = /module is not in your plan/

/** The 11 entries in the menu, each opening its screen (or its plan's lock), and no 403 meanwhile. */
async function opensTheElevenEntries(page: Page) {
  const refused: string[] = []
  page.on('response', (response) => {
    if (response.status() === 403)
      refused.push(`${response.request().method()} ${new URL(response.url()).pathname}`)
  })
  await page.goto('/mkt')
  const menu = page.getByRole('navigation', { name: 'Main menu' })
  for (const [code, path] of ENTRIES)
    await expect(menu.locator(`a[href="${path}"]`), `${code} in the menu`).toHaveCount(1)
  for (const [code, path] of ENTRIES) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(page, `${code} opens`).toHaveURL(new RegExp(`${path}(?:[/?#].*)?$`))
    await expect(page.getByText(/This screen is not open to your account/), code).toHaveCount(0)
  }
  expect(refused).toEqual([])
}

/** A password chosen as an account the Admin created chooses it, from "Forgot your password?". */
async function choosePassword(page: Page, email: string, password: string) {
  await page.context().clearCookies()
  await page.goto('/login')
  await page.getByRole('link', { name: 'Forgot your password?' }).click()
  await expect(page.getByRole('heading', { name: 'Reset the password' })).toBeVisible()
  await page.getByLabel('E-mail address').fill(email)
  await page.getByRole('button', { name: 'Send the code' }).click()
  await page.getByRole('button', { name: 'Fill in' }).click()
  await page.getByLabel('New password').fill(password)
  await page.getByLabel('Confirm the password').fill(password)
  await page.getByRole('button', { name: 'Set the password' }).click()
  await expect(page.getByText('Your password is changed')).toBeVisible()
  await page.getByRole('link', { name: 'Back to the login' }).click()
  await logIn(page, email, password)
}

test('every demo Trader opens the 11 entries, an organisation or not, its plan locking a module', async ({
  person,
}) => {
  // MOD's flow of admin.spec.ts suspends Y. Abessolo: the Admin lifts it for this flow.
  const admin = await apiAs(await person('l.mvogo@cmarket.example'))
  const abessoloId = demoId('user-abessolo')
  const account = await admin<{ status: string }>('GET', `/admin/users/${abessoloId}`)
  if (account.status === 'suspended')
    await admin('POST', `/admin/users/${abessoloId}/reactivate`, { reason: 'Trader menu flow.' })

  // T. Bekale: Bank C, two confirmed SVTs, his bank's plan (settings.spec.ts may change it).
  const bekale = await person('t.bekale@bank.example')
  await opensTheElevenEntries(bekale)

  // Y. Abessolo trades alone, without a plan: each module shows its lock, never a 403; RFQ opens
  // on the board and says why he cannot trade.
  const abessolo = await person('y.abessolo@mail.example')
  await opensTheElevenEntries(abessolo)
  await abessolo.goto('/port')
  await expect(abessolo.getByText(LOCKED)).toBeVisible()
  await abessolo.goto('/rfq')
  await expect(abessolo.getByText(NO_ORGANIZATION).first()).toBeVisible()
  await expect(abessolo.getByRole('button', { name: 'Add an SVT' }).first()).toBeDisabled()
  await expect(abessolo.getByRole('button', { name: 'Publish request' })).toBeDisabled()
})

test('a Trader the Admin creates opens them too, covered by a trial or by the plan of its bank', async ({
  page,
  person,
}) => {
  const admin = await apiAs(await person('l.mvogo@cmarket.example'))
  const stamp = Date.now()
  const alone = `k.alone-${stamp}@mail.example`
  const banker = `k.banker-${stamp}@bank.example`
  await admin('POST', '/admin/users', {
    displayName: 'K. Alone',
    email: alone,
    accountType: 'trader',
    organizationId: null,
    language: 'en',
  })
  await admin('POST', '/admin/users', {
    displayName: 'K. Banker',
    email: banker,
    accountType: 'trader',
    organizationId: demoId('org-bank'),
    language: 'en',
  })

  // Alone: the trial a sign-up starts opens every module; no organisation to trade from.
  await choosePassword(page, alone, 'commerce2026')
  await opensTheElevenEntries(page)
  await page.goto('/port')
  await expect(page.getByText(LOCKED)).toHaveCount(0)
  await page.goto('/rfq')
  await expect(page.getByText(NO_ORGANIZATION).first()).toBeVisible()

  // In Bank C: its plan covers him; no SVT confirmed his link yet.
  await choosePassword(page, banker, 'commerce2026')
  await opensTheElevenEntries(page)
  await page.goto('/rfq')
  await expect(page.getByText(NO_SVT).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add an SVT' }).first()).toBeEnabled()
})
