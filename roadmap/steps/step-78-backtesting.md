# Step 78 · BT: backtesting (screen 39) (XL): done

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

## Design (8 December 2026)

- **A backtest is kept and run by a job** (`pf.Backtests`, `pf.BacktestLines`,
  `pf.BacktestSeries`): `POST /backtests` checks the settings and queues it (202), the job runs it
  and sends `BacktestCompleted` to its author; BT reads it again (and polls every 5 s while it
  runs, in case the event is missed). A user keeps as many backtests as the account type may hold
  portfolios (3, 5 or unlimited), counted apart from them; deleting one frees a place.
- **Section 14.9 on month ends** (the last close on or before each): a month's return is the
  holdings' at the weights of the month before, the weights drift, a rebalancing month's end sets
  the strategy's weights from the months up to it and they hold from the next (no look-ahead),
  costs c × Σ |target − drifted| × V. The first allocation is free. Returns convert into the
  calculation currency (XAF, EUR or USD) at the month ends' ECB rates, EUR at the parity;
  dividends count in the month they are paid when reinvested, splits at their ratio.
- **The five strategies**, where the mockup only names them: fixed; risk parity at 1 / σ over 12
  months (the user's weights only choose the holdings); ETF momentum, the ETFs' share of the
  allocation in equal parts on the 3 best over 6 months, the other holdings at their weights; the
  trend rule, the 200-day average taken as 10 month ends, a holding below it to cash at the
  risk-free rate; CEMAC core + ETF satellites, an ETF below its average handing its weight to the
  CEMAC holdings, in proportion to theirs.
- **The figures**: the annualised return, the volatility of the monthly returns × √12, the Sharpe
  ratio, the max drawdown with its months, the recovery time, the final value base 100; the
  contributions Σ w × r in proportion, scaled to add up to the annualised return (the mockup's do);
  with a training and test split, the same figures over the test period too. The mockup's case
  (7.32%, 5.82%, 0.49, −7.9%, 249) is simulated data: its formulas are tested on its figures
  ((7.32 − 4.50) / 5.82 is 0.485; the mockup's 0.49 comes from its unrounded figures).
- **OTA CEMAC**: CMarket had no OTA bond index. The CEMAC_BOND_INDEX file (IMP, monthly: month,
  value, rebuilt) writes `mkt.BondIndexMonthly`, which BT offers as a holding and a benchmark; it
  is not a market index of MKT (a monthly value has no session). The demo's starts in December
  2013, base 100, rebuilt before 2019, drawn so that 100% OTA CEMAC from 01/2014 to 11/2026 at
  4.50% gives the mockup's benchmark exactly: 6.60%, 2.52%, 0.83, −1.7% recovered in 10 months, 228.
- **The universe**: OTA CEMAC, CMarket's indices (not the market capitalisation), BVMAC's shares
  and ETFS's ETFs, each with the first month a period may start at (the month after its first
  price, or its currency's first rate); a period ends at the last month complete. The demo's ETFs
  start at their inception (AGGG in November 2017), so the mockup's allocation runs from 12/2017
  on the demo; the dollar's ECB rates of the demo go back 21 years for it.
- **Who and where**: `portfolios:write` with the portfolio module (decision 76); BT under PORT,
  the code `BT`; PORT's "Backtest" brings a portfolio's lines, OPT RES's "Backtest this
  allocation" its allocation, and the settings import a saved OPT scenario; what BT cannot test
  (bonds, foreign shares) is left out and named, the weights brought back to 100%.

## Built (8 December 2026)

- **CMarket.Api (phase 59, ADR-086)**, as the design above: `BacktestEngine` in the domain, the
  backtest and its lines and values, `BacktestHistory`, the job `BuildBacktestCommand`, the eight
  routes, `BacktestCompleted`, the file CEMAC_BOND_INDEX and `mkt.BondIndexMonthly`, the migration
  `Backtesting`; the demo's OTA CEMAC and the dollar's older rates, written at the seed and by the
  demo completion; the demo purge deletes OTA CEMAC and the backtests that hold the demo's data.
- **BT** (`pages/backtesting`, `widgets/backtest-panels`, `entities/backtest`): the six
  indicators with the benchmark's beside each, and the run's status; the test settings (the
  user's backtests to read again or delete, the strategy, the holdings with their weights and
  total, an ETF, security or index added, an OPT scenario imported, the rules, the training and
  test split, what stops the run, "Run backtest"); the portfolio value with the benchmark, the
  largest loss in red and the test period in grey, the drawdown below; the annual returns with the
  positive years and the best and worst months; the contribution by holding with the currency
  effect, the turnover and the costs; the realism checks.
- **PORT** "Backtest" and **OPT RES** "Backtest this allocation"; `BacktestCompleted` refreshes
  BT and shows a toast on any screen; IMP's new file type, OTA CEMAC bond index.
- **The side menu**: a screen outside the menu now lights the entry its mockup lights
  (`menuParentOf`): BT PORT, and LIQ EQS, AUC, AUC NEXT, APE, BEAC and DEBT YCRV, which their
  steps had meant (decisions 61 and 74) without the menu doing it.

## Checked

- CMarket.Api: Domain 795 (the new `BacktestEngineTests`: the value, drift and costs, the
  rebalancing months, the mockup's figures, the drawdown and its recovery, the contributions'
  sum, momentum without look-ahead, the trend rule's cash, core and satellites, risk parity, the
  test period, the CEMAC_BOND_INDEX file), Architecture 21 (the new sentences in French),
  Application 904 (`BacktestTests`: the universe and its first months, the mockup's allocation run
  by its job and read back with `BacktestCompleted`, the four other strategies in EUR, the rebuilt
  history flagged, the settings' checks, the limit and the deletion, the demo's OTA CEMAC at the
  mockup's benchmark figures), integration 332 (`BacktestEndpointsTests` in the contract's names,
  a CEO refused; IMP's new file type in `DataEndpointsTests`).
- On the running API: 100% OTA CEMAC from 01/2014 to 11/2026 at 4.50% gives 6.60%, 2.52%, 0.83,
  −1.7% recovered in 10 months and 228, the mockup's benchmark.
- Web: typecheck, lint, Vitest 640 (the months, the default test split, the earliest start, the
  settings' issues, the realism checks, an imported allocation, the chart's ticks and range, the
  menu's parent), Prettier, no file over 700 lines.
- Playwright on a fresh database: `backtest.spec.ts` (the mockup's allocation run and its results
  shown live, then deleted; the settings' checks; PORT's "Backtest"): 3 passed. With it, the
  specs the step touches: portfolio, optimizer, back-office, account-types, keyboard, smoke,
  auctions, beac, debt, liquidity, trader-menu, workspace: 59 of 60, back-office's BEAC auctions
  failing after auctions.spec had published a file on the same database, and passing alone (9 of
  9). axe finds nothing on BT, with and without a backtest, in English and French. The screen
  drawn at 1600 × 900 follows the mockup. `openapi-routes.txt` written again from the running API:
  the eight new routes.
- Not run: the SQL Server suite (Colima stopped): `BacktestingMigrationTests` (OTA CEMAC's key and
  CHECK, the backtests' CHECKs, the cascades, the idempotent script, back) waits with steps 74 to
  77's.
