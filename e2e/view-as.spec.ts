import { expect, test, type Page } from '@playwright/test'

// Step 89 (ROADMAP.md): the Admin and the Data admin view CMarkets as another account type, from
// the user menu, read only, under a banner that brings them back to their own.

/** The prototype's account switch reloads the app: wait for the new account's badge. */
async function switchAccount(page: Page, account: string, badge: RegExp) {
  await page.goto('/cfg')
  await page.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(page.getByRole('button', { name: badge })).toBeVisible()
}

async function viewAs(page: Page, badge: RegExp, type: string) {
  await page.getByRole('button', { name: badge }).click()
  await page.getByRole('menuitemradio', { name: `${type} (read only)` }).click()
}

const banner = (page: Page) => page.getByRole('region', { name: 'Viewing as another account type' })

test('the Admin views CMarkets as a Trader, read only, and comes back to its back-office', async ({
  page,
}) => {
  await switchAccount(page, 'Admin', /^admin$/i)
  const menu = page.getByRole('navigation', { name: 'Main menu' })
  await expect(menu).toContainText('USER')
  await expect(banner(page)).toHaveCount(0)

  await viewAs(page, /^admin$/i, 'Trader')
  await expect(banner(page)).toContainText('Viewing CMarkets as: Trader.')
  await expect(page).toHaveURL(/\/mkt$/)
  await expect(menu).toContainText('RFQ')
  await expect(menu).toContainText('PORT')
  await expect(menu).not.toContainText('USER')

  // The screens read and compute, as the Trader's do.
  await page.goto('/eqs')
  await page
    .locator('section', { has: page.getByRole('heading', { name: 'Criteria' }) })
    .getByRole('button', { name: 'Run' })
    .click()
  await expect(page.getByRole('heading', { name: /securities/i }).first()).toBeVisible()
  await expect(banner(page)).toContainText('Read only')

  // The view lasts across a reload of the tab, until left.
  await page.reload()
  await expect(banner(page)).toContainText('Trader')
  await banner(page).getByRole('button', { name: 'Back to Admin' }).click()
  await expect(banner(page)).toHaveCount(0)
  await expect(menu).toContainText('USER')
})

test('the Data admin views as the client types and the SVT, never as the Admin', async ({
  page,
}) => {
  await switchAccount(page, 'Data admin', /data admin/i)
  await page.getByRole('button', { name: /data admin/i }).click()
  const svt = page.getByRole('menuitemradio', { name: 'SVT (read only)' })
  await expect(svt).toBeVisible()
  await expect(page.getByRole('menuitemradio', { name: /^Admin \(read only\)/ })).toHaveCount(0)
  await expect(
    page.getByRole('menuitemradio', { name: 'My own account (Data admin)' }),
  ).toBeChecked()
  await svt.click()

  await expect(banner(page)).toContainText('Viewing CMarkets as: SVT.')
  const menu = page.getByRole('navigation', { name: 'Main menu' })
  await expect(menu).toContainText('AGR')
  await expect(menu).not.toContainText('IMP')
  await banner(page).getByRole('button', { name: 'Back to Data admin' }).click()
  await expect(menu).toContainText('IMP')
})
