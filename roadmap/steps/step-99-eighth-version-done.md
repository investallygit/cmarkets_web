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

## Still to do

- Deploying, then checking on the live site as each account type, the Back Office and the Middle
  Office included: after the push of steps 92 to 99.
- The SQL Server suite, once Docker runs: the migrations of steps 92 to 98 were tried on SQLite.
- The texts section 17 still lists to obtain: the SVT Association's code of conduct, the CRCT's
  membership agreement, the format of the weekly report and of the trade declarations, the SVT
  specifications of the States other than Cameroon ([open questions](../open-questions.md)).
