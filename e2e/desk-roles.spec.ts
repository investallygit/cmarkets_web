import type { Page } from '@playwright/test'
import { panel } from './msg.js'
import { expect, test } from './people.js'

// The eighth version's Back Office and Middle Office (ROADMAP step 92, decisions 102, 103 and
// 113): P. Owona, Asset manager A's administrator, gives C. Abena the Back Office on CFG, then
// takes it back; E. Fouda, its Middle Office, reads and sets the RFQ's limits on RFQ LIM, then
// puts them back; M. Ngono, its Back Office, reads the end client of a colleague's request on RFQ
// ORG; the Admin reads and records the organisation's AML check on USER.

/** The prototype's account switch reloads the app: wait for the new account's badge. */
async function switchAccount(page: Page, from: RegExp, account: string, badge: RegExp) {
  const topBar = page.getByRole('banner')
  await topBar.getByRole('button', { name: from }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(topBar.getByRole('button', { name: badge })).toBeVisible()
}

/** Sets C. Abena's desk roles from her row's menu: the Back Office checked or not. */
async function setBackOffice(page: Page, checked: boolean) {
  const organization = panel(page, 'Organisation')
  await organization.getByRole('row', { name: /C\. Abena/ }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Back Office, Middle Office…' }).click()
  const dialog = page.getByRole('dialog', { name: 'Desk roles · C. Abena' })
  const backOffice = dialog.getByRole('checkbox', { name: 'Back Office' })
  const signatory = dialog.getByRole('checkbox', { name: 'Signatory' })
  if (checked) {
    // The signatory is a Back Office user: its box waits for the Back Office's.
    await expect(signatory).toBeDisabled()
    await backOffice.check({ force: true })
    await expect(signatory).toBeEnabled()
  } else {
    await backOffice.uncheck({ force: true })
    await expect(signatory).toBeDisabled()
  }
  await dialog.getByRole('button', { name: 'Save the roles' }).click()
  await expect(page.getByText("C. Abena's desk roles saved.")).toBeVisible()
  await expect(dialog).toBeHidden()
}

test('an administrator gives a member the Back Office, which CFG lists', async ({ page }) => {
  await page.goto('/mkt')
  await switchAccount(page, /analyst/i, 'Portfolio manager', /manager/i)
  await page.goto('/cfg')
  const organization = panel(page, 'Organisation')
  // The demo's roles: M. Ngono the Back Office and a signatory, E. Fouda the Middle Office.
  await expect(organization.getByRole('row', { name: /M\. Ngono/ })).toContainText(/BO\s*SIG/)
  await expect(organization.getByRole('row', { name: /E\. Fouda/ })).toContainText('MO')
  const abena = organization.getByRole('row', { name: /C\. Abena/ })
  await expect(abena).not.toContainText('BO')

  await setBackOffice(page, true)
  await expect(abena).toContainText('BO')
  await setBackOffice(page, false)
  await expect(abena).not.toContainText('BO')
})

test('the Middle Office reads and sets the limits of the RFQ', async ({ page }) => {
  await page.goto('/mkt')
  await switchAccount(page, /analyst/i, 'CEO', /ceo/i)
  await page.goto('/rfq')
  await page
    .getByRole('navigation', { name: 'RFQ screens' })
    .getByRole('link', { name: /Limits/ })
    .click()
  await expect(page).toHaveURL(/\/rfq\/limits$/)

  const limits = panel(page, 'Limits')
  const organizationPerRequest = limits.getByLabel(
    'Per request (XAF) · The organisation, all its traders',
  )
  await expect(organizationPerRequest).toHaveValue('5,000,000,000')
  await expect(limits.getByLabel('Per day (XAF) · The organisation, all its traders')).toHaveValue(
    '25,000,000,000',
  )
  await expect(limits.getByLabel('Per day (XAF) · C. Abena')).toHaveValue('3,000,000,000')
  await expect(limits).toContainText(/Updated .+ by E\. Fouda/)
  await expect(panel(page, 'Breaches')).toContainText('No request went beyond a limit in 30 days.')

  // A limit per request above the one per day is refused before the request.
  const abenaPerRequest = limits.getByLabel('Per request (XAF) · C. Abena')
  await abenaPerRequest.fill('4000000000')
  await limits.getByRole('button', { name: 'Save the limits' }).click()
  await expect(limits.getByRole('alert')).toHaveText(
    'The limit per request is at most the limit per day.',
  )

  // A billion per request saved, then taken off again.
  await abenaPerRequest.fill('1000000000')
  await limits.getByRole('button', { name: 'Save the limits' }).click()
  await expect(page.getByText('Limits saved.')).toBeVisible()
  await expect(abenaPerRequest).toHaveValue('1,000,000,000')
  await abenaPerRequest.fill('')
  await limits.getByRole('button', { name: 'Save the limits' }).click()
  await expect(abenaPerRequest).toHaveValue('')
  await expect(limits.getByRole('button', { name: 'Save the limits' })).toBeDisabled()
})

test("the Admin reads and records an organisation's AML check on USER", async ({ page }) => {
  await page.goto('/cfg')
  await switchAccount(page, /analyst/i, 'Admin', /^admin$/i)
  await expect(page).toHaveURL(/\/admin\/users/)
  const accounts = panel(page, 'Accounts')
  await accounts.getByRole('textbox', { name: 'Search the accounts' }).fill('c.abena@')
  await expect(accounts.getByRole('row')).toHaveCount(2)
  await accounts.getByRole('row').nth(1).click()
  const details = panel(page, 'Account details')
  await expect(details).toContainText('AML check · Asset manager A')
  await expect(details).toContainText('COSUMAF approval 2019-014')
  await expect(details).toContainText('Holding A (62%); E. Fouda (8%)')

  await details.getByRole('button', { name: 'Update the check' }).click()
  const dialog = page.getByRole('dialog', { name: 'AML check · Asset manager A' })
  await expect(dialog.getByLabel('Licence')).toHaveValue('COSUMAF approval 2019-014')
  // The managers and the owners are named: an empty field is refused.
  const owners = dialog.getByLabel('Beneficial owners')
  await owners.fill('')
  await dialog.getByRole('button', { name: 'Save the check' }).click()
  await expect(dialog).toContainText('Name them: the check records who they are.')
  await owners.fill('Holding A (62%); E. Fouda (8%); P. Owona (5%)')
  await dialog.getByRole('button', { name: 'Save the check' }).click()
  await expect(page.getByText('The AML check of Asset manager A is recorded.')).toBeVisible()
  await expect(details).toContainText('P. Owona (5%)')
  await expect(details).toContainText(/Checked .+ by L\. Mvogo/)
})

test("the Back Office reads the end client of a colleague's request on RFQ ORG", async ({
  person,
}) => {
  const ngono = await person('m.ngono@asset-manager.example')
  await ngono.goto('/rfq/org')
  const list = panel(ngono, 'Asset manager A RFQ requests')
  await list
    .getByRole('row')
    .filter({ hasText: 'C. Abena' })
    .filter({ hasNotText: 'Draft' })
    .first()
    .click()
  const detail = panel(ngono, /^Detail · RFQ-\d{6}-\d{4}$/)
  await expect(detail).toContainText("C. Abena's request: read only.")
  await expect(detail).toContainText(/End client: (Own account|Third party)/)
})
