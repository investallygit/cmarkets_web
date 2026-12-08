import type { Page } from '@playwright/test'
import { panel } from './msg.js'
import { expect, test } from './people.js'

// LIQ (seventh version, screen 38; ROADMAP step 77): BVMAC's shares and the government securities
// ranked by liquidity, the exit calculator and the sessions of the security shown, the period; a
// share's LIQ tab; the free float the Data admin enters on IMP FIN, which LIQ's turnover reads.

const MBARGA = 'a.mbarga@cmarket.example'

/** SEMC's row of LIQ's shares, whose code is the button that shows it. */
const semcRow = (page: Page) =>
  panel(page, 'BVMAC shares')
    .getByRole('row')
    .filter({
      has: page.getByRole('button', { name: 'Show SEMC in the calculator and the chart' }),
    })

test('LIQ ranks the shares and the bonds; the calculator and the sessions follow the security shown', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await page.goto('/liquidity')
  const indicators = page.getByRole('region', { name: 'Liquidity indicators' })
  await expect(indicators).toContainText('Most liquid security')
  await expect(indicators).toContainText(/\d+ sessions$/)

  const shares = panel(page, 'BVMAC shares')
  await expect(shares.getByRole('row')).toHaveCount(8)
  await shares.getByRole('button', { name: 'Show SEMC in the calculator and the chart' }).click()
  await expect(page).toHaveURL(/security=SEMC/)
  await expect(semcRow(page)).toHaveAttribute('aria-current', 'true')
  await expect(page.getByRole('heading', { name: 'SEMC · Value traded per session' })).toBeVisible()
  await expect(panel(page, 'Liquidity score calculation')).toContainText(/SEMC: \d+ of 100/)

  // The mockup's position: XAF 250,000,000 at the last price, 52,500: 4,762 shares.
  const exit = panel(page, 'Position exit calculator')
  await expect(exit).toContainText('4,762 shares')
  const sessions = async () =>
    Number((await exit.getByText(/sessions? to exit fully/).textContent())!.replace(/\D/g, ''))
  const atQuarter = await sessions()
  await exit.getByLabel('Max. share of volume').fill('50')
  await exit.getByLabel('Max. share of volume').blur()
  await expect.poll(sessions).toBe(Math.ceil(atQuarter / 2))
  await expect(exit).toContainText('Sellable in 3 months')

  // The bonds: the RFQ's government securities and BVMAC's bonds.
  const bonds = panel(page, 'Government securities and bonds')
  await expect(bonds.getByRole('cell', { name: 'BVMAC', exact: true }).first()).toBeVisible()

  await indicators.getByLabel('Period').selectOption('12')
  await expect(page).toHaveURL(/period=12/)
  await expect(indicators).toContainText('RFQ agreements (12 months)')
  await expect(page.getByRole('heading', { name: 'My portfolio liquidity' })).toBeVisible()
})

test("SEMC LIQ opens a share's liquidity tab", async ({ page }) => {
  await page.goto('/securities/SEMC/des')
  // The profile's tab, not the menu's LIQ entry.
  await page
    .getByRole('navigation', { name: 'Security functions' })
    .getByRole('link', { name: /Liquidity/ })
    .click()
  await expect(page).toHaveURL(/\/securities\/SEMC\/liq$/)
  await expect(page.getByRole('heading', { name: 'SEMC · Value traded per session' })).toBeVisible()
  await expect(panel(page, 'Position exit calculator')).toContainText('4,762 shares')
  await expect(panel(page, 'BVMAC shares').getByRole('row', { name: /^SEMC/ })).toHaveAttribute(
    'aria-current',
    'true',
  )
})

test("A Data admin clears SEMC's free float on IMP FIN, LIQ shows no turnover @fresh-db", async ({
  page,
  person,
}) => {
  test.setTimeout(60_000)
  const mbarga = await person(MBARGA)
  await mbarga.goto('/imp/financials')
  const freeFloat = panel(mbarga, 'Free float (LIQ)')
  await freeFloat.getByLabel('Free float (%) SEMC').fill('')
  await freeFloat.getByRole('button', { name: "Save SEMC's free float" }).click()
  await expect(mbarga.getByText('SEMC: free float cleared.')).toBeVisible()

  await page.goto('/liquidity')
  await expect(semcRow(page).getByRole('cell').nth(4)).toHaveText('—')
})
