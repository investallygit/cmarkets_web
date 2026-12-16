# Step 100 · The terms of use and the privacy policy, written in ADMCFG (M): done

Step 100 of the [roadmap](../../ROADMAP.md#order), after the eighth version, on `main`;
CMarket.Api's phase 80 and ADR-107. The user asks (17 December), outside the spec:

> Add the terms of use and the privacy policy; the Admin can edit their content in the settings,
> the content written as HTML, the editor offering that input; libraries may be installed.

The sign-up already asked "I accept the terms of use and the privacy policy" without a page to
read them (the release readiness of 3 December). Decision 115 records the choices.

## Built

- **ADMCFG's "Terms and privacy"** (`widgets/platform-settings-panels`' `LegalDocumentsPanel`,
  `features/edit-legal-document`): the document (terms of use, privacy policy), the language
  (French, English, each marked "changed" or "not written") and the editor: **Visual**, TipTap
  with headings, bold, italic, underline, lists, quotes, tables, links, a horizontal line, undo
  and redo; or **HTML**, the source a block a line beside its preview as the page draws it. A text
  holding elements the visual editor cannot draw (a `section`, a `sup`…) opens as HTML, and the
  switch to Visual names them and asks before dropping them. Saved a document at a time with both
  its languages; the form then shows the HTML as CMarket.Api kept it; Cancel goes back to it;
  leaving ADMCFG with a document changed asks first. "Open the page" opens `/terms` or `/privacy`
  in a new tab; the footer says who saved it last.
- **`/terms` and `/privacy`** (`pages/legal`), outside the app shell in the brand colours as the
  login pages: the document in the reader's language, or in the other one with a line saying so
  while only it is written, "This document has not been published yet." before any; the date of
  its last change; the links to both documents and to the home page. Read without a session,
  their request no longer waits for the session's start (whose end clears the queries).
- **The links**: in the sign-up's sentence itself, "I accept the _terms of use_ and the _privacy
  policy_" (in a new tab, the form kept; a click on a link ticks nothing); in the footer of the
  login pages, of the home page and of the public profiles (`shared/ui/LegalLinks`).
- **The HTML cleaned twice**: CMarket.Api keeps formatting only (HtmlSanitizer), and the page
  cleans it again with DOMPurify (`shared/lib/sanitizeHtml`, `shared/ui/HtmlContent`) before
  drawing it: headings, paragraphs, emphasis, lists, quotes, tables, links to web pages, e-mail
  addresses, telephone numbers and the site's own pages; scripts, styles, classes, events,
  frames, forms and images go with their content.
- **CMarket.Api** (phase 80, ADR-107): `usr.LegalDocuments`, a row per document once saved;
  `GET /legal/{kind}` open to visitors, kept by the output cache until a save evicts it;
  `GET /admin/legal-documents` and `PUT /admin/legal-documents/{kind}` (`settings:manage`), each
  language changed audited by the length of its HTML ("Terms of use (HTML characters)" in AUDT).
- **The styles**: `app/styles/index.css` neared 700 lines; the rich text's rules moved to
  `app/styles/index/rich-text.css`, with the legal documents' headings, rules and tables of words.
- **The flows**: `e2e/legal.spec.ts` writes the terms visually, then as HTML with a script and a
  `section`, refuses the visual editor's cut, writes the French, reads both on `/terms` without a
  session and finds the change in AUDT; a visitor finds the links on the sign-up, the login and the
  home page. The page sweep visits `/terms` and `/privacy`.

- **The name** (decision 116, the user's request of the same day: "check wherever the name is
  not right and fix it all"): step 80 had renamed the logo only. The product now reads
  "CMarkets" wherever a user meets it: every French and English string of the web, the tab's
  title and `index.html`, the files it downloads (`cmarkets-accounts.csv`,
  `CMarkets_BEAC_synthese_….pdf`…), and CMarket.Api's messages, e-mails, SMS, PDFs, exports'
  sources, calendar files and its e-mails' sender. Unchanged, being names of code or of data: the
  repositories and namespaces (`CMarket.Api`), the `X-CMarket-*` headers, the session cookie, the
  JWT's issuer, the telemetry source, the databases, the `data-cmarket-*` attributes, the
  `CMARKET` news channel's code, and the demo's rows (the organisation "CMarket", the CMARKET
  channel's name, the indices "CMarket Banks"…), which a fresh seed or the Admin renames.

## Checked

- Vitest (729: the cleaning, the elements the visual editor drops, the HTML a block a line, the
  drafts), typecheck, lint, Prettier, no file over 700 lines; `openapi-routes.txt` refreshed
  (`GET /legal/{kind}`, `GET /admin/legal-documents`, `PUT /admin/legal-documents/{kind}`).
- Playwright on the API of this step (SQLite): legal (2), auth, home, the Admin's flows and the
  directory, 26 in all, no 5xx. After the renaming, the 30 specs it touched and legal on a fresh
  database: 112 of 114, the two left being legal's sign-up links (fixed, then passing) and
  rfq-trading's CEO flow, which fails before 00:50 in Douala (its seed's 50 minutes, earlier
  steps). axe on `/terms` and `/privacy` (written and not), the sign-up and
  the login, in English and in French, `/terms` at 390 px, ADMCFG's panel as HTML and visual:
  nothing found.
- CMarket.Api: the domain's rules, the cleaning and the audit (`LegalDocumentsAdminTests`), the
  endpoints and the open-endpoint list; every suite, 2,293 tests passed and 56 skipped, again after the renaming (the SQL
  Server suite: Docker was not running). The migration's SQL script was read: one table, its
  check and its key to the users.

## Left

- The texts are the client's, with its lawyer (open questions, eighth version); until the Admin
  writes them, both pages say the document is not published yet.
- Which version of the terms an account accepted is not recorded, and a new version asks nothing
  of the users (open question).
- The live demo and the pre-production site get this step with their next release.
