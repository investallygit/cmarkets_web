import { expect, type Locator, type Page } from '@playwright/test'

// The RFQ's confirmation windows (seventh version, screen 22c; ROADMAP step 71), for the flows that
// publish, answer and confirm.

/**
 * Window ② open, its own button clicked: the only one that publishes, sends or confirms. Its name
 * may be the form's button's too ("Publish request"), hence looked for in the window.
 */
export async function confirmInWindow(page: Page, button: string) {
  const window = page.getByRole('dialog')
  await expect(window).toBeVisible()
  await window.getByRole('button', { name: button, exact: true }).click()
}

const END_CLIENT_LABELS = {
  en: { account: 'Account', category: 'Client category', residence: 'Client residence' },
  fr: { account: 'Compte', category: 'Catégorie du client', residence: 'Résidence du client' },
} as const

/**
 * The end client a request or an answer states (eighth version, ROADMAP decision 100), chosen in
 * the form's three fields: by default a client's account, a Cameroonian insurer.
 */
export async function chooseEndClient(
  form: Locator,
  language: keyof typeof END_CLIENT_LABELS = 'en',
  { account = 'thirdParty', category = 'insurer', residence = 'CM' } = {},
) {
  const labels = END_CLIENT_LABELS[language]
  await form.getByRole('combobox', { name: labels.account, exact: true }).selectOption(account)
  await form.getByRole('combobox', { name: labels.category }).selectOption(category)
  await form.getByRole('combobox', { name: labels.residence }).selectOption(residence)
}
