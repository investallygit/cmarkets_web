import { expect, test } from './people.js'
import type { Page } from '@playwright/test'

// RFQ PTM (screen 46, eighth version; ROADMAP step 95, decisions 107 and 114; CMarket.Api's phase
// 75): M. Ngono, Asset manager A's Back Office, and S. Ondoa, Bank C's, confirm their first
// agreement; the CRCT matching instruction is issued with the fields of article 17-2, as a PDF;
// S. Ondoa keys in the CRCT's statuses up to the settlement. C. Abena, a trader, reads it and
// confirms nothing.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title }) })

const list = (page: Page) => panel(page, 'Agreements in post-trade')
const detail = (page: Page) => panel(page, 'CRCT matching instruction')

/** The agreement's row, picked: the detail shows it. */
async function pick(page: Page, number: string) {
  await page.goto('/rfq/post-trade')
  await list(page).getByRole('row').filter({ hasText: number }).click()
  await expect(detail(page).getByText(number, { exact: true })).toBeVisible()
}

/** The CRCT status keyed in from the detail's dialog. */
async function key(page: Page, number: string, status: string) {
  await detail(page).getByRole('button', { name: 'Key in a status' }).click()
  const dialog = page.getByRole('dialog', { name: `CRCT status of ${number}` })
  await dialog.getByRole('combobox', { name: 'Status' }).selectOption({ label: status })
  await dialog.getByRole('button', { name: 'Save the status' }).click()
  await expect(dialog).toBeHidden()
}

// @fresh-db: Asset manager A's agreements with Bank C wait for both back offices, as seeded.
test(
  'two back offices confirm an agreement, its instruction is issued and the CRCT statuses lead to its settlement',
  { tag: '@fresh-db' },
  async ({ person }) => {
    // Three accounts in turn, each logging in.
    test.setTimeout(90_000)
    const ngono = await person('m.ngono@asset-manager.example')
    await ngono.goto('/rfq/post-trade')
    await expect(
      ngono
        .getByRole('navigation', { name: 'RFQ screens' })
        .getByRole('link', { name: /RFQ PTM\s*Post-trade/ }),
    ).toBeVisible()
    await expect(panel(ngono, /^Post-trade$/)).toContainText('Awaiting our confirmation')
    // Their first agreement, settled on a past value date: the last of Bank C's rows.
    const row = list(ngono).getByRole('row').filter({ hasText: 'Bank C' }).last()
    await expect(row.getByRole('cell', { name: 'Pending', exact: true })).toHaveCount(2)
    const number = (await row.getByRole('cell').first().innerText()).replace('!', '').trim()
    await row.click()
    await expect(detail(ngono)).toContainText(
      'As the instruction will read once both back offices have confirmed.',
    )
    await detail(ngono).getByRole('button', { name: 'Confirm', exact: true }).click()
    await expect(ngono.getByText("Your back office's confirmation is recorded.")).toBeVisible()
    const confirmed = list(ngono).getByRole('row').filter({ hasText: number })
    await expect(confirmed.getByRole('cell', { name: 'Confirmed', exact: true })).toHaveCount(1)
    await expect(confirmed.getByRole('cell', { name: 'Pending', exact: true })).toHaveCount(1)

    // C. Abena reads the agreement; she neither confirms nor keys in.
    const abena = await person('c.abena@asset-manager.example')
    await pick(abena, number)
    await expect(detail(abena).getByRole('button', { name: 'Confirm', exact: true })).toHaveCount(0)

    // S. Ondoa confirms Bank C's side: the instruction, version 1, and its PDF.
    const ondoa = await person('s.ondoa@bank.example')
    await pick(ondoa, number)
    await detail(ondoa).getByRole('button', { name: 'Confirm', exact: true }).click()
    await expect(detail(ondoa)).toContainText('Instruction v1, issued')
    await expect(detail(ondoa)).toContainText('M. Ngono')
    await expect(detail(ondoa)).toContainText('Outright purchase and sale')
    const download = ondoa.waitForEvent('download')
    await detail(ondoa).getByRole('button', { name: 'Instruction PDF' }).click()
    expect((await download).suggestedFilename()).toBe(`${number}-instruction-v1.pdf`)

    // The CRCT's statuses, keyed in up to the settlement.
    await key(ondoa, number, 'Issued')
    await key(ondoa, number, 'Matched')
    await key(ondoa, number, 'Settled')
    await expect(detail(ondoa)).toContainText('Settled ·')
    await expect(detail(ondoa).getByRole('button', { name: 'Key in a status' })).toHaveCount(0)
    await expect(list(ondoa).getByRole('row').filter({ hasText: number })).toContainText('Settled')

    // M. Ngono's list follows on the hub.
    await expect(list(ngono).getByRole('row').filter({ hasText: number })).toContainText('Settled')
  },
)
