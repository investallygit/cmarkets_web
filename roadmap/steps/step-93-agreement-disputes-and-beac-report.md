# Step 93 · Screen 23's dispute and screen 24's 22 columns (S): done

Step 93 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 73. Decisions 110 and 111.

## What it built

- **Raise a dispute** (screen 23, decision 110): RFQ AGR's detail gains a "Disputes" section.
  On a concluded agreement with no open dispute, a party's Trader, Manager or Back Office sees
  "Raise a dispute" and its rule. The dialog asks a reason (1,000 characters) and up to three
  documents (a PDF, JPEG or PNG of 10 MB each); `POST /rfq/agreements/{id}/dispute` keeps them,
  writes the RFQ's audit log and tells the counterparty's trader and Back Office and both SVTs'
  accounts in the app. The detail shows a "DISPUTE · open" badge, the list a DISPUTE badge beside
  the number. Either party then closes it, "Settled amicably" or "Referred to the regulator",
  with a note (`POST /rfq/agreements/{id}/dispute/close`); the other party and whoever raised it
  are told. Each dispute stays in the section: who raised it and when, its reason, its documents,
  who closed it, how and when, the note. A dispute neither cancels nor stops the agreement; a new
  one may be raised once the first is closed. The CEO, the Middle Office, the SVTs and the Admin
  read the disputes and raise none. The demo has one open: C. Abena's on her first concluded
  agreement with T. Bekale's Bank C.
- **The BEAC report** (screen 24, decision 111): the Excel file has the spec's 22 columns, then
  the status: number, origin ("RFQ" until the firm quotes of step 94), date and time, security,
  CIU, ISIN, type, maturity, residual maturity, buyer and its SVT, seller and its SVT, face
  amount, clean price, rate, accrued interest, settlement amount, value date, account, end client
  category and residence. The last three write both parties, "buyer / seller" ("Own / Third
  party", "Bank / Individual", "CM / NR"), which keeps the count at 22: decision 111 is revised
  so. The PDF and RFQ REP's preview gain "4. By holder category": what each category and
  residence of end client bought and sold, each side of each agreement once, so each column adds
  up to the day's face amount; agreements made before the end client was asked show as "not
  stated". A report sent before keeps its 18 columns and has no part 4.
- **Fixed on the way**: an endpoint could not require a desk role's key (`posttrade:write`): the
  API's policy refused the name and answered 500. The Playwright flow found it; an integration
  test now calls the dispute's routes as the Back Office.

## Checked

- CMarket.Api: Domain 854, Application 987, API integration 353, architecture 21 tests pass; new
  tests for the dispute's rules, its notices and who may raise and close it, the holder figures,
  the 22 columns and a report of before. The SQL Server suite was not run (Docker was not
  running).
- The web: typecheck, lint, Vitest 695; every Playwright flow (202) on a copy of CMarket.Api on a
  fresh SQLite database, no answer 5xx; then `e2e/rfq-disputes.spec.ts` (the trader settles the
  demo's dispute, raises another with a document, the counterparty refers it to the regulator; the
  CEO raises none) and RFQ REP's flow (23 columns, part 4). axe finds nothing on RFQ AGR's detail
  with its disputes, both dialogs and RFQ REP's preview, in English and in French. axe found the
  list's DISPUTE badge short of contrast on a selected row: it is now coloured text, as the
  statuses.

## Left to later steps

- The origin "firm quote": step 94. A cancellation only before settlement: step 95.
