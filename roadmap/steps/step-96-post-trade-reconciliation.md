# Step 96 · RFQ PTM: reconciliation and contract notes (screen 46, part 2) (M)

Step 96 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 76. Decisions 107 and 108; after step 95.

## What changes

- **Reconciliation**: import of the CRCT statement (decision 107's template), automatic matching
  by security and date, the breaks with their 7-day deadline, "Report the break (e-mail)" to the
  account keeper, "Mark resolved"; a reminder 2 days before the deadline; `BreakDetected`.
- **Contract notes** (decision 108): the PDF in the end client's name for each third-party
  agreement (the security's terms, price, amount, value date, the statement that it is freely
  tradable until maturity with any SVT), downloaded or sent, with its status.

## Checks

A statement with one break, reported then resolved; a contract note's PDF; axe.
