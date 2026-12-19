import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

// ADMCFG's backups (ROADMAP steps 109 and 111, decisions 124 and 126): the Admin backs up a part
// of the data, the dialog giving each part's size and time and the total; the backup downloads by
// itself and leaves the server (here the confirmation fails, so it waits there and is deleted);
// the file downloaded is chosen again to restore it, after a backup of what it replaces, which
// downloads too. axe finds nothing in either dialog, in English and French.

const axeSource = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

/** The prototype's account switch reloads the app: wait for the Admin's badge in the top bar. */
async function asAdmin(page: Page) {
  await page.goto('/cfg')
  const topBar = page.getByRole('banner')
  await topBar.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: 'Admin', exact: true }).click()
  await expect(topBar.getByRole('button', { name: /^admin$/i })).toBeVisible()
}

/** The profile's language, from the user menu (what a reload keeps). */
async function language(page: Page, name: 'English' | 'Français') {
  await page
    .getByRole('banner')
    .getByRole('button', { name: /^admin$/i })
    .click()
  await page.getByRole('menuitemradio', { name }).click()
}

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axeSource })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const result = await axe.run('dialog[open]', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return result.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`)
  })
}

test('the Admin backs up the settings with an estimate, gets the file and restores it from this computer', async ({
  page,
}) => {
  test.setTimeout(180_000)
  // A note of this run: the flows share the API's database and its backups.
  const note = `e2e ${Date.now()}`
  await asAdmin(page)
  await page.goto('/admin/settings')
  const backups = panel(page, 'Backups')
  await backups.scrollIntoViewIfNeeded()

  // The dialog: every part ticked, each with what it holds, its size and time; the total.
  await backups.getByRole('button', { name: 'Back up data' }).click()
  const dialog = page.getByRole('dialog', { name: 'Back up data' })
  const parts = dialog.getByRole('group', { name: 'Parts to back up' })
  await expect(parts.getByRole('checkbox', { name: 'Every part (14)' })).toBeChecked()
  await expect(parts.getByRole('checkbox', { name: 'Prices and market data' })).toBeChecked()
  await expect(parts.getByRole('listitem')).toHaveCount(14)
  await expect(parts.getByRole('listitem').first()).toContainText(/rows in 4 tables/)
  await expect(parts.getByRole('listitem').first()).toContainText(/about \d+ (second|minute)/)
  await expect(dialog.getByRole('status')).toContainText(
    /Estimate: a file of about .+, made in about/,
  )
  expect(await axeViolations(page)).toEqual([])

  // Only the platform's settings, with a note.
  await parts.getByRole('checkbox', { name: 'Every part (14)' }).uncheck({ force: true })
  await expect(dialog.getByRole('status')).toContainText('Choose at least one part.')
  await expect(dialog.getByRole('button', { name: 'Back up', exact: true })).toBeDisabled()
  await parts.getByRole('checkbox', { name: 'Platform settings' }).check({ force: true })
  await dialog.getByRole('textbox', { name: 'Note' }).fill(note)

  // Ready, it downloads by itself; the server's copy stays when the browser cannot say it has it.
  await page.route('**/api/v1/admin/backups/*/downloaded', (route) => route.abort())
  const download = page.waitForEvent('download', { timeout: 90_000 })
  await dialog.getByRole('button', { name: 'Back up', exact: true }).click()
  await expect(page.getByText('The backup has started on the server.')).toBeVisible()
  const archive = await download
  const fileName = archive.suggestedFilename()
  expect(fileName).toMatch(/^cmarkets-backup-\d{4}-\d{2}-\d{2}-\d{4}\.zip$/)
  const saved = test.info().outputPath(fileName)
  await archive.saveAs(saved)
  await expect(
    page.getByText(new RegExp(`^The download of ${fileName.replace('.', '\\.')} failed`)),
  ).toBeVisible()
  await page.unroute('**/api/v1/admin/backups/*/downloaded')
  const row = backups.getByRole('row', { name: new RegExp(note) })
  await expect(row.getByText('Ready')).toBeVisible()
  await expect(row).toContainText('Platform settings')
  await expect(row).toContainText(/On the server until .+, then deleted/)

  // Deleted from the server, after a confirmation; the row stays, saying so.
  await row.getByRole('button', { name: `Delete ${fileName}` }).click()
  const confirm = page.getByRole('dialog', { name: 'Delete this backup?' })
  await expect(confirm).toContainText(fileName)
  await confirm.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('Backup deleted.')).toBeVisible()
  await expect(row.getByText('Deleted from the server')).toBeVisible()
  await expect(row.getByRole('button', { name: `Download ${fileName}` })).toBeDisabled()

  // The restore: the file chosen on this computer, its part, the backup made first, a box to tick.
  await backups.getByRole('button', { name: 'Restore data' }).click()
  const restore = page.getByRole('dialog', { name: 'Restore data' })
  await expect(
    restore.getByRole('button', { name: 'Choose a backup file on this computer' }),
  ).toBeVisible()
  await restore.locator('input[type="file"]').setInputFiles(saved)
  await expect(restore.getByText(`${fileName} is read: choose the parts to restore.`)).toBeVisible({
    timeout: 30_000,
  })
  const restored = restore.getByRole('group', { name: 'Parts to restore' })
  await expect(restored.getByRole('listitem')).toHaveCount(1)
  await expect(restored.getByRole('checkbox', { name: 'Platform settings' })).toBeChecked()
  await expect(
    restore.getByRole('checkbox', { name: /^Back up what these parts hold now first/ }),
  ).toBeChecked()
  await expect(restore.getByRole('button', { name: 'Restore', exact: true })).toBeDisabled()
  expect(await axeViolations(page)).toEqual([])
  await restore.getByRole('checkbox', { name: /^I understand/ }).check({ force: true })
  const safety = page.waitForEvent('download', { timeout: 90_000 })
  await restore.getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(page.getByText('The restore has started on the server.')).toBeVisible()
  await expect(
    backups.getByText(
      new RegExp(`Last restore, .*: ${fileName.replace('.', '\\.')} \\(Platform settings\\)`),
    ),
  ).toBeVisible({ timeout: 60_000 })

  // The backup made before it downloads by itself, then leaves the server; so does the file restored.
  expect((await safety).suggestedFilename()).toMatch(/-before-restore\.zip$/)
  await expect(backups.getByRole('row', { name: /Made before a restore/ }).first()).toContainText(
    'Downloaded, deleted from the server',
  )
  await expect(backups.getByRole('row', { name: /Uploaded/ }).first()).toContainText(
    'Restored, deleted from the server',
  )

  // In French, both dialogs pass axe too; the profile goes back to English for the other flows.
  await language(page, 'Français')
  try {
    const sauvegardes = panel(page, 'Sauvegardes')
    await sauvegardes.getByRole('button', { name: 'Sauvegarder les données' }).click()
    const dialogue = page.getByRole('dialog', { name: 'Sauvegarder les données' })
    await expect(dialogue.getByRole('checkbox', { name: 'Toutes les parties (14)' })).toBeChecked()
    await expect(dialogue.getByRole('status')).toContainText(/Estimation : un fichier d'environ/)
    expect(await axeViolations(page)).toEqual([])
    await page.keyboard.press('Escape')
    await sauvegardes.getByRole('button', { name: 'Restaurer des données' }).click()
    await expect(page.getByRole('dialog', { name: 'Restaurer des données' })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])
    await page.keyboard.press('Escape')
  } finally {
    await language(page, 'English')
  }
})
