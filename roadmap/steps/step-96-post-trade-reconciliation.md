# Step 96 · RFQ PTM: reconciliation and contract notes (screen 46, part 2) (M): done

Step 96 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 76. Decisions 107 and 108; after step 95.

## What it built

- **The tab's bottom** (screen 46): two panels under the agreements and the instruction, the
  reconciliation on the left and the contract notes on the right, as the mockup.
- **The counters** gain "Statement breaks" (those not resolved; the next deadline, or how many
  are past it unreported) and "Contract notes to send".
- **Reconciliation** (decision 107): the Back Office imports a CRCT statement from the panel's
  title bar, in CMarket's template (CSV or Excel: date, security by its ISIN, CIU or code,
  Received or Delivered, face amount, amount, reference), with the day it was received (today
  by default) and the account keeper; all rows or none, the errors listed by row; the same file
  is refused the second time. CMarket matches each movement with the organisation's agreements of
  its day that the CRCT matched or settled, by security, day and direction, the same face amount
  first. The breaks: a movement CMarket has no agreement for, an agreement missing from the
  statement, a face amount or an amount (more than 1 XAF) that differs. Each break is to report
  within 7 days of the receipt (CRCT General Rules, art. 16-4): the list, those to resolve first,
  shows the deadline and the days left, amber, red once past.
- **A break** opens in a dialog: the statement, the movement, the agreement, the deadline. The
  Back Office reports it once, by an e-mail to the account keeper's address (the last one used
  offered) with a message, itself in copy, then marks it resolved saying how. The others read it.
  CMarket reminds the Back Office in the app 2 days before the deadline, once per statement.
- **Contract notes** (decision 108): the panel lists the live third-party agreements of the
  last 90 days, those to send first. The Back Office opens one to write the end client's name and
  address, which CMarket keeps for that note only, then "Save and download PDF" or "Send by
  e-mail" to an address it enters; the note is then sent, and a corrected one may be sent again.
  The PDF, in the writer's language, gives the transaction, the security with ISIN and CIU, its
  maturity, face, number of securities, clean and dirty price, accrued interest, rate, amount,
  trade and value dates, the SVT, and that the security can be traded until its maturity with
  any SVT (Regulation No. 03/19, art. 16). The others read the note's status, never the client.
- The agreements' export gains the column "Contract note"; the detail carries the note.
- Live on `/hubs/rfq`: `BreakDetected`, a statement imported with breaks.
- **The demo**: Bank C's statement of the value date of its settled agreement with Pension fund
  G, received at most 3 days ago, matches it and carries a delivery CMarket has no agreement for:
  an open break, its deadline ahead.

## Checked

- CMarket.Api: Domain 873, architecture 21, Application 1,001 and integration 359 tests pass;
  the post-trade's key lists gained the new fields, the jobs' lists the reminder. New tests: the
  matching, a break's deadline, reminder, report and resolution, a contract note; the statement
  matched against the settled agreement, a break reported by e-mail then resolved, all rows or
  none, the same file once, the reminder once, a contract note written, downloaded and sent and
  read by the Back Office alone; over HTTP the contracts, 409, 404 and 403. The SQL Server suite
  was not run (Docker was not running): the migration `ReconciliationAndContractNotes` was tried
  on SQLite.
- The web: typecheck, lint, Vitest 708; `openapi-routes.txt` refreshed from the API (7 routes).
  `e2e/rfq-post-trade.spec.ts` gains S. Ondoa's flow: a statement with one break, reported then
  resolved, and a contract note downloaded then sent; both flows pass on a fresh database. axe
  finds nothing on the tab, the break's dialog (reading, reporting without an address,
  resolving, read only for a trader), the import dialog and the contract note's dialog with its
  errors, in English and in French.
- The whole Playwright suite on a fresh database: 191 of 203 on a machine loaded at 150, the 12
  others timeouts outside RFQ PTM; the 12 run again on a fresh database pass.
- A screenshot showed the statement's column cut: it is wider, and the notes' last column is
  "Note".
- **A fix in the API**: the spec's `pt.Statements` and `pt.StatementLines` are
  `pt.CrctStatements` and `pt.CrctStatementLines`, SQLite having no schemas and the
  fundamentals owning those names.

## Left to later steps

- The CRCT's own statement format, once obtained: a reader of it beside the template's.
- An SVT's delivery fails among its incidents: screen 47, step 97.
- The Admin's reading of the post-trade, logged in the audit log (decision 113).
