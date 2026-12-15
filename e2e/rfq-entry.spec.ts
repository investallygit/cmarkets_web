import { chooseEndClient } from './rfqWindows.js'
import { panel } from './msg.js'
import { apiAs, expect, test } from './people.js'

// The RFQ's entry confirmations (seventh version, screen 22c; ROADMAP step 71), the spec's
// acceptance test: T. Bekale starts a request, Enter in a field publishes nothing, clicking EQS
// opens window ①, "Keep as draft and leave" keeps it his alone (neither the board nor B. Ngoma
// sees it); the draft goes on in New request, and only window ②'s button publishes it, once for a
// double click. Its face amount, XAF 123 million, is the flow's own: it counts nothing else.

const BEKALE = 't.bekale@bank.example'
const NGOMA = 'b.ngoma@pension-g.example'
const FACE = 123_000_000

interface Faced {
  id: string
  faceAmount: number
}

test('a request in progress: nothing publishes it but window ②, leaving keeps it as a draft', async ({
  person,
}) => {
  const bekale = await person(BEKALE)
  await bekale.goto('/rfq')
  const form = panel(bekale, 'New request')
  const security = form.getByRole('combobox', { name: 'Government security (BTA / OTA)' })
  const ota = await security.locator('option', { hasText: 'OTA CMR 3 yr' }).getAttribute('value')
  await security.selectOption(ota!)
  const face = form.getByRole('textbox', { name: 'Face amount requested (XAF)' })
  await face.fill(String(FACE))
  await chooseEndClient(form)

  // Enter in a field: nothing sent, no window.
  await face.press('Enter')
  await expect(bekale.getByRole('dialog')).toHaveCount(0)
  await expect(bekale.getByText(/published: on the board/)).toHaveCount(0)

  // The menu's EQS: window ①, "Stay on the request" first, which Escape chooses.
  const menu = bekale.getByRole('navigation', { name: 'Main menu' })
  await menu.getByRole('link', { name: /^EQS/ }).click()
  const leave = bekale.getByRole('dialog')
  await expect(leave).toContainText('RFQ request not published')
  await expect(leave).toContainText('You are about to leave RFQ Trading for EQS Analysis.')
  await expect(leave).toContainText(/BUY · 123,000,000 XAF · OTA CMR 3 yr \d{4}/)
  await expect(leave).toContainText(/Entry started at \d\d:\d\d:\d\d · 12 of 12 fields filled/)
  await expect(leave.getByRole('button', { name: 'Stay on the request' })).toBeFocused()
  await bekale.keyboard.press('Escape')
  await expect(leave).toBeHidden()
  await expect(bekale).toHaveURL(/\/rfq$/)

  // Again, kept as a draft: the trader is on EQS.
  await menu.getByRole('link', { name: /^EQS/ }).click()
  await leave.getByRole('button', { name: 'Keep as draft and leave' }).click()
  await expect(bekale).toHaveURL(/\/eqs/)

  // Neither the platform's open requests nor another trader show it; its author's drafts do.
  const ngoma = await person(NGOMA)
  const asNgoma = await apiAs(ngoma)
  const board = await asNgoma<{ requests: Faced[] }>('GET', '/rfq/board')
  expect(board.requests.filter((request) => request.faceAmount === FACE)).toHaveLength(0)
  const asBekale = await apiAs(bekale)
  const mine = async () =>
    (await asBekale<Faced[]>('GET', '/rfq/mine')).filter((request) => request.faceAmount === FACE)
  expect(await mine()).toHaveLength(0)
  const draft = (await asBekale<Faced[]>('GET', '/rfq/drafts')).find(
    (candidate) => candidate.faceAmount === FACE,
  )
  expect(draft).toBeDefined()

  // The draft goes on in New request, from its title bar.
  await bekale.goto('/rfq')
  await form.getByRole('combobox', { name: 'Drafts' }).selectOption(draft!.id)
  await expect(face).toHaveValue('123,000,000')

  // Window ②: the request as CMarket will publish it; Escape goes back with nothing sent.
  await form.getByRole('button', { name: 'Publish request' }).click()
  const window2 = bekale.getByRole('dialog')
  await expect(window2).toContainText('Confirm publication of the request')
  await expect(window2).toContainText(/Nominal requested\s*123,000,000 XAF/)
  await expect(window2).toContainText(/Visible to\s*\d+ traders? from \d+ organisations?/)
  await bekale.keyboard.press('Escape')
  await expect(window2).toBeHidden()
  expect(await mine()).toHaveLength(0)

  // Its own button publishes, once for a double click.
  await form.getByRole('button', { name: 'Publish request' }).click()
  await window2.getByRole('button', { name: 'Publish request', exact: true }).dblclick()
  await expect(bekale.getByText(/RFQ-\d{6}-\d{4} published: on the board/)).toBeVisible()
  expect(await mine()).toHaveLength(1)
  expect(
    (await asBekale<Faced[]>('GET', '/rfq/drafts')).filter(
      (candidate) => candidate.id === draft!.id,
    ),
  ).toHaveLength(0)
})
