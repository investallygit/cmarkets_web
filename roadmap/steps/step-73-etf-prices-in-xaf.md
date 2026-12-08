# Step 73 · The ETFs' prices in XAF (screens 15, 19 and 5) (M): done

Step 73 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 55 (ADR-082).

The client's note: "display the ETF price in xx XAF (xx €)". Decision 70.

- **Contract**: ETFS's rows gain the price, its XAF amount and its date; the ETF's header and
  block C the XAF amounts of the price and the NAV; `GET /etfs/{id}/history?in=XAF`; PORT's
  positions the XAF amount of a price in another currency.
- **CMarket.Api**: one conversion at the rate of the price's date (EUR at 655.957, another
  currency through the ECB's rate of that date or the last before it), used by ETFS's evening
  calculation, the profile, the history and PORT; ETFS sorted and exported on the XAF amount.
- **Screen**: `format.ts` writing an amount in XAF with its currency's amount in brackets, in both
  languages; ETFS's "Price in XAF (currency)" column; the ETF header's price and NAV and block C;
  the chart's XAF toggle; PORT's positions.
- **Checked by**: Vitest on the format ("665 XAF (€1.01)", "73 734 XAF (121,40 $)") and on the
  rate's date; the ETFS and ETF profile flows; axe.

## Built (8 December 2026)

- **CMarket.Api (phase 55, ADR-082)**: the amounts are worked out when read, not by the evening
  calculation the plan named: the ECB publishes a day's rate at 16:00 in Frankfurt, after a
  session's price may be stored, and an amount read later takes it as soon as it loads. A rate is
  the ECB's publication on or before the price's day; none before the currency's first one.
  - `GET /etfs`: each row gains `price`, `priceDate` and `priceXaf`; `sort=price` orders on the
    francs.
  - `GET /etfs/{id}`: block C gains `priceXaf` and `navXaf`; the ETF gains `xafRate` (`perUnit`,
    `date`), today's rate, which the header's live price is shown at.
  - `GET /etfs/{id}/history?in=XAF`: the closes and the NAVs in francs to the centime (a €1 fund's
    line would step at the franc), the total return and the index moving with the rate.
  - `GET /portfolios/{id}/positions`: each line gains `xafRate`, null for a line in francs.
- **Format**: `formatXafPrice` in `shared/lib/format.ts` (`format.xafPrice`) writes
  "73,734 XAF ($121.40)" and "73 734 XAF (121,40 $)"; a price in francs alone. `xafAt` rounds an
  amount at a rate to the franc; `currencySymbol` moved there from `entities/etf`, which still
  exports it.
- **ETFS**: the "Price in XAF (currency)" column after the exchange, sorted on the francs; the
  export writes it as "Price (XAF)" and "Price (trading currency)", through a new column option of
  `DataTable`, `exportParts`. Block C's market price and NAV the same way.
- **ETF profile**: the header's live price in XAF with the currency's amount below it, the NAV as
  block C; AUM stays in the trading currency. The price history's "XAF" toggle, shown for a fund
  in another currency, labels its figure "(XAF)" and rounds to the franc.
- **PORT**: a line in another currency shows its live price in XAF at today's rate, the currency's
  amount in brackets (`LivePrice` takes the rate). The average cost stays in the line's currency.

## Checked

- CMarket.Api: Domain 751, Architecture 21 (the French sentence of `in`), Application 891
  (`EtfXafPriceTests`, the dollar line of `TransactionTests`) and integration 325 (the contract's
  names, the history in francs, `in=USD` refused) pass.
- Web: typecheck, lint, Vitest 616 (the format in both languages, the rounding, the export's
  parts).
- Playwright on a fresh database: `etf-screener` (the column, the order on the francs: VUSA at
  $112.46 before EUNL at €104.92; block C), `etf-profile` (the header, the NAV, the XAF toggle) and
  `portfolio` pass. A flow kept out of the suite bought 10 IWDA in the demo fund: the line reads
  "73,650 XAF ($121.80)". axe finds nothing on ETFS, the ETF profile (the toggle on) and PORT, in
  English and French.
- The mockup's "665 XAF (€1.01)" is the format's example: €1.01 is 663 XAF at the parity.
