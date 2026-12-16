import { expect, test, type Page } from '@playwright/test'

// The eighth version's Treasury data (screens 33 and 35; Instruction 01/CRCT/2021), ROADMAP step
// 98: the Analyst reads the ONC badge of Cameroon's latest 26-week BTA and the round's figures, the
// closed round of Gabon's 3-year OTA; DEBT's payment history of Chad and of the zone, whose row
// opens the bond's profile and its incidents. The Data admin enters an incident in CORR, which
// DEBT shows, then deletes it.

async function switchAccount(page: Page, from: RegExp, account: string, badge: RegExp) {
  const topBar = page.getByRole('banner')
  await topBar.getByRole('button', { name: from }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(topBar.getByRole('button', { name: badge })).toBeVisible()
}

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section').filter({ has: page.getByRole('heading', { name: title }) })

test('AUC shows the ONC badge of a round and its figures; DEBT and the bond profile its incidents', async ({
  page,
}) => {
  await page.goto('/auc?country=CM')
  const results = panel(page, 'Latest results')
  const bill = results.getByRole('row', { name: /BTA 26 wk/ }).first()
  await expect(bill).toContainText('ONC')
  await bill.click()
  const round = page.getByRole('region', { name: 'Non-competitive bids (ONC)' })
  await expect(round).toContainText(/Cap\s*XAF 7\.5 bn/)
  await expect(round).toContainText(/Served at\s*4\.95%/)
  await expect(round).toContainText(/Raised\s*to come/)
  await expect(round).toContainText("The SVTs bid through the BEAC's platform, not CMarkets")

  await page.goto('/auc?country=GA')
  await panel(page, 'Latest results')
    .getByRole('row', { name: /OTA 3 yr/ })
    .first()
    .click()
  await expect(round).toContainText(/Deadline\s*\d{2}\/\d{2}\/\d{4} · closed/)
  await expect(round).toContainText(/Served at\s*99\.35 per 100/)
  await expect(round).toContainText(/Total with the auction\s*XAF [\d.]+ bn/)

  await page.goto('/debt?country=TCD')
  const history = panel(page, 'Payment history')
  await expect(history).toContainText('1 late · 0 pro rata · 0 unpaid')
  const chad = history.getByRole('row', { name: /Coupon/ })
  await expect(chad).toContainText('Paid late (19 d)')
  await page
    .getByRole('group', { name: 'Country' })
    .getByRole('button', { name: 'CEMAC All' })
    .click()
  await expect(history).toContainText('1 late · 1 pro rata · 1 unpaid')
  await expect(history.getByRole('row', { name: /COG/ })).toContainText('Paid 60% (12 d late)')
  await expect(history.getByRole('row', { name: /GNQ/ })).toContainText(/Unpaid \(\d+ d\)/)

  await history.getByRole('row', { name: /TCD/ }).dblclick()
  await expect(page).toHaveURL(/\/securities\/OTA-TD-/)
  await expect(panel(page, 'Payment incidents')).toContainText('Paid late (19 d)')
})

test('CORR enters a payment incident that DEBT shows, then deletes it', async ({ page }) => {
  await page.goto('/mkt')
  await switchAccount(page, /analyst/i, 'Data admin', /data admin/i)
  await page.goto('/data/corrections')
  const editor = panel(page, 'Treasury payment incidents')
  await editor.getByRole('button', { name: 'Enter an incident' }).click()
  const dialog = page.getByRole('dialog', { name: 'A payment incident' })
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog.getByText('Required')).toHaveCount(2)
  await dialog.getByRole('combobox', { name: 'Security' }).fill('ECMR')
  await page
    .getByRole('option', { name: /^ECMR 6\.25% 29 / })
    .first()
    .click()
  await dialog.getByRole('combobox', { name: 'Payment' }).selectOption('redemption')
  await dialog.getByRole('textbox', { name: 'Due date' }).fill('01/06/2026')
  await dialog.getByRole('textbox', { name: 'Paid on' }).fill('15/06/2026')
  await dialog.getByRole('textbox', { name: 'Share paid (%)' }).fill('80')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('ECMR 6.25% 29 saved.')).toBeVisible()
  await expect(editor).toContainText(
    /ECMR 6\.25% 29 · Redemption · Paid 80% \(14 d late\) · entered/,
  )

  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
  await page.goto('/debt?country=CMR')
  await expect(panel(page, 'Payment history').getByRole('row', { name: /ECMR/ })).toContainText(
    'Paid 80% (14 d late)',
  )

  await switchAccount(page, /analyst/i, 'Data admin', /data admin/i)
  await page.goto('/data/corrections')
  const remove = /^Delete ECMR 6\.25% 29 · Redemption/
  await panel(page, 'Treasury payment incidents').getByRole('button', { name: remove }).click()
  await page.getByRole('dialog').getByRole('button', { name: remove }).click()
  await expect(page.getByText(/ECMR 6\.25% 29 · Redemption 01\/06\/2026 deleted\./)).toBeVisible()
  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
})
