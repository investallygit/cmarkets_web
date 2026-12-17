import { expect, test, type Page } from '@playwright/test'

// The index list and the session calendar on IMP (ROADMAP step 102, decision 118): a CMarkets index
// added by the file is worked out from its members' prices and shows on MKT until its rollback; a
// day the calendar closes takes no price.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

async function asDataAdmin(page: Page) {
  await page.goto('/cfg')
  await page.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: 'Data admin', exact: true }).click()
  await expect(page.getByRole('button', { name: /data admin/i })).toBeVisible()
}

async function asAnalyst(page: Page) {
  await page.goto('/cfg')
  await page.getByRole('button', { name: /data admin/i }).click()
  await page.getByRole('menuitemradio', { name: 'Analyst', exact: true }).click()
  await expect(page.getByRole('button', { name: /analyst/i })).toBeVisible()
}

/** A file of a type for the form's session, as CSV. */
async function upload(page: Page, type: string, name: string, lines: string[]) {
  await page.goto('/imp?import=new')
  const form = panel(page, 'New upload')
  await form.getByRole('combobox', { name: 'File type' }).selectOption(type)
  await form.locator('input[type=file]').setInputFiles({
    name,
    mimeType: 'text/csv',
    buffer: Buffer.from(lines.join('\r\n')),
  })
  await form.getByRole('button', { name: 'Upload and check' }).click()
  return panel(page, `Current upload: ${name}`)
}

async function discard(page: Page, current: ReturnType<typeof panel>) {
  await current.getByRole('button', { name: 'Discard' }).click()
  await page
    .getByRole('dialog', { name: 'Discard the upload' })
    .getByRole('button', { name: 'Discard' })
    .click()
  await expect(current.getByText('Discarded: nothing of this file was published.')).toBeVisible()
}

/** The upload rolled back from HIST, then discarded: the demo as seeded. */
async function rollBack(page: Page, type: string, name: string) {
  await page.goto('/data/history')
  const history = panel(page, 'Upload history')
  await history.getByRole('combobox', { name: 'File type' }).selectOption(type)
  const row = history.getByRole('row', { name: new RegExp(name.replace('.', '\\.')) }).first()
  await row.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Roll back…' }).click()
  const dialog = page.getByRole('dialog', { name: 'Roll back the publication' })
  await dialog.getByRole('textbox', { name: 'Reason' }).fill('The flow leaves the demo as seeded.')
  await dialog.getByRole('button', { name: 'Roll back' }).click()
  await expect(row).toContainText('Rolled back')
  await row.click()
  await discard(page, panel(page, `Current upload: ${name}`))
}

test('an index added by the index list is computed and shows on MKT until its rollback', async ({
  page,
}) => {
  test.setTimeout(90_000)
  await asDataAdmin(page)
  const list = await upload(page, 'index-list', 'indices_e2e.csv', [
    'code;name;source;kind;currency;members;country;sector',
    'E2E-IDX;E2E Cameroon Agribusiness;cmarkets;;;actions;Cameroun;Agro-industrie',
    'SEMC;SEMC index;;;;;;',
  ])
  await expect(list.getByRole('row', { name: /SEMC index/ })).toContainText(
    "SEMC is a security's code: an index takes another",
  )
  // A click opens the row in full (ROADMAP step 103); Fix row from there.
  await list.getByRole('row', { name: /SEMC index/ }).click()
  await page.getByRole('dialog', { name: 'Row 2' }).getByRole('button', { name: 'Fix row' }).click()
  const fix = page.getByRole('dialog', { name: 'Fix row 2' })
  await fix.getByRole('textbox', { name: 'Code', exact: true }).fill('E2E-SEMC')
  await fix.getByRole('button', { name: 'Save and check' }).click()
  await expect(fix).toBeHidden()
  await expect(list.getByRole('button', { name: 'Publish 2 rows' })).toBeEnabled()
  await list.getByRole('button', { name: 'Publish 2 rows' }).click()
  await expect(list.getByText(/^Published .* 2 rows\.$/)).toBeVisible()

  // Its members are SAFACAM and SOCAPALM: CMarkets works it out from their prices, from 1,000.
  await asAnalyst(page)
  await page.goto('/mkt')
  const indices = panel(page, 'Indices')
  await expect(indices.getByRole('row', { name: /E2E Cameroon Agribusiness/ })).toBeVisible({
    timeout: 20_000,
  })
  await indices.getByRole('row', { name: /E2E Cameroon Agribusiness/ }).dblclick()
  await expect(page).toHaveURL(/\/indices\/E2E-IDX\/des$/)
  await expect(page.getByRole('heading', { level: 1, name: 'E2E-IDX' })).toBeVisible()
  await expect(panel(page, 'Values of recent sessions').getByRole('row').nth(1)).toBeVisible()
  // Its members are its filter's, weighted by their capitalisation.
  const constituents = panel(page, 'Constituents')
  await expect(constituents.getByRole('row', { name: /SAFACAM/ })).toBeVisible()
  await expect(constituents.getByRole('row', { name: /SOCAPALM/ })).toBeVisible()
  await expect(panel(page, 'Performance and risk')).toContainText('1-year volatility')

  await asDataAdmin(page)
  await rollBack(page, 'index-list', 'indices_e2e.csv')
  await asAnalyst(page)
  await page.goto('/mkt')
  await expect(panel(page, 'Indices').getByRole('row', { name: /BVMAC Equities/ })).toBeVisible()
  await expect(panel(page, 'Indices').getByRole('row', { name: /E2E Cameroon/ })).toHaveCount(0)
})

test('a day the session calendar closes takes no price until the rollback', async ({ page }) => {
  test.setTimeout(90_000)
  await asDataAdmin(page)
  // Two weeks before the session, a weekday the demo traded.
  await page.goto('/imp?import=new')
  const session = await panel(page, 'New upload')
    .getByRole('textbox', { name: 'Session' })
    .inputValue()
  const [day, month, year] = session.split('/').map(Number)
  const closed = new Date(Date.UTC(year, month - 1, day - 14))
  // A weekday, and none of the fixed public holidays the reference data closes.
  const holidays = ['01-01', '02-11', '05-01', '05-20', '08-15', '12-25']
  while (
    [0, 6].includes(closed.getUTCDay()) ||
    holidays.includes(closed.toISOString().slice(5, 10))
  )
    closed.setUTCDate(closed.getUTCDate() - 1)
  const iso = closed.toISOString().slice(0, 10)

  const calendar = await upload(page, 'session-calendar', 'calendrier_e2e.csv', [
    'date;status;opens;closes;reason',
    `${iso};fermé;;;E2E closure`,
  ])
  await expect(calendar.getByRole('button', { name: /^Changed/ })).toContainText('1')
  await calendar.getByRole('button', { name: 'Publish 1 row' }).click()
  await expect(calendar.getByText(/^Published .* 1 row\.$/)).toBeVisible()

  const prices = await upload(page, 'history', 'historique_ferie_e2e.csv', [
    'date;code;open;high;low;close;volume;value',
    `${iso};SEMC;52000;52000;52000;52000;1;52000`,
  ])
  await expect(prices.getByRole('row', { name: /SEMC/ })).toContainText('no session that day')
  await discard(page, prices)

  await rollBack(page, 'session-calendar', 'calendrier_e2e.csv')
  const again = await upload(page, 'history', 'historique_ferie_e2e_2.csv', [
    'date;code;open;high;low;close;volume;value',
    `${iso};SEMC;52000;52000;52000;52000;1;52000`,
  ])
  await expect(again.getByRole('row', { name: /SEMC/ })).not.toContainText('no session that day')
  await discard(page, again)
})
