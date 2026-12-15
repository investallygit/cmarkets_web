# Step 93 · Screen 23's dispute and screen 24's 22 columns (S)

Step 93 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 73. Decisions 110 and 111.

## What changes

- **Raise a dispute** (screen 23, decision 110): the button on a concluded agreement, a reason and
  documents, `POST /rfq/agreements/{id}/dispute`; the counterparty and both SVTs notified; the
  DISPUTE badge in the list and the detail; the dispute's states and who closes it.
- **The BEAC report** (screen 24, decision 111): the Excel's 22 columns (origin, CIU, ISIN, value
  date, the accounts, the end client) and the PDF's part "4. By holder category".

## Checks

The agreements' flow raises and closes a dispute; the report's tests read the 22 columns and the
new part; axe on screens 23 and 24.
