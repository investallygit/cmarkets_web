# Step 102 · Indices and the session calendar from files; a site without the demo priced (M): done

Step 102 of the [roadmap](../../ROADMAP.md#order), after step 101, on `main`; CMarket.Api's
phase 82 and ADR-109. The user asks (17 December), passing on the client's question after step
101:

> Can we do the same for indexes? They seem to be loaded already and can't add new one.
>
> Also check everything similar for the same kind of fault.

The seven indices (BVMAC-A and CMarkets' six) were written by the reference data at the first
start, and no file or screen could add one: an Indices file naming another code answered "Unknown
index". Checking every file and what it needs turned up four more faults of the same kind, data
that only the demo's seed or its simulator wrote, which a site without the demo (the pre-production
site, later the production one) never had. Decision 118 records the choices.

## Built

- **The "Index list" file** (`index-list`, INDEX_LIST, on demand; CMarket.Api's `IndexListTarget`):
  `code;name;source;kind;currency;members;country;sector`, an index a row, found by its code, else
  added after the others in the lists. Source `file`: its values come with the Indices file and
  its members with Index constituents, as BVMAC-A's; `cmarkets`: CMarkets works it out from the
  prices of its members, the securities of a kind (`equity` or `bond`), a CEMAC state and a sector
  (named as the Securities file names it), an empty filter taking every one. An empty source, kind
  (`price`, `total_return`), currency or members keeps what the index has, a new one taking file,
  price, XAF and equity; English or French words (`calculé`, `actions`, `rendement total`). The
  checks refuse a security's code ("SEMC is a security's code: an index takes another"), a sector
  or a currency the reference data lacks, a country outside the CEMAC. The rollback takes an
  added index away with what CMarkets worked out for it, unless an Indices or Index constituents
  file, a document, a description or a portfolio's benchmark names it since; a described index
  gets back what it had.
- **The CMarkets indices worked out from the Data admin's files** (`IndexRecalculation`): after
  each price file, rollback or correction, every session over whose prices are stored gets its
  close, chained from the close before the first session changed (the session the members' quotes
  are of at the level they give); a close an Indices file wrote stays. An index without a close starts at 1,000 on its members' first session (MCAP at their
  capitalisation in XAF billions), and a history loaded after that start is worked out back from
  it; a session whose prices are gone loses the close worked out for it. The live level follows
  the session of its members' quotes: moved from the last close by their change while that
  session has no close yet (a member not priced in it weighs unchanged), else the last close.
  Until now the closes came from the demo's market simulator, which does not run elsewhere.
- **A first quote and a first level from the files** (`QuoteWriter`): a security priced by its
  first Daily prices or History file gets its quote, an index its live level with its first
  Indices file, the close stored before as the previous one. Their rollback takes them away while
  they are still of that session. EODHD's quotes keep coming with their listings' history.
- **The "Session calendar" file** (`session-calendar`, on demand; `SessionCalendarTarget`):
  `date;status;opens;closes;reason`, a day of BVMAC a row: `closed` (a holiday, its reason
  needed), `special` with its hours (`09:00`, `9h30`), or `open` at its usual hours again; English
  or French words (`fermé`, `jour férié`, `ouvert`); a weekend refused ("no session that day").
  The uploads' session checks, the top bar's status and the session clock read the calendar
  again; the rollback gives each day back what it had, unless a later file wrote it or it changed
  since. The fixed public holidays stay the reference data's; the feasts whose dates move come
  with the file.
- **Templates**: a new CMarkets index of Cameroon's banks, the next Ascension Day closed; each
  passes its own checks as downloaded (B88).
- **IMP**: the two types in the upload form and the history, their columns, sources and "On
  publish" texts in both languages.

## Checked, for the same kind of fault

| File                                 | What it needs              | On a site without the demo       |
| ------------------------------------ | -------------------------- | -------------------------------- |
| Daily prices, History                | the security; its quote    | quote: fixed here                |
| Indices, Index constituents          | the index; its level       | fixed here (Index list, level)   |
| (the CMarkets indices)               | closes from the prices     | fixed here (computed from files) |
| Securities                           | sector, issuer             | written by the file (step 101)   |
| Bond list, Bond ratings, incidents   | the bond                   | the bond list adds it            |
| ETF profiles, ETF NAV                | the ETF                    | the ETF profiles add it          |
| BEAC auctions, calendar, ONC         | the state; the BTA         | the auction adds the BTA         |
| Corporate actions, events, FS, desc. | the security               | the Securities file or bond list |
| (session checks, top bar status)     | the holidays               | fixed here (Session calendar)    |
| Commodities, Macro, CEMAC yields     | the spec's closed lists    | written in every environment     |
| BEAC policy, operations, interbank   | nothing                    | —                                |
| Sovereign and bond ratings           | the agencies (closed list) | written by the code              |

## Checked

- CMarket.Api: `IndexAndCalendarFilesTests` (6, each cell, English and French words, the
  refusals), `SiteWithoutDemoTests` (2, a database with the reference data alone: the shares
  listed and priced, their quotes, the CMarkets indices started at 1,000 and MCAP at 1,398.64,
  their constituents and performance, the session under way, BVMAC-A's first level, every
  rollback back to nothing), `IndexListAndCalendarImportTests` (5, a new index of each source, a
  described one, the refusals, the rollbacks, the calendar's three statuses and a price of a
  closed day, both templates); every suite, 2,380 tests, 2,324 passed and 56 skipped (the SQL
  Server suite), the import types' list brought up to date.
- Vitest: the issues' wording (an index on a security's code, a weekend, a missing reason); every
  file (736 tests), typecheck, lint, Prettier, no file over 700 lines.
- Playwright on the API of this step (SQLite, a fresh database): `e2e/index-list-import.spec.ts`
  adds a CMarkets index (Cameroon's agribusiness) and a file index fixed from a security's code,
  finds the new one on MKT and its profile with its sessions, constituents and performance, rolls
  the file back and finds it gone; closes a day with the session calendar, finds a price of that
  day refused, rolls back and finds it taken. Every flow: 212 of 213, the ETF screener's double
  click alone failing on the API's rate limit (429 on `/etfs`, the whole run as one user), then
  passing on its own; no 5xx in the API's log. The first two full runs found the two faults
  below.

## Fixed

- `ImportChecker`: an optional country left empty was an unknown country; it names none.
- Found by the first full Playwright run: the publication's job could run before the request had
  cleared the cached reference data, and work out the indices without the one the file had just
  added (it stayed without a value). The job reads the reference again after an index list, as it
  did after a bond list, an ETF profiles file and the auctions.
- Found by the same run: the profile of a CMarkets index without composition rows (a new one, or
  any of them on a site without the demo, whose seed alone wrote their rows) answered 500 on its
  constituents and its performance, its members "since always" dated 1 January of the year 1: they
  are its filter's since its first close.

## Left

- An index stays once its values or members are published: no file removes it.
- A new CMarkets index starts at 1,000: the file has no column for another base.
- The calendar is BVMAC's: BEAC's and the other markets' sessions follow their usual hours.
- The pre-production site: a price file published before this step left its shares without a
  quote and the CMarkets indices without closes; the next price file (or the same rolled back and
  published again) gives them, and the next Indices file BVMAC-A's level.
