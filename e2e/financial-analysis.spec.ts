import type { Page } from '@playwright/test'
import { panel } from './msg.js'
import { expect, test } from './people.js'

// FA of a company (seventh version, screen 36; ROADMAP step 75): SEMC's audited statements as the
// mockup draws them, then a correction of its 2025 accounts entered as a CSV by A. Mbarga,
// approved by J. Ekane and read on SEMC FA. FA of a bank (screen 37; step 76): BANGE in the bank
// model, its ratios against the COBAC thresholds, the listed banks; its prudential ratios entered
// on IMP FIN.

const MBARGA = 'a.mbarga@cmarket.example'
const EKANE = 'j.ekane@cmarket.example'

/** A figure of the header: its label's term and its value. */
const figure = (page: Page, label: string, name = 'Société des Eaux Minérales du Cameroun') =>
  page.getByRole('region', { name }).getByText(label, { exact: true }).locator('..')

const BANGE = 'Banque Nationale de Guinée Équatoriale'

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
  await expect(page.getByRole('dialog', { name: 'CMarkets adjustments ◆' })).toContainText(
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

test('BANGE FA reads the bank model: header, statements, bank ratios, build-up, balance, banks', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await page.goto('/securities/BANGE/fa')
  // Section 14.7's BANGE case at 26,750: P/E 9.7, price / book 0.85; the mockup's header.
  await expect(figure(page, 'P/E (2025)', BANGE)).toContainText('9.7x')
  await expect(figure(page, 'Price / book', BANGE)).toContainText('0.85x')
  await expect(figure(page, 'Capital ratio', BANGE)).toContainText('15.4%')
  await expect(figure(page, 'Cost / income', BANGE)).toContainText('55.9%')
  await expect(page.getByRole('region', { name: BANGE })).toContainText('COBAC chart of accounts')

  const statements = panel(page, 'Financial statements — bank model')
  await expect(statements.getByRole('row', { name: /^Net banking income/ })).toContainText(
    /52,400\s*\+6\.5%/,
  )
  // A charge's change is its size's, as the mockup prints it.
  await expect(statements.getByRole('row', { name: /^Interest expense/ })).toContainText('+7.4%')
  await statements.getByRole('tab', { name: 'Prudential ratios' }).click()
  await expect(statements.getByRole('row', { name: /^Capital adequacy ratio/ })).toContainText(
    '15.4%',
  )
  await statements.getByRole('tab', { name: 'Loan quality' }).click()
  await expect(
    statements.getByRole('row', { name: /^Cost of risk \/ average loans/ }),
  ).toContainText('1.33%')

  const ratios = panel(page, 'Bank ratios')
  await expect(ratios).toContainText(/Cost \/ income ratio\s*55\.9%/)
  await expect(ratios).toContainText(/Loans \/ deposits\s*66\.7%/)
  await expect(ratios).toContainText(/Capital adequacy ratio\s*15\.4%\s*≥ 10\.5%/)
  await expect(ratios).toContainText('COBAC thresholds shown for guidance only')
  await expect(
    panel(page, '2025 earnings build-up').getByRole('img', { name: /NBI 52\.4, Opex -29\.3/ }),
  ).toBeVisible()
  const balance = panel(page, 'Balance sheet summary 31/12/2025')
  await expect(balance).toContainText(/Total assets\s*1,012,000/)
  await expect(balance).toContainText('Government securities: 19% of assets (sovereign exposure).')
  const banks = panel(page, 'Listed banks comparison')
  await expect(banks.getByRole('row', { name: /^BANGE/ })).toContainText(
    /55\.9\s*11\.8\s*15\.4\s*8\.7/,
  )
  await expect(banks.getByRole('row', { name: /^REGIONALE/ })).toContainText('61.2')
  await expect(banks.getByRole('row', { name: /^CEMAC median/ })).toBeVisible()
})

test("A Data admin enters a bank's prudential ratios on IMP FIN, BANGE FA reads them @fresh-db", async ({
  page,
  person,
}) => {
  test.setTimeout(60_000)
  const mbarga = await person(MBARGA)
  await mbarga.goto('/imp/financials')
  const prudential = panel(mbarga, 'Prudential ratios (BANK_PRUDENTIAL)')
  // The 2025 disclosure as entered, restated: capital 15.6%.
  await prudential.getByRole('button', { name: /^BANGE 2025/ }).click()
  await prudential.getByLabel('Capital adequacy ratio (%)').fill('15.6')
  await prudential.getByLabel('Source').fill('2025 annual report, p. 46 (restated)')
  await prudential.getByRole('button', { name: 'Save the ratios' }).click()
  await expect(mbarga.getByText('BANGE 2025: prudential ratios saved.')).toBeVisible()

  await page.goto('/securities/BANGE/fa')
  await expect(figure(page, 'Capital ratio', BANGE)).toContainText('15.6%')
})
