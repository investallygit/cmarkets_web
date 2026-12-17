import { expect, test, type Page } from '@playwright/test'

// Back-office of the Data admin, step 8 (ROADMAP.md): IMP with DATA, HIST and EODH, then CORR and
// NEWS.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

/** The prototype's account switch reloads the app: wait for the new account's badge. */
async function switchAccount(page: Page, from: RegExp, account: string, badge: RegExp) {
  await page.getByRole('button', { name: from }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(page.getByRole('button', { name: badge })).toBeVisible()
}

async function asDataAdmin(page: Page) {
  await page.goto('/cfg')
  await switchAccount(page, /analyst/i, 'Data admin', /data admin/i)
}

/** A row of the current upload opened in full by a click (ROADMAP step 103). */
const rowDialog = (page: Page) => page.getByRole('dialog', { name: /^Row \d+$/ })

/** Ticks "Alert checked" on every alert of the upload: a change above its threshold here. */
async function checkAlerts(page: Page) {
  const upload = panel(page, /^Current upload:/)
  const alerts = upload.getByRole('row', { name: /vs previous|No volume/ })
  for (let index = 0; index < (await alerts.count()); index++) {
    await alerts.nth(index).click()
    const row = rowDialog(page)
    await row.getByText('Alert checked', { exact: true }).click()
    await expect(row.getByRole('checkbox', { name: 'Alert checked' })).toBeChecked()
    await page.keyboard.press('Escape')
    await expect(row).toBeHidden()
  }
}

test('the BEAC auctions of the session are checked, published and reach the terminals', async ({
  page,
}) => {
  await asDataAdmin(page)
  await page.goto('/imp')
  const upload = panel(page, /^Current upload: adjudications_beac_/)
  await expect(upload.getByRole('button', { name: /^Alerts/ })).toContainText('1')
  // The alert row of the mockup is selected, and Publish waits for its tick.
  await expect(upload).toContainText(
    'Row 3 selected: check the rate against the BEAC release, fix it if needed, then tick “Alert checked”.',
  )
  await expect(upload.getByRole('row', { name: /Gabon/ })).toContainText(
    'Rate +1.40 pt vs previous (threshold 1.00)',
  )
  const publish = upload.getByRole('button', { name: 'Publish 6 rows' })
  await expect(publish).toBeDisabled()
  await upload.getByText('Alert checked', { exact: true }).click()
  await expect(publish).toBeEnabled()
  await publish.click()
  await expect(upload.getByText(/^Published .* 6 rows\.$/)).toBeVisible()
  await expect(panel(page, 'Session coverage')).toContainText('Auction results1 file published')

  // The terminals get the new auctions.
  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
  await page.goto('/ycrv')
  const auctions = panel(page, 'Latest government securities auctions (BEAC)')
  await auctions.getByRole('combobox', { name: 'Country' }).selectOption('GA')
  await expect(auctions.getByRole('row', { name: /7\.45%/ })).toBeVisible()

  // Rolled back, as the demo seeded it: its BTAs created in the master leave BS (ROADMAP step 64).
  await switchAccount(page, /analyst/i, 'Data admin', /data admin/i)
  await page.goto('/data/history')
  const history = panel(page, 'Upload history')
  await history.getByRole('combobox', { name: 'File type' }).selectOption('auctions')
  const row = history.getByRole('row', { name: /adjudications_beac_/ }).first()
  await row.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Roll back…' }).click()
  const rollBack = page.getByRole('dialog', { name: 'Roll back the publication' })
  await rollBack
    .getByRole('textbox', { name: 'Reason' })
    .fill('The flow leaves the demo as seeded.')
  await rollBack.getByRole('button', { name: 'Roll back' }).click()
  await expect(row).toContainText('Rolled back')
  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
})

test('the CEMAC sovereign yields replace a point once confirmed, reach YCRV and roll back', async ({
  page,
}) => {
  // An upload, YCRV, then a rollback: three screens and two accounts.
  test.setTimeout(60_000)
  await asDataAdmin(page)
  await page.goto('/imp')
  const coverage = panel(page, 'Session coverage')
  await expect(coverage).toContainText('CEMAC sovereign yields')
  const uploadYields = async (name: string, rows: (date: string) => string[]) => {
    await page.goto('/imp?import=new')
    const form = panel(page, 'New upload')
    await form.getByRole('combobox', { name: 'File type' }).selectOption('cemac-sov-yields')
    const sessionField = form.getByRole('textbox', { name: 'Session' })
    await expect(sessionField).toHaveValue(/^\d{2}\/\d{2}\/\d{4}$/)
    const [day, month, year] = (await sessionField.inputValue()).split('/')
    const csv = [
      'date;country;tenor;yield;point_type;reference_security;source;comment',
      ...rows(`${year}-${month}-${day}`),
    ].join('\r\n')
    await form.locator('input[type=file]').setInputFiles({
      name,
      mimeType: 'text/csv',
      buffer: Buffer.from(csv),
    })
    await form.getByRole('button', { name: 'Upload and check' }).click()
  }
  // The session's point first, 6.90%, whatever the hour: the demo publishes the session's weekly
  // file at 17:30 only, and its point may already stand (an alert to tick then).
  await uploadYields('taux_souverains_hebdo_e2e.csv', (date) => [
    `${date};CMR;7Y;6.9;MODEL;;CMARKET;Weekly file`,
  ])
  const weekly = panel(page, 'Current upload: taux_souverains_hebdo_e2e.csv')
  const publishWeekly = weekly.getByRole('button', { name: /^Publish 1 row/ })
  // Its checks done: the button shows.
  await expect(publishWeekly).toBeVisible()
  const point = weekly.getByRole('row', { name: /Cameroon 7Y/ })
  if (/Replaces the stored yield/.test(await point.innerText())) {
    await point.click()
    await rowDialog(page).getByText('Alert checked', { exact: true }).click()
    await expect(rowDialog(page).getByRole('checkbox', { name: 'Alert checked' })).toBeChecked()
    await page.keyboard.press('Escape')
  }
  await publishWeekly.click()
  await expect(weekly.getByText(/^Published .* 1 row\.$/)).toBeVisible()
  // Traded on the BVMAC at 7.10%. No auction stands at 7 years, which would come first on the
  // curve (the auctions flow adds a 3-year OTA).
  await uploadYields('taux_souverains_e2e.csv', (date) => [
    `${date};CMR;7Y;7.1;SECONDARY;CM0000035002;CRCT;BVMAC trade`,
    `${date};NGA;5Y;17.9;MODEL;;CMARKET;`,
  ])

  const upload = panel(page, 'Current upload: taux_souverains_e2e.csv')
  await expect(upload.getByRole('row', { name: /NGA/ })).toContainText('Unknown country NGA')
  const replaced = upload.getByRole('row', { name: /Replaces the stored yield/ })
  await expect(replaced).toContainText('Replaces the stored yield of 6.90%')
  // The error row was the CAR's 7 years, whose series has had no point for 17 weeks: a new one.
  // A click shows the row in full, its check whole; Fix row from there.
  await upload.getByRole('row', { name: /NGA/ }).click()
  await expect(rowDialog(page)).toContainText('Error · line 3 of the file')
  await expect(rowDialog(page)).toContainText('Unknown country NGA')
  await rowDialog(page).getByRole('button', { name: 'Fix row' }).click()
  const dialog = page.getByRole('dialog', { name: /^Fix row/ })
  await dialog.getByRole('textbox', { name: 'Country', exact: true }).fill('CAF')
  await dialog.getByRole('textbox', { name: 'Tenor', exact: true }).fill('7Y')
  await dialog.getByRole('textbox', { name: 'Yield', exact: true }).fill('8.75')
  await dialog.getByRole('button', { name: 'Save and check' }).click()
  await expect(dialog).toBeHidden()
  await expect(upload.getByRole('row', { name: /CAR 7Y/ })).not.toContainText('Replaces')
  // The replaced point waits for its tick.
  await replaced.click()
  await expect(upload).toContainText(
    'Row 1 selected: check the yield against the source named in the row, fix it if needed, then tick “Alert checked”.',
  )
  const publish = upload.getByRole('button', { name: 'Publish 2 rows' })
  await expect(publish).toBeDisabled()
  await expect(rowDialog(page)).toContainText(/Replaces the stored yield of 6\.90%/)
  await rowDialog(page).getByText('Alert checked', { exact: true }).click()
  await expect(rowDialog(page)).toContainText('Alert checked · line 2 of the file')
  await page.keyboard.press('Escape')
  await expect(publish).toBeEnabled()
  await publish.click()
  await expect(upload.getByText(/^Published .* 2 rows\.$/)).toBeVisible()
  await expect(panel(page, 'Session coverage')).toContainText(
    /CEMAC sovereign yields\d+ files? published/,
  )

  // YCRV's tooltip says what gave the point: the trade, its security and its source.
  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
  await page.goto('/ycrv')
  const curves = panel(page, 'CEMAC sovereign yield curves')
  const tick = curves.locator('.recharts-cartesian-axis-tick-value', { hasText: /^7Y$/ })
  const box = await tick.boundingBox()
  if (!box) throw new Error('No 7Y tick on the curves.')
  await page.mouse.move(box.x + box.width / 2, box.y - 60)
  await expect(curves.locator('.recharts-tooltip-wrapper')).toContainText(
    /Cameroon\s*7\.10%\s*Secondary market · CRCT · CM0000035002/,
  )

  // Taken back from the history: the weekly file's point returns.
  await switchAccount(page, /analyst/i, 'Data admin', /data admin/i)
  await page.goto('/data/history')
  const history = panel(page, 'Upload history')
  await history.getByRole('combobox', { name: 'File type' }).selectOption('cemac-sov-yields')
  const row = history.getByRole('row', { name: /taux_souverains_e2e\.csv/ })
  await row.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Roll back…' }).click()
  const rollBack = page.getByRole('dialog', { name: 'Roll back the publication' })
  await rollBack.getByRole('textbox', { name: 'Reason' }).fill('Trade of the wrong session.')
  await rollBack.getByRole('button', { name: 'Roll back' }).click()
  await expect(rollBack).toBeHidden()
  await expect(row).toContainText('Rolled back')
})

test('a daily prices file in error is fixed row by row, then published', async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/imp?import=new')
  const form = panel(page, 'New upload')
  // The session comes with the coverage: read it once there, not while the field is still empty.
  const sessionField = form.getByRole('textbox', { name: 'Session' })
  await expect(sessionField).toHaveValue(/^\d{2}\/\d{2}\/\d{4}$/)
  const session = await sessionField.inputValue()
  const [day, month, year] = session.split('/')
  const date = `${year}-${month}-${day}`
  const csv = [
    'date;code;open;high;low;close;volume;value',
    `${date};SEMC;52000;52800;51900;52500;96;5040000`,
    `${date};XYZ;1000;1000;1000;1000;10;10000`,
    `${date};SEMC;52000;52800;51900;52500;96;5040000`,
    `${date};SIAT;18500;25000;18500;25000;120;3000000`,
  ].join('\r\n')
  await form.locator('input[type=file]').setInputFiles({
    name: 'cours_e2e.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv),
  })
  await form.getByRole('button', { name: 'Upload and check' }).click()

  const upload = panel(page, 'Current upload: cours_e2e.csv')
  await expect(upload.getByRole('button', { name: /^Errors/ })).toContainText('2')
  await expect(upload.getByRole('row', { name: /XYZ/ })).toContainText('Unknown security XYZ')
  await expect(upload.getByRole('row', { name: /Same data as row 1/ })).toBeVisible()
  await expect(upload.getByRole('row', { name: /SIAT/ })).toContainText(/Close \+3\d\.\d\d%/)
  await expect(upload.getByRole('button', { name: 'Publish 4 rows' })).toBeDisabled()

  // The unknown security was SOCAPALM, the duplicate BANGE.
  for (const [code, values] of [
    ['XYZ', ['SOCAPALM', '41200', '41300', '41100', '41200']],
    ['Same data as row 1', ['BANGE', '26200', '26800', '26100', '26750']],
  ] as const) {
    await upload.getByRole('row', { name: new RegExp(code) }).click()
    await rowDialog(page).getByRole('button', { name: 'Fix row' }).click()
    const dialog = page.getByRole('dialog', { name: /^Fix row/ })
    for (const [index, field] of ['Code', 'Open', 'High', 'Low', 'Close'].entries()) {
      await dialog.getByRole('textbox', { name: field, exact: true }).fill(values[index])
    }
    await dialog.getByRole('button', { name: 'Save and check' }).click()
    await expect(dialog).toBeHidden()
  }
  await expect(upload.getByRole('button', { name: /^Errors/ })).toContainText('0')
  await checkAlerts(page)
  await upload.getByRole('button', { name: 'Publish 4 rows' }).click()
  await expect(upload.getByText(/^Published .* 4 rows\.$/)).toBeVisible()
  await expect(
    panel(page, 'Upload history').getByRole('row', { name: /cours_e2e\.csv/ }),
  ).toContainText('Published')
})

