# Step 74 · The first wave checked and brought to the pre-production site (M): to do

Step 74 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md).

- **Checked**: the whole suites of both repositories (typecheck, lint, Vitest, Playwright with the
  `@fresh-db` flows, CMarket.Api's suites, its SQL Server suite for the migrations), the page
  sweep as every account type, axe in both languages.
- **Released** on `pre-product` when the user asks: both deployments, the migrations on the
  pre-production database (the Trader role's keys, the plans of the accounts the Admin created).
- **Checked live** with the user's login, the codes going by e-mail only: every Trader's 11
  entries, a draft kept then discarded, a request published through window ②, RFQ ORG, ETFS and
  an ETF's profile in XAF. Publishing there needs the Admin to turn the RFQ on and a licensed SVT
  bank with its SVT accounts first.

## Checked so far (8 December 2026)

- CMarket.Api, after step 73: Domain 751, Architecture 21, Application 891, integration 325. A new
  SQL Server test, `RfqDraftsMigrationTests` (RfqDrafts and RfqOrgPreferences: "My RFQs only" off
  for the existing users, the drafts' CHECKs, a draft deleted with its author, one idempotency key
  a user and key, the idempotent script, and back), waits for the SQL Server suite to run.
- Web: typecheck, lint, Vitest 616.
- Playwright on a fresh database, the whole suite at 01:07 in Douala: 173 passed, 2 failed.
  - RFQ ORG's flow ran past the default 30 s on a busy machine: 60 s now, as the other long flows.
  - The CEMAC sovereign yields' flow is tied to the hour: the session's weekly file, the 6.90% its
    second upload replaces, is published at 17:30 (the demo's once that time has passed), so the
    flow failed on a weekday before then. It now publishes that point first when the session has
    no file yet, and passes at 04:50 in Douala on a fresh database.
- The `@fresh-db` flows, each spec on a fresh database: 13 of 16 passed; the 3 others were the
  seventh version's changes not yet carried into them, fixed and passing:
  - `rfq.spec.ts`: with the RFQ switched off, the Trader keeps RFQ in the menu, read only with its
    reason (step 70), where the flow expected the entry gone.
  - `svt-approval.spec.ts`: `POST /rfq` saves a draft since step 71; the flow publishes it through
    window ② (`/confirmation`, then `/publish`).
  - `auctions.spec.ts`: "no BTA 52 wk on the day" read the panel's text, which runs on from row to
    row and matched another auction of the day with a later BTA 52 wk: checked row by row.
- No answer of the API was a 5xx in any of these runs.
- Found with step 75's runs, the morning after:
  - RFQ ORG's flow did not time out from a busy machine: `admin.spec.ts`, before it, suspends L.
    Ella, whom it logs in as. That flow now reactivates her at its end (with the reason the window
    asks); both pass on one database.
  - The CEMAC flow's weekly point may already stand in the morning too: it is now always
    uploaded, its "Replaces" alert ticked when it shows.
- Still to run: the page sweep as every account type in both languages (started, stopped after
  the Analyst's English pages: some 2,600 page visits in all, two to three hours), and the SQL
  Server suite, which needs Colima (stopped on this machine).
