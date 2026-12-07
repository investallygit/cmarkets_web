# Step 77 · LIQ: the securities' liquidity (screen 38) (L): to do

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
