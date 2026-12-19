# Step 110 · What loading the pre-production site showed, fixed (M): done

Step 110 of the [roadmap](../../ROADMAP.md#order), after step 108 (step 109, the backups, ran
beside it in another session), on `main`; CMarket.Api's phase 85. The client asks (19 December):

> Can you please on your side try to load data on pre prod for the entire app (non automated data)
> […] You will come across the issue we met too.

The whole upload was tried on the pre-production site on 19 December, 33 files of fictitious
companies, one at a time on IMP, then rolled back. It met the client's issue and a few more; the
user asks to fix them. Decision 125 records the choices.

## What the test found

- **Current prices stuck on an old session, every share at 0.00%.** The client's prices of
  15/12/2026 and index levels of January to March 2024 were published on 17 December, just before
  step 102 let the files give a first quote or level; the history files of 18 December then gave the
  shares their first quotes on their own last session (SEMC at 45,950 on 29/02/2024 while its close
  of 15/12/2026, 53,000, was stored), and BVMAC-A its level of 15/01/2024.
- **One file per session for the index levels**: the BVMAC indices file refuses a row of another
  session, so the client uploaded about sixty files for December 2023 to March 2024.
- **An index at 0.00 on its profile**: its closes older than the 400 days the profile reads, or its
  first level, which opens at its own close, unmoved, and was not counted.
- **The Bond list refused** ACT/365 and the figures Excel saved as 2E+11.
- **Small points**: "52-week high / low 0 / 0" on a share without a price, "Close of" today on an
  index without a close, YCRV's legend naming a comparison curve the country did not have.

## Built

- **The quote and the level follow the latest session stored**, whatever the order of the files
  (`PriceTarget`, `IndexTarget`, `QuoteWriter`, `StoredCloses`): a security without a quote takes its
  first at its latest session stored, the file's or a later one; a quote left on an older session
  than the stored prices moves to the latest; a session opens at the latest close stored before it,
  however far back, when no close is stored on the session before (the client's next daily file
  then changes from 15/12/2026's close, not from 2024's). The same for the index levels.
- **"Index history"** (`index-history`): the levels of past sessions in one file (date, index,
  value), as the price history gives the prices; once, at launch, or to fill a gap. In the guide's
  third step after the daily prices, before the BVMAC indices file, which stays one session's; its
  template, its example (the example set now has 28 files, `09_index_history.csv`), its rules and
  columns in the guide, in English and French.
- **The index profile** reads back from the index's last close, however old, and counts the
  session of the level now once its close is stored; a level behind the stored closes is left out.
  An index without any close says "No close yet" instead of today's date.
- **The Bond list** reads ACT/365 (and ACT/365 FIXED) as ACT/365F; any figure written in scientific
  notation (2E+11, 2,5E+10) is read, with an alert to tick, "read as 200,000,000,000: check it is the
  full figure, which Excel may have rounded"; the rules list the four day counts and the alert.
- **Small points**: a share without a price shows "—" for its 52-week range; YCRV draws no
  comparison curve, nor its legend, for a country without points at that date.

Not changed: the Top movers' Gainers tab ranks every share by change, as the demo's tests expect;
a rollback of a Securities file still leaves a sector it added, which the company it created keeps
(its share is taken off the lists, not deleted, as step 101 chose); the seniority SECURED, which
the client's Bond list wrote, is a question for the spec's author
([open questions](../open-questions.md)).

## Checked

- CMarket.Api: every suite, 2,392 tests (56 skipped without SQL Server); new `LatestSessionTests`
  (a first quote at the latest stored session, a quote moved from an older one, a session opening
  after a gap, the index history, an index profile of 2024 and of one level), the cells, the Bond
  list and the index history in `Domain.Tests`, the example set of 28 files uploaded whole.
- Web: typecheck, lint, Prettier, Vitest (757 tests); Playwright on the API (SQLite, a fresh
  database): `import-guide`, `index-profile`, `index-list-import`, `securities-import`,
  `bond-pricing`, `analysis`, `security-profile` and `smoke`, 31 of 31 (one BP flow failed once at
  the start and passed again, with and without the change).
