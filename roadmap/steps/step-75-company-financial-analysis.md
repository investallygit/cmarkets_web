# Step 75 · FA: a company's financial analysis, the audited statements (screen 36) (XL): to do

Step 75 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 56 (ADR-083).

In the document, not a priority for production (the client's note). Decisions 72 and 76.

- **Contract**: `GET /securities/{id}/summary`, `/financials?statement=&period=&model=` (the
  versions, the audit status, each line's page), `/financials/source`, `/ratios?model=`; the Data
  admin's `AUDITED_REPORT` and `FIN_STATEMENTS`, the entry on screen and the approval.
- **CMarket.Api**: `fin.Statements` (issuer, year, period, model, audit status, version),
  `fin.StatementLines` (line item, value, source page), `fin.AuditReports` (the PDF, the auditor,
  the opinion, the date), `fin.Adjustments`; the three checks and the 1% flag; the approval by a
  second Data admin; section 14.7's ratios computed at publication, with its SEMC case (P/E 11.4,
  yield 6.2%, payout 70.7%, EV/EBITDA 8.5); today's statements as first versions; a migration.
- **Screen**: screen 36's FA tab (the header and its tabs, the statements with Annual,
  Half-yearly and XLSX, the key ratios and their trends, revenue and net margin, the cash flow,
  the data's source with the report's PDF); EQS's panel linking to it; IMP's two files, the entry
  and the approval.
- **Checked by**: domain tests on the checks and section 14.7's cases; a Playwright flow `@fresh-db`
  (a report and its statements uploaded, approved by a second Data admin, read on SEMC FA); axe.