test('a publication is rolled back from the history, with a reason', async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/data/history')
  const history = panel(page, 'Upload history')
  await history.getByRole('combobox', { name: 'File type' }).selectOption('indices')
  const latest = history.getByRole('row', { name: /indices_\d{8}\.csv/ }).first()
  await latest.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Roll back…' }).click()
  const dialog = page.getByRole('dialog', { name: 'Roll back the publication' })
  await dialog.getByRole('textbox', { name: 'Reason' }).fill('BVMAC-A of the wrong session.')
  await dialog.getByRole('button', { name: 'Roll back' }).click()
  await expect(dialog).toBeHidden()
  await expect(latest).toContainText('Rolled back')

  // The upload opens on IMP, back in its preview with the reason.
  await latest.click()
  await expect(page).toHaveURL(/\/imp\?import=/)
  await expect(panel(page, /^Current upload: indices_/)).toContainText(
    'BVMAC-A of the wrong session.',
  )
})

test('DATA shows any session, HIST filters, EODH follows the connector', async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/data/session')
  const coverage = panel(page, 'Session coverage')
  await expect(coverage).toContainText('BVMAC daily prices')
  const templates = panel(page, 'File templates')
  await expect(templates).toContainText('date ; code ; open ; high ; low ; close ; volume')
  const download = page.waitForEvent('download')
  await templates.getByRole('button', { name: 'BVMAC daily prices template, CSV' }).click()
  expect((await download).suggestedFilename()).toBe('cmarkets_template_daily_prices.csv')

  await page.getByRole('link', { name: /EODH/ }).click()
  await expect(panel(page, 'EODHD connector')).toContainText('Daily quota used')
  const loads = panel(page, 'Bulk loads')
  await loads.getByRole('combobox', { name: 'Load' }).selectOption('fundamentals')
  await expect(loads.getByRole('row').nth(1)).toContainText('Fundamentals (bulk)')
})

