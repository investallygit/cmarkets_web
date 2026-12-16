# Step 97 · SVT REP: the SVT's compliance (screen 47) (L): done

Step 97 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 77. Decisions 109 and 112; after steps 94 and 95.

## What it built

- **SVT REP** (screen 47), REP "Compl." in the SVT's menu after AGR, as the mockup; the State
  (those that licensed the SVT) and the period (the year to today) above the panels, which the
  address keeps (`?state=&year=`), and "Primary allocations".
- **The counters**: auction attendance, share of amounts awarded, resale of subscriptions,
  secondary market share, average posted spread against the BEAC's reference, incidents over 12
  months, each with its threshold for the State; green once met, red below, the incidents amber
  from the first. Below a minimum, the alert says what is still needed by 31 December: the
  auctions to attend, the award, the secondary sales, the trades (an estimate: the Treasury's
  quarterly share is the reference).
- **The sources**: CMarket's concluded agreements the SVT is a party to or settles for a party
  (RFQ and firm quotes), its firm quotes for the spread, the off-platform trades it imports in
  the `SVT_TRADES` template (decision 112: reference, date, security by ISIN, CIU or code, Buy or
  Sell, face, price for an OTA, rate for a BTA, the client's category and residence; all rows or
  none, the errors by row; a reference already declared corrects its trade), the allocations it
  keys against screen 33's auctions (bid and awarded), and the delivery fails of screen 46 its
  organisation caused, the incidents.
- **The weekly report**: the last week over first, the weeks before and after a click away; for
  each BTA and OTA line of the State the trades, buys, sells, average price (a bond) or rate (a
  bill), low and high, the total, the sources and the rule.
- **The quarterly report**: the quarter under way to today, the activity by residual maturity,
  client type and geographic zone (the State, other CEMAC States, outside), by face amount; due
  within 10 days of the quarter's end.
- **Approval and sending** (decision 109): each user of the SVT approves the figures as they are,
  once; the second approval makes "Send" possible, which e-mails the Excel file and a PDF summary
  to the State's Treasury, the central bank and the SVT's back office in copy, the Admin's
  addresses; on Monday at 12:00 the job sends the last week's reports two users approved. Figures
  that change after a sending (a trade declared late) need two approvals again and go as a
  correction, "Resent (correction)". The other SVT accounts are told in the app when one approval
  is missing, and of a week with trades not sent by Monday 12:00. "Download XLSX" at any time.
- **The submission history**: each report approved or sent, its date, status and approvals.
- **Contacts and commitments**: the four declared contacts (front office, back office, risk
  control, compliance and AML), edited in a dialog; due to the regulator by the next 31 January,
  marked as sent, a reminder on 15 January; the SVT Association's code of conduct, read and
  accepted on behalf of the SVT, asked again at each new version.
- **ADMCFG** gains "SVT compliance": each CEMAC State's minimums, the incidents that suspend and
  its Treasury's and central bank's addresses, saved a State at a time; a new version of the code
  of conduct, how many SVTs accepted the current one. Audited.
- An SVT reads its own figures only; no ranking.
- **The demo**: Bank E's second SVT account, C. Ebanda, approves the reports, B. Sima staying its
  one approver of agreements; Cameroon's and Gabon's addresses; the code 2026-1 accepted by
  B. Sima on 12/10/2026; Bank E's four contacts not sent yet; its bids at seven in ten of
  Cameroon's auctions; off-platform trades of the last weeks; the mockup's history (three weeks
  sent, the oldest corrected, the last quarter). The last week's report waits for its approvals.

## Checked

- CMarket.Api: see its phase 77. The SQL Server suite was not run (Docker was not running): the
  migration `SvtCompliance` was tried on SQLite.
- The web: typecheck, lint, Vitest (the display helpers, the SVT's menu with REP);
  `openapi-routes.txt` refreshed from the API (22 routes). `e2e/svt-compliance.spec.ts`: B. Sima
  and C. Ebanda approve the last week, C. Ebanda sends it, the history shows it; a file refused by
  row; an allocation keyed; the contacts marked as sent. The SVT's menu in `rfq.spec.ts` and
  `svt-messaging.spec.ts` gains REP. axe finds nothing on the screen, its four dialogs (an import
  with its errors) and ADMCFG's panel, in English and in French.
- The whole Playwright suite on a fresh database of the API's copy: 219 of 239 at once; the 13
  specs of the 20 others each run again on a fresh database, all of them pass. C. Ebanda makes
  USER's SVTs 4 and SUBS's active subscriptions 1,872 (2,084 listed); flows the earlier steps of
  the eighth version had left behind are brought up to date: the directory counts step 94's and
  95's accounts (1,183, Managers 213), ADMCFG's SVT table its kind and States (step 92) and its
  second window (step 95), the SVT approval's wording "the firm's" (step 92), and its request
  and answers name their end client (step 91).
- Fixed while checking: the alert's and the import errors' lists kept their list role, and the
  quarterly report scrolls with its panel, for axe; the quarter's due date reads its tenth day.
- **Fixed in the API**: the demo's removal script lacked step 92's limits and step 96's
  statements, breaks and contract notes; it deletes them, and the SVT tables.

## Left to later steps

- The formats and addresses the BEAC and the Treasuries will give; the code of conduct's text,
  from the SVT Association (open questions).
- The share of amounts awarded per category of security (one figure across them for now).
- CMarket's staff reading an SVT's reports, logged (decision 113): no staff screen reads them yet.
