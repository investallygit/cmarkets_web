# Step 91 · The government securities' rules: CIU, BTA, T+2, lots, end client (M): done

Step 91 of the [roadmap](../../ROADMAP.md#order), the first of the
[eighth version](../eighth-version.md); CMarket.Api's phase 71. Decisions 97 to 101.

## What it built

- **The BTA convention** (decision 97): nothing changes. Section 14 of the eighth version still
  converts a BTA's rate as simple interest on 360 days, with its example (4.95 %, 182 days,
  5.0819 %), which the API's tests already check; a true discount would break it. The plan of
  step 90 had chosen the discount: the code was read before changing it, and the decision was
  revised. `RfqPricing`'s comment now cites the eighth version's words; the client is asked.
- **The value date** (decision 99): New request starts on T+2, the second date offered; a
  duplicate whose date has passed moves to T+2 (`DefaultSettlementIndex`).
- **Lots** (decision 98): a BTA's face amount a multiple of XAF 1,000,000, an OTA's of XAF
  10,000 (`RfqLots`), on the request, the answer and its improvement; a request by criteria
  accepting BTAs is in a BTA's lots; the selection gives an answer whole lots of its security
  only. `GET /rfq/setup` sends each security's `lot`; the forms say it under the field and refuse
  another amount before window ②, and the server refuses it (400 on `faceAmount` or `quantity`).
- **The end client** (decision 100): account (own, third party), category (bank, insurer, fund,
  pension fund, company, individual), residence (a CEMAC state or non-resident), chosen on New
  request and on both answer forms (`EndClientFields`, shared by the two features from
  `entities/rfq`), each required, nothing preselected; window ② shows it in one line; kept by the
  draft and its duplicate, and by an answer's improvements. The request's is sent to its author
  alone, an answer's to its responder; each agreement keeps the buyer's and the seller's, which
  steps 93 and 95 read.
- **CIU** (decision 101): `Security.Ciu`, unique when set, from the bond list's new last column
  `ciu` (optional, so that the files before it still read); the demo's BTAs and OTAs get one from
  their ISIN. The RFQ's securities, window ②, RFQ AGR's and SVT's details, the agreements' export
  ("CIU", "ISIN" instead of "CRCT code") and the tickets made from now on show both; DES's header
  shows it beside the ISIN.
- Messages in French and English (`rfqRules`, a new area file; the API's French catalogue), the
  migration `GovernmentSecuritiesRules` (nullable columns: the requests, answers and agreements of
  before have none).

## Checked

- CMarket.Api: Domain 845, Application 977, API integration 349, architecture 21 tests pass;
  new tests for the lots, the selection in lots, the end client of each party, the CIU and the
  bond list's column, and a trading test from setup to agreement.
- The web: typecheck, lint, Vitest 691; the Playwright flows of the RFQ (trading, entry, criteria,
  completion, agreements, ORG, SVT, the bond profile, keyboard, trader menu), 26, on a copy of
  CMarket.Api on a fresh SQLite database; axe finds nothing on New request with its errors
  (English), on the answer form and on a BTA's profile (French).

## Left to later steps

- Who else reads the end client (Back Office, Middle Office, the party's SVT): step 92.
- The BEAC report's columns and the post-trade's instruction: steps 93 and 95.