test('CORR corrects a stored session with a reason, kept in the log', async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/data/corrections?security=SEMC')
  const sessions = panel(page, 'Stored sessions')
  // The session before the latest one.
  const previous = sessions.getByRole('row').nth(2)
  const date = (await previous.getByRole('cell').first().textContent()) ?? ''
  await previous.click()
  const correction = panel(page, 'Price correction')
  await expect(correction.getByRole('textbox', { name: 'Session' })).toHaveValue(date)
  await expect(correction).toContainText('Stored from:')
  const close = correction.getByRole('textbox', { name: 'Close', exact: true })
  const high = correction.getByRole('textbox', { name: 'High', exact: true })
  const stored = { high: await high.inputValue(), close: await close.inputValue() }
  await high.fill('99000')
  await close.fill('99000')
  await correction.getByRole('button', { name: 'Correct the session' }).click()
  await expect(correction).toContainText('Say why the session is corrected.')
  await correction.getByRole('textbox', { name: 'Reason' }).fill('Close of the BVMAC bulletin.')
  await correction.getByRole('button', { name: 'Correct the session' }).click()
  await expect(page.getByText(/SEMC, session of .*: corrected\./)).toBeVisible()
  await expect(sessions.getByRole('row').nth(2)).toContainText(/99,000.*Corrected/)
  await expect(panel(page, 'Corrections log').getByRole('row').nth(1)).toContainText(
    'Close of the BVMAC bulletin.',
  )

  // Corrected back: BVMAC-A's contributions are read from this close (index-profile.spec.ts).
  await sessions.getByRole('row').nth(2).click()
  await expect(close).toHaveValue(/99.?000/)
  await high.fill(stored.high)
  await close.fill(stored.close)
  await correction.getByRole('textbox', { name: 'Reason' }).fill('The bulletin was misread.')
  await correction.getByRole('button', { name: 'Correct the session' }).click()
  await expect(panel(page, 'Corrections log').getByRole('row').nth(1)).toContainText(
    'The bulletin was misread.',
  )
  await expect(sessions.getByRole('row').nth(2)).not.toContainText('99,000')
})

