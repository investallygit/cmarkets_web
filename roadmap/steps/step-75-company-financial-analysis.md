# Step 75 · FA: a company's financial analysis, the audited statements (screen 36) (XL): done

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

## Design (8 December 2026)

- **Versions beside the accounts as they are**: `fund.FinancialReports` stays what the screener,
  EQS's peers and DES's ratios read: the published figures, written again when a version is
  published. The versions live in `fund.Statements` (issuer, fiscal year, period Annual or H1, model
  Company, audit status, version, state Draft, Submitted, Published or Superseded, the report it
  rests on, who entered and who approved), `fund.StatementLines` (line item, value, source page,
  the prior year's comparative as this report restates it) and `fund.Adjustments` (line item,
  amount, explanation); `fund.AuditReports` holds the PDFs (auditor, opinion, publication date,
  standard). At start, accounts without a version get a first one, published and "unaudited", as
  phase 52 gives the Trader's keys back.
- **The company template** (domain `FinancialTemplate`): the lines entered and those worked out.
  Income statement: revenue, purchases and external charges, staff costs, EBITDA (worked out),
  depreciation and amortisation, operating profit (worked out), net financial result, income tax,
  net income (worked out), EPS, DPS, payout (worked out). Balance sheet: fixed assets,
  inventories, trade receivables, other current assets, cash; capital and reserves, net income of
  the year, financial debt, trade payables, other current liabilities; the totals, equity, current
  assets and liabilities and net debt worked out. Cash flow: operating cash flow, capex, free cash
  flow (worked out), dividends paid, other flows, change in net debt (worked out), closing cash.
  The bank template comes with step 76.
- **The checks** on the published figures: assets = liabilities, the income statement's net
  income = the balance sheet's, the cash flow's closing cash = the balance sheet's cash (a
  million of rounding allowed); any fails, and the entry cannot be submitted. A comparative more
  than 1% away from the published prior year is flagged, not blocking.
- **The entry**: `AUDITED_REPORT` is a PDF with its fields, stored at once; `FIN_STATEMENTS` is a
  draft entered on IMP's grid or filled from a CSV (`code;fiscal_year;period;audit_status;
line_item;value;source_page`, the earlier year's rows taken as comparatives), submitted, then
  approved or returned by another Data admin. Approval publishes: the version before is
  superseded, still readable; the ratios and the header read the new one.
- **The reads**: `GET /securities/{id}/summary` (the header), `/financials?statement=income|
balance|cashflow|ratios&period=annual|half&years=5&version=` (the lines by year, adjusted, with
  ◆, the change over a year), `/financials/source` (the latest year, the audit, the opinion, the
  dates, the adjustments, the report's PDF, the next publication), `/ratios` gains the five years
  of section 14.7's ratios.

## Built (8 December 2026)

- **CMarket.Api (phase 56, ADR-083)**, as the design above, with these additions:
  - The accounts state their shares outstanding (a template line): the per-share ratios rest on
    them, the listing's when they do not. The demo's SEMC lists 1.6 million shares; its accounts,
    the mockup's million, give the step's case: P/E 11.4, yield 6.2%, payout 70.7%, EV/EBITDA 8.5.
  - The demo's SEMC: 2021 to 2025 audited, each on its report (a PDF the seed writes), drawn so
    that the checks pass and the mockup's ratios come back (EBITDA margin 27.0%, ROE 25.9%, ROA
    14.6%, 36 days, current ratio 1.6, interest cover 25.8, dividend cover 1.3); two ◆ in 2023
    (staff costs and EPS without a restructuring cost); H1 2024 and 2025 unaudited, so that the
    next accounts are "H1 2026 · 30/09/2026" as the mockup says. Net debt / equity is 13.5% and
    price / book 2.8 where the mockup prints 14.0% and 2.9: its figures do not all agree.
  - The demo's SEMC versions leave the accounts the screener reads as the screen 3 mockup has
    them: the two mockups differ. A version approved on IMP FIN writes its year there.
  - The old "Financial statements" file type is retired; its uploads keep their history.
- **FA tab** (`widgets/financial-analysis-panels`): the header's figures on FA are the accounts'
  at the last fixing (P/E of the year, price / book, EV / EBITDA, yield, ROE, net debt / EBITDA,
  "SYSCOHADA standards"); the statements (Income statement, Balance sheet, Cash flow, Ratios;
  annual or half-yearly, an unaudited column marked "*"; ◆ with its explanation on hover;
  "Figures as published"; the change over a year, in points for a percentage; the trend's bars;
  XLSX); the key ratios by group with their sparkline, green improved, red worse, grey stable;
  revenue and net margin; the cash flow of the latest year with the dividend cover; the data
  source (the audit, the opinion, the dates, the standard, the ◆ in a window, the next accounts,
  the report's PDF, the versions) and "Compare with peers (RV)", which opens EQS's comparison in
  a window. VAL waits for the spec (decision 72).
- **EQS**: the "Financial statements" panel links to the FA tab of the row selected; the balance
  sheet & cash flow panel is gone.
- **IMP FIN** (`/imp/financials`, from IMP's link; `pages/financial-entry`,
  `widgets/financial-entry-panels`): the audited reports (the PDF and its fields, the list), the
  entries (waiting first; a new one, or a CSV of the template) and the entry open: the template's
  lines with their value, page and prior year, the lines worked out, the ◆ adjustments, the
  checks and the comparatives flagged; its author saves, submits or discards it, another Data
  admin approves or sends it back with a reason. AUDT names the three actions.

## Checked

- CMarket.Api: Domain 755, Architecture 21, Application 888, integration 326 (the new classes
  `FinancialStatementVersionTests`, `FinancialStatementsTests`, the entry in
  `FundamentalsEndpointsTests`; the retired file in three tests). The SQL Server tests of the
  migrations (`FinancialStatementVersionsMigrationTests` beside step 74's) wait for the SQL
  Server suite.
- Web: typecheck, lint, Vitest 620 (the figures and the tones, the entry grid, the routes).
- Playwright: `financial-analysis.spec.ts` (SEMC FA as the mockup; a correction entered as a CSV
  by A. Mbarga, approved by J. Ekane, read on FA, `@fresh-db`) and `analysis.spec.ts` (EQS's link)
  pass. axe finds nothing on SEMC FA in English and French and on IMP FIN with an entry open.
- The whole Playwright suite on a fresh database at 11:30 in Moscow (09:30 in Douala): 176 of 177;
  the one left, RFQ ORG, failed for a cause of step 74's list (below), fixed since and passing
  after `admin.spec.ts` on one database.
