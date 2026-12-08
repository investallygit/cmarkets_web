import type { Page } from '@playwright/test'
import { panel } from './msg.js'
import { expect, test } from './people.js'

// FA of a company (seventh version, screen 36; ROADMAP step 75): SEMC's audited statements as the
// mockup draws them, then a correction of its 2025 accounts entered as a CSV by A. Mbarga,
// approved by J. Ekane and read on SEMC FA.

const MBARGA = 'a.mbarga@cmarket.example'
const EKANE = 'j.ekane@cmarket.example'

/** A figure of the header: its label's term and its value. */
const figure = (page: Page, label: string) =>
  page
    .getByRole('region', { name: 'Société des Eaux Minérales du Cameroun' })
    .getByText(label, { exact: true })
    .locator('..')

test('SEMC FA shows the mockup: header, statements with ◆, key ratios, cash flow and source', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await page.goto('/securities/SEMC/fa')
  await expect(figure(page, 'P/E (2025)')).toContainText('11.4x')
  await expect(figure(page, 'EV / EBITDA')).toContainText('8.5x')
  await expect(figure(page, 'ROE')).toContainText('25.9%')

  const statements = panel(page, 'Financial statements')
  await expect(statements.getByRole('row', { name: /^Revenue/ })).toContainText(/24,000\s*\+6\.0%/)
  // 2023's staff costs without the restructuring cost, marked ◆; as published, 5,020.
  const staff = statements.getByRole('row', { name: /^Staff costs/ })
  await expect(staff).toContainText('-4,920◆')
  await statements.getByRole('button', { name: 'Figures as published' }).click()
  await expect(staff).toContainText('-5,020')
  await expect(staff).not.toContainText('◆')
  await statements.getByRole('tab', { name: 'Ratios' }).click()
  await expect(statements.getByRole('row', { name: /^ROE/ })).toContainText('25.9%')
  await statements.getByRole('tab', { name: 'Half-yearly' }).click()
  await expect(statements.getByRole('columnheader', { name: 'H1 2025*' })).toBeVisible()

  await expect(panel(page, 'Key ratios')).toContainText(/EBITDA margin\s*27\.0%/)
  await expect(panel(page, 'Key ratios')).toContainText(/Working capital in days of revenue\s*36 d/)
  const cashFlow = panel(page, 'Cash flow 2025')
  await expect(cashFlow).toContainText(/Free cash flow\s*4,100/)
  await expect(cashFlow).toContainText('Dividends covered 1.3 times by free cash flow.')
  const source = panel(page, 'Data source')
  await expect(source).toContainText(/2025 · audited/)
  await expect(source).toContainText('Unqualified opinion')
  await expect(source).toContainText('H1 2026 accounts · 30/09/2026')
  await source.getByRole('button', { name: '2 (◆ details)' }).click()
  await expect(page.getByRole('dialog', { name: 'CMarket adjustments ◆' })).toContainText(
    'A restructuring cost of the Douala bottling line',
  )
  await page.keyboard.press('Escape')
  await source.getByRole('button', { name: 'Compare with peers (RV)' }).click()
  await expect(page.getByRole('dialog', { name: 'SEMC and its peers' })).toBeVisible()
})

test('A Data admin enters a correction as a CSV, another approves it, SEMC FA reads it @fresh-db', async ({
  page,
  person,
}) => {
  test.setTimeout(90_000)
  const mbarga = await person(MBARGA)
  await mbarga.goto('/imp')
  await mbarga
    .getByRole('link', { name: /Audited accounts: AUDITED_REPORT and FIN_STATEMENTS/ })
    .click()
  await expect(mbarga).toHaveURL(/\/imp\/financials$/)

  // SEMC's 2025 accounts again, revenue and external charges 100 higher each: the checks hold.
  const lines: [string, number][] = [
    ['revenue', 24100],
    ['externalCharges', -12240],
    ['staffCosts', -5380],
    ['depreciation', -1060],
    ['netFinancialResult', -210],
    ['incomeTax', -600],
    ['eps', 4610],
    ['dps', 3260],
    ['fixedAssets', 19138],
    ['inventories', 3132],
    ['tradeReceivables', 4152],
    ['otherCurrentAssets', 2828],
    ['cash', 3000],
    ['capitalAndReserves', 13945],
    ['netIncomeForYear', 4610],
    ['financialDebt', 5500],
    ['tradePayables', 4917],
    ['otherCurrentLiabilities', 3278],
    ['shares', 1000000],
    ['operatingCashFlow', 5300],
    ['capex', -1200],
    ['dividendsPaid', -3100],
    ['otherFlows', -680],
    ['closingCash', 3000],
  ]
  const csv = [
    'code;fiscal_year;period;audit_status;line_item;value;source_page',
    ...lines.map(([line, value]) => `SEMC;2025;annual;audited;${line};${value};12`),
    'SEMC;2024;annual;audited;revenue;22640;12',
  ].join('\n')
  const entries = panel(mbarga, 'Entries')
  await entries.locator('input[type=file]').setInputFiles({
    name: 'semc-2025.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv),
  })
  await entries.getByRole('button', { name: 'Fill from the CSV' }).click()
  const entry = panel(mbarga, 'Audited accounts')
  await expect(entry).toContainText('SEMC 2025 · version 2')
  await expect(entry.getByRole('region', { name: 'Checks' })).toContainText(
    /Assets = equity and liabilities\s*Passed/,
  )
  await entry.getByRole('button', { name: 'Submit for approval' }).click()
  await expect(entry).toContainText('You entered it: another Data admin approves it.')

  const ekane = await person(EKANE)
  await ekane.goto('/imp/financials')
  await panel(ekane, 'Entries')
    .getByRole('button', { name: /SEMC 2025 · v2/ })
    .click()
  await panel(ekane, 'Audited accounts')
    .getByRole('button', { name: 'Approve and publish' })
    .click()
  await expect(ekane.getByText('SEMC 2025 published.')).toBeVisible()

  await page.goto('/securities/SEMC/fa')
  await expect(
    panel(page, 'Financial statements').getByRole('row', { name: /^Revenue/ }),
  ).toContainText('24,100')
  const source = panel(page, 'Data source')
  await source.getByText('Versions').click()
  await expect(source).toContainText('2025 v2 · Published')
  await expect(source).toContainText('2025 v1 · Superseded')
})
