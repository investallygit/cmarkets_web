# Step 109 · Backups of the data and their restores, on ADMCFG (L): done

Step 109 of the [roadmap](../../ROADMAP.md#order), after step 108, on `main`; with CMarket.Api's
phase 84 (ADR-111). The user asks (19 December):

> Update the system so that the Admin has a button to back up the data and to restore the data
> from what was backed up, choosing a part or the whole. In the backup, also write the estimate.

The spec asks the database's own backups (section 7: a full backup a day, a differential every
six hours, the log every fifteen minutes, a restore test each month), which Azure SQL keeps for
the operators; it has no backup an Admin makes. Decision 124 records the choices.

## Built

- **The parts** (CMarket.Api's `BackupCatalog`): every table of the database is in one of 13
  parts, most by their schema of spec section 7 (accounts and organisations, platform settings,
  plans and payments, each user's tools, directory and messaging, research, news, securities and
  reference data, prices and market data, financial statements, the Data admin's uploads, RFQ
  with its post-trade and the SVTs, the audit log), the stored files a fourteenth. Out of every
  part: the lookups the code defines (account types, permissions, modules, currencies, line
  items, macro indicators and economies), what a session or a job keeps for a while (sessions,
  one-time codes, idempotency keys, the outbox) and the backups' own list. A test fails on a
  table placed nowhere.
- **A backup** (`POST /admin/backups`): the parts chosen, every one or some, read in one
  snapshot transaction into a zip kept in the server's storage (`backups/`): each table's rows as
  lines of JSON, the stored files as they are, a list of contents last. It is made after the
  answer, one operation at a time, its progress followed by the panel (step, table, rows).
  SQL Server's message bodies stay the ciphertext they are (Always Encrypted, ADR-032).
- **The estimate** (`GET /admin/backups`): each part's tables and rows, its data in bytes as the
  database counts it, the archive's size and the seconds its backup takes, which add up for any
  choice; the total of the choice beside the space left on the server, a warning when it does
  not fit. The speeds come from the last backup made on the server, from a first measure before
  any; a restore's time comes the same way from the last restore.
- **A restore** (`POST /admin/backups/{id}/restore`): the parts chosen of a backup, in one
  transaction. Each table of a part gets the backup's rows; the audit logs (the platform's and
  the RFQ's) get back the entries they lack and lose none; the invoices' counter keeps its value;
  the stored files missing are written back, none replaced or deleted. Then every link between
  the data is checked: a link whose deletion empties it is emptied, a session or code pointing to
  an account taken away goes, and any other link the restore would break undoes it all, the
  panel naming the parts to restore with it ("1 row of net.Profiles points to usr.Users: restore
  Directory and messaging too") and offering to restore again with them. By default the restore
  first backs up what the parts hold (a backup "made before a restore"), so that it can be
  undone. Refused when the Admin's own account would not stay an active Admin.
- **Download and upload**: a backup's archive downloads as a zip, each download in the audit
  log; one downloaded before goes back in parts of 4 MB (below the web server's limit), read
  whole and listed as uploaded, or known again by its hash.
- **ADMCFG's "Backups" panel** (`features/manage-backups`, `entities/backup`): "Back up data",
  "Restore data", "Upload a backup"; the backup dialog lists the parts with their content, size
  and time, every part ticked at first, the total and how it is estimated, and a note; the
  restore dialog chooses a backup and its parts with the time of each, the backup made first,
  what is replaced and kept, and a box to tick before "Restore"; the operation running with its
  bar; the last restore, what it wrote or the links it would break; the space left; the list of
  backups (when their data was copied, where they come from, parts, size, author, status) with
  download, restore and delete. AUDT has the five actions in a group "Backups of the data".

## Checked

- CMarket.Api: Application tests on SQLite (a backup of every part and its restore after changes,
  the audit log keeping its later entries, a part restored alone, the links a part alone would
  break, the Admin locked out refused, an archive downloaded then uploaded in parts, the files
  written back, the checks of the requests, the estimates learnt from a backup), the HTTP tests of
  the routes; every suite, 2,398 tests. On SQL Server (the compose server): a backup of every part,
  the demo removed, every part restored to the row of every table (59,558 rows in 3.8 s) and a
  message's body read again (its ciphertext copied, never read); the accounts restored alone with
  every table counted the same (no deletion cascaded); a link they would break refused.
- The estimate on the development API (SQLite, the demo's 329,000 rows and 6 MB of files): 12.7
  MB in 1.6 s before any backup, against 11.1 MB in 1.1 s made; after it, 11.06 MB in 1.15 s,
  against 11.06 MB in 1.08 s.
- The web: Vitest (the estimates, the choice of parts, the upload in parts, the backup dialog),
  every file (767 tests), typecheck, lint, Prettier, no file over 700 lines; `npm run api:routes`
  gives the eight routes. Playwright on the API (SQLite, a fresh database): `e2e/backups.spec.ts`
  backs up the settings, restores them after the backup made first, downloads and deletes the
  backup, axe finding nothing in either dialog in English and French; with every flow that opens
  ADMCFG (admin, data-download, debt, eco, fx, legal, mobile-money, rfq): 30 of 30, no 5xx in the
  API's log.
