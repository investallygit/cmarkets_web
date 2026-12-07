# Step 72 · RFQ ORG: the company's requests (screen 22c) (L): to do

Step 72 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 54 (ADR-081).

The client's note, points 4 and 5: a tab of every request of the company's traders, "My RFQs
only", filters, Excel, each request's detail from its submission to its SVTs' approvals, a table
by trader; other traders' requests read only. Decision 69.

- **Contract**: `GET /rfq/org/summary?from=&to=&mine=`,
  `GET /rfq/org?from=&to=&trader=&mine=&status=&type=&side=` (paged and sorted),
  `GET /rfq/org/export` (XLSX), `GET /rfq/{id}/timeline`, `GET /rfq/org/by-trader?from=&to=`,
  `POST /rfq/{id}/duplicate`, `GET /rfq/{id}/agreements.pdf`; "My RFQs only" in `/me`'s
  preferences.
- **CMarket.Api**: a request's status as RFQ ORG lists it, from the request, its agreements and
  their approvals; the nominal filled and the average yield; the timeline from the RFQ's audit
  trail; the counts by trader with the completion as requester; the duplicate as a draft; one PDF
  of the tickets; read by the organisation's Traders, Managers and CEO, a draft by its author
  only; the demo's requests of a month for Bank C's traders, as the mockup's.
- **Screen**: the fourth tab between Trading and Agreements, the code `RFQ ORG`; the six
  indicators; the filters with "My RFQs only" and Export XLSX; the list, the amber bar on one's
  own, live through `/hubs/rfq`; the detail (the tracking, the agreements with their SVTs'
  approvals, Open in RFQ Trading, Duplicate, Agreements PDF); the table by trader; other traders'
  requests and the CEO's view read only.
- **Checked by**: Vitest on the statuses and the filters; a Playwright flow (step 71's draft listed
  as Draft, another trader's request read only, Duplicate opening a draft in RFQ Trading, the
  export); axe in both languages.
