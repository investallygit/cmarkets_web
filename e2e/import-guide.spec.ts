import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

// The order of the uploads on IMP (ROADMAP steps 106 to 108, decisions 121 to 123): the files the
// others wait for first, each file's template and example, what it waits for (a link to it), its
// columns explained on hover and its rules, the example set; the upload form says what the chosen
// file waits for.

const axeSource = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

async function asDataAdmin(page: Page) {
  await page.goto('/cfg')
  await page.getByRole('button', { name: /analyst/i }).click()
  await page.getByRole('menuitemradio', { name: 'Data admin', exact: true }).click()
  await expect(page.getByRole('button', { name: /data admin/i })).toBeVisible()
}

test('IMP shows the order of the uploads, the templates and their rules', async ({ page }) => {
  await asDataAdmin(page)
  await page.goto('/imp?import=new')
  const opener = page.getByRole('button', {
    name: 'Where to start: upload order, templates and rules',
  })
  await opener.click()
  const guide = page.getByRole('dialog', { name: 'Upload order, templates and rules' })
  await expect(guide.getByRole('heading', { level: 3 })).toHaveText([
    'Rules of every file',
    'Example files',
    '1. Calendar and listed securities',
    '2. Indices',
    '3. Prices and levels',
    '4. Data on the listed securities',
    '5. Market and macro files, at any time',
  ])
  const first = guide.locator('section', {
    has: page.getByRole('heading', { name: '1. Calendar and listed securities' }),
  })
  await expect(first.getByRole('heading', { level: 4 })).toHaveText([
    'Session calendar',
    'Securities',
    'Bond list',
    'ETF profiles',
  ])
  const securities = first.getByRole('listitem').filter({ hasText: 'A row per BVMAC share' })
  await expect(securities).toContainText('a new name adds the sector')
  const prices = guide.getByRole('listitem').filter({
    has: page.getByRole('heading', { name: 'BVMAC daily prices', exact: true }),
  })
  await expect(prices).toContainText('Upload after: Securities or Bond list')

  const download = page.waitForEvent('download')
  await securities.getByRole('button', { name: 'Securities template, CSV' }).click()
  expect((await download).suggestedFilename()).toBe('cmarkets_template_securities.csv')

  // Each column's meaning on hover, above the dialog (ROADMAP decision 123), and on focus.
  await securities.getByText('sector', { exact: true }).hover()
  const tip = page.getByRole('tooltip')
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('a new name adds the sector once the file is published')
  await tip.hover()
  await expect(tip).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tip).toBeHidden()
  await expect(guide).toBeVisible()
  await securities.getByText('currency', { exact: true }).focus()
  await expect(page.getByRole('tooltip')).toContainText('The trading currency: XAF.')

  // "Upload after" goes to the file it names, its name in bold and focused (ROADMAP decision 122).
  const constituents = guide.getByRole('listitem').filter({
    has: page.getByRole('heading', { name: 'Index constituents', exact: true }),
  })
  await constituents.getByRole('button', { name: 'Index list', exact: true }).click()
  const indexList = guide.getByRole('heading', { name: 'Index list', level: 4 })
  await expect(indexList).toBeFocused()
  await expect(indexList).toHaveCSS('font-weight', '700')
  await expect(indexList).toBeInViewport()
  await prices.getByRole('button', { name: 'Securities', exact: true }).click()
  await expect(guide.getByRole('heading', { name: 'Securities', level: 4 })).toBeFocused()
  await expect(indexList).not.toHaveCSS('font-weight', '700')

  // The example set: one file, then the whole of it.
  const example = page.waitForEvent('download')
  await securities.getByRole('button', { name: 'Securities example, CSV' }).click()
  expect((await example).suggestedFilename()).toBe('cmarkets_example_securities.csv')
  const set = page.waitForEvent('download')
  await guide.getByRole('button', { name: 'Download all the example files (zip)' }).click()
  expect((await set).suggestedFilename()).toBe('cmarkets_examples.zip')

  await page.addScriptTag({ path: axeSource })
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const result = await axe.run('dialog[open]', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return result.violations.map((violation) => violation.id)
  })
  expect(violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(guide).toBeHidden()
  await expect(opener).toBeFocused()

  // The form says what the chosen file waits for; a file that waits for none, nothing.
  const form = panel(page, 'New upload')
  const type = form.getByRole('combobox', { name: 'File type' })
  await expect(form).toContainText('Upload after: Securities or Bond list')
  await type.selectOption('index-constituents')
  await expect(form).toContainText('Upload after: Index list; Securities or Bond list')
  await type.selectOption('securities')
  await expect(form).not.toContainText('Upload after')

  // The session coverage opens the same guide.
  await panel(page, 'Session coverage')
    .getByRole('button', { name: 'Upload order and templates' })
    .click()
  await expect(guide).toBeVisible()
})
