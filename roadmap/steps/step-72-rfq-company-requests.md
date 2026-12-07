# Step 72 · RFQ ORG: the company's requests (screen 22c) (L): done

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

## Built (8 December 2026)

- **Contract** (`contracts/rfqOrg.ts`, `endpoints/rfq.ts`, `endpoints/me.ts`): `RfqOrgRowDto`,
  `RfqOrgPageDto`, `RfqOrgSummaryDto`, `RfqOrgByTraderDto`, `RfqTimelineDto`; the plan's seven
  routes; `preferences.rfqMineOnly` in `/me` and `PUT /me/preferences`.
- **CMarket.Api** (phase 54, ADR-081): the status is derived when read from the request, its
  agreements and their approvals (`RfqOrgState`): Published while it takes answers, In selection
  after; then Awaiting SVT while an agreement waits; none concluded: SVT refused when an SVT
  rejected one, Cancelled when they were cancelled after their conclusion, Expired otherwise;
  Concluded when every agreement concluded for the whole amount; Partial otherwise. "Filled" is
  the face of the agreements concluded or awaiting their SVTs (the mockup's row awaiting its SVTs
  shows its 500 M), its yield theirs; the indicators' "Nominal concluded" counts the concluded
  alone (decision 69 amended). The period is of Douala days, the last 30 by default, a year at
  most; the rows are read, filtered and sorted in memory. The tracking reads the audit trail (the
  entry's start, the publication and its audience), the answers, the confirmation, one line per
  SVT and decision, the SVTs pending, the tickets sent; the agreements with their approvals out
  of two. The PDF writes each ticket again with its fingerprint, in one file. The duplicate is a
  draft of the author's request or draft, its settlement moved to the first date offered when
  passed. "My RFQs only" is a column of the user (migration `RfqOrgPreferences`).
- **Screen** (`pages/rfq-org`, widgets `rfq-org-indicators`, `rfq-org-list`, `rfq-org-detail`,
  `rfq-org-by-trader`, feature `duplicate-rfq`): the code `RFQ ORG` under the RFQ's tabs between
  Trading and Agreements; the six indicators; the filters (period, trader, "My RFQs only",
  status, type, side) and Export XLSX in the list's header; the list sorted and paged by the API,
  the amber bar on one's own rows, a draft as "Draft" without a number, "Published · 02:51" by the
  server's clock, read again on `/hubs/rfq`'s events; the detail (the headline, the tracking, the
  agreements with their approvals, Open in RFQ Trading and Duplicate on one's own, Agreements PDF
  once a ticket exists; another trader's request says it is read only); the table by trader with
  each completion and the total. The filters, the order, the page and the request picked live in
  the address. "Open in RFQ Trading" opens the request in "My request" (`?request=`), a draft in
  New request (`?draft=`); a double click on one's own row does the same. Outside an organisation
  the list says why it is empty.
- **Not done**: a month of demo requests for Bank C's traders, as the mockup's: the BEAC report,
  the completion, the curve feed and their tests count the demo's requests, and Bank C's are T.
  Bekale's of the last three sessions, which show every status but Partial and SVT refused.

## Checked

- CMarket.Api: Domain 750 (`RfqOrgStateTests`: each status, the face filled and its yield),
  Application 887 (`RfqOrgTests`: Bank C's requests in each status for T. Bekale and L. Ella, the
  draft his alone, the filters, the order, the pages, the indicators, the table by trader, the
  export, the tracking of the mockup's request and of a concluded one, the PDF, another
  organisation's 404, the duplicate, the preference), integration 325 (`RfqOrgEndpointsTests`: the
  contract's names, the files' types, the 201, the keys), architecture 21. The SQL Server suite
  (the migration `RfqOrgPreferences`) is left for step 74.
- Web: typecheck, lint, Vitest 612 (`org.test.ts`: the filters from the address, the period, the
  order, a colour per status).
- Playwright: the new `e2e/rfq-org.spec.ts` (T. Bekale's draft as Draft in his list and his
  indicators, its tracking; a concluded request's tracking, the XLSX, Open in RFQ Trading,
  Duplicate opening a draft in New request; L. Ella reads his requests, not his drafts, with no
  action but the PDF); `rfq-trading.spec.ts` counts the new tab. The whole suite on CMarket.Api (a
  copy without the `.env`, a fresh SQLite database): 170 passed. Failed on that run: RFQ ORG under
  the suite's load (it passes alone), the new tab (fixed), BP's keyboard flow (flaky before), and
  two flows tied to the hour: the CEO's "requests of the day" and the CEMAC yields file fail just
  after midnight in Douala, the demo's sale being seeded 50 minutes before its start.
- axe: RFQ ORG with a request picked, in English and French, after the detail's and the table by
  trader's scrolling boxes became `ScrollArea`s: nothing found. `openapi-routes.txt` refreshed.
