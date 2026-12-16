# Step 99 · Eighth version done: section 17, README, accessibility, every flow (M): done

Step 99 of the [roadmap](../../ROADMAP.md#order), the last of the
[eighth version](../eighth-version.md); CMarket.Api's phase 79 and its operations.

## What it does

- **Section 17**, requirement by requirement: each line of its table checked on its screen;
  the information barrier tested on every new route (another organisation's data: 404); staff
  reads of post-trade and SVT reports in the audit log; the non-resident flag in post-trade.
- README's status, the screens' notes, the roadmap; axe on every new and changed screen in French
  and English; every Playwright flow on a fresh database.
- Deployed and checked on the live site as each account type, the Back Office and Middle Office
  included.

## Section 17, requirement by requirement

| Requirement (text)                                           | Where it is built                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------ |
| OTC trading on a platform (Convention, art. 8)               | RFQ, AGR, REP, QTE, PTM (steps 44 to 47, 94 to 96)           |
| Trade terms (art. 9)                                         | RFQ and quote forms, agreement PDF, instruction (91, 94, 95) |
| T+2 value date by default (art. 9)                           | RFQ and QTE (steps 91 and 94)                                |
| Front, middle and back office (art. 6, 7; II-1-c)            | Back Office and Middle Office roles, RFQ LIM (step 92)       |
| Two confirmations per party (art. 10)                        | RFQ PTM (step 95, decision 114)                              |
| Bid and offer shown, trades at posted prices                 | RFQ QTE (step 94)                                            |
| Lots: BTA XAF 1,000,000, OTA XAF 10,000 (Reg. 03/19, art. 4) | RFQ and QTE's checks (steps 91 and 94)                       |
| BTA interest in advance, 360 days; OTA 365/366               | Pricing, BP, RFQ, QTE (step 91)                              |
| CRCT unique identification code (CIU)                        | Securities master, PDF, instruction (steps 91 and 95)        |
| Complete matching instruction, signatures (art. 17-2)        | RFQ PTM (step 95)                                            |
| Cancellation by both parties before settlement (art. 17-3)   | RFQ AGR and RFQ PTM (steps 46 and 95)                        |
| Statement anomaly within 7 days (art. 16-4)                  | RFQ PTM's reconciliation (step 96)                           |
| Delivery fail (Reg. 03/19, art. 25)                          | RFQ PTM's status, the completion ratio (step 95)             |
| Contract note to the client (art. 16)                        | RFQ PTM's contract notes (step 96)                           |
| Own and third-party split, holder categories                 | Client fields (91, 94), BEAC report's 22 columns (93)        |
| Weekly and quarterly SVT reports (II-2-c)                    | SVT REP (step 97)                                            |
| SVT criteria and sanctions, contacts before 31 January       | SVT REP (step 97)                                            |
| SVT status open to brokerage firms                           | SVT firms on the SVT profile (step 92)                       |
| Non-competitive bids, Treasury payment incidents             | AUC, DEBT, the bond profile, CAL (step 98)                   |
| SVT Association code of conduct                              | Its acceptance on SVT REP, its versions on ADMCFG (97)       |
| **Governance**: CMarket never quotes nor settles             | No CMarket account answers, posts or settles (by design)     |
| Information barrier, staff access named and logged           | This step (below)                                            |
| AML at registration; a non-resident flagged to the BO        | USER's AML check (step 92); the NR flag (this step)          |
| Disputes from screen 23                                      | RFQ AGR's disputes (step 93)                                 |

## What it built

- **The information barrier, tested** (CMarket.Api's `InformationBarrierTests`): another
  organisation's agreement answers 404 on every post-trade route (the agreement, confirm, reject,
  the instruction and its PDF and XLSX, the settlement, the contract note and its PDF), on RFQ AGR's
  detail and its dispute; another's statement break, another trader's quote (amend, withdraw),
  another organisation's member (desk roles) the same; another organisation's trader in the
  Middle Office's limits is refused (400). An SVT reads only its own reports.
- **CMarket's staff reads, named and logged** (decision 113): the Admin opening an agreement on
  RFQ AGR writes "Agreement read by CMarket staff" in AUDT, once a day per agreement and reader;
  RFQ REP gains "SVT reports sent", the SVTs' weekly and quarterly reports as sent (the SVT, the
  report, its state and resends, when), each downloaded as the SVT's XLSX and written to AUDT as
  "SVT report downloaded by CMarket staff". The staff reads no organisation's post-trade: RFQ PTM
  is its members' only.
- **The non-resident flag**: RFQ PTM's list marks NR the agreements of a non-resident end client of
  the reader's organisation, and the detail asks its Back Office to check the exchange control
  before the settlement (Regulation 03/19, art. 32).
- **AUDT**: the actions it did not name yet (the public offers and the calendar events of the
  sixth version, the payment incidents of step 98), the staff reads in their own group, the SVT
  compliance's two settings of step 97, the five new targets.
- `e2e/section17.spec.ts`: G. Mendo sees the NR flag and the check; the Admin downloads Bank E's
  report and opens an agreement, both in AUDT.

## Checked

- CMarket.Api: see its phase 79. Domain 886, architecture 21, Application 1,009 and integration
  367 tests pass, `InformationBarrierTests` new. The SQL Server suite was not run (Docker was not
  running); this step adds no migration.
- The web: typecheck, lint, Vitest (718); `openapi-routes.txt` refreshed from the API (2 routes).
  `e2e/section17.spec.ts`: G. Mendo (in French) sees the NR flag and the check; the Admin
  downloads Bank E's report and opens an agreement, both in AUDT, once however often it runs.
  axe finds nothing on RFQ PTM's NR row and the detail's check, RFQ REP's "SVT reports sent" and
  AUDT with the staff reads, in English and French.
- The whole Playwright suite on a fresh database of the API's copy: 225 of 243 at once, no 5xx
  from the API; the 11 specs of the 18 others (the `@fresh-db` flows and those whose counts the
  flows before them change) each run again on a fresh database, all pass.
- Not checked on the live site: that needs the push and the deployment of steps 92 to 99.

## Checked on the live site (16 December 2026)

Steps 92 to 99 pushed and deployed (the site's build and the API's deployment green). Read only:
the page sweep as the 11 demo logins and a visitor, 2,343 page visits, and each GET route without
parameters as 8 account types, 1,392 calls: no 5xx. Found and fixed:

- The API's SQL Server suite failed (1 of 56): ADMCFG's restore of the demo, after its removal,
  left the eighth version's demo out (Bank E's SVT REP, Asset manager A's limits and desk roles,
  the SVTs' States and so the quotes). The two seeds took what the removal keeps (the code of
  conduct, Asset manager A's AML check) for a sign of having run; they now look at what it
  empties (the reports, the limits). See the API's phase 79.
- AUC's latest results cut the French names without an ellipsis ("BTA 26 se"): the ONC badge of
  step 98 had put the name in a flex box. The name truncates itself again and takes the panel's
  room left by the figures (`4fr`): whole at 1,600 px, the two names with a badge truncated.
- SVT REP at 390 and 320 px: the weekly and quarterly reports' captions pushed the period's
  buttons out of the bar, "Nothing to measure yet" ran out of its tile and the line ran into its
  CIU. The captions truncate, the buttons never shrink, the CIU keeps one line.

The live demo has no data of the eighth version: since 28 November its start-up seeds no demo,
and the one it has predates steps 92 to 99 (no Back Office or Middle Office, no G. Mendo or
C. Ebanda, no quote). Restoring the demo on ADMCFG writes it, the Admin's decision.

The fixes pushed and deployed the same day: the API's CI green, its SQL Server suite included
(the demo restored whole after its removal), and the site checked again, read only: AUC whole in
French at 1,600 px, SVT REP whole at 390 and 320 px.

## Still to do

- Showing the eighth version on the live demo: the Admin restores the demo on ADMCFG, or gives
  the roles on USER.
- The texts section 17 still lists to obtain: the SVT Association's code of conduct, the CRCT's
  membership agreement, the format of the weekly report and of the trade declarations, the SVT
  specifications of the States other than Cameroon ([open questions](../open-questions.md)).
