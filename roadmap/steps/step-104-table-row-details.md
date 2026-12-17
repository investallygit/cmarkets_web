# Step 104 · Rows in full on the other tables that cut them (S): done

Step 104 of the [roadmap](../../ROADMAP.md#order), after step 103, on `main`; the web alone. The
user asks (18 December), after step 103 opened IMP's rows in full:

> Check where else the same is needed, and add it.

Every table of the app was looked at (75). Most rows already open something: a detail panel
beside the table (ADM's accounts, AUDT, RFQ, SUB, MOD), a page (a security, an index), a form
(CORR's corrections, the transactions) or a menu. Those whose rows opened nothing, and whose text
columns the table cuts, now open in full (decision 119, extended).

## Built

- **DataTable's `rowDetails`** (`shared/ui/RowDetailsDialog.tsx`): given a title for a row, a click
  on it, or Enter, opens a dialog of each column's header and cell as the table draws it, on as
  many lines as it needs; Previous and Next go through the rows as shown, sorting included
  ("2 of 9"), the focus moving to the other arrow at an end; Close or Escape gives the focus back
  to the table.
- **The tables that take it**:

  | Screen                 | Table                    | Cut before       |
  | ---------------------- | ------------------------ | ---------------- |
  | EODH, IMP (Data admin) | The EODHD loads          | the error        |
  | USER (Admin)           | The download log         | the settings     |
  | DL                     | The preview              | many columns     |
  | Media payments (Admin) | The clicks of an anomaly | the headline     |
  | APE                    | The public bond issues   | issuer, arranger |
  | DES of a bond          | The payment incidents    | the note         |
  | CFG, Balance           | The ledger               | the description  |

- Left as they were: the tables of figures, which the table never cuts (it widens a column
  rather than cut a figure), and those whose cells hold controls (the news statements' buttons,
  RFQ's answers).

## Checked

- Vitest: DataTable (a click opens the row in full, its headers and cells, Previous and Next in
  the sorted order with the focus, Close); every file (743 tests), typecheck, lint, Prettier, no
  file over 700 lines.
- Playwright on the API (SQLite, fresh databases): `e2e/auctions.spec.ts` opens the new public
  bond issue in full on APE, its nine columns, its coupon and arranger, and closes it with Escape.
  Every flow: 212 of 213 at the first run, this check expecting eight columns where APE has nine
  ("Raised"); fixed, the auctions flows 3 of 3 on a fresh database; no 5xx in the API's log.
