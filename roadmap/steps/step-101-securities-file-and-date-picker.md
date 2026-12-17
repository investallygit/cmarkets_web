# Step 101 · The Securities file lists the shares; a calendar on every date field (M): done

Step 101 of the [roadmap](../../ROADMAP.md#order), after step 100, on `main`; CMarket.Api's
phase 81 and ADR-108. The user asks (17 December), outside the spec's screens:

> Fix the API so that the Securities file creates the securities, then deploy to pre-prod and
> main. For choosing a date, also show a table to pick the date when the calendar icon is
> clicked.

The client's Data admin had published a `securities_20261215.csv` of eight BVMAC shares on the
pre-production site, then a price file of the same shares: every row answered "Unknown security",
SEMC included. The pre-production site runs without the demo, whose seed was the only source of
the BVMAC shares, and the Securities file was checked and kept without writing (ADR-028). Spec
section 11 says the file "creates or updates a security"; the Data admin uploads it. Decision 117
records the choices.

## Built

- **The Securities file lists and describes the shares** (CMarket.Api's `SecurityTarget`): a row
  is a share, found by its code (its id), else listed on BVMAC with its issuer, a company found by
  name and country, else added. A listed share is described again (name, ISIN, currency, shares
  outstanding, listed again if it was not), its issuer's country and sector set. An empty
  `shares` keeps the stored figure; the free float stays IMP FIN's. The rollback writes back what
  each row replaced and takes the shares it listed off the lists, their history kept; a share a
  later Securities file named, or changed since, stays as it was left.
- **The sector as the file writes it**: an existing sector when the cell names it (its code, or
  its English or French name, whatever the case, accents or punctuation: "Banque", "BANK" and
  "Banking" are one), else a new sector named as written, added on publication after an alert to
  tick, "New sector “Réassurance”: added on publication".
- **What the checks refuse**: a code another kind of security holds; an ISIN another security
  holds, or two codes of the file with one ISIN ("ISIN: the ISIN of another security", the bond
  list's wording made general); a currency the reference data lacks; a bond ("Type: a bond comes
  with the “Bond list” file"), whose terms this file does not give; a code CMarket cannot keep as
  an id (a space, an accent).
- **A calendar on every date field** (`shared/ui/form/DateInput`, `DatePicker`): the calendar
  icon is now a button, "Choose a date", which opens the month's calendar under the field (above
  it near the bottom of the window), on the field's date or today. Monday first; the days of the
  months around in grey; today underlined; the chosen day in amber. Previous and next month,
  "Today", a click on a day; from the keyboard, as the date picker dialog of the WAI-ARIA
  practices: the arrows by day and week, Home and End to the week's ends, Page Up and Page Down
  by month (with Shift by year), Enter to choose, Escape to close; Alt+Down opens it from the
  field. It closes on a click outside or when the focus leaves, and gives the focus back to its
  button. A popover in the top layer: above a modal dialog, unclipped by a scrolling panel,
  following its field. Every screen with a date field has it (IMP's session, CORR, HIST, the
  forms of transactions, alerts, RFQ, payments…).
- **Strings**: `core.json` was at 699 lines; its `form` key moved to a new area file `forms.json`
  (both languages), with the calendar's strings.

## Checked

- Vitest: the calendar (opens on the field's date, takes a click, the keyboard by day, week, month
  and year, Escape, a click outside, French names, today when empty, none on a disabled field),
  the month's six weeks, the import issues' wording; every file (735 tests), typecheck, lint,
  Prettier, no file over 700 lines.
- CMarket.Api: `ShareListingTests` (15) and `SecuritiesImportTests` (4); every suite, 2,367 tests,
  2,311 passed and 56 skipped (the SQL Server suite).
- Playwright on the API of this step (SQLite, a fresh database): `e2e/securities-import.spec.ts`
  chooses IMP's session on the calendar (axe on the open calendar: nothing found), lists a new
  share with a new sector, finds its code known by a price history file, rolls the listing back
  and finds the code unknown again; then every flow: 211 of 211, after admin's wording (below) and
  the three flows its failure left behind (RFQ ORG and TRD's, which log in as the trader it
  suspends), run again on a fresh database; no 5xx in the API's log.

## Fixed

- `e2e/admin.spec.ts` still read "Contact CMarket." on the login page of a suspended account,
  which step 100 renamed "Contact CMarkets.".

## Left

- A sector the file added stays after a rollback; its English name is the French text until a
  screen lets the Admin rename the sectors.
- The pre-production site's shares: the Data admin publishes the Securities file again (the one
  published before this step wrote nothing), its sector filled for SOCAPALM and RENAPROV, then the
  price file.
