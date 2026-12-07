# Step 71 · RFQ: drafts and the two confirmation windows (screen 22c) (L): done

Step 71 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 53 (ADR-080).

The client's note, points 2 and 3: no navigation publishes a request; a window when the trader
leaves during an entry, a summary before publishing, confirming a selection or sending an answer;
"the server also rejects any publication that does not go through this dialog". Decisions 66 to 68.

## Built (8 December 2026)

- **What published by mistake**: New request and the answer forms were HTML forms, so Enter in a
  field submitted them, and `POST /rfq` published at once.
- **Contract** (`contracts/rfqTrading.ts`, `endpoints/rfq.ts`): `RfqDraftInput`, `RfqDraftDto`,
  `RfqPublicationDto` with its `audience`; `POST /rfq` saves a draft, `GET /rfq/drafts`,
  `PUT /rfq/{id}`, `DELETE /rfq/{id}`, `POST /rfq/{id}/confirmation` (window ②'s summary and its
  `confirmationId`), `POST /rfq/{id}/publish`; the `Idempotency-Key` header (`client.ts`) on
  publishing, confirming, answering and improving, one key per window.
- **CMarket.Api** (phase 53): a draft is a row of its own (rfq.Drafts), its author's alone, its
  fields optional, deleted 24 hours after its last change by a job every 15 minutes, never
  published by itself; window ②'s token holds 10 minutes for the draft's version, which any change
  voids; the publication runs every check again and refuses without the token (409 "Request not
  confirmed"); the request keeps the draft's id; the audit trail gains the entry's start and the
  publication's audience; a key answers its first success again, a second call waiting for the
  first. Kept beside the requests rather than as their status (decision 66 amended), so that none
  of the requests' readers meets a draft.
- **Screen**: New request is in progress from its first change; window ① (`EntryLeaveGuard`)
  blocks any way out of RFQ Trading and the opening of another request in its place (the RFQ's
  tabs, the menu, the command bar, a link, the browser's back), the browser's own question on
  closing or reloading; "Stay on the request" has the focus, which Enter and Escape choose; "Keep
  as draft and leave" saves the draft, "Discard the request and leave" deletes the one saved
  before. "Publish request" saves the draft and opens window ② (`PublishWindow`) on the server's
  summary, "46 traders from 18 organisations" included; Escape and "Edit the request" go back.
  The same window ② (`shared/ui/SummaryDialog`) before "Send my answer", "Improve" and "Confirm
  selection". The drafts are listed in New request's title bar and go on in the form
  (`?draft=`, which RFQ ORG will link to); a draft in the form says until when it is kept and can
  be discarded.

## Checked

- CMarket.Api: Domain 745 (`RfqDraftTests`), Application 883 (`RfqDraftsTests`: a draft its
  author's alone and out of the board, the lists, the blotter and the events; the token's rules;
  the audience and its filter; a double click with its key; the purge; the RFQ's other tests
  publishing through the window), integration 323 (`RfqEndpointsTests`: the contract's names, 409
  without the token, two publications at once with one key making one request; `JobsTests`),
  architecture 21 (the French of each new sentence). The SQL Server suite (the migration
  `RfqDrafts`) is left for step 74.
- Web: typecheck, lint, Vitest 607 (`entry.test.ts`, `leavesEntry.test.ts`,
  `screenAtPath.test.ts`, `NewRfqForm.test.tsx`: Enter sends nothing, only window ② publishes
  with a key, window ① on leaving with its focus on "Stay"; `RequestActions.test.tsx`: the
  selection's window ②).
- Playwright: the new `e2e/rfq-entry.spec.ts`, the spec's acceptance test (Enter publishes nothing;
  EQS opens window ①; "Keep as draft and leave": on neither the board nor B. Ngoma's, in T.
  Bekale's drafts; the draft resumed; window ② and Escape; a double click publishes one request);
  the RFQ flows through window ②. The whole suite on CMarket.Api (a copy without the `.env`, a
  fresh SQLite database): 173 passed; BP's entry panel failed once on the loaded machine and passed
  alone. `openapi-routes.txt` refreshed from that API.
