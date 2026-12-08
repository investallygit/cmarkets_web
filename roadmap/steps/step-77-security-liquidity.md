# Step 77 · LIQ: the securities' liquidity (screen 38) (L): done

Step 77 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 58 (ADR-085).

In the document, not a priority for production (the client's note). Decisions 74 and 76.

- **Contract**: `GET /liquidity/summary?period=`, `/liquidity/equities?period=`,
  `/liquidity/bonds?period=`, `/liquidity/{id}/sessions?n=60`, `POST /liquidity/exit`,
  `GET /portfolios/{id}/liquidity`.
- **CMarket.Api**: `mkt.LiquidityDaily`; the job each evening after the fixing; section 14.8's
  score and exit calculator with its SEMC case (185 sessions; 2.7%, 11.4% and 34.1% sold in a
  week, a month, three months); the free float entered by the Data admin; a portfolio's liquidity
  with ADMCFG's horizon for government securities and ETFs.
- **Screen**: LIQ (the indicators, the shares, the government securities and bonds, the score's
  components, the exit calculator, the 60 sessions, my portfolio's liquidity); the LIQ tab on a
  share's and a bond's profile; the code `LIQ`.
- **Checked by**: section 14.8's case; a Playwright flow; axe.

## Design (8 December 2026)

- **The scores are stored** (`mkt.LiquidityDaily`): a row a security, session and period (1, 3, 12
  months), worked out by a job each weekday at 18:45 in Douala, after the fixing, and at start-up
  for a database that has none; LIQ reads the latest session's. A session worked out again is
  written again.
- **Section 14.8 as written**, with what it leaves open:
  - the averages a session (V, the average volume) count every session of the period, those
    without a trade at nothing: the calculator's "average volume per session" (SEMC's 103) is what
    a session absorbs, and the chart's average line is the same figure;
  - I is Amihud's ratio over the sessions with a trade, the move from the last traded price; a
    bond's is the average gap between successive prices; without a measure, sI is 0;
  - a BVMAC session with a volume is one trade (the fixing, decision 38); a government security's
    trades are its RFQ agreements concluded and not cancelled, its days with a trade their days in
    Douala over BVMAC's calendar, its value the face.
- **The reads**: `/liquidity/summary`, `/equities`, `/bonds` with `period=1m|3m|12m`;
  `/liquidity/{id}/sessions?n=60`; `POST /liquidity/exit` (a read: nothing changes);
  `/portfolios/{id}/liquidity`; under `analysis:read` and the analysis module (decision 76).
- **The free float** is the Data admin's: `GET` and `PUT /data/financials/free-float` on IMP FIN,
  audited; the turnover reads it at once, "—" without one.
- **A portfolio's liquidity**: its BVMAC holdings at 25% of their 3-month average volume, every
  other holding (government securities, ETFs, foreign listings) within ADMCFG's horizon (5
  sessions, a week, by default); the cash is not a holding.
- **The screen**: `LIQ` under EQS, its period and the security shown in the URL (`?period=12`,
  `?security=SEMC`; the best-ranked share by default, a row's code shows another); the LIQ tab of
  a share's and a bond's profile (`SEMC LIQ`).

## Built (8 December 2026)

- **CMarket.Api (phase 58, ADR-085)**, as the design above: the score and the exit calculator in
  the domain with the SEMC case, `LiquidityCalculation` and its job, the six routes and the free
  float's two, `Security.SetFreeFloat`, the setting `LiquidWithinSessions`, the migration
  `SecurityLiquidity`; the demo purge empties the table. The demo's government securities are
  those its RFQ trading concluded (one OTA of Cameroon); no history of agreements is made up for
  LIQ, which would show on the RFQ's screens, the BEAC's reports and the curve.
- **LIQ** (`pages/security-liquidity`, `widgets/liquidity-panels`, `entities/liquidity`): the six
  indicators with the period's select; BVMAC shares (sessions with trades, average volume, average
  value in millions, free-float turnover, impact, sessions for 100 M, the score's bar in its band's
  colour); government securities and bonds (RFQ or BVMAC, agreements or trades, nominal in billions,
  days with trades, price gap, score); the score's calculation, with the shown security's
  components; the exit calculator (security, position, share of the volume; the sessions to exit,
  about how many months, the units a session, the share sold in a week, a month, three months);
  the value traded over 60 sessions with its average and a red dot for each session without a
  trade; my portfolio's liquidity with a portfolio's select, or why it is missing.
- **The LIQ tab** of a share's and a bond's profile: the sessions, the calculator on the security,
  the table it is ranked in with its row marked, the score; the command `SEMC LIQ`, `LIQ` alone the
  screen.
- **IMP FIN**: "Free float (LIQ)", each BVMAC share's free float, saved row by row, emptied to
  clear it; AUDT names the action.
- **ADMCFG**: under the COBAC thresholds, the sessions within which LIQ counts a portfolio's
  government securities and ETFs as sold, audited.


## Checked

- CMarket.Api: Domain 783 (the new `LiquidityScoreTests`: the score's weights on SEMC's mockup
  figures, the bands, the sessions for 100 M, Amihud's ratio and a bond's gap, the exit calculator
  on section 14.8's case, 4,762 shares, 185 sessions, 2.7%, 11.4% and 34.1%), Architecture 21 (the
  new sentences in French), Application 898 (`SecurityLiquidityTests`: the tables, the indicators,
  the periods, the 60 sessions, the exit, a portfolio with SEMC and an ETF, ADMCFG's horizon, the
  free float; the horizon in `SettingsAdminTests`; the new job in `LiveMarketTests`), integration
  330 (`LiquidityEndpointsTests` in the contract names, the SVT refused; ADMCFG's new key in
  `AdminEndpointsTests`; the new job in `JobsTests`, found by the whole suite and passing since).
- Web: typecheck, lint, Vitest 630 (the period, the bands, the months to exit, the sessions' bars,
  the routes, the tabs, the command `LIQ`), Prettier, no file over 700 lines.
- Playwright: `liquidity.spec.ts` on a fresh database: LIQ's tables, a row shown in the calculator
  and the chart, half the sessions at 50% of the volume, the period; `SEMC LIQ`; the free float
  cleared on IMP FIN and LIQ's turnover "—" (`@fresh-db`): 3 passed, with step 75's and 76's FA
  flows. axe finds nothing on LIQ, `SEMC LIQ`, IMP FIN and ADMCFG in English and French.
  `openapi-routes.txt` written again from the running API: the eight new routes.
- Not run: the SQL Server suite (Colima stopped): `SecurityLiquidityMigrationTests` (the horizon of
  an older settings row and its CHECK, the scores' key and CHECKs, the cascade, the idempotent
  script, back) waits with steps 74 to 76's.
