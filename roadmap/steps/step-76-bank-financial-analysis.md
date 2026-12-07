# Step 76 · FA: the bank model (screen 37) (L): to do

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
