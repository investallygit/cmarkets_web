import { expect, type Page } from '@playwright/test'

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
