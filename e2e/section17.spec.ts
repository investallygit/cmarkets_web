import { expect, test } from './people.js'
import type { Page } from '@playwright/test'

// Section 17's governance (eighth version; ROADMAP step 99, decision 113; CMarket.Api's phase 79):
// G. Mendo, Pension fund G's Back Office, sees its non-resident end clients flagged for the
// exchange-control check on RFQ PTM; L. Mvogo, the Admin, downloads an SVT's report on RFQ REP
// and opens an agreement on RFQ AGR, both reads named in the audit log.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

test('a non-resident end client is flagged to the back office on RFQ PTM', async ({ person }) => {
  // G. Mendo's profile is in French.
  const mendo = await person('g.mendo@pension-g.example')
  await mendo.goto('/rfq/post-trade')
  const list = panel(mendo, 'Accords en post-marché')
  const flagged = list
    .getByRole('row')
    .filter({ has: mendo.getByTitle('Non-résident') })
    .first()
  await expect(flagged).toBeVisible()
  const number = (await flagged.getByRole('cell').first().innerText()).replace('!', '').trim()
  await flagged.click()
  const detail = panel(mendo, "Instruction d'appariement CRCT")
  await expect(detail.getByText(number, { exact: true })).toBeVisible()
  await expect(detail).toContainText('Client final non-résident : vérifiez le contrôle des changes')
})

test("CMarkets' staff reading an SVT report and an agreement is written to the audit log", async ({
  person,
}) => {
  test.setTimeout(60_000)
  const admin = await person('l.mvogo@cmarket.example')
  await admin.goto('/admin/rfq/reports')
  const reports = panel(admin, 'SVT reports sent')
  await expect(reports).toContainText('Each download is recorded in the audit log')
  const row = reports.getByRole('row').filter({ hasText: 'Bank E' }).first()
  const download = admin.waitForEvent('download')
  await row.getByRole('button', { name: /^Download .* of Bank E \(Excel\)$/ }).click()
  expect((await download).suggestedFilename()).toMatch(/^Bank E - CM .*\.xlsx$/)

  await admin.goto('/admin/rfq')
  const agreements = admin.locator('section', {
    has: admin.getByRole('heading', { name: /^Agreements · \d+ results/, level: 2 }),
  })
  const first = agreements.getByRole('row').filter({ hasText: /ACC-/ }).first()
  const opened = (await first.getByRole('cell').first().innerText()).replace('!', '').trim()
  await first.click()
  // The detail's heading is the agreement's number once the API answered, and logged the read
  // (once a day: a second run adds no row).
  await expect(
    admin
      .getByRole('heading', { name: new RegExp(`^Agreement ACC-\\d{6}-${opened.slice(-4)}$`) })
      .first(),
  ).toBeVisible()

  await admin.goto('/admin/audit')
  const log = panel(admin, 'Audit log')
  await expect(
    log
      .getByRole('row')
      .filter({ hasText: 'Agreement read by CMarkets staff' })
      .filter({ hasText: new RegExp(`ACC-\\d{6}-${opened.slice(-4)}`) }),
  ).toHaveCount(1)
  await expect(
    log.getByRole('row').filter({ hasText: 'SVT report downloaded by CMarkets staff' }).first(),
  ).toContainText('Bank E')
})
