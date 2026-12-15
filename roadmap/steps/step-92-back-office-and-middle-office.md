# Step 92 · Back Office and Middle Office; SVTs as banks or brokerage firms; AML check (M): done

Step 92 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 72. Decisions 100, 102 to 104 and 113.

## What it built

- **The roles** (decision 102): CFG's members gain a "Desk roles" column (BO, MO, SIG badges)
  and, for the organisation's administrator, the item "Back Office, Middle Office…" in an
  active Trader's, Manager's or CEO's menu, which opens a dialog of three boxes; the signatory's
  waits for the Back Office's. `/me` lists the roles. A member with one gains `posttrade:read`
  and `posttrade:write` (Back Office) or `limits:write` (Middle Office) and loses `rfq:trade`:
  the Market Convention (art. 6) keeps the back and middle office from publishing or answering a
  request, so they read the RFQ and no longer receive its requests. The new keys are no role
  table's: the Admin's permission matrix cannot give them to a whole type.
- **The Middle Office's limits** (decision 103): a new tab of the RFQ, **RFQ LIM** (`/rfq/limits`,
  `limits:write`), shown to the Middle Office alone: the organisation's limits per request and per
  day and each trader's, today's requests beside them, saved together; a field left empty is no
  limit, a limit per request above the one per day is refused before the request. Its second
  panel lists the breaches of 30 days. A request beyond a limit is refused on its face amount
  ("Above your limit of XAF … per request, set by your Middle Office."), and each Middle Office
  member is notified. The plan had put the limits on CFG, whose grid is full, and let the
  administrators and the CEO read them: the Middle Office alone reads and sets them, as the
  decision says.
- **The end client** (decision 100): a request's is now sent to the organisation's Back Office
  and Middle Office too; RFQ ORG's detail shows it in one line for them ("End client: …").
- **The SVTs** (decision 104): ADMCFG's licensed SVTs gain a type (bank, brokerage firm) and the
  States that licensed them (six toggle buttons), saved with the RFQ settings; "New SVT", "Add
  the SVT"; the SVT strings say "your firm" where they said "your bank"; USER's SVT account asks
  "Choose its firm".
- **The AML check** (decision 113): USER's account details, for an account in an organisation,
  show its organisation's check (licence, managers, beneficial owners, who checked it and when)
  or say it is not checked yet; "Record the check" or "Update the check" opens a dialog, the
  managers and the beneficial owners required. Each record is an audit entry ("Organisation AML
  check", in the accounts' group of AUDT's filter).
- The permissions' labels moved to an area file of their own (`permissions`), and the new strings
  to `deskRoles`, in French and English.

## Checked

- CMarket.Api: Domain 851, Application 983, API integration 352, architecture 21 tests pass; new
  tests for the roles and `/me`, the limits, their breaches and notices, the Middle Office alone,
  the end client's readers, the SVTs' kinds and States, the AML check. The SQL Server suite was
  not run (Docker was not running).
- The web: typecheck, lint, Vitest 694; every Playwright flow (200) on a copy of CMarket.Api on a
  fresh SQLite database, no answer 5xx; then `e2e/desk-roles.spec.ts` (the administrator gives
  and takes back the Back Office, the Middle Office sets the limits, the Back Office reads an end
  client on RFQ ORG, the Admin records the AML check) and RFQ ORG's flow on the final API. axe
  finds nothing on CFG and its dialog, RFQ LIM, RFQ ORG's detail as the Back Office, ADMCFG, and
  USER's AML section and dialog, in English and in French.

## Left to later steps

- What the Back Office does with `posttrade:*` (confirmations, CRCT instructions, the
  signatories): steps 95 and 96. Who quotes for an SVT, on its States' securities: step 94.
