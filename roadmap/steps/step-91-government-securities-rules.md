# Step 91 · The government securities' ground rules: CIU, BTA convention, T+2, lots, end client (M)

Step 91 of the [roadmap](../../ROADMAP.md#order), the first of the
[eighth version](../eighth-version.md); CMarket.Api's phase 71. Decisions 97 to 101.

## What changes

- **CIU and ISIN** (decision 101): the securities file's `ciu` column, required for a BTA and an
  OTA; `SecurityDto` and the RFQ's securities carry `ciu`; DES's key data, the RFQ's lists and
  forms, the agreement PDF show both.
- **The BTA convention** (decision 97): `RfqPricing` prices a BTA as a discount,
  100 × (1 − r × d / 360); BP on a BTA and the curve fed by agreements follow; the concluded
  agreements keep their amounts. Test cases worked out by hand in the API's unit tests and in
  `shared/lib` if the screen computes anything.
- **The value date** (decision 99): T+2 preselected on the request, the duplicate and the draft.
- **Lots** (decision 98): BTA by XAF 1,000,000, OTA by XAF 10,000, on the request, the answer, the
  allocation and the draft before window ②; the field says the lot, the server refuses (400 on
  `faceAmount`).
- **The end client** (decision 100): account (own, third party), category, residence on the
  request, the answer and the draft; window ② shows them; RFQ ORG's detail shows them to whom may
  read them.

## Checks

The RFQ's flows (`e2e/rfq*.spec.ts`) with the new fields; a request refused for its lot; the
pricing's unit tests; axe on screens 22 and 22c in French and English.
