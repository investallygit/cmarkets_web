# Step 98 · Non-competitive bids and the Treasury's payment incidents (screens 33, 35) (M)

Step 98 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 78. Decision 112; it depends on no other step and may move ahead.

## What changes

- **ONC** (screen 33): the `AUCTION_NONCOMP` file and its template (screen 6); the ONC badge on an
  auction's result with its deadline, its cap (50% of the amount accepted), its rate or price,
  then the amount raised and the total.
- **Payment incidents**: the `PAYMENT_INCIDENTS` file and the Data admin's entry by hand (the
  security, the due date, the actual payment date, the rate paid); shown on the security profile,
  in screen 35's payment history and in CAL.

## Checks

The import's tests; AUC's and DEBT's flows read a badge and an incident; axe.
