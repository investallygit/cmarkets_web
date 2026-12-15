import { expect, test } from './people.js'
import type { Page } from '@playwright/test'

// RFQ AGR's disputes (screen 23, eighth version; ROADMAP step 93, decision 110; CMarket.Api's phase
// 73): the demo's open dispute, C. Abena's on her first concluded agreement with T. Bekale's Bank
// C, shows its DISPUTE badge; T. Bekale settles it, raises another with a document, and C. Abena,
// the counterparty, refers it to the regulator.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title }) })

const list = (page: Page) =>
  page.locator('section', {
    has: page.getByRole('heading', { name: /^Agreements · \d+ results/, level: 2 }),
  })

async function switchAccount(page: Page, from: RegExp, account: string, badge: RegExp) {
  const topBar = page.getByRole('banner')
  await topBar.getByRole('button', { name: from }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(topBar.getByRole('button', { name: badge })).toBeVisible()
}

// @fresh-db: the demo's dispute open, as seeded.
test(
  'a party settles the demo’s dispute, raises another and the counterparty refers it to the regulator',
  { tag: '@fresh-db' },
  async ({ page, person }) => {
    await page.goto('/mkt')
    await switchAccount(page, /analyst/i, 'Trader', /trader/i)
    await page.goto('/rfq/agreements')
    const disputed = list(page).getByRole('row').filter({ hasText: 'DISPUTE' })
    await expect(disputed).toHaveCount(1)
    await disputed.click()
    await expect(page).toHaveURL(/agreement=/)
    const address = new URL(page.url()).pathname + new URL(page.url()).search
    const detail = panel(page, /^Agreement ACC-/)
    await expect(detail.getByText('DISPUTE · open')).toBeVisible()
    const disputes = detail.getByRole('region', { name: 'Disputes' })
    await expect(disputes).toContainText('Raised by C. Abena')
    await expect(disputes).toContainText('C. Abena')
    await expect(disputes).toContainText('clean price of 99.85 where 99.80 was agreed')

    // Settled amicably, with a note; nothing goes without the outcome and the note.
    await disputes.getByRole('button', { name: 'Close the dispute' }).click()
    let dialog = page.getByRole('dialog', { name: /^Close the dispute on ACC-/ })
    await dialog.getByRole('button', { name: 'Close the dispute' }).click()
    await expect(dialog).toContainText('Choose how it ended.')
    await expect(dialog).toContainText('Say how the dispute ended.')
    await dialog.getByRole('radiogroup', { name: 'Outcome' }).getByText('Settled amicably').click()
    await dialog
      .getByRole('textbox', { name: 'Note' })
      .fill('Price confirmed at 99.80 by both back offices')
    await dialog.getByRole('button', { name: 'Close the dispute' }).click()
    await expect(page.getByText(/^Dispute on ACC-\d{6}-\d{4} closed\.$/)).toBeVisible()
    await expect(disputes).toContainText('Settled amicably: closed by T. Bekale')
    await expect(detail.getByText('DISPUTE · open')).toHaveCount(0)
    await expect(list(page).getByRole('row').filter({ hasText: 'DISPUTE' })).toHaveCount(0)

    // Another, with a document: the badge again.
    await disputes.getByRole('button', { name: 'Raise a dispute' }).click()
    dialog = page.getByRole('dialog', { name: /^Raise a dispute on ACC-/ })
    await dialog.getByRole('button', { name: 'Raise the dispute' }).click()
    await expect(dialog).toContainText('Say what the dispute is about.')
    await dialog.getByRole('textbox', { name: 'Reason' }).fill('The CRCT reports a delivery fail')
    await dialog.locator('input[type=file]').setInputFiles({
      name: 'crct-status.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7\n1 0 obj <<>> endobj\n%%EOF\n'),
    })
    await expect(dialog.getByRole('list', { name: 'Documents attached' })).toContainText(
      'crct-status.pdf',
    )
    await dialog.getByRole('button', { name: 'Raise the dispute' }).click()
    await expect(page.getByText(/^Dispute raised on ACC-\d{6}-\d{4}: /)).toBeVisible()
    await expect(detail.getByText('DISPUTE · open')).toBeVisible()
    await expect(disputes).toContainText('crct-status.pdf')
    await expect(disputes.getByRole('button', { name: 'Raise a dispute' })).toHaveCount(0)

    // C. Abena, the counterparty, refers it to the regulator.
    const abena = await person('c.abena@asset-manager.example')
    await abena.goto(address)
    const hers = panel(abena, /^Agreement ACC-/).getByRole('region', { name: 'Disputes' })
    await expect(hers).toContainText('The CRCT reports a delivery fail')
    await hers.getByRole('button', { name: 'Close the dispute' }).click()
    dialog = abena.getByRole('dialog', { name: /^Close the dispute on ACC-/ })
    await dialog
      .getByRole('radiogroup', { name: 'Outcome' })
      .getByText('Referred to the regulator')
      .click()
    await dialog.getByRole('textbox', { name: 'Note' }).fill('No amicable settlement')
    await dialog.getByRole('button', { name: 'Close the dispute' }).click()
    await expect(hers).toContainText('Referred to the regulator: closed by C. Abena')
    await expect(
      panel(abena, /^Agreement ACC-/).getByText('DISPUTE · referred to the regulator'),
    ).toBeVisible()
  },
)

test('the CEO and Middle Office reads the disputes without raising one', async ({ person }) => {
  const ceo = await person('e.fouda@asset-manager.example')
  await ceo.goto('/rfq/agreements')
  const row = list(ceo).getByRole('row').filter({ hasText: /ACC-/ }).first()
  await row.click()
  const detail = panel(ceo, /^Agreement ACC-/)
  await expect(detail).toContainText(/RFQ-\d{6}-\d{4} · agreement \d \/ \d/)
  await expect(detail.getByRole('button', { name: 'Raise a dispute' })).toHaveCount(0)
  await expect(detail.getByRole('button', { name: 'Close the dispute' })).toHaveCount(0)
})
