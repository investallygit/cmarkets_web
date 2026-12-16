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

// ROADMAP step 96 (decisions 107 and 108; CMarket.Api's phase 76): S. Ondoa imports a CRCT
// statement with a movement CMarket has no agreement for, reports the break to the account keeper,
// then resolves it; she writes a third-party agreement's contract note, downloads it and sends it.
// The statement's security is new on each run: the same file is imported once.
test('a back office reconciles a CRCT statement and sends a contract note', async ({ person }) => {
  test.setTimeout(90_000)
  const ondoa = await person('s.ondoa@bank.example')
  await ondoa.goto('/rfq/post-trade')
  const reconciliation = panel(ondoa, 'Reconciliation')
  await expect(panel(ondoa, /^Post-trade$/)).toContainText('Statement breaks')

  const security = `XS${String(Date.now()).slice(-10)}`
  await reconciliation.getByRole('button', { name: 'Import statement' }).click()
  const importing = ondoa.getByRole('dialog', { name: 'Import a CRCT statement' })
  await importing.getByLabel('Account keeper').fill('Bank C custody')
  await importing.locator('input[type=file]').setInputFiles({
    name: 'statement.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      `date;security;direction;faceAmount;amount;reference\r\n2026-01-05;${security};Received;20000000;;E2E\r\n`,
    ),
  })
  await importing.getByRole('button', { name: 'Import', exact: true }).click()
  await expect(
    ondoa.getByText(/Statement imported: 1 movements, 0 matched, 1 breaks/),
  ).toBeVisible()
  const row = reconciliation.getByRole('row').filter({ hasText: security })
  await expect(row).toContainText('Not in CMarkets')
  await expect(row).toContainText('To report')

  // Reported by e-mail to the account keeper, then resolved: it leaves the breaks to resolve.
  await row.click()
  const item = ondoa.getByRole('dialog', { name: 'Break · Not in CMarkets' })
  await expect(item).toContainText('Bank C custody')
  await item.getByRole('button', { name: 'Report the break' }).click()
  await item.getByLabel("Account keeper's e-mail").fill('custody@bank.example')
  await item.getByLabel('Message').fill('Please check the movement E2E.')
  await item.getByRole('button', { name: 'Send the e-mail' }).click()
  await expect(ondoa.getByText('Break reported to custody@bank.example.')).toBeVisible()
  await expect(row).toContainText('Reported')
  await row.click()
  await expect(item).toContainText('Reported to custody@bank.example')
  await item.getByRole('button', { name: 'Mark resolved' }).click()
  await item.getByLabel('How it was resolved').fill('A custody transfer, not a trade.')
  await item.getByRole('button', { name: 'Mark resolved' }).click()
  await expect(ondoa.getByText('Break resolved.')).toBeVisible()
  await expect(row).toHaveCount(0)

  // A third-party agreement's contract note: written, downloaded, then sent.
  const notes = panel(ondoa, 'Contract notes')
  const note = notes.getByRole('row').filter({ hasText: 'To send' }).first()
  const number = (await note.getByRole('cell').first().innerText()).trim()
  await note.click()
  const dialog = ondoa.getByRole('dialog', { name: `Contract note · ${number}` })
  await dialog.getByLabel('End client').fill('Mutuelle du Littoral')
  await dialog.getByLabel('Address').fill('BP 1234\nDouala')
  const download = ondoa.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Save and download PDF' }).click()
  expect((await download).suggestedFilename()).toBe(`${number}-contract-note.pdf`)
  await dialog.getByLabel('Send to (e-mail)').fill('client@example.cm')
  await dialog.getByRole('button', { name: 'Send by e-mail' }).click()
  await expect(ondoa.getByText('Contract note sent to client@example.cm.')).toBeVisible()
  await expect(notes.getByRole('row').filter({ hasText: number })).toContainText('Sent')
})
