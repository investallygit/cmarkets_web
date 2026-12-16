import { panel } from './msg.js'
import { apiAs, expect, test } from './people.js'

// RFQ ORG, the organisation's requests (seventh version, screen 22c; ROADMAP step 72): T. Bekale's
// draft listed as Draft for him alone, his colleague L. Ella reading his requests without acting
// on them, "Duplicate" opening a draft in RFQ Trading, the XLSX export. The flow's drafts, of XAF
// 77 million, are discarded at its end.

const BEKALE = 't.bekale@bank.example'
const ELLA = 'l.ella@bank.example'
const FACE = 77_000_000

interface Draft {
  id: string
  faceAmount: number | null
}

test('RFQ ORG: the drafts their author alone reads, the colleagues read only, Duplicate', async ({
  person,
}) => {
  // Two people, five panels, a download and two screens: past the default 30 s on a busy machine.
  test.setTimeout(60_000)
  const bekale = await person(BEKALE)
  const asBekale = await apiAs(bekale)
  const setup = await asBekale<{ securities: { id: string; instrument: string }[] }>(
    'GET',
    '/rfq/setup',
  )
  const ota = setup.securities.find((security) => security.instrument === 'OTA')!
  const draft = await asBekale<Draft>('POST', '/rfq', {
    securityId: ota.id,
    side: 'buy',
    faceAmount: FACE,
    quoteType: 'price',
    durationSeconds: 300,
  })

  try {
    // The tab between Trading and Agreements; the draft among his requests, without a number.
    await bekale.goto('/rfq')
    const tabs = bekale.getByRole('navigation', { name: 'RFQ screens' })
    await tabs.getByRole('link', { name: /Company requests/ }).click()
    await expect(bekale).toHaveURL(/\/rfq\/org/)
    const indicators = panel(bekale, 'Indicators')
    await expect(indicators).toContainText(/Drafts\s*[1-9]/)
    await expect(indicators).toContainText(/Nominal concluded\s*[\d.,]+\s(M|Bn)\sXAF/)
    const list = panel(bekale, 'Bank C RFQ requests')
    const drafted = list.getByRole('row').filter({ hasText: '77 M' }).filter({ hasText: 'Draft' })
    await expect(drafted).toHaveCount(1)
    await drafted.click()
    const detail = panel(bekale, 'Draft')
    await expect(detail).toContainText('Entry started (draft)')
    await expect(detail).toContainText(/Kept as a draft until \d\d:\d\d/)

    // A concluded request of his: its tracking, its agreements, its tickets; Duplicate opens a
    // draft of it in RFQ Trading's new request.
    await list.getByRole('combobox', { name: 'Status' }).selectOption('concluded')
    const concluded = list.getByRole('row').filter({ hasText: 'Concluded' }).first()
    await concluded.click()
    const shown = panel(bekale, /^Detail · RFQ-\d{6}-\d{4}$/)
    await expect(shown).toContainText(/approved/)
    await expect(shown.getByRole('button', { name: 'Agreements PDF' })).toBeEnabled()
    const download = bekale.waitForEvent('download')
    await list.getByRole('button', { name: 'Export XLSX' }).click()
    expect((await download).suggestedFilename()).toMatch(/^cmarkets-rfq-org-.*\.xlsx$/)
    // "Open in RFQ Trading": the request in "My request", though not of the day.
    const number = (await shown.getByRole('heading').first().textContent())!.replace(
      'Detail · ',
      '',
    )
    await shown.getByRole('button', { name: 'Open in RFQ Trading' }).click()
    await expect(bekale).toHaveURL(/\/rfq\?request=/)
    await expect(panel(bekale, `My request · ${number}`)).toBeVisible()
    await bekale.goBack()
    await shown.getByRole('button', { name: 'Duplicate' }).click()
    await expect(bekale).toHaveURL(/\/rfq\?draft=/)
    const form = panel(bekale, 'New request')
    await expect(
      form.getByRole('textbox', { name: 'Face amount requested (XAF)' }),
    ).not.toHaveValue('')

    // His colleague reads his requests, not his drafts, and acts on none.
    const ella = await person(ELLA)
    await ella.goto('/rfq/org?status=concluded')
    const theirs = panel(ella, 'Bank C RFQ requests')
    await expect(theirs.getByRole('row').filter({ hasText: 'T. Bekale' }).first()).toBeVisible()
    await theirs.getByRole('combobox', { name: 'Status' }).selectOption('draft')
    await expect(theirs).toContainText('No request matches the filters.')
    await theirs.getByRole('combobox', { name: 'Status' }).selectOption('concluded')
    await theirs.getByRole('row').filter({ hasText: 'T. Bekale' }).first().click()
    const read = panel(ella, /^Detail · RFQ-\d{6}-\d{4}$/)
    await expect(read).toContainText("T. Bekale's request: read only.")
    await expect(read.getByRole('button', { name: 'Duplicate' })).toHaveCount(0)
    await expect(read.getByRole('button', { name: 'Open in RFQ Trading' })).toHaveCount(0)
    await expect(read.getByRole('button', { name: 'Agreements PDF' })).toBeEnabled()
  } finally {
    for (const kept of await asBekale<Draft[]>('GET', '/rfq/drafts'))
      if (kept.id === draft.id || kept.faceAmount === 400_000_000 || kept.faceAmount === FACE)
        await asBekale('DELETE', `/rfq/${kept.id}`)
  }
})
