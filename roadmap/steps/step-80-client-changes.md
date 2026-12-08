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
  keeps the name CMarket (the tabs' titles, the texts, the e-mails) until the client asks.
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
