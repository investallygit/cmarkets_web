import { expect, test } from './people.js'
import type { Page } from '@playwright/test'

// SVT REP (screen 47, eighth version; ROADMAP step 97, decisions 109 and 112; CMarket.Api's phase
// 77): B. Sima, Bank E's SVT, reads its assessment for Cameroon, approves the last week's report;
// C. Ebanda, its second SVT account, approves it too and sends it to Cameroon's Treasury and the
// central bank; the history shows it sent. B. Sima's off-platform file refused by row, an auction's
// allocation keyed, the contacts marked as sent to the regulator.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title }) })

const weekly = (page: Page) => panel(page, /^Weekly report · week \d+/)

// @fresh-db: the last week's report waits for its approvals, the contacts for their sending.
test(
  'two SVT accounts approve the weekly report and one sends it to the Treasury',
  { tag: '@fresh-db' },
  async ({ person }) => {
    test.setTimeout(90_000)
    const sima = await person('b.sima@bank-e.example')
    await sima.goto('/svt')
    await sima
      .getByRole('navigation', { name: 'Main menu' })
      .getByRole('link', { name: /^REP/ })
      .click()
    await expect(sima).toHaveURL(/\/svt\/compliance/)
    const counters = panel(sima, 'SVT compliance')
    await expect(counters).toContainText('Auction attendance')
    await expect(counters).toContainText('min 60%')
    await expect(counters).toContainText('suspension at 3')
    await expect(sima.getByRole('combobox', { name: 'State' })).toHaveValue('CM')

    // The last week over: the CMarket agreements and the trades declared, Cameroon's addresses.
    const report = weekly(sima)
    await expect(report).toContainText('CM Treasury + BEAC')
    await expect(report).toContainText('+ 3 off-platform trades imported')
    await expect(report.getByRole('table', { name: 'Weekly report lines' })).toContainText('Total')
    await report.getByRole('button', { name: 'Approve (0/2)' }).click()
    await expect(
      sima.getByText('Report approved: one more approval before it is sent.'),
    ).toBeVisible()
    await expect(report.getByRole('button', { name: 'Approved by you' })).toBeDisabled()
    await expect(report.getByRole('button', { name: 'Send', exact: true })).toBeDisabled()
    await expect(report).toContainText('Approved by B. Sima')

    // C. Ebanda approves and sends.
    const ebanda = await person('c.ebanda@bank-e.example')
    await ebanda.goto('/svt/compliance')
    const second = weekly(ebanda)
    await second.getByRole('button', { name: 'Approve (1/2)' }).click()
    await expect(ebanda.getByText('Report approved by two users: it can be sent.')).toBeVisible()
    await second.getByRole('button', { name: 'Send', exact: true }).click()
    await expect(
      ebanda.getByText('Report sent to dgtcfm@minfi-cm.example, dn-cameroun@beac.example.'),
    ).toBeVisible()
    await expect(second.getByRole('button', { name: 'Send', exact: true })).toBeDisabled()
    const history = panel(ebanda, 'Submission history').getByRole('table')
    await expect(history.getByRole('row').nth(1)).toContainText('Sent')
    await expect(history.getByRole('row').nth(1)).toContainText(/Weekly W\d+/)

    // B. Sima's file of off-platform trades: a row with an unknown side is refused, nothing imported.
    await sima.reload()
    await weekly(sima).getByRole('button', { name: 'Import off-platform' }).click()
    const importDialog = sima.getByRole('dialog', { name: 'Off-platform trades (SVT_TRADES)' })
    await importDialog.locator('input[type="file"]').setInputFiles({
      name: 'trades.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        'reference;date;security;side;faceAmount;price;rate;clientCategory;clientResidence\r\n' +
          'X-1;2026-01-05;XS0000000009;sideways;1000000;100;;Bank;CM\r\n',
      ),
    })
    await importDialog.getByRole('button', { name: 'Import' }).click()
    await expect(importDialog.getByRole('alert')).toContainText('Row 2: Buy or Sell.')
    await importDialog.getByRole('button', { name: 'Cancel' }).click()

    // An auction Bank E missed: its bid and award keyed.
    await sima.getByRole('button', { name: 'Primary allocations' }).click()
    const allocations = sima.getByRole('dialog', { name: /^Primary allocations · Cameroon/ })
    const row = allocations
      .getByRole('row')
      .filter({ has: sima.getByRole('button', { name: 'Remove' }) })
      .first()
    const bid = row.getByRole('textbox', { name: /^Bid \(XAF\)/ })
    await bid.fill('2000000000')
    await row.getByRole('button', { name: 'Save' }).click()
    await expect(sima.getByText('Allocation saved.')).toBeVisible()
    await allocations.getByRole('button', { name: 'Close' }).last().click()

    // The contacts, due by 31 January, marked as sent.
    const commitments = panel(sima, 'Contacts and commitments')
    await expect(commitments).toContainText('R. Abessolo')
    await expect(commitments).toContainText('accepted 12/10/2026 by B. Sima')
    await commitments.getByRole('button', { name: 'Mark as sent' }).click()
    await expect(commitments).toContainText('List sent to the regulator on')
  },
)
