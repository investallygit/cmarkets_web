# Step 71 · RFQ: drafts and the two confirmation windows (screen 22c) (L): to do

Step 71 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 53 (ADR-080).

The client's note, points 2 and 3: no navigation publishes a request; a window when the trader
leaves during an entry, a summary before publishing, confirming a selection or sending an answer;
"the server also rejects any publication that does not go through this dialog". Decisions 66 to 68.

- **First**: a Playwright test of the client's report on today's screen (New request filled, then
  Enter in a field, an RFQ tab, a menu entry, EQS typed in the command bar: no request may reach
  the board), which fails before the fix. Today Enter in a field submits the form, and
  `POST /rfq` publishes at once.
- **Contract**: the request's status `draft`; `POST /rfq` (a draft), `PUT /rfq/{id}`,
  `DELETE /rfq/{id}`, `POST /rfq/{id}/confirmation` (the summary, the traders and organisations
  who will see it, the `confirmationId`), `POST /rfq/{id}/publish`; the `Idempotency-Key` header
  on publishing, confirming and answering.
- **CMarket.Api**: the draft with its entry's start, read by its author alone (decision 66); the
  confirmation token, 10 minutes, bound to the draft's version, and the publication refused
  without it (409); the idempotency keys kept a day; the job deleting the drafts left 24 hours;
  the audience counted with the request's filters; the audit trail's new events (entry started,
  published after confirmation); a migration.
- **Screen**: New request in progress from its first change; window ① through the router's
  blocker (the RFQ's tabs, the menu, the command bar, links, the browser's back) and the browser's
  question on closing or reloading; Enter no longer submits; window ② before Publish request,
  Confirm selection and Send my answer (an improvement too), its figures from the server, "Edit
  the request" and Esc going back; a draft reopened in New request.
- **Checked by**: Vitest on the form's states; the spec's acceptance test in Playwright (start a
  request, click EQS, window ①, "Keep as draft and leave": not on the board, not for another
  trader; listed as a draft in RFQ ORG once step 72 is built); a double click publishing once;
  the 409 without a token in the API's integration tests; axe on both windows in both languages;
  Enter and Esc on window ①.
