# Step 76 · FA: the bank model (screen 37) (L): done

Step 76 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 57 (ADR-084).

Right after step 75 (the answers of 7 December): BVMAC lists banks, which the company template
would misread. Decision 73.

- **Contract**: `model=bank` on the financials and the ratios;
  `GET /analysis/compare?ids=&model=bank`; the `BANK_PRUDENTIAL` file.
- **CMarket.Api**: the bank template (the COBAC chart of accounts), `fin.BankPrudential`, the bank
  ratios of section 14.7 with its BANGE case (cost to income 55.9%, net interest income to NBI
  79.6%, loans to deposits 66.7%, P/E 9.7, price to book 0.85); the COBAC thresholds in ADMCFG.
- **Screen**: screen 37's panels: the bank header, the statements with Prudential ratios and Loan
  quality, the bank ratios against the thresholds, the earnings build-up, the balance sheet
  summary, the listed banks' comparison.
- **Checked by**: the BANGE case; a Playwright flow on `BANGE FA`; axe.

## Design (8 December 2026)

- **A second template beside the company's**: each version of the accounts has a model, Company
  or Bank; an issuer of the Bank sector enters and reads the bank's. The entry, its CSV, the four
  eyes and the versions are step 75's; a bank's checks are two (assets = liabilities, the two net
  incomes), as it has no cash flow statement.
- **The bank template** (the COBAC chart of accounts): interest income, interest expense, net
  interest income (worked out), net fees and commissions, other net income, net banking income
  (NBI, worked out), operating expenses and depreciation, gross operating income (worked out), cost
  of risk, income tax, net income (worked out), EPS, DPS, payout; cash and central bank, loans to
  banks, government securities (BTA, OTA), gross loans, loan loss provisions, net loans (worked
  out), other assets, total assets; due to banks, customer deposits, other liabilities, capital
  and reserves, net income for the year, equity, total liabilities, shares outstanding.
- **The prudential figures as published** (`BANK_PRUDENTIAL`, `fund.BankPrudential`): capital
  adequacy, one-month liquidity, regulatory capital, risk-weighted assets, NPLs; one row a bank,
  year and period, entered on IMP FIN and replaced when entered again (AUDT keeps each change), no
  approval: they are the bank's. Section 14.7's NPL ratio, coverage and cost of risk are worked out
  from them and the balance sheet.
- **The reads**: `model=company|bank` (the issuer's by default) on `/financials`, whose bank adds
  `statement=prudential` and `statement=loans`; `/summary` gains the model, the capital ratio and
  cost / income; `/ratios` gains `bankYears` and the thresholds; `/analysis/compare?model=bank`
  each bank's figures, every listed bank without ids. The CEMAC median is the screen's.
- **The COBAC thresholds** (10.5% capital, 100% liquidity): two ADMCFG settings, shown "for
  guidance" as the mockup says.

## Built (8 December 2026)

- **CMarket.Api (phase 57, ADR-084)**, as the design above, with these additions:
  - The demo's BANGE: 2021 to 2025 audited, the mockup's income statements, balance sheets drawn
    so that the checks pass and section 14.7's case comes back on the accounts' 4 million shares
    (the listing says 8 million, as SEMC's in step 75), with the mockup's ROE 8.7%, ROA 1.09%, NPLs
    11.8%, coverage 72%, cost of risk 1.33%, capital 15.4%, liquidity 148% and yield 4.9%.
    REGIONALE, the other listed bank, for the comparison (cost / income 61.2%, NPLs 9.4%, capital
    13.1%, ROE 10.3%). The mockup's "Listed bank B" and "C" are fictitious; with two banks the
    median is their mean.
  - A charge's change over a year is its size's, as both mockups print it (interest expense
    +7.4%, cost of risk -4.1%; SEMC's external charges +5.4%, where step 75 showed -5.4%).
  - A bank's approved version writes the screener's accounts with its NBI as revenue; EBITDA, debt
    and cash flows go. The start-up backfill leaves the banks out: their stored lines do not fill
    the bank template.
  - The decisions log passed 700 lines: ADR-083 onwards live in `since-adr-083.md`.
- **FA tab** (`widgets/financial-analysis-panels`): the summary's model picks screen 37's panels
  and their own layout (`DES-FA-BANK`). The header: P/E, price / book to two decimals, ROE, yield,
  capital ratio, cost / income, "COBAC chart of accounts". The statements (`model="bank"`): Income
  statement, Balance sheet, Prudential ratios, Loan quality, the source line of the mockup. Bank
  ratios: three groups, each ratio with its trend, the capital and liquidity ratios beside "≥
  10.5%" and "≥ 100%" (red below), the guidance note. The earnings build-up: a waterfall from NBI
  to net income in billions. The balance sheet summary with the sovereign exposure. The listed
  banks with the bank's row selected and the CEMAC median.
- **IMP FIN**: an entry of a bank reads the bank template (the grid without a cash flow); the
  panel "Prudential ratios (BANK_PRUDENTIAL)": a listed bank, its year and period, the five figures
  and their source; a row entered opens again in the form. AUDT names the action.
- **ADMCFG**: under Bonds, the COBAC capital and liquidity thresholds, audited.

## Checked

- CMarket.Api: Domain 758, Architecture 21, Application 891, integration 327 (the new classes
  `BankStatementTests`, `BankFinancialAnalysisTests`, the thresholds in `SettingsAdminTests`, the
  bank model in `FundamentalsEndpointsTests`; ADMCFG's two new keys in `AdminEndpointsTests`, found
  by the whole suite and passing since).
- Web: typecheck, lint, Vitest (the bank ratios' directions and decimals, the median, the
  waterfall).
- Playwright: `financial-analysis.spec.ts` on a fresh database: BANGE FA as the mockup, and its
  prudential ratios entered by A. Mbarga on IMP FIN and read on the header (`@fresh-db`), beside
  step 75's two flows: 4 passed. axe finds nothing on BANGE FA and IMP FIN in English and French.
  `openapi-routes.txt` written again from the running API: the two routes of BANK_PRUDENTIAL.
- Not run: the SQL Server suite (Colima stopped): `BankFinancialAnalysisMigrationTests` (the
  thresholds of an older settings row, the disclosure's index and CHECK, the idempotent script,
  back) waits with step 74's and step 75's.
