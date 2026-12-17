import { expect, test, type Locator, type Page } from '@playwright/test'
import { demoId } from './demoIds.js'
import { ownSession } from './session.js'

// What the keyboard alone reaches (WCAG 2.1.1, 2.1.2), the panels moved without dragging
// (WCAG 2.5.7) and the title of each page (WCAG 2.4.2).

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title }) })

test('Tab leaves the command bar, which completes only a word under way', async ({ page }) => {
  await page.goto('/mkt')
  const bar = page.getByRole('combobox', { name: 'Command bar' })
  await bar.focus()
  await page.keyboard.type('SEM')
  await expect(page.getByRole('option', { name: /^SEMC/ })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(bar).toHaveValue('SEMC ')
  await expect(bar).toBeFocused()
  // Nothing under way: Tab moves on, as from any field.
  await page.keyboard.press('Tab')
  await expect(bar).not.toBeFocused()
  await bar.focus()
  await page.keyboard.press('Shift+Tab')
  await expect(bar).not.toBeFocused()
})

test("the user's menu and a row's menu open and work from the keyboard", async ({ page }) => {
  await ownSession(page, 'k.atangana@analyst.example')
  await page.goto('/mkt')
  const watchlist = panel(page, /^Watchlist/)
  await expect(watchlist.getByRole('row', { name: /SAFACAM/ })).toBeVisible()
  await watchlist.locator('[tabindex="0"]').first().focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(watchlist.getByRole('status')).toHaveText(/^SAFACAM, /)
  await page.keyboard.press('Shift+F10')
  await expect(page.getByRole('menuitem').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)

  await page.getByRole('button', { name: /K\. Analyst/i }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitem', { name: 'My professional profile' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeFocused()
  await page.keyboard.press('End')
  await expect(page.getByRole('menuitem', { name: 'Log out' })).toBeFocused()
  await page.keyboard.press('Enter')
  // Log out asks first (ROADMAP step 105): the focus on Cancel, Escape keeping the session.
  const confirm = page.getByRole('dialog', { name: 'Log out?' })
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(confirm).toBeHidden()
  await expect(page).not.toHaveURL(/\/login/)
  await page.getByRole('button', { name: /K\. Analyst/i }).focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(confirm.getByRole('button', { name: 'Log out' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/login/)
})

test('a panel moves and sizes from its menu, and the default layout comes back', async ({
  page,
}) => {
  await page.goto('/mkt')
  const rates = panel(page, 'Rates and FX')
  const chart = panel(page, 'BVMAC Equities').first()
  const before = { rates: (await rates.boundingBox())?.y, chart: (await chart.boundingBox())?.y }
  expect(before.rates).toBeGreaterThan(before.chart ?? 0)

  await rates.getByRole('button', { name: 'FX: layout menu' }).click()
  await page.getByRole('menuitem', { name: 'Move up' }).click()
  // It takes the chart's place, and keeps it on the next visit.
  await expect.poll(async () => (await rates.boundingBox())?.y).toBeLessThan(before.chart! + 1)
  await page.reload()
  await expect.poll(async () => (await rates.boundingBox())?.y).toBeLessThan(before.chart! + 1)

  await rates.getByRole('button', { name: 'FX: layout menu' }).click()
  await page.getByRole('menuitem', { name: 'Default layout of the screen' }).click()
  await expect.poll(async () => (await rates.boundingBox())?.y).toBe(before.rates)
})

test('each page names itself in the title of the tab', async ({ page }) => {
  await page.goto('/mkt')
  await expect(page).toHaveTitle('Market dashboard · CMarkets')
  await page.goto('/securities/SEMC/des')
  await expect(page).toHaveTitle(
    'Société des Eaux Minérales du Cameroun — Security profile · CMarkets',
  )
  await page.goto('/net')
  await expect(page).toHaveTitle('Professional directory · CMarkets')
  await page.goto('/msg')
  await expect(page).toHaveTitle('Messaging · CMarkets')
  await page.goto('/net/me')
  await expect(page).toHaveTitle('My professional profile · CMarkets')
  await page.goto('/p/m-ndong')
  await expect(page).toHaveTitle('M. Ndong · CMarkets')
  await page.goto('/no-such-screen')
  await expect(page).toHaveTitle('Screen not found · CMarkets')
})

/** Tab until the control has the focus: the keyboard reaches it in fewer than `limit` steps. */
async function tabTo(page: Page, control: Locator, limit = 80) {
  for (let step = 0; step < limit; step += 1) {
    if (await control.evaluate((element) => element === document.activeElement)) return
    await page.keyboard.press('Tab')
  }
  await expect(control).toBeFocused()
}

test('NET and MSG from the keyboard: a profile found, a message sent, a dialog closed', async ({
  page,
}) => {
  await page.goto('/mkt')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await page.keyboard.press('Control+K')
  await page.keyboard.type('NET')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/net$/)

  await tabTo(page, page.getByRole('searchbox', { name: 'Name, organisation, specialty' }))
  await page.keyboard.type('fotso')
  await expect(panel(page, 'Professionals: 1 result')).toBeVisible()
  await tabTo(page, page.getByRole('button', { name: 'View profile: L. Fotso' }))
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`profile=${demoId('user-fotso')}`))
  await tabTo(page, panel(page, 'Profile').getByRole('button', { name: 'Send a message' }))
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`/msg\\?to=${demoId('user-fotso')}$`))

  const composer = page.getByRole('textbox', { name: 'Message' })
  await tabTo(page, composer)
  await page.keyboard.type('Hello, a question on the BVMAC agribusiness stocks.')
  await page.keyboard.press('Shift+Enter')
  await page.keyboard.type('Do you cover SAFACAM too?')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/msg\?c=/)
  const thread = panel(page, /^L\. Fotso · Analyst/)
  await expect(thread.getByRole('listitem').last()).toContainText(
    'Hello, a question on the BVMAC agribusiness stocks.\nDo you cover SAFACAM too?',
  )

  // A dialog keeps the focus while open and gives it back on Escape.
  const report = page.getByRole('button', { name: 'Report conversation' })
  await tabTo(page, report)
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Report a conversation' })
  await expect(dialog.getByLabel('Reason')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(report).toBeFocused()
})

