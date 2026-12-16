import { expect, test } from '@playwright/test'
import { panel } from './msg.js'
import { NO_SESSION, ownSession } from './session.js'

// The terms of use and the privacy policy (ROADMAP step 100): the Admin writes them in ADMCFG, in
// the visual editor or as HTML, in English and in French; visitors read them on /terms and
// /privacy, linked from the sign-up form, the login pages and the home page.

test('the Admin writes the terms in ADMCFG, visually and as HTML, and visitors read them', async ({
  page,
}) => {
  // Each run writes texts of its own: the flows share the API's database.
  const run = Date.now()
  await ownSession(page, 'l.mvogo@cmarket.example')
  await page.goto('/admin/settings')
  const legal = panel(page, 'Terms and privacy')
  await legal.scrollIntoViewIfNeeded()
  await expect(legal.getByRole('radio', { name: /^Terms of use/ })).toBeChecked()
  await expect(legal.getByRole('radio', { name: /^English/ })).toBeChecked()

  // From an empty text (an earlier run's may hold what the visual editor cannot draw), the
  // visual editor: a heading, then a paragraph.
  await legal.getByRole('radio', { name: 'HTML' }).check({ force: true })
  await legal.getByRole('textbox', { name: 'Terms of use, English, HTML' }).fill('')
  await legal.getByRole('radio', { name: 'Visual' }).check({ force: true })
  await legal.getByRole('textbox', { name: 'Terms of use, English' }).click()
  await legal.getByRole('button', { name: 'Heading 2' }).click()
  await page.keyboard.type('Article 1 · Purpose')
  await page.keyboard.press('Enter')
  await page.keyboard.type(`These terms govern the use of CMarkets (${run}).`)
  await expect(legal.getByRole('radio', { name: /^English · changed/ })).toBeVisible()
  await legal.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('Terms of use saved')).toBeVisible()
  await expect(legal).toContainText(/Saved on .* by L\. Mvogo/)

  // As HTML: what runs is taken out when saved; an element the visual editor cannot draw makes
  // it ask before dropping it.
  await legal.getByRole('radio', { name: 'HTML' }).check({ force: true })
  const source = legal.getByRole('textbox', { name: 'Terms of use, English, HTML' })
  await expect(source).toHaveValue(/<h2>Article 1 · Purpose<\/h2>\n<p>These terms govern/)
  await source.fill(
    '<h2>Article 1 · Purpose</h2>\n<p>These terms govern the use of <strong>CMarkets</strong>.</p>\n' +
      '<section><h2>Article 2 · Data</h2><p>See the <a href="/privacy">privacy policy</a>.</p></section>\n' +
      `<script>document.title = "hacked"</script><p onclick="alert(1)">Version ${run}.</p>`,
  )
  const preview = legal.getByRole('region', { name: 'Preview' })
  await expect(preview.getByRole('heading', { name: 'Article 2 · Data' })).toBeVisible()
  await expect(preview).not.toContainText('hacked')
  await legal.getByRole('radio', { name: 'Visual' }).click({ force: true })
  const dialog = page.getByRole('dialog', { name: 'Switch to the visual editor?' })
  await expect(dialog).toContainText('section')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(source).toBeVisible()

  // The French text, as HTML too, saved with the English one.
  await legal.getByRole('radio', { name: /^Français/ }).check({ force: true })
  await legal
    .getByRole('textbox', { name: 'Terms of use, Français, HTML' })
    .fill(
      `<h2>Article 1 · Objet</h2>\n<p>Les présentes conditions régissent l'usage de CMarkets (${run}).</p>`,
    )
  await legal.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('Terms of use saved')).toBeVisible()
  await legal.getByRole('radio', { name: /^English/ }).check({ force: true })
  await expect(source).not.toHaveValue(/script|onclick/)
  await expect(source).toHaveValue(/<section>/)

  // Visitors read it on /terms, in their language; the privacy policy is not written yet.
  await page.context().clearCookies()
  await page.goto('/terms')
  await expect(page.getByRole('heading', { name: 'Terms of use', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Article 2 · Data' })).toBeVisible()
  await expect(page.getByText(`Version ${run}.`)).toBeVisible()
  await expect(page).toHaveTitle(/Terms of use/)
  await page.getByRole('link', { name: 'privacy policy', exact: true }).click()
  await expect(page).toHaveURL(/\/privacy$/)
  await expect(page.getByRole('heading', { name: 'Privacy policy', level: 1 })).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Legal documents' })
    .getByRole('link', {
      name: 'Terms of use',
    })
    .click()
  await page.getByRole('button', { name: 'FR · Français' }).click()
  await expect(
    page.getByRole('heading', { name: "Conditions d'utilisation", level: 1 }),
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Article 1 · Objet' })).toBeVisible()
  await page.getByRole('button', { name: 'EN · English' }).click()

  // AUDT: the English and the French texts, by their length.
  await ownSession(page, 'l.mvogo@cmarket.example')
  await page.goto('/admin/audit')
  const entry = panel(page, 'Audit log').getByRole('row').nth(1)
  await expect(entry).toContainText('Terms of use')
})

test.describe('visitors', () => {
  test.use({ storageState: NO_SESSION })

  test('find the terms and the privacy policy from the sign-up form, the login page and the home page', async ({
    page,
  }) => {
    await page.goto('/signup')
    // The links are in the sentence the visitor accepts, opening in a new tab.
    const accept = page.getByRole('main').getByText(/^I accept the terms of use/)
    await expect(accept.getByRole('link', { name: /^terms of use/ })).toHaveAttribute(
      'target',
      '_blank',
    )
    await expect(accept.getByRole('link', { name: /^privacy policy/ })).toHaveAttribute(
      'href',
      '/privacy',
    )
    // A click on a link opens the page without ticking the box.
    const [tab] = await Promise.all([
      page.context().waitForEvent('page'),
      accept.getByRole('link', { name: /^privacy policy/ }).click(),
    ])
    await expect(tab.getByRole('heading', { name: 'Privacy policy', level: 1 })).toBeVisible()
    await tab.close()
    await expect(
      page.getByRole('checkbox', { name: /^I accept the terms of use/ }),
    ).not.toBeChecked()

    await page.goto('/login')
    await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy policy' }).click()
    await expect(page).toHaveURL(/\/privacy$/)
    await expect(page.getByRole('heading', { name: 'Privacy policy', level: 1 })).toBeVisible()

    await page.goto('/')
    await page.getByRole('contentinfo').getByRole('link', { name: 'Terms of use' }).click()
    await expect(page).toHaveURL(/\/terms$/)
  })
})