test("CORR writes a security's French description, which EQS shows", async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/data/corrections?security=SCG-RE')
  const editor = panel(page, 'SCG-RE — Description')
  const french = editor.getByRole('textbox', { name: 'French', exact: true })
  // The demo's: English only, which EQS shows in French too, marked.
  await expect(french).toHaveValue('')
  await expect(editor).toContainText('empty: DES and EQS show the English text, marked')
  await expect(editor.getByRole('textbox', { name: 'English', exact: true })).toHaveValue(
    /reinsures insurance companies/,
  )
  await french.fill(
    "La SCG-Ré réassure les compagnies d'assurances du Gabon et d'ailleurs en Afrique.",
  )
  await editor
    .getByRole('textbox', { name: 'Source of the French text' })
    .fill('Rapport annuel 2025')
  await editor.getByRole('button', { name: 'Save the description' }).click()
  await expect(page.getByText('SCG-RE: description saved.')).toBeVisible()
  // Each language's latest version, with who wrote it (ROADMAP decision 40).
  await expect(editor.getByText(/^\d+ \/ 1,500 characters · version \d+, written by /)).toHaveCount(
    2,
  )

  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
  await page.goto('/eqs')
  await panel(page, /^Results/)
    .getByRole('row', { name: /SCG-RE/ })
    .click()
  const description = panel(page, 'SCG-RE — Description')
  await description.getByRole('tab', { name: 'FR' }).click()
  await expect(description).toContainText('La SCG-Ré réassure les compagnies')
  await expect(description).toContainText('Source: Rapport annuel 2025 · written by CMarkets')

  // Back to the demo's: a version that removes the French, the earlier ones listed; EQS shows the
  // English again.
  await switchAccount(page, /analyst/i, 'Data admin', /data admin/i)
  await page.goto('/data/corrections?security=SCG-RE')
  await panel(page, 'SCG-RE — Description')
    .getByRole('textbox', { name: 'French', exact: true })
    .fill('')
  await panel(page, 'SCG-RE — Description')
    .getByRole('button', { name: 'Save the description' })
    .click()
  await expect(page.getByText('SCG-RE: description saved.')).toBeVisible()
})

