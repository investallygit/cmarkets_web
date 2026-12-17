# Step 103 · A row of an upload opened in full (S): done

Step 103 of the [roadmap](../../ROADMAP.md#order), after step 102, on `main`; the web alone. The
user asks (18 December), from a screenshot of IMP on the pre-production site, a bond list in its
preview with its cells cut to the panel's width ("CM00…", "Repu…", "SOVERE…") and row 4 selected:

> Update it so that a click on an item shows a popup of its details.

The table showed a row as far as its columns fit, and a click only selected it ("Row 4
selected."). Decision 119 records the choice.

## Built

- **The row's dialog** (`widgets/current-upload-panel/ui/ImportRowDialog.tsx`): a click on a row
  of the current upload, or Enter on the row selected, selects it and opens "Row N": where it
  stands (new, changed, unchanged, an alert to check or checked, an error), its line in the file
  and whether it was fixed on screen; while the file waits for its publication, what to do with it
  ("Check the sector against the issuer's records, fix the row if needed, then tick “Alert
  checked”."); its checks whole; then each column of the file with its value as read, dates and
  figures in the user's format, the stored value under a value the row changes, an error's value
  red and underlined, an alert's yellow, an empty cell said so. "Alert checked" for an alert, Fix
  row, Previous and Next through the rows the table shows, its filter kept ("4 of 33"), and Close.
  The values scroll from the keyboard; at the first or the last row the focus moves to the other
  arrow.
- **DataTable's `onRowOpen`**: a click opens the row once it is selected, and so does Enter; the
  arrows still only move the selection.
- **Fix row from the panel or the dialog**: FixRowDialog moves from ImportActions to the panel,
  which both open; the row's dialog closes first and the focus goes back to the table.

## Checked

- Vitest: DataTable (a click selects, then opens; the arrows only select; Enter opens), the dialog
  (each value whole, the stored one, the sector's hint and its tick, Previous and Next with the
  focus, Fix row, a published file without Fix row or hints), the panel (a click opens the row,
  Fix row from there types it again, the sector's sentence); every file (742 tests), typecheck,
  lint, Prettier, no file over 700 lines.
- Playwright on the API (SQLite, a fresh database): the flows that ticked an alert or fixed a row
  from the panel (the CEMAC sovereign yields, the prices with errors, the macro file, the index
  list, the Securities file) do it from the row's dialog; `e2e/securities-import.spec.ts` opens
  the new share in full, checks the dialog with axe, ticks its alert there and closes it with
  Escape, the focus back on the table. Every flow: 213 of 213, no 5xx in the API's log.

## Fixed

- The sentence under the table for the Securities file's new sector read "check the volume
  against the issuer's records": an alert on a column other than a figure's fell back on the
  volume. It names the sector, and a column it does not know makes it "check the row".

## Left

- The dialog goes through the rows the panel shows: its one page, 200 rows at most.
- The other back-office tables (CORR's log, the history) keep their cells cut: a click on their
  rows already opens what they name.
