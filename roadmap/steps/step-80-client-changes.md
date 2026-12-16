# Step 80 · The client's note of 8 December: CMarkets, FS's ETF box, the home page (S): done

Step 80 of the [roadmap](../../ROADMAP.md#order), after the
[seventh version](../seventh-version.md), on the `pre-product` branch of both repositories. The
client's note of 8 December asks:

> Please rename the logo, cmarkets instead of cmarket. Rename also the ETFS to FS for fund
> screening, add an additional check box, below « currency-hedge only », named ETF, to filter out
> ETF funds.

The user adds that once logged in, the home page of the pre-production site showed no button at
all: neither the login nor the way to the terminal.

## Built

- **The logo** reads "CMarkets" (`shared/ui/Logo.tsx`), its link named so. The rest of the product
  keeps the name CMarket (the tabs' titles, the texts, the e-mails) until the client asks; step
  100 renames them too (decision 116).
- **FS, the fund screener** (screen 15): the code ETFS becomes FS, in the menu, the command bar and
  the panels' headers; its title "Fund screener" ("Filtre de fonds"), its entry "Funds"
  ("Fonds"). The screen's id stays `ETFS`, so that the layouts the users saved and the ETF
  profile's place in the menu stay; its address stays `/etfs`.
- **The "ETF" box**, below "Currency-hedged only": checked, it keeps the ETFs only (decision 77).
  CMarket.Api gives each fund of `ref.Etfs` the flag `IsEtf` (migration `FundType`, every fund
  listed before an ETF); the "ETF profiles" file gains an optional column `etf`, YES when left
  empty, NO for a fund that is not one; `GET /etfs?etf=true` keeps the ETFs; a saved screen keeps
  the box (`etfOnly`, false for the screens saved before it).
- **The home page's buttons**: they waited for the session's answer (`POST /auth/refresh`) without
  limit, so that nothing moves when it comes. The pre-production API answers late twice over: it
  sleeps after some twenty minutes without a request (Always On is off), its first answer then
  taking a minute and a half (102 s measured on 8 December), and without WebSockets or HTTP/2
  the hubs of the tabs already open hold the browser's connections to it. The buttons now wait a
  second at most (`useVisitorStatus`), then invite to log in and to the trial, and turn to "Open
  the terminal" when the session comes back; a login meanwhile finds the session and opens the
  terminal.

## Checked

- Vitest (643, the visitor's second of patience and the box's criteria among them), typecheck,
  lint, Prettier, no file over 700 lines.
- CMarket.Api: Domain 796, Architecture 21, Application 904, Integration 332 (the saved screen's
  keys with `etfOnly`); on SQL Server the new `FundTypeMigrationTests` (the funds listed before
  are ETFs, and back) and the two ETF migrations before it.
- Playwright on a fresh database: the home page, FS, the ETF profile, the menu and the keyboard
  walks, 35 tests, no 5xx. The year's drawdown of IWDA reads -8.5% instead of -8.4% once the
  European session of the day has closed (16:30 UTC): the two flows now accept any -8.x%.
- Before the change, on the local API, the home page of five account types once logged in showed
  "Open the terminal"; the pre-production site's, without a session, its buttons after 3.9 s.

## Left

- Which funds that are not ETFs the client means to list, and from where (the CEMAC's UCITS-like
  funds, OPCVM, have no price feed at EODHD): today every fund is an ETF, and the box changes no
  result until the Data admin lists another with `etf` = NO. If "filter out" meant leaving the
  ETFs out, the box's meaning turns over in one line (see the
  [open questions](../open-questions.md#seventh-version)).
- The pre-production API's Always On, WebSockets and HTTP/2, still off (the user's choice of 6
  December): the screens behind the login still wait for an API that wakes up.

## Found on the live site (`main`, 8 December)

The seventh version and this step went to `main` too, its demo site keeping the fixed login code.
A read-only sweep of it (1,639 visits, every account type, 1600 to 320 px, axe) found no 5xx, no
script error, no raw key; the API's jobs all succeeded since the deploy. Fixed on `main`:

- **An empty table on a phone**: FS's results with no fund under the criteria, and the SVT's
  agreements to approve where there are none, cut their last column at 390 and 320 px: each sort
  button keeps 24 px, twelve of them wider than the panel. An empty table now sorts nothing, its
  headers plain text that shortens (`DataTable`). It explains the SVT's 7 px of step 79, which the
  demo's agreements never showed.
- **BT's problems** were a list with the alert role, which takes the list's meaning from its items
  (axe): the alert is now around the list. The demo never showed them; `main`'s data does at once,
  OTA CEMAC missing until its `CEMAC_BOND_INDEX` file is uploaded, the mockup's allocation then
  only 55%.
- **BT's second problem** read "a period from at the earliest", the date empty: without OTA CEMAC,
  BT's benchmark, no first month exists. It now says so: OTA CEMAC, the benchmark, or a holding
  has no history yet, and the Data admin uploads the `CEMAC_BOND_INDEX` file on IMP.

## CAL, LIQ and BT in the menu (`main`, 8 December)

The client looked for CAL and found no way to it but the command bar. At the user's request, CAL,
LIQ and BT each get an entry of their own in the client's left menu (decision 78): CAL after FX,
LIQ after EQS, BT after OPT. They no longer light EQS or PORT; who may not open them (BT without
`portfolios:write`, LIQ without `analysis:read`) does not see the entry. The menu's unit tests
(the screens', a trader's) and the smoke flow list and open the three; LIQ's and BT's flows now
click the profile's LIQ tab and PORT's Backtest link rather than the menu's entries of the same
name. Checked: typecheck, lint, Vitest (644), the whole Playwright suite on a fresh database (187,
no 5xx).