test('BS, BP and FS from the keyboard: a bond picked with the arrows and priced, an ETF opened', async ({
  page,
}) => {
  await page.goto('/mkt')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await page.keyboard.press('Control+K')
  await page.keyboard.type('BS')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/bs$/)
  await expect(page).toHaveTitle('Bond screener · CMarkets')

  // The arrows move the selection, and the bond's four blocks follow it.
  // BS's own flows may have added a bond: the list's count is theirs to check.
  const list = panel(page, /^Results/)
  await expect(list.getByRole('heading')).toHaveText(/Results: \d+ bonds/i)
  await tabTo(page, list.locator('[tabindex="0"]').first())
  const selected = list.locator('tr[aria-current="true"]')
  for (let step = 0; step < 6; step += 1) {
    if ((await selected.allTextContents()).join().includes('GAB 6.50% 28')) break
    await page.keyboard.press('ArrowDown')
  }
  await expect(list.getByRole('status')).toHaveText(/^GAB 6\.50% 28, /)
  const open = panel(page, /^GAB 6\.50% 28 ·/).getByRole('link', { name: 'Open in BP' })
  await tabTo(page, open)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/bp\/GAB-6\.50-2028$/)
  await expect(page).toHaveTitle('Gabonese Republic 6.50% 2028 — Bond pricing · CMarkets')

  // Another yield, typed: the figures wait for Calculate, pressed with Enter.
  const form = panel(page, 'Inputs')
  await tabTo(page, form.getByRole('textbox', { name: 'Target yield to maturity (YTM)' }))
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type('7')
  await expect(form.getByText('The inputs changed: calculate to update the results.')).toBeVisible()
  await tabTo(page, form.getByRole('button', { name: 'Calculate' }))
  await page.keyboard.press('Enter')
  await expect(form.getByText(/The inputs changed/)).toBeHidden()

  // FS: Enter opens the ETF reached, as a double click does.
  await page.keyboard.press('Control+K')
  await page.keyboard.type('FS')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/etfs$/)
  await expect(page).toHaveTitle('Fund screener · CMarkets')
  const etfs = panel(page, /^Results/)
  await expect(etfs.getByRole('heading')).toHaveText(/Results: \d+ ETFs?$/i)
  await tabTo(page, etfs.locator('[tabindex="0"]').first())
  await page.keyboard.press('ArrowDown')
  await expect(etfs.getByRole('status')).not.toBeEmpty()
  const reached = (await etfs.locator('tr[aria-current="true"]').innerText()).split(/\s/)[0]
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`/securities/${reached}\\.[A-Z]+/des$`))
  await expect(page).toHaveTitle(/ — ETF profile · CMarkets$/)
})