test('NEWS publishes the news of an issuer, which the terminals show', async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/data/content')
  const editor = panel(page, 'New news item')
  // A FLASH has its text only: no body.
  await editor.getByRole('radio', { name: 'Flash' }).check({ force: true })
  await expect(editor.getByRole('textbox', { name: 'Text of the FLASH' })).toBeVisible()
  await expect(editor.getByRole('textbox', { name: 'Body' })).toHaveCount(0)
  await editor.getByRole('radio', { name: 'Article' }).check({ force: true })
  await editor.getByRole('textbox', { name: 'Headline' }).fill('Interim dividend announced')
  await editor.getByRole('textbox', { name: 'Subject' }).fill('semc')
  await editor.getByRole('checkbox', { name: 'Cameroon' }).check({ force: true })
  await editor.getByRole('combobox', { name: 'Add a security' }).fill('SEMC')
  await page.getByRole('option', { name: /SEMC/ }).first().click()
  await editor
    .getByRole('textbox', { name: 'Standfirst' })
    .fill('The board declares an interim dividend.')
  await editor.getByRole('textbox', { name: 'Body' }).fill('Payment on 15 December.')
  await editor.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Published: the terminals show it now.')).toBeVisible()
  await expect(panel(page, 'Edit the news item')).toBeVisible()
  await expect(panel(page, 'Published').getByRole('row').nth(1)).toContainText(
    /ARTICLE.*SEMC.*Interim dividend announced.*Issuers.*CM/,
  )

  await switchAccount(page, /data admin/i, 'Analyst', /analyst/i)
  await page.goto('/n')
  const item = panel(page, 'News')
    .getByRole('listitem')
    .filter({ hasText: 'Interim dividend announced' })
  // The Data admin's channel: CMARKET.
  await expect(item).toContainText(/ARTICLE\s*CMARKET\s*SEMC/)
  await item.getByRole('link', { name: /Interim dividend announced/ }).click()
  await expect(panel(page, 'Article')).toContainText('Payment on 15 December.')
})
