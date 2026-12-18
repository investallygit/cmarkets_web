# Step 108 · Each column of the files explained on hover (S): done

Step 108 of the [roadmap](../../ROADMAP.md#order), after step 107, on `main`; the web alone. The
user asks (18 December), after step 107:

> Add an explanation of each field of every file, shown when the pointer is over it.

The guide listed each file's columns by name alone ("issuer_category ; coupon_type ; day_count"),
the values they take for the first files only in the rules' paragraph. Decision 123 records the
choices.

## Built

- **The meanings** (`importColumns` area file, English and French): for each of the 27 files the
  Data admin uploads, each column's meaning, its values, units and formats ("The amount offered, in
  millions of XAF", "SOVEREIGN, SUPRANATIONAL, CORPORATE, MUNICIPAL or REGIONAL", "2027-06-30:20",
  "empty, the stored figure stays"), a file's own wording first and the one the files share after
  (`default`: date, code, country, currency, ISIN, name, source, comment). Every column of
  CMarket.Api's definitions has one, checked against `CMarket.Domain/DataImport/Files`.
- **On hover and focus** (`ImportColumnList`, `useColumnHelp`): in the guide of IMP and DATA, each
  column name is underlined in dots; the pointer over it, or the focus on it (each column is a tab
  stop), shows a card with the column's name and meaning, which stays while the pointer moves onto
  it and closes with Escape.
- **`HoverCard`**: the card goes into the modal dialog its trigger is in (the page outside a modal
  dialog is inert, under its backdrop), and Escape closes the card alone, caught before the dialog
  takes it as its own close.

## Checked

- Vitest: a file's own meaning before the shared one, a column without one; the card on hover and
  on focus in the list; every file (756 tests), typecheck, lint, Prettier, no file over 700 lines.
- Playwright on the API (SQLite, a fresh database): `e2e/import-guide.spec.ts` hovers a column in
  the dialog, finds the card above it, moves onto it, closes it with Escape with the dialog still
  open, then focuses another column; with `back-office`, `securities-import`, `index-list-import`
  and `monitoring` (the news sources' cards): 19 of 19, no 5xx in the API's log.
