import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

// The Securities file lists a share on IMP (ROADMAP step 101, decision 117): the day's prices then
// know its code, and the rollback takes it off the lists. The session is chosen on the calendar
// of DateInput.

const axeSource = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

async function asDataAdmin(page: Page) {
  await page.goto('/cfg')
  await page.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: 'Data admin', exact: true }).click()
  await expect(page.getByRole('button', { name: /data admin/i })).toBeVisible()
}

/** A file of the form's type for its session, as CSV. */
async function upload(page: Page, name: string, lines: string[]) {
  const form = panel(page, 'New upload')
  await form.locator('input[type=file]').setInputFiles({
    name,
    mimeType: 'text/csv',
    buffer: Buffer.from(lines.join('\r\n')),
  })
  await form.getByRole('button', { name: 'Upload and check' }).click()
  return panel(page, `Current upload: ${name}`)
}

test('a share listed by the Securities file takes its prices, and leaves on rollback', async ({
  page,
}) => {
  // Two uploads, a rollback, then the upload discarded: four steps on IMP and HIST.
  test.setTimeout(90_000)
  await asDataAdmin(page)
  await page.goto('/imp?import=new')
  const form = panel(page, 'New upload')
  await form.getByRole('combobox', { name: 'File type' }).selectOption('securities')
  const sessionField = form.getByRole('textbox', { name: 'Session' })
  await expect(sessionField).toHaveValue(/^\d{2}\/\d{2}\/\d{4}$/)
  const session = await sessionField.inputValue()
  const [day, month, year] = session.split('/')
  const date = `${year}-${month}-${day}`

  // The calendar opens on the session; a week on and back from the keyboard, Enter keeps it.
  const opener = form.getByRole('button', { name: 'Choose a date' })
  await opener.click()
  const calendar = page.getByRole('dialog', { name: 'Choose a date' })
  await expect(calendar.getByRole('gridcell', { selected: true })).toHaveText(String(Number(day)))
  await page.addScriptTag({ path: axeSource })
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const result = await axe.run('[role=dialog]', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return result.violations.map((violation) => violation.id)
  })
  expect(violations).toEqual([])
  const focusedDay = calendar.locator('button:focus')
  await expect(focusedDay).toHaveText(String(Number(day)))
  await page.keyboard.press('ArrowDown')
  await expect(focusedDay).not.toHaveText(String(Number(day)))
  await page.keyboard.press('ArrowUp')
  await expect(focusedDay).toHaveText(String(Number(day)))
  await page.keyboard.press('Enter')
  await expect(calendar).toBeHidden()
  await expect(sessionField).toHaveValue(session)
  await expect(opener).toBeFocused()

  const securities = await upload(page, 'titres_e2e.csv', [
    'code;isin;name;type;sector;country;shares;currency',
    'E2E-SHARE;CM0000099991;E2E Share SA;equity;Réassurance;Cameroun;1000000;XAF',
  ])
  const share = securities.getByRole('row', { name: /E2E-SHARE/ })
  const publish = securities.getByRole('button', { name: 'Publish 1 row' })
  await expect(publish).toBeVisible()
  // A click shows the row in full, each value the table cuts whole (ROADMAP step 103).
  await share.click()
  const details = page.getByRole('dialog', { name: 'Row 1' })
  await expect(details).toContainText('line 2 of the file')
  await expect(details.getByRole('definition')).toContainText([
    'E2E-SHARE',
    'CM0000099991',
    'E2E Share SA',
  ])
  await expect(details).toContainText('1,000,000')
  const rowViolations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const result = await axe.run('dialog[open]', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return result.violations.map((violation) => violation.id)
  })
  expect(rowViolations).toEqual([])
  // The sector is new on a fresh database: an alert to tick before publishing, from the dialog.
  if (/New sector/.test(await share.innerText())) {
    await expect(details).toContainText('New sector “Réassurance”: added on publication')
    await expect(details).toContainText(
      "Check the sector against the issuer's records, fix the row if needed, then tick “Alert checked”.",
    )
    await details.getByText('Alert checked', { exact: true }).click()
    await expect(details.getByRole('checkbox', { name: 'Alert checked' })).toBeChecked()
  }
  // Escape closes it, the focus back on the table.
  await page.keyboard.press('Escape')
  await expect(details).toBeHidden()
  await expect(
    securities.locator('div[tabindex="0"]', { has: page.locator('table') }),
  ).toBeFocused()
  await publish.click()
  await expect(securities.getByText(/^Published .* 1 row\.$/)).toBeVisible()

  // The price history of the new share: its code is known.
  await page.goto('/imp?import=new')
  await form.getByRole('combobox', { name: 'File type' }).selectOption('history')
  const prices = await upload(page, 'historique_e2e.csv', [
    'date;code;open;high;low;close;volume;value',
    `${date};E2E-SHARE;10000;10000;10000;10000;10;100000`,
  ])
  await expect(prices.getByRole('button', { name: /^Errors/ })).toContainText('0')
  await expect(prices.getByRole('button', { name: 'Publish 1 row' })).toBeEnabled()
  await prices.getByRole('button', { name: 'Discard' }).click()
  await page
    .getByRole('dialog', { name: 'Discard the upload' })
    .getByRole('button', {
      name: 'Discard',
    })
    .click()
  await expect(prices.getByText('Discarded: nothing of this file was published.')).toBeVisible()

  // Rolled back from the history, then discarded: the demo as seeded, the share off the lists.
  await page.goto('/data/history')
  const history = panel(page, 'Upload history')
  await history.getByRole('combobox', { name: 'File type' }).selectOption('securities')
  const row = history.getByRole('row', { name: /titres_e2e\.csv/ }).first()
  await row.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Roll back…' }).click()
  const rollBack = page.getByRole('dialog', { name: 'Roll back the publication' })
  await rollBack
    .getByRole('textbox', { name: 'Reason' })
    .fill('The flow leaves the demo as seeded.')
  await rollBack.getByRole('button', { name: 'Roll back' }).click()
  await expect(row).toContainText('Rolled back')
  await row.click()
  const rolledBack = panel(page, 'Current upload: titres_e2e.csv')
  await rolledBack.getByRole('button', { name: 'Discard' }).click()
  await page
    .getByRole('dialog', { name: 'Discard the upload' })
    .getByRole('button', {
      name: 'Discard',
    })
    .click()
  await expect(rolledBack.getByText('Discarded: nothing of this file was published.')).toBeVisible()

  await page.goto('/imp?import=new')
  await form.getByRole('combobox', { name: 'File type' }).selectOption('history')
  const again = await upload(page, 'historique_e2e_2.csv', [
    'date;code;open;high;low;close;volume;value',
    `${date};E2E-SHARE;10000;10000;10000;10000;10;100000`,
  ])
  await expect(again.getByRole('row', { name: /E2E-SHARE/ })).toContainText(
    'Unknown security E2E-SHARE',
  )
  await again.getByRole('button', { name: 'Discard' }).click()
  await page
    .getByRole('dialog', { name: 'Discard the upload' })
    .getByRole('button', {
      name: 'Discard',
    })
    .click()
  await expect(again.getByText('Discarded: nothing of this file was published.')).toBeVisible()
})