// The sixth version's keyboard walks (ROADMAP step 68): RFQ by criteria, BP's rate entry panel, CAL.

test('RFQ by criteria from the keyboard: the type by the arrows, the criteria typed, the states toggled', async ({
  page,
}) => {
  await ownSession(page, 't.bekale@bank.example')
  await page.goto('/rfq')
  const form = panel(page, 'New request')
  await tabTo(page, form.getByRole('radio', { name: 'Specific security' }), 120)
  await page.keyboard.press('ArrowRight')
  await expect(form.getByRole('radio', { name: 'By criteria' })).toBeChecked()
  await expect(form).toContainText('by criteria: buy only')

  await tabTo(page, form.getByRole('textbox', { name: 'Amount (face, XAF)' }))
  await page.keyboard.type('400000000')
  await tabTo(page, form.getByRole('textbox', { name: /^Minimum yield/ }))
  await page.keyboard.type('6')
  await tabTo(page, form.getByRole('textbox', { name: /^Maximum remaining maturity/ }))
  await page.keyboard.type('3')
  const gabon = form.getByRole('button', { name: 'GAB (Gabon)' })
  await tabTo(page, gabon)
  await page.keyboard.press('Enter')
  await expect(gabon).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Space')
  await expect(gabon).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Enter')
  await expect(form).toContainText(/\d+ eligible securit(y|ies) today/)
  await expect(panel(page, 'Eligible securities')).toContainText('Preview of the new request')

  // The request is published from the keyboard too; the flow leaves the board as it found it.
  const publish = form.getByRole('button', { name: 'Publish request' })
  await tabTo(page, publish)
  await expect(publish).toBeEnabled()
})

test("BP's rate entry panel from the keyboard: the method by the arrows, a rate per date, Calculate", async ({
  page,
}) => {
  await page.goto('/bp/ECMR-6.25-2029')
  const form = panel(page, 'Inputs')
  await expect(form.getByRole('combobox', { name: 'Redemption' })).toHaveValue('amortizing')
  await tabTo(page, form.getByRole('radio', { name: 'Single yield (YTM)' }), 120)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(form.getByRole('radio', { name: 'Rates entered by maturity' })).toBeChecked()

  // Each cash-flow date's rate, reached by Tab and typed.
  const rates = panel(page, 'Rate entry by cash-flow date').getByRole('textbox', {
    name: /^Rate on /,
  })
  await expect(rates.first()).toBeVisible()
  const count = await rates.count()
  for (let index = 0; index < count; index += 1) {
    await tabTo(page, rates.nth(index))
    await page.keyboard.press('ControlOrMeta+A')
    await page.keyboard.type((5 + index * 0.25).toFixed(2))
  }
  await tabTo(page, form.getByRole('button', { name: 'Calculate' }), 120)
  await page.keyboard.press('Enter')
  await expect(panel(page, 'Results')).toContainText(/As of \d{2}\/\d{2}\/\d{4} · Rates entered/)
  await expect(form.getByRole('region', { name: 'Entry status' })).toContainText(
    `${count} rates entered for ${count} cash-flow dates`,
  )
})

