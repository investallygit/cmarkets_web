import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

// ADMCFG's backups (ROADMAP step 109, decision 124): the Admin backs up a part of the data, the
// dialog giving each part's size and time and the total; restores it after a backup of what it
// replaces; downloads it; deletes it. axe finds nothing in either dialog, in English and French.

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

test('the Admin backs up the settings with an estimate, restores them, downloads and deletes the backup', async ({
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
  await dialog.getByRole('button', { name: 'Back up', exact: true }).click()
  await expect(page.getByText('The backup has started on the server.')).toBeVisible()
  const row = backups.getByRole('row', { name: new RegExp(note) })
  await expect(row.getByText('Ready')).toBeVisible({ timeout: 60_000 })
  await expect(row).toContainText('Platform settings')
  const fileName = (await row
    .getByRole('button', { name: /^Download / })
    .getAttribute('aria-label'))!.slice('Download '.length)
  expect(fileName).toMatch(/^cmarkets-backup-\d{4}-\d{2}-\d{2}-\d{4}\.zip$/)

  // Its archive, a zip under its name.
  const download = page.waitForEvent('download')
  await row.getByRole('button', { name: `Download ${fileName}` }).click()
  expect((await download).suggestedFilename()).toBe(fileName)

  // The restore: the part of the backup, the backup made first, a box to tick before "Restore".
  await row.getByRole('button', { name: `Restore from ${fileName}` }).click()
  const restore = page.getByRole('dialog', { name: 'Restore data' })
  const restored = restore.getByRole('group', { name: 'Parts to restore' })
  await expect(restored.getByRole('listitem')).toHaveCount(1)
  await expect(restored.getByRole('checkbox', { name: 'Platform settings' })).toBeChecked()
  await expect(
    restore.getByRole('checkbox', { name: /^Back up what these parts hold now first/ }),
  ).toBeChecked()
  await expect(restore.getByRole('button', { name: 'Restore', exact: true })).toBeDisabled()
  expect(await axeViolations(page)).toEqual([])
  await restore.getByRole('checkbox', { name: /^I understand/ }).check({ force: true })
  await restore.getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(page.getByText('The restore has started on the server.')).toBeVisible()
  await expect(
    backups.getByText(
      new RegExp(`Last restore, .*: ${fileName.replace('.', '\\.')} \\(Platform settings\\)`),
    ),
  ).toBeVisible({
    timeout: 60_000,
  })
  await expect(backups.getByRole('row', { name: /Made before a restore/ }).first()).toBeVisible()

  // Deleted, after a confirmation.
  await row.getByRole('button', { name: `Delete ${fileName}` }).click()
  const confirm = page.getByRole('dialog', { name: 'Delete this backup?' })
  await expect(confirm).toContainText(fileName)
  await confirm.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('Backup deleted.')).toBeVisible()
  await expect(row).toHaveCount(0)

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
