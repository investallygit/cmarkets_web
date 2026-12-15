import { expect, test } from './people.js'
import type { Locator, Page } from '@playwright/test'
import { chooseEndClient, confirmInWindow } from './rfqWindows.js'

// RFQ QTE (screen 45, eighth version; ROADMAP step 94, decisions 104 and 105; CMarket.Api's phase
// 74): J. Ondzie, Bank E's trader, posts a firm quote from "My quotes"; T. Bekale deals on it
// through window ②, the size falls; A. Tchakounté's deal beyond what is left is refused (409); the
// agreement waits for T. Bekale's settlement SVT alone.

const panel = (page: Page, title: string | RegExp) =>
  page.locator('section', { has: page.getByRole('heading', { name: title }) })

const quotes = (page: Page) => panel(page, 'Quotes posted by the SVTs')

async function switchAccount(page: Page, from: RegExp, account: string, badge: RegExp) {
  const topBar = page.getByRole('banner')
  await topBar.getByRole('button', { name: from }).click()
  await page.getByRole('menuitemradio', { name: account, exact: true }).click()
  await expect(topBar.getByRole('button', { name: badge })).toBeVisible()
}

const LABELS = {
  en: {
    panel: 'Deal on a firm quote',
    offers: (line: string) => `${line} · Bank E offers at`,
    face: 'Face amount (XAF)',
    svt: 'My settlement SVT',
    submit: 'Deal at posted price',
    confirm: 'Deal',
  },
  fr: {
    panel: 'Traiter sur une cotation ferme',
    offers: (line: string) => `${line} · Bank E offre à`,
    face: 'Nominal (XAF)',
    svt: 'Mon SVT de règlement',
    submit: 'Traiter au prix affiché',
    confirm: 'Traiter',
  },
} as const

/** The quote's row, Bank E's on the line, picked: the deal panel's form. */
async function openDeal(page: Page, line: string, language: keyof typeof LABELS = 'en') {
  const labels = LABELS[language]
  await page.goto('/rfq/quotes')
  // The row is the target: its Deal column says what it leads to.
  await page.getByRole('row').filter({ hasText: line }).filter({ hasText: 'Bank E' }).click()
  const deal = panel(page, labels.panel)
  await expect(deal.getByText(labels.offers(line))).toBeVisible()
  return deal
}

async function deal(
  form: Locator,
  face: string,
  language: keyof typeof LABELS = 'en',
  svt?: string,
) {
  const labels = LABELS[language]
  await form.getByRole('textbox', { name: labels.face }).fill(face)
  await chooseEndClient(form, language)
  if (svt) await form.getByRole('combobox', { name: labels.svt }).selectOption({ label: svt })
  await form.getByRole('button', { name: labels.submit }).click()
}

