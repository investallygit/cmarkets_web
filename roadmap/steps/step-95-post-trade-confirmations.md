# Step 95 · RFQ PTM: confirmations, the CRCT instruction and statuses (screen 46, part 1) (L): done

Step 95 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 75. Decisions 107 and 114; it needed step 92.

## What it built

- **The tab** (screen 46): RFQ PTM, "Post-trade", a tab of the RFQ after Agreements, for the
  members of an organisation: its Back Office acts, its Middle Office, CEO and traders read. Three
  panels, the bottom of the mockup (reconciliation, contract notes) left to step 96:
  - the counters: our side awaiting our confirmation (those past the deadline beside it),
    instructions to issue, unmatched, delivery fails, settled over 7 days;
  - the agreements in post-trade, the latest concluded first, from the reader's side: agreement
    (a "!" past the deadline), security, side, counterparty, face, price or rate, value date,
    account, the front confirmation (the conclusion's time), our back office and theirs, the
    instruction's version, matching and settlement. Filters: the stage and the conclusion's
    days (the last 90 by default); XLSX export. The Back Office's "Import statuses" in the title
    bar;
  - the CRCT matching instruction of the agreement picked: its stage and the back offices'
    deadline; the four confirmations (each party's front, by dealing, and its back office, its
    signatures and its decisions); the CRCT status; the fields of article 17-2 (type of
    transaction, security with CIU and ISIN, nominal value, number of securities, face, clean
    and dirty price, accrued interest, rate, amount, trade and settlement dates, buyer and seller
    with their CRCT members, end clients and signatories), as issued or as they will be; the
    instruction's version, its issue and its SHA-256, as PDF and XLSX.
- **Confirming** (decision 114): a signatory of the party's Back Office presses "Confirm", or
  "Reject" with a reason the other Back Office reads. Above the Admin's threshold (XAF 1 billion)
  two signatories sign; a rejection voids the signatures before it, and the party may confirm
  afterwards. The deadline (30 minutes, the cut-off at the latest) is shown; a late confirmation
  is taken and marked.
- **The instruction**: issued by the confirmation that completes both parties, version 1, its
  fields kept with their SHA-256; after the CRCT's rejection a signatory issues it again
  (version 2). Each party reads its own end client only.
- **The CRCT statuses** (decision 107): keyed in from the detail ("Key in a status", the statuses
  that follow the current one; settled or failed from the settlement date; a fail names the
  party that failed) or imported (a CSV or Excel template, a row per agreement, all rows or
  none). A delivery fail is told to both traders, both Back Offices and both SVTs' accounts, and
  adds a failure to the failing party's completion ratio (cause "delivery fail at the CRCT").
- **Cancellation** (screen 23): a settled agreement is no longer cancelled; the cancellation of
  one matched says that both instructions must also be cancelled with the CRCT.
- **ADMCFG**: "Back offices (RFQ PTM)", the confirmation window and the two signatures'
  threshold, audited together.
- Live on `/hubs/rfq`: `BackOfficeConfirmed`, `InstructionIssued`, `SettlementUpdated`.
- **The demo**: S. Ondoa (Bank C) and G. Mendo (Pension fund G), Back Office signatories. Bank
  C's agreements with Pension fund G are confirmed, matched, the first settled; Bank C confirmed
  its side of its agreement with Insurer F; Asset manager A's agreements with Bank C wait for
  both back offices, for the flows.

## Checked

- CMarket.Api: Domain 868, architecture 21, Application 998 and integration 357 tests pass. Three
  integration tests were brought up to date: the admin's RFQ settings and an agreement's details
  name the new fields, and Bank C's plan costs four seats with S. Ondoa. New tests: a party's
  confirmation and its signatures, the deadline, the statuses' order, the reissue; the flow from
  both confirmations to the settlement, two signatures, a rejection, a fail in the completion ratio
  and its notices, the import all or none, who reads and who acts; over HTTP the contracts, the PDF,
  a status keyed in and imported, 403 and 404. The SQL Server suite was not run (Docker was not
  running): the migration `PostTrade` was tried on SQLite.
- The web: typecheck, lint, Vitest 705; `e2e/rfq-post-trade.spec.ts` (M. Ngono and S. Ondoa
  confirm Asset manager A's first agreement with Bank C, the instruction's PDF, the statuses up to
  "Settled", C. Abena reads without acting) on a fresh database. axe finds nothing on the tab
  with a settled agreement and with one awaiting the back offices, the status dialog of a fail
  without its party, the rejection with its error, the import dialog and ADMCFG, in English and
  in French.
- The whole Playwright suite on a fresh database: 200 of 202. USER now counts 352 Traders and
  213 Portfolio managers, Bank C's plan 4 users (S. Ondoa, G. Mendo), and RFQ's tabs list RFQ
  PTM: fixed and passing again. The CEO's flow failed as in step 94, the API having started
  before 00:50 in Douala; it passes on an API started after.
- A screenshot showed the list's cells cut: the back office became two columns ("Our BO", "Their
  BO") and the list takes 8 columns of 12.

## Left to later steps

- The reconciliation of the CRCT statements and the contract notes: step 96.
- An SVT's delivery fails among its incidents: screen 47, step 97 (they are in
  `pt.SettlementStatus`).
- The Admin's reading of the post-trade, logged in the audit log (decision 113).