test('CAL from the keyboard: a type and the view toggled, an event picked and opened, the bell', async ({
  page,
}) => {
  await page.goto('/mkt')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await page.keyboard.press('Control+K')
  await page.keyboard.type('CAL')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/cal$/)
  await expect(page).toHaveTitle('Market calendar · CMarkets')

  // A type off and on again with Space; the view by the arrows.
  const filters = panel(page, 'Filters')
  const auctions = filters.getByRole('checkbox', { name: 'BTA / OTA auctions' })
  await tabTo(page, auctions)
  await page.keyboard.press('Space')
  await expect(page).toHaveURL(/types=/)
  await expect(auctions).not.toBeChecked()
  await page.keyboard.press('Space')
  await expect(auctions).toBeChecked()
  await tabTo(page, filters.getByRole('radio', { name: 'List' }))
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/view=month/)
  // The address changes before the page draws the month: the arrow back waits for it.
  await expect(filters.getByRole('radio', { name: 'Month' })).toBeChecked()
  await page.keyboard.press('ArrowLeft')
  await expect(page).not.toHaveURL(/view=/)
  await expect(filters.getByRole('radio', { name: 'List' })).toBeChecked()

  // The bell's form keeps the focus and gives it back on Escape.
  const agenda = panel(page, 'Agenda')
  const bell = agenda
    .getByRole('button', { name: 'Create an alert on BTA 26 weeks', exact: true })
    .first()
  await tabTo(page, bell, 200)
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'New alert' })
  await expect(dialog.getByRole('combobox', { name: 'Type' })).toHaveValue('calendar')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(bell).toBeFocused()

  // Enter picks the event, Enter again opens its screen: AUC on the auction's state.
  await page.keyboard.press('Shift+Tab')
  await expect(page.locator(':focus')).toHaveAccessibleName(/BTA 26 weeks/)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/event=planned-/)
  await expect(panel(page, 'Event')).toContainText(/Auction · CMR BTA 26 weeks/)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/auc\?country=CM$/)
})

// The seventh version's keyboard walks (ROADMAP step 79): FA, LIQ, BT and RFQ ORG.

test("FA from the keyboard: the statement's tabs, the published figures, the ◆ details", async ({
  page,
}) => {
  await page.goto('/mkt')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await page.keyboard.press('Control+K')
  await page.keyboard.type('SEMC FA')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/securities\/SEMC\/fa$/)

  const statements = panel(page, 'Financial statements')
  const ratios = statements.getByRole('tab', { name: 'Ratios' })
  await tabTo(page, ratios, 120)
  await page.keyboard.press('Enter')
  await expect(ratios).toHaveAttribute('aria-selected', 'true')
  await expect(statements.getByRole('row', { name: /^ROE/ })).toContainText('25.9%')
  const half = statements.getByRole('tab', { name: 'Half-yearly' })
  await tabTo(page, half)
  await page.keyboard.press('Enter')
  await expect(statements.getByRole('columnheader', { name: 'H1 2025*' })).toBeVisible()
  const published = statements.getByRole('button', { name: 'Figures as published' })
  await tabTo(page, published)
  await page.keyboard.press('Space')
  await expect(published).toHaveAttribute('aria-pressed', 'true')

  // The ◆ details open in a dialog, which gives the focus back on Escape.
  const details = panel(page, 'Data source').getByRole('button', { name: '2 (◆ details)' })
  await tabTo(page, details, 120)
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'CMarkets adjustments ◆' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(details).toBeFocused()
})