// @fresh-db: Bank E quotes none of Cameroon's lines, as seeded, and its traders' limits are the demo's.
test(
  'an SVT posts a firm quote, a trader deals on it and a second deal beyond its size is refused',
  { tag: '@fresh-db' },
  async ({ page, person }) => {
    // Three accounts in turn, each logging in.
    test.setTimeout(90_000)
    // J. Ondzie posts Bank E's quote on Cameroon's first bill, firm, XAF 300 million a side.
    const ondzie = await person('j.ondzie@bank-e.example')
    await ondzie.goto('/rfq/quotes')
    await quotes(ondzie).getByRole('button', { name: 'My quotes' }).click()
    const mine = ondzie.getByRole('dialog', { name: 'My quotes · Bank E' })
    await expect(mine).toContainText('the States that licensed it: CM, GA')
    await mine.getByRole('button', { name: 'Post a quote' }).click()
    const form = ondzie.getByRole('dialog', { name: 'Post a quote' })
    const security = form.getByRole('combobox', { name: 'Security' })
    await security.selectOption({ index: 0 })
    const line = (await security.locator('option:checked').textContent())!.trim()
    expect(line).toMatch(/^BTA CMR /)
    await form.getByRole('button', { name: 'Post', exact: true }).click()
    await expect(form).toContainText('Required.')
    await form.getByRole('textbox', { name: 'Bid', exact: true }).fill('4.80')
    await form.getByRole('textbox', { name: 'Offer', exact: true }).fill('4.65')
    await form.getByRole('textbox', { name: 'Bid size (XAF)' }).fill('300000000')
    await form.getByRole('textbox', { name: 'Offer size (XAF)' }).fill('300000000')
    await expect(form).toContainText('Spread 15 bp')
    await form.getByRole('button', { name: 'Post', exact: true }).click()
    await expect(ondzie.getByText('Quote posted.')).toBeVisible()
    await expect(mine.getByRole('row').filter({ hasText: line })).toContainText('Live')
    await mine.getByRole('button', { name: 'Close' }).click()

    // T. Bekale buys XAF 200 million at its offer, through Bank E, his SVT without a daily limit.
    await page.goto('/mkt')
    await switchAccount(page, /analyst/i, 'Trader', /trader/i)
    const list = quotes(page)
    await page.goto('/rfq/quotes')
    await expect(
      list.getByRole('row').filter({ hasText: line }).filter({ hasText: 'Bank E' }),
    ).toContainText('300 M')
    const form1 = await openDeal(page, line)
    await form1.getByRole('textbox', { name: 'Face amount (XAF)' }).fill('200500000')
    await expect(form1).toContainText('trades in lots of XAF 1,000,000')
    await deal(form1, '200000000', 'en', 'Bank E')
    const window = page.getByRole('dialog', { name: 'Deal on a firm quote' })
    await expect(window).toContainText(`Buy from Bank E, at its offer`)
    await expect(window).toContainText('XAF 200,000,000')
    await confirmInWindow(page, 'Deal')
    await expect(
      page.getByText(/^Agreement ACC-\d{6}-\d{4} made at the posted price/),
    ).toBeVisible()
    await expect(
      list.getByRole('row').filter({ hasText: line }).filter({ hasText: 'Bank E' }),
    ).toContainText('100 M')

    // A. Tchakounté, who reads CMarkets in French, asks XAF 200 million more: only 100 million is
    // left, said by the form, then by the server to a screen that had not caught up (409).
    const tchakounte = await person('a.tchakounte@insurer-f.example')
    const form2 = await openDeal(tchakounte, line, 'fr')
    await expect(form2).toContainText(/100.M restant de ce côté/)
    await form2.getByRole('textbox', { name: LABELS.fr.face }).fill('200000000')
    await expect(form2).toContainText(/Il reste au plus 100.M de ce côté de la cotation/)
    await tchakounte.route('**/api/v1/quotes', async (route) => {
      const response = await route.fetch()
      const live = (await response.json()) as { askSize: number | null; svt: { name: string } }[]
      await route.fulfill({
        response,
        json: live.map((quote) =>
          quote.svt.name === 'Bank E' ? { ...quote, askSize: 300_000_000 } : quote,
        ),
      })
    })
    const stale = await openDeal(tchakounte, line, 'fr')
    await deal(stale, '200000000', 'fr')
    await confirmInWindow(tchakounte, LABELS.fr.confirm)
    await expect(stale.getByRole('alert')).toHaveText(
      /^Il reste 100.000.000 XAF de ce côté de la cotation : relisez-la et traitez au plus ce montant\.$/,
    )

    // The agreement waits for Bank E, T. Bekale's SVT, the quote binding the other side.
    await page.goto('/rfq/agreements')
    await page
      .locator('section', { has: page.getByRole('heading', { name: /^Agreements · \d+ results/ }) })
      .getByRole('row')
      .nth(1)
      .click()
    const detail = panel(page, /^Agreement ACC-/)
    await expect(detail).toContainText(/QTE-\d{6}-\d{4} of Bank E, dealt at the posted price/)
    await expect(detail).toContainText('Awaiting SVT')
  },
)
