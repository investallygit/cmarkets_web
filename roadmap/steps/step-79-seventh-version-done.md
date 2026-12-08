# Step 79 · Seventh version done: README, accessibility, every flow (M): done

Step 79 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md).

- The README's status, the screens' notes and the roadmap's order brought up to date.
- Every flow, the page sweep as every account type, axe in both languages, the keyboard walks of
  the new screens; CMarket.Api's suites, its SQL Server suite, k6 on RFQ ORG and LIQ.
- The pre-production site checked with the user's login, as step 74.

## Checked (8 December 2026)

- **Every flow**: the whole Playwright run on a fresh database, 187 passed; then the `@fresh-db`
  flows of the nineteen specs that have some, each spec on a database of its own, all passed. No
  answer of the API was a 5xx. Typecheck, lint, Vitest (640), Prettier, no file over 700 lines.
- **The page sweep** (`npm run sweep`), every account type and the visitor, both languages, 1600
  and 390 px, the first account of each page at 1280, 1279, 1024, 768 and 320 px too, axe on each
  page: some 3,950 visits in two runs (the first stopped during the Trader's pages, which the
  second ran again), 322 of them on the seventh version's screens, axe on 1,440 with no finding,
  no 5xx. The sweep now knows the seventh version's four screens (58 in all): RFQ ORG, LIQ, BT and
  IMP FIN, with the LIQ tab of a share and a bond, BANGE's bank FA, BT from a portfolio and an
  optimisation, and the ids that do not exist.
- **The keyboard** (`e2e/keyboard.spec.ts`, four new walks):
  - FA: `SEMC FA` from the command bar, the Ratios and Half-yearly tabs by Enter, the published
    figures by Space, the ◆ details' dialog giving the focus back on Escape.
  - LIQ: a share shown in the calculator by its code's button, its share of volume typed, the
    sessions to exit halved.
  - BT: the strategy by the arrows, a weight typed past 100% (the run refused) and back, the
    backtest run by Enter, its results once the job is done, deleted through the dialog's button.
  - RFQ ORG: the tab reached from RFQ, the status filtered, a request's detail by the arrows, its
    Agreements PDF reached.
- **CMarket.Api**: Domain 795, Architecture 21, Application 904, integration 332; SQL Server 53
  (Docker), once the three below were fixed. RFQ ORG and LIQ under k6
  (`tests/load/rfq-org-liquidity.js`, on SQLite): 40 users for 2.5 minutes, half on RFQ ORG as
  Bank C's traders and a manager, half on LIQ as the Analyst and the Manager: 6,944 requests, none
  failed, every p95 under 10 ms (RFQ ORG's list 8 ms, a portfolio's liquidity 10 ms); 200 users:
  34,652 requests, none failed, every p95 under 8 ms.
- The README's status of the seventh version (step 73's row still said "To do"), the client and
  back-office screens.

### Found and fixed

- ADMCFG's "Demo data" restore gave back 17 of the demo's 37 years of statements and no liquidity
  score: the first versions (step 75) and LIQ's first scores (step 77) are written at start-up
  only. The removal and the restore now write them too, once the cache is emptied: its reference
  data still named the demo's securities, which the scores' rows refused.
- The SQL Server tests of steps 76 and 78 had not run (Docker was stopped): one wrote a decimal in
  the machine's culture ("15,4"), the other's owner was an Analyst without the status that type
  needs. Fixed; the others of steps 74 to 78 (the drafts, the statements' versions, the
  liquidity) passed as written.
- RFQ ORG's period cut its dates at 390 px ("09/11/2026" by 66 px): each date keeps its width and
  the second goes below the first on a phone.

### Left

- The sweep's English on French pages is the demo's data and step 50's known groups ("BVMAC
  Equities", a document's title, the Admin's specialty names, "Trading"), and DL's RFQ preview,
  which shows the file's own codes ("cancelled"). A bond's name ("COMPANY X 7.00% 2028") is its
  name, not a number the app formats.
- SVT's "Agreements to approve" was 7 px too wide once at 320 px, in the second run; a sweep of SVT
  and RFQ ORG at 390 and 320 px on a fresh database found nothing.
- k6 on SQL Server: not run this time (step 68's board ran at p95 58 ms there).
- The release on `pre-product` and the check of the pre-production site with the user's login
  wait for the user, with step 74's.
