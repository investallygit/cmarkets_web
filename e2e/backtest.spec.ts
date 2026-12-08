import { panel } from './msg.js'
import { expect, test } from './people.js'

// BT (seventh version, screen 39; ROADMAP step 78): the mockup's allocation run by a job and its
// results shown once BacktestCompleted arrives; the settings' checks; PORT's "Backtest".

test('BT runs the mockup allocation in the background and shows its results', async ({ page }) => {
  test.setTimeout(150_000)
  await page.goto('/backtest')
  const settings = panel(page, 'Test settings')
  const holdings = settings.getByRole('list', { name: 'Universe and target weights' })
  await expect(holdings.getByRole('listitem')).toHaveCount(5)
  await expect(holdings).toContainText('OTA CEMAC')
  await expect(holdings).toContainText('IWDA')
  await expect(settings).toContainText('Total 100%')
  await expect(settings.getByRole('radio', { name: 'Fixed allocation, rebalanced' })).toBeChecked()

  await settings.getByRole('button', { name: 'Run backtest' }).click()
  await expect(page).toHaveURL(/\/backtest\?id=/)
  const indicators = page.getByRole('region', { name: 'Backtest indicators' })
  // The job runs, BacktestCompleted refreshes the screen.
  await expect(indicators.getByText(/^\d+(\.\d+)?%$/).first()).toBeVisible({ timeout: 120_000 })
  await expect(indicators).toContainText('bmk')
  await expect(indicators).toContainText('Final value (base 100)')

  const annual = panel(page, 'Annual returns')
  await expect(annual.getByRole('row').nth(1)).toBeVisible()
  await expect(annual).toContainText(/Positive years: \d+ of \d+/)
  const contributions = panel(page, 'Contribution by holding')
  await expect(contributions.getByRole('rowheader', { name: 'OTA CEMAC' })).toBeVisible()
  await expect(contributions).toContainText('Average turnover per rebalancing')
  await expect(
    panel(page, 'Portfolio value').getByRole('img', { name: /^Portfolio value from/ }),
  ).toBeVisible()
  await expect(
    panel(page, 'Portfolio value').getByRole('img', { name: /^Drawdown from peak/ }),
  ).toBeVisible()
  const realism = panel(page, 'Realism checks')
  await expect(realism).toContainText('No look-ahead: orders at the price after the signal')
  await expect(realism).toContainText('Past results: no guarantee')

  // Deleted, the screen is back to new settings.
  await settings.getByRole('button', { name: 'Delete this backtest' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete this backtest' }).click()
  await expect(page).toHaveURL(/\/backtest$/)
  await expect(panel(page, 'Annual returns')).toContainText('No backtest yet')
})

test("BT's settings say what stops them from running", async ({ page }) => {
  await page.goto('/backtest')
  const settings = panel(page, 'Test settings')
  await settings.getByLabel('Weight of IWDA').fill('30')
  await settings.getByLabel('Weight of IWDA').blur()
  await expect(settings).toContainText('Total 105%')
  await expect(settings.getByRole('alert')).toContainText('Each weight above 0%, 100% in all.')
  await expect(settings.getByRole('button', { name: 'Run backtest' })).toBeDisabled()
  await settings.getByRole('button', { name: 'Remove IWDA' }).click()
  await expect(settings).toContainText('Total 75%')

  await settings.getByLabel('From: year', { exact: true }).selectOption('2014')
  await settings.getByLabel('From: month', { exact: true }).selectOption('01')
  await expect(settings.getByRole('alert')).toContainText("The holdings' history starts later")
})

test("PORT's Backtest brings the portfolio's lines to BT", async ({ page }) => {
  await page.goto('/port')
  // PORT's own link, not the menu's BT entry.
  await page.getByRole('link', { name: 'Backtest', exact: true }).click()
  await expect(page).toHaveURL(/\/backtest\?portfolio=/)
  const settings = panel(page, 'Test settings')
  await expect(settings.getByRole('list', { name: 'Universe and target weights' })).toBeVisible()
  await expect(settings).toContainText('Total 100%')
})
