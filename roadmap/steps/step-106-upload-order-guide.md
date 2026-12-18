# Step 106 · The order of the uploads, with each file's template and rules, on IMP (S): done

Step 106 of the [roadmap](../../ROADMAP.md#order), after step 105, on `main`; the web alone. The
client writes (18 December), loading the pre-production site's data:

> Looks like some data must be loaded first such as financial sector etc. when loading the
> prices.
>
> Yeah and the template and rules please. […] The template for the needed data I meant.

The user asks to add the instructions on the upload sequence, and the templates and rules of the
data the others need. IMP's templates were already there, one after the other in the order of the
session coverage, with their columns and the names of their checks, but nothing said which file
the others wait for: a price file before the Securities file answered "Unknown security" for each
row. Decision 121 records the choices.

## Built

- **The order of the uploads** (`entities/data-import/config/importOrder.ts`): five steps, the
  calendar and the listed securities (Session calendar, Securities, Bond list, ETF profiles),
  the indices (Index list, then Index constituents), the prices and levels (Price history, BVMAC
  daily prices, BVMAC indices, ETF NAV), the data of the listed securities (corporate actions,
  financial statements, descriptions, corporate events, bond ratings, payment incidents), then
  the market and macro files, at any time. `IMPORT_NEEDS` gives each file what it waits for, as
  CMarket.Api checks its rows: groups of files, one of each group published first (the daily
  prices: Securities or the Bond list; Index constituents: the Index list, and Securities or the
  Bond list; the ONC: Auction results).
- **The templates in that order** (`ImportTemplateList`, `ImportTemplateItem`): the rules of every
  file first (the order; CSV or Excel, 5 MB, the header line, the example line to replace; dates,
  figures, rates in percent, codes in capitals; one code for a security in every file; errors and
  alerts; nothing before Publish, a rollback), then each step, its files with their CSV and Excel
  downloads, "Upload after: …" in yellow, their columns and checks, and the rules of the ten files
  of the first three steps: each column, the values a cell may take, what a new sector or issuer
  does, what an empty optional cell keeps. The DATA panel shows the same list.
- **Where to find it**: "Where to start: upload order, templates and rules" opens it on IMP's first
  line (`ImportGuideDialog`, which replaces the session coverage's `TemplatesDialog`), and the
  session coverage's button, now "Upload order and templates", opens the same dialog. The upload
  form says what the chosen file waits for under its template's links.
- **The errors name the file to upload first**: "Unknown security SEMC: list it first with the
  Securities file, the Bond list or the ETF profiles", "Unknown ETF IWDA.LSE: add it first with the
  ETF profiles", "Unknown index CMK-NEW: add it first with the Index list"; a payment incident on a
  share, which said "Unknown security" without a code, now says "Not a bond".
- **Strings**: a new `importGuide` area file in both languages; `dataImport.templates.title` and
  `intro` removed, the general rules replacing the intro.

## Checked

- The rules against CMarket.Api's definitions (`CMarket.Domain/DataImport/Files`) and targets: the
  codes each column takes, the checks that read the database (`UnknownSecurity`, `UnknownIndex`,
  the ETF NAV's and the ONC's own), the template's example rows.
- Vitest: the order (every file in one step, each after one file of each group it waits for), the
  "Upload after" wording, the issues' new wording; every file (752 tests), typecheck, lint,
  Prettier, no file over 700 lines.
- Playwright on the API (SQLite, a fresh database): `e2e/import-guide.spec.ts` opens the guide on
  IMP, finds the six headings and the first step's four files in order, the Securities rule, the
  daily prices waiting for Securities or the Bond list, downloads the Securities template, runs axe
  on the dialog, closes it with Escape (the focus back on its button), reads the upload form's
  "Upload after" for two types and none for the Securities file, and opens the guide from the
  session coverage. With `back-office.spec.ts`, `securities-import.spec.ts` and
  `index-list-import.spec.ts`: 13 of 13.

## Left

- The rules of the files of steps 4 and 5 stay their columns and checks: they name nothing the
  others need.
