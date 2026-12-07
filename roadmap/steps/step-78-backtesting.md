# Step 78 · BT: backtesting (screen 39) (XL): to do

Step 78 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 59 (ADR-086).

In the document, not a priority for production (the client's note). Decisions 70, 75 and 76.

- **Contract**: `POST /backtests`, `GET /backtests/{id}` with `/series`, `/annual` and
  `/contributions`, the user's backtests; `BacktestCompleted`; the `CEMAC_BOND_INDEX` file.
- **CMarket.Api**: `pf.Backtests`, `pf.BacktestLines`, `pf.BacktestSeries`; the job; section
  14.9's monthly engine with the five strategies, the costs, the dividends, the XAF at each
  month's rate, the training and test split, the realism checks; the mockup's case (7.32%, 5.82%,
  0.49, −7.9%, 249; the benchmark's 6.60%, 2.52%, 0.83, −1.7%, 228); the demo's OTA CEMAC index
  since 2014.
- **Screen**: BT (the settings, the indicators, the value and its drawdown, the annual returns,
  the contributions, the realism checks); "Backtest" on PORT and OPT RES; the holdings' prices in
  XAF; the code `BT`.
- **Checked by**: section 14.9's case; a Playwright flow (a backtest run and completed live); axe.