test('LIQ from the keyboard: a share shown in the calculator, its share of volume typed', async ({
  page,
}) => {
  await page.goto('/mkt')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await page.keyboard.press('Control+K')
  await page.keyboard.type('LIQ')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/liquidity$/)

  const show = page.getByRole('button', { name: 'Show SEMC in the calculator and the chart' })
  await tabTo(page, show, 120)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/security=SEMC/)
  await expect(page.getByRole('heading', { name: 'SEMC · Value traded per session' })).toBeVisible()

  const exit = panel(page, 'Position exit calculator')
  await expect(exit).toContainText('4,762 shares')
  const sessions = async () =>
    Number((await exit.getByText(/sessions? to exit fully/).textContent())!.replace(/\D/g, ''))
  const atQuarter = await sessions()
  await tabTo(page, exit.getByLabel('Max. share of volume'), 120)
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type('50')
  await page.keyboard.press('Tab')
  await expect.poll(sessions).toBe(Math.ceil(atQuarter / 2))
})

test('BT from the keyboard: the strategy by the arrows, a weight typed, a backtest run and deleted', async ({
  page,
}) => {
  test.setTimeout(150_000)
  await page.goto('/mkt')
  await expect(page.getByRole('heading', { name: 'Indices' })).toBeVisible()
  await page.keyboard.press('Control+K')
  await page.keyboard.type('BT')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/backtest$/)

  const settings = panel(page, 'Test settings')
  await tabTo(page, settings.getByRole('radio', { name: 'Fixed allocation, rebalanced' }), 120)
  await page.keyboard.press('ArrowDown')
  await expect(settings.getByRole('radio', { name: 'Risk parity' })).toBeChecked()
  await page.keyboard.press('ArrowUp')
  await expect(settings.getByRole('radio', { name: 'Fixed allocation, rebalanced' })).toBeChecked()

  // A weight past 100% in all stops the run; typed back, it runs.
  const weight = settings.getByLabel('Weight of IWDA')
  const kept = await weight.inputValue()
  await tabTo(page, weight)
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type('30')
  await page.keyboard.press('Tab')
  await expect(settings).toContainText('Total 105%')
  const run = settings.getByRole('button', { name: 'Run backtest' })
  await expect(run).toBeDisabled()
  await tabTo(page, weight, 120)
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type(kept)
  await page.keyboard.press('Tab')
  await expect(settings).toContainText('Total 100%')
  await tabTo(page, run, 120)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/backtest\?id=/)
  const indicators = page.getByRole('region', { name: 'Backtest indicators' })
  await expect(indicators.getByText(/^\d+(\.\d+)?%$/).first()).toBeVisible({ timeout: 120_000 })

  // Deleted from the keyboard: the dialog's own button, reached by Tab.
  await tabTo(page, settings.getByRole('button', { name: 'Delete this backtest' }), 160)
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await tabTo(page, dialog.getByRole('button', { name: 'Delete this backtest' }), 10)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/backtest$/)
})

test("RFQ ORG from the keyboard: the tab reached, the status filtered, a request's detail by the arrows", async ({
  page,
}) => {
  await ownSession(page, 't.bekale@bank.example')
  await page.goto('/rfq')
  const tab = page
    .getByRole('navigation', { name: 'RFQ screens' })
    .getByRole('link', { name: /Company requests/ })
  await tabTo(page, tab, 120)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/rfq\/org/)

  const list = panel(page, 'Bank C RFQ requests')
  const status = list.getByRole('combobox', { name: 'Status' })
  await tabTo(page, status, 120)
  await status.selectOption('concluded')
  await expect(page).toHaveURL(/status=concluded/)
  // The arrows wait for the filtered list: the table before it would lose their row.
  const rows = list.getByRole('rowgroup').nth(1).getByRole('row')
  await expect(rows.first()).toContainText('Concluded')
  await expect(rows.filter({ hasNotText: 'Concluded' })).toHaveCount(0)
  await tabTo(page, list.locator('[tabindex="0"]').first(), 120)
  await page.keyboard.press('ArrowDown')
  await expect(list.locator('tr[aria-current="true"]')).toContainText('Concluded')
  const detail = panel(page, /^Detail · RFQ-\d{6}-\d{4}$/)
  await expect(detail).toContainText(/approved/)
  await tabTo(page, detail.getByRole('button', { name: 'Agreements PDF' }), 120)
})
