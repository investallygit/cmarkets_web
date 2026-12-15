# Step 94 · RFQ QTE: the SVTs' quotes (screen 45) (L)

Step 94 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 74. Decisions 104 to 106; it needs steps 91 and 92.

## What changes

- A new tab of the RFQ, between RFQ ORG and Agreements, as the mockup orders them.
- **Reading**: the counters, the filters, the quotes (Deal on a firm quote, RFQ on an indicative
  one, which opens screen 22 prefilled), the depth with CMarket's fair value and the last three
  agreements; live through `QuotePosted`, `QuoteUpdated`, `QuoteWithdrawn`, `QuoteHit`.
- **Dealing** (decision 105): the deal panel (side, face amount checked against the lot and the
  size, value date, account, end client, settlement SVT; the prices and the settlement amount),
  then window ② as for every RFQ action; `POST /quotes/{id}/hit`, a 409 when the size is gone
  saying so and reading the quote again.
- **Quoting** ("My quotes", the traders of an SVT): post, amend, withdraw, the bulk update by file
  and its template; validity to the session's end, 16:00 at the latest, a job ending them.
- `rfq.Quotes` and `rfq.QuoteEvents`, kept 5 years; the spreads (bp for a BTA, cents for an OTA)
  and each SVT's weighted average against the reference spread, which screen 47 reads.

## Checks

A flow with two traders: an SVT's trader posts a firm quote, another deals on it, the size falls,
a second deal beyond it gets the 409; the agreement awaits the dealer's SVT. Concurrency test of
the hit in the API; axe on the tab.
