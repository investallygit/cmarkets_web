# Step 73 · The ETFs' prices in XAF (screens 15, 19 and 5) (M): to do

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
