# Back-office screens

Part of the [roadmap](../ROADMAP.md): each screen of the Data admin and of the Admin, what is built,
by which step, and what is still to do. The terminal's screens are in
[Client screens](client-screens.md).

## IMP · Data import (screen 6): done, with DATA, HIST and EODH

- **Built**: the four panels of the mockup. Session coverage: each file expected for the session
  (daily prices and indices every session, auctions on an auction day, curves on Fridays) with
  its state, published (and when), being checked, expected (and when), missing, or none
  expected, the issuer news of the day; a click opens the latest upload; "Download file
  templates" lists the columns and checks of each file with its CSV and Excel template. Current
  upload: the five steps, the counters (rows read, new, changed, unchanged, alerts, errors; a
  click shows those rows only), the rows as read with ✓, ! or ✕ and the reason in the Check
  column (yellow for an alert, red for an error), a changed cell in amber with the stored value in
  its tooltip. The first row to look at is selected, with what to do; "Alert checked" ticks it.
  Publish N rows, Fix row (the cells typed again, then the whole file checked again), Replace file
  and Discard (with a confirmation). A published file shows who published it and offers Roll back
  (with a reason) and New upload; a rolled back one comes back to its preview with the reason.
  Upload history: the last 7 days, the status in colour ("Rolled back, republished" in yellow),
  a click opens the upload, the right-click menu rolls back. EODHD connector: state, the latest
  US, Europe and fundamentals bulk loads, calls today, quota used (with its bar), 429 answers in
  24 hours, the last error. The upload shown is in the URL (`/imp?import=`).
- **DATA**: the coverage of any session (picker and previous / next), its uploads, and the
  templates. **HIST**: the history over any period, by type, status and dates, 50 a page.
  **EODH**: the connector in detail and its loads of the last 7 days, by load and result.
- **Rules**: Publish stays disabled while an error remains or an alert is not ticked "checked";
  one upload at a time is checked for a type and a session (a second one is refused, with a
  link to open the first); only a file not published is replaced or discarded, only a published
  one rolled back.
- **Mock**: the upload is read now and its checks reported step by step (format, then business
  rules, about 2.5 seconds): required cells, dates, figures, the high and the low, unknown
  security, index or country, duplicates, a day without a session or of another session, a
  change above ±15% (5% for an index, 1 point for a rate) from the stored value, a zero volume
  with a moved close. The seeds follow the mockup: the files of the last five sessions by
  A. Mbarga and J. Ekane, the 29/10 prices rolled back and published again, and the BEAC
  auctions of the latest session waiting in their preview with the Gabon 13-week BTA 1.40 points
  above its previous auction. A published file replaces the generated prices of its sessions
  (today's last prices too), the index closes, adds the auctions to CAL and YCRV, the curve
  points and the dividends; the EODHD loads are generated, a 429 now and then retried 15
  minutes later.
- **Still to do**: the financial statements file is checked and kept, but the statements of the
  screens do not read it (IMP FIN enters the audited accounts since step 75). The securities file
  lists and describes the shares since step 101.
- **Third version (steps 29 and 32)**: the bond list and ratings files, the two ETF files.
- **Built in step 29**: the bond list (`bond-master`) and the bond ratings (`bond-ratings`): a
  bond listed or described by its ISIN, a rating added to its history; their rollback.
- **Built in step 32**: "ETF profiles" (`etf-profiles`: a listing by its ticker and exchange,
  listed as an ETF or described again, the size, inception and benchmark EODHD keeps left as they
  are where the file is empty) and "ETF NAV and spreads" (`etf-nav`: a session's NAV and bid and
  ask, an alert past 10% from the NAV before); their rollback.
- **Built in step 33**: the portfolio of "ETF profiles" (its count, day, largest lines and
  weights by sector and region, packed as the bond list's schedules), written back the largest
  first, its rollback to the portfolio it replaced.
- **Fourth version (steps 38, 40 and 41)**: the CEMAC sovereign yields file, which takes the
  place of "Curves and rates" in the session coverage (expected at 17:30, "Under review" while it
  is checked, as the redrawn mockup); the commodity prices file; a "Macro" file for the series
  the World Bank lacks.
- **Built in step 38**: "CEMAC sovereign yields" (`cemac-sov-yields`: date, country as the spec
  writes it, `CMR`, tenor 13W to 10Y, yield, point type, reference security, source, comment):
  after the auctions in the coverage, "Expected 17:30" (in the user's time zone); its template;
  a move of more than 100 bp from the series' point before, and a row that replaces the point
  stored for its day, state and tenor ("Replaces the stored yield of 6.20%"), are alerts to tick,
  the spec's confirmation; its rollback puts the point back. "Curves and rates" is no longer
  offered nor taken: its uploads stay in HIST, filtered by their type, and still roll back.
- **Built in step 40**: "Macro indicators" (`macro`: country, the World Bank's code or a name,
  `CMR`, `SSF`, `Cameroun`; indicator, the spec's key or ECO's code, `debt_percent_gdp`; year;
  value, a deficit below zero; source, `BEAC`, `IMF`, `MINISTRY` or `NSO`; comment), a periodic
  file out of the session coverage; its template, the IMF's debt of Cameroon as the example. A
  row that replaces a stored figure, the World Bank's or an earlier file's ("Replaces the stored
  value of 3.6"), is an alert to tick; the figure published stands with its source, which ECO
  shows, until the upload is rolled back, whatever EODHD's monthly load brings; the rollback
  puts back the figure it replaced.
- **Built in step 41**: "Commodity prices" (`commodity-prices`: date; code, a series of the CEMAC
  complement, `COCOA`, `RUBBER`, `PALM_OIL`, `GOLD`, `OKOUME`, in any case; value; unit, the
  series', `USD/t`; source, its publisher), an on-demand file out of the session coverage; its
  template, cocoa at the ICCO as the example. A monthly series' date becomes the first of its
  month; a date in the future, another series or another unit is an error; a value that replaces
  a stored one, or moves more than 15% from the one before, is an alert to tick. The values
  published show in CMDTY with their source, and an alert on a new value goes off; the rollback
  puts back what each row replaced.
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the counters keep their labels
  (B32), the years read as years (B87), the templates pass their own checks (B88), a file rolled
  back is named so (B96), an unknown upload is said (B07), EODHD's figures stay whole (B25),
  EODH's filters stay in the title bar (B28).
- **After step 50's release**: an upload of a retired file ("Curves and rates") shows its rows with
  the template it had, where IMP showed "Loading" for ever. See
  [step 50](steps/step-50-page-bug-sweep.md#after-the-release).
- **Built in step 54 (fifth version)**: the `DESCRIPTIONS` file, each row a new version of a
  description (decision 40), rolled back with its upload.
- **Fifth version (step 56)**: the `INDEX_CONSTITUENTS` file, BVMAC-A's members and weights
  (decision 42).
- **Sixth version (steps 64 to 67)**: the files `AUCTION_CALENDAR` and `AUCTION_RESULTS` (the old
  `AUCTION` read as the latter), `BEAC_POLICY`, `BEAC_OPERATIONS`, `INTERBANK_RATES`,
  `MONETARY_AGGREGATES`, `SOVEREIGN_RATINGS` and `CORPORATE_EVENTS`, with their templates and the
  coverage of the sessions they are expected on.
- **Built in step 64**: `AUCTION_CALENDAR` (the day, the state, the security, the amount offered,
  the value date) and `AUCTION_RESULTS`, the earlier auctions file under its sixth-version name,
  which takes the value date, the bidders and the bids by rate ("5.30:6000 | 5.40:8000") when the
  BEAC publishes them. See [step 64](steps/step-64-auctions.md).
- **Built in step 65**: `BEAC_POLICY` (a meeting a row: the policy rate, the two facilities, the
  reserve requirements, the release as an https link or a library document's id, the summary; a
  row without rates announces the next meeting), `BEAC_OPERATIONS` (a tender: injection or
  absorption, its term, its amounts in billions and its rate), `INTERBANK_RATES` (a week: four
  tenors and the volume) and `MONETARY_AGGREGATES` (an indicator, its month or year, its value).
  A meeting's rates are MKT's policy rates. See [step 65](steps/step-65-beac-monetary-policy.md).
- **Built in step 66**: `SOVEREIGN_RATINGS` (a state by its three letters, two or its name, the
  agency, the rating on its scale, the outlook, the date; the earlier dates kept as the history),
  shown on DEBT. See [step 66](steps/step-66-sovereign-debt.md).
- **Built in step 67**: `CORPORATE_EVENTS` (an issuer's general meeting or release: the day, the
  time in Douala, the security, the type, the title and a detail), confirmed, on CAL and MKT's
  calendar. See [step 67](steps/step-67-event-calendar.md).
- **Built in steps 75 and 76 (seventh version)**: IMP FIN (`/imp/financials`, from IMP's link),
  the audited accounts: AUDITED_REPORT, FIN_STATEMENTS in the company or the bank template, on
  screen or as a CSV, checked, approved by a second Data admin; a bank's BANK_PRUDENTIAL (decisions
  72 and 73). See [step 75](steps/step-75-company-financial-analysis.md) and
  [step 76](steps/step-76-bank-financial-analysis.md).
- **Built in step 77**: IMP FIN's "Free float (LIQ)": each BVMAC share's free float, which LIQ's
  turnover reads, audited (decision 74). See [step 77](steps/step-77-security-liquidity.md).
- **Built in step 78**: `CEMAC_BOND_INDEX` (a month, OTA CEMAC's value at its end, rebuilt or
  not), the history BT tests on (decision 75). See [step 78](steps/step-78-backtesting.md).

- **Eighth version, to do**: the securities file's `ciu` column (decision 101) in
  [step 91](steps/step-91-government-securities-rules.md).
- **Built in step 101**: the Securities file lists a share (its issuer found or added, its sector
  named in the file or added after an alert) and describes a listed one; its rollback takes the
  shares it listed off the lists (decision 117). IMP's session, as every date field, opens a
  month's calendar. See [step 101](steps/step-101-securities-file-and-date-picker.md).
- **Built in step 102**: the "Index list" file adds an index or describes one (its source, the
  Indices file's or CMarkets' calculation from its members' prices, its kind, currency and
  filters) and the "Session calendar" file closes a day of BVMAC, gives it special hours or opens
  it again, each with its template and rollback; a price file gives a security its first quote and
  the CMarkets indices their closes, on a site without the demo too (decision 118). See
  [step 102](steps/step-102-index-list-and-session-calendar.md).
- **Built in step 103**: a click on a row of the current upload, or Enter, opens it in full: where
  it stands, its checks, each value as read and the stored one it changes, "Alert checked", Fix
  row, Previous and Next (decision 119). See [step 103](steps/step-103-import-row-details.md).
- **Built in step 106**: "Where to start: upload order, templates and rules", on IMP's first line
  and from the session coverage: the rules of every file, then the templates in five steps, each
  file with what it waits for and, for the first three steps, its rules; the upload form says what
  the chosen file waits for, an unknown security names the file that lists it (decision 121). See
  [step 106](steps/step-106-upload-order-guide.md).
- **Built in step 107**: an example set of the uploads (fictitious companies EX-…, illustrative
  figures), a file of each type beside its template and the whole set as a zip, which a site without
  the demo takes in order; "Upload after" links to the files it names (decision 122). See
  [step 107](steps/step-107-example-upload-set.md).
- **Built in step 108**: each column of each file in the guide shows its meaning, values, units
  and formats on hover or focus (decision 123). See [step 108](steps/step-108-column-help.md).
- **Built in step 110**: the "Index history" file, the levels of past sessions in one file; the
  quotes and levels follow the latest session stored whatever the order of the files; the Bond
  list reads ACT/365 and, with an alert, Excel's 2E+11 (decision 125). See
  [step 110](steps/step-110-data-load-fixes.md).
- **Built in step 98**: `AUCTION_NONCOMP` (an auction's non-competitive round: deadline, cap,
  rate or price, amount raised) and `PAYMENT_INCIDENTS` (a bond's coupon or redemption paid late,
  pro rata or not yet), with their templates (decision 112). See
  [step 98](steps/step-98-noncompetitive-bids-and-payment-incidents.md).

## CORR · Data corrections (no mockup): done

- **Built**: a security and a session (or a click on one of the two months of stored sessions,
  each with its source: daily prices file, initial history or correction), the stored open,
  high, low, close and volume typed again, a required reason; the log of corrections (when, the
  security, the session, the close before and after, the reason, who), a click opens one. Both
  are in the URL (`/data/corrections?security=SEMC&date=`).
- **Mock**: a correction replaces the session for every screen, today's last price too, and
  outlives the rollback of an earlier file.
- **Built in step 35 (third version)**: the description of the security picked, in French and
  English (2,000 characters each), who wrote each and when, what EQS shows of a language left
  empty, EODHD's English apart; an empty text removes that language. AUDT keeps each language
  changed, before and after.
- **Built in step 41 (fourth version)**: on a commodity (`?security=BRENT`), its names in English
  and French (the list's too), its texts, the CEMAC countries it weighs on and its related bonds
  and equities, ten at most, in place of the description; AUDT keeps what changed.
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): each price field holds its
  value (B33).
- **Built in step 64 (sixth version)**: APE's public bond issues, which the spec gives no file
  for (decision 58): the issuer and its kind, the state, the amount sought, the coupon, the
  maturity, the subscription period, the arranger, the amount raised, withdrawn; entered, changed
  or deleted, each in AUDT. See [step 64](steps/step-64-auctions.md).
- **Built in step 54 (fifth version)**: a description's versions, each language with its source,
  1,500 characters, on the spec's routes (decision 40); an index's description in step 56.
- **Sixth version (steps 64 and 67)**: the public bond issues of APE (decision 58) and the
  calendar's events entered by hand, "announced" until confirmed (decision 57).
- **Built in step 67 (sixth version)**: CAL's events entered by hand (a meeting, a release, a
  BEAC meeting, a statistic, an international event, an auction announced): the day, the time,
  the state or the security, the title and the detail, "announced date" until confirmed; each
  save and deletion in AUDT. See [step 67](steps/step-67-event-calendar.md).
- **Built in step 98 (eighth version)**: the Treasuries' payment incidents entered by hand, as
  `PAYMENT_INCIDENTS` writes them: a bond, the payment, its due date, the day it was paid and the
  share paid, a note; each corrected (the day paid at last) or deleted, in AUDT (decision 112).
  See [step 98](steps/step-98-noncompetitive-bids-and-payment-incidents.md).

## NEWS · News and documents (no mockup): done

- **Built**: the news and the documents published, newest first, in two tabs; a click opens one
  in the editor. News: headline, source, topic, country, securities and text, published at once
  to the terminals (`NewsPublished`); documents: type, title, source, securities and the PDF
  (20 MB), shown in the DOC tab of their securities and the N screen. An edit keeps the
  publication date; a document keeps its file unless another is dropped.
- **Mock**: the entries are kept with the sample news and documents; a PDF uploaded stays in the
  tab that sent it (a generated one stands in after a reload).
- **Still to do**: the PDF attached to a news item (spec section 11): for now the Data admin
  publishes it as a document of the same securities.
- **Built in step 25 (third version)**: an item of the CMARKET channel with its type (an
  ARTICLE's standfirst and body, a FLASH's 500 characters), subject, category, countries and
  language; the list keeps the CMARKET channel's items.
- **Built in step 27 (third version)**: the Moderation tab (the items reported, then those
  waiting; approve or keep, take down, retype) and the Publishers tab (the domains of the feeds'
  newspapers).
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the Publishers' confirmation
  submits only itself (B79), the panel's actions stay in its title bar (B28).
- **Fifth version (step 56)**: an index as a document's subject: its methodology, notices,
  factsheets and constituents' history (decision 44).
- **Sixth version (steps 65 and 66)**: the BEAC's releases and a country's debt documents, with the
  BEAC or the country as their subject (decisions 59 and 60).
- **Built in step 66**: a document's state (one of the six, or none), which DEBT lists beside its
  ratings: an issuance calendar, a budget law, a debt bulletin.

## USER · Account administration (screen 9): done, with ANLY and MOD

- **Built**: the five panels of the mockup. Counters: the active accounts by type in the type's
  colour, reused in the list, the details and the permission matrix; a click filters the list.
  Accounts: search by name, e-mail or organisation, type and status (active, under review,
  suspended) filters, sorting and pages by the server, "+ Create account" (any type; Data admin
  and Admin belong to CMarket and log in with a code every time) and "Export CSV" of every
  account of the filters. Account details: type with the Analyst approval, organisation,
  subscription, two-factor, publications, sales and reports of an analyst or research bought by a
  client, last login and its place; Change type (a client among the client types, an employee
  among the employee ones), Reset two-factor (codes by e-mail again, every session ended), View
  audit log (AUDT on the account), Suspend or Reactivate with a reason and a confirmation. An Admin
  neither changes nor suspends their own account. Analyst status requests: the applicant, the
  documents sent at sign-up (in the PDF viewer), Approve or Reject with a reason. Moderation
  queue: reports then publications waiting, Open (MOD), Approve, Take down with a reason. The
  account shown and the filters are in the URL (`/admin/users?id=&type=&status=&sort=`).
- **ANLY**: the requests waiting, approved or rejected, and one with its documents side by side.
  **MOD**: the queue by kind, and the publication opened in the PUB reader with its reports;
  approved, a publication waiting goes live and its followers are told, a reported one stays and
  its reports close; taken down, it leaves the library and its buyers keep their version.
- **Built in step 12**: the eight account types in the counters, as on the redrawn screen 9;
  "Status requests" of the Analysts, Journalists and CEOs, each with its type and documents.
- **Built in step 18**: "Reports received" in the details of every client, in red once referred; MOD
  reviews the reported profiles and conversations below its publications (see
  [step 18](steps/step-18-admin-directory-messaging.md)).
- **Mock**: the counters add up to 2,041 active accounts (2,054 with the suspended; 1,946 before
  the second version); the three requests, the two reports and C. Nguema's first publication of
  the mockup are seeded. Suspending ends the user's sessions at once; a type changed to Analyst,
  Journalist or CEO is approved with it.
- **Third version (steps 24 and 27)**: nine counters, the News provider approved in ANLY;
  MOD's news panel (step 27).
- **Built in step 43**: ten counters, the SVT's in its own blue; "+ Create account" creates an SVT
  for a bank of the licensed SVTs (its bank chosen in the list ADMCFG keeps; a code at every
  login), the route section 10 names `/admin/svt-accounts`.
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): an employee's type stays
  readable on a selected row (B22), the counters keep their names (B29), Last login sorts both ways
  (B81), Change type offers the account's family only (B92); ANLY's columns keep their text (B34).
- **Built in step 57 (fifth version)**: the download log, by period and dataset, for the data
  licences (`GET /admin/exports/log`).
- **Built in step 70 (seventh version)**: a client account created here starts the trial a
  sign-up starts, unless its organisation has a plan, written in AUDT, and the form says so; on a
  database without the demo, the accounts created before get it once (decision 63). See
  [step 70](steps/step-70-trader-full-menu.md).
- **Built in step 81** ([step 81](steps/step-81-mobile-money-payments.md)): the Payment admin, an
  eleventh counter and a type "+ Create account" creates, CMarket's like the Data admin: it manages
  the mobile money transfers in CMarkets Payments, the Android app, and its home on the web is CFG
  (decision 82).
- **Built in step 87** ([step 87](steps/step-87-bank-transfer-kept.md)): once CMarkets' mobile
  money has moved to the Payment Hub, the Payment admin keeps confirming the bank transfers in
  CMarkets Payments, whose phones forward no SMS any more (decision 94).

- **Built in step 92 (eighth version)**: the account details of an account in an organisation
  show the organisation's AML check (licence, managers, beneficial owners, who checked it when),
  which the Admin records or updates, audited (decision 113). See
  [step 92](steps/step-92-back-office-and-middle-office.md).
- **Built in step 113** ([step 113](steps/step-113-account-opening.md), decision 128): "+ Create
  account" e-mails the user a temporary password, changed at the first login (the demo site shows
  it in the dialog); the details say "Temporary password not changed yet" or "Address not verified
  yet" until the first login.

## ADMCFG · Platform settings (no mockup): done

- **Built**: quotas of portfolios and alerts by client type (empty for unlimited), the price
  range, CMarket's commission and the moderation mode of research, the risk-free rate of the
  Sharpe ratio, saved together with who changed them last. The permission matrix: the
  permissions by area as rows, the eight account types as columns, the changes counted and saved
  role by role (`PUT /admin/roles/{role}/permissions`); the Admin keeps `settings:manage`.
- **Built in steps 12, 14 and 18**: the quotas of the six client types and the eight columns of
  the matrix, with the rows of the directory and messaging (step 14); the panels Directory and
  messaging (default contact rules, new conversations a day, report threshold) and Specialties.
- **Mock**: users get the new permissions and quotas with their next `/me`, the studio and the
  library the new price range, commission and moderation, PORT the new rate.
- **Third version (steps 24, 29 and 32)**: the News provider's quotas and column of the
  matrix; the reference curve and the risk-free rate of each currency.
- **Built in step 29**: the XAF reference curve of the bonds' spreads (Cameroon's by default).
- **Built in step 38**: under Bonds, the age past which a curve point is stale (90 days, 1 to
  3,650), audited as "Stale curve point after (days)".
- **Built in step 39**: "Macro and FX", the currencies of FX's table (1 to 20 of the ECB's, in
  order) and of its matrix (2 to 8, the euro and the franc allowed): moved up or down, removed,
  added; each list changed audited, "Macro and FX settings" in AUDT. A currency added gets its
  rates at once when CMarket loads them from EODHD.
- **Built in step 40**: "Macro and FX" opens with ECO: its comparison countries (up to 8 of the
  20 offered, Nigeria and France by default, in the selector's order), moved, removed or added,
  and its six tiles, an indicator each of the 37; saved with FX's lists ("Save the settings"),
  each list changed audited ("ECO comparison countries: NGA, FRA → NGA, ZAF"). A country added
  gets its figures at once when CMarket loads them from EODHD.
- **Built in step 43**: "RFQ" beside "Macro and FX": the RFQ's switch (off until the BEAC confirms
  its status, on in the demo; off, RFQ leaves the menus and its routes close, decision 24), the
  minimum trading amount (XAF 10 million), how long a link's confirmation holds (12 months), the
  licensed SVTs with their back office's address, their SVT accounts and links in force: a bank
  added by its name, one unticked to take it off the list; saved together and audited ("RFQ
  settings"). The matrix's row "RFQ (government securities)": `rfq:trade` and `svt:approve`, and
  its SVT column.
- **Built in step 45**: under "RFQ", the SVTs' approval window: the minutes (60, from 15 to 240),
  the cut-off (16:00, from 08:00 to 20:00) and the next business day's deadline (10:00, from 07:00,
  before the cut-off), times of Douala, audited as one field ("SVT approval window: 60 min · 16:00
  · 10:00").
- **Built in step 49**: under "RFQ", "The CMarket curve": the switch "Concluded agreements feed
  the curve" (off) and the face from which they do (XAF 250,000,000, from 1 million to 10
  billion), audited as "RFQ agreements feed the curve: No → Yes" and "Curve feed from a face of"
  (decision 27). The approval window's audit line gets its label, which step 45 had left out.
- **Built in step 76 (seventh version)**: under Bonds, the COBAC capital and one-month liquidity
  thresholds FA shows beside a bank's ratios (10.5% and 100%, for guidance; decision 73), audited.
- **Fourth version (steps 42 to 47)**: the key of OPT in the matrix (step 42).
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the quotas fit their panel
  (B35) and a quota refused is said (B91).
- **Built in step 57 (fifth version)**: the sources whose data may be downloaded and each profile's
  download limits (decision 41).
- **Built in step 62 (sixth version)**: under "RFQ", the completion's window (6 months, 1 to 24,
  decision 52).
- **Built in step 95 (eighth version)**: under "RFQ", "Back offices (RFQ PTM)": the confirmation
  window (30 minutes, 5 to 240) and the amount above which two signatories sign (XAF 1 billion,
  10 million to 100 billion), audited together as "Back-office confirmation rules" (decision 114).
- **Sixth version (steps 66 and 67)**: the switches of the agencies' ratings (decision 60) and of EODHD's
  international events (decision 57).
- **Built in step 66**: under Bonds, "Show the agencies' sovereign ratings on DEBT", off until
  their licences are confirmed (on in the demo), audited as "Sovereign ratings on DEBT".
- **Built in step 67**: "Show EODHD's international events on CAL", off until the licence and the
  key's plan are checked (on in the demo), audited as "International events on CAL"; turned on, the
  events load at once, then each morning.
- **Built on 28 November 2026 (the client's question)**: "Demo data", the demo in one click
  ([sixth version](sixth-version.md#the-clients-question-of-28-november)): what the database holds
  of it (the demo accounts, BVMAC and BEAC securities, news, conversations, notes, RFQ requests),
  the demo logins always kept, and two actions after a confirmation, run on the server for a few
  minutes while the panel follows them: remove the demo, restore it. SQL Server only; refused
  once the Data admin has loaded real files. Removed from `pre-product` in step 114 (decision
  129): the pre-production keeps no demo.
- **Built in step 70 (seventh version)**: the permission table locks the Trader's ten keys of its
  11 entries, saying why; the RFQ's switch no longer hides the RFQ, it stops trading (decisions 62
  and 64). The COBAC thresholds (step 76) and, under them, the sessions within which LIQ counts a
  portfolio's government securities and ETFs as sold (5 by default; step 77), audited.
- **Fixed in step 79**: "Demo data"'s restore gives the demo's accounts their first versions on FA
  and LIQ its scores at once, as a start-up does, where FA lacked 20 of its 37 years and LIQ waited
  for the evening's job. See [step 79](steps/step-79-seventh-version-done.md).
- **Built in step 81** ([step 81](steps/step-81-mobile-money-payments.md)): the Payment admin's
  column and the row "Mobile money transfers, the rule, the numbers and the phones",
  `payments:manage`, the Payment admin's and the Admin's (decision 82).
- **Built in step 82** ([step 82](steps/step-82-payment-information.md)): "Payment information",
  what the clients pay to: CMarkets' mobile money numbers (five at most) and its bank account for
  the invoices due by transfer, the settings' named until one is entered; saved together, audited
  (decision 83).

- **Built in step 92 (eighth version)**: the licensed SVTs as banks or brokerage firms, with the
  States that licensed each (decision 104). See
  [step 92](steps/step-92-back-office-and-middle-office.md).
- **Eighth version, to do**: the SVT criteria's thresholds and the reports' addresses per State
  (decision 109) in [step 97](steps/step-97-svt-compliance.md).
- **Built in step 100** ([step 100](steps/step-100-terms-and-privacy.md), decision 115): "Terms
  and privacy", the terms of use and the privacy policy, each in French and in English, written as
  HTML in a visual editor or beside a preview, saved a document at a time and audited by the
  length of each language's HTML; "Open the page" shows `/terms` or `/privacy`.
- **Built in step 109** ([step 109](steps/step-109-data-backups.md), decision 124): "Backups",
  under the first panels: back up every part of the data or some, with each part's size and the
  time its backup takes, the total beside the space left on the server; restore parts of a
  backup after a backup of what they hold, the links between the data checked; download a
  backup, upload one downloaded before; the list with its actions. Each action in AUDT.
- **Built in step 111** ([step 111](steps/step-111-backups-downloaded.md), decision 126): a
  backup downloads by itself once made and leaves the server, so does the one made before a
  restore; "Restore data" starts from a backup file chosen on this computer; the list says why a
  file left the server.

## AUDT · Audit log (no mockup): done

- **Built**: when, who, action, target, the values before and after and the reason, newest first
  and 50 a page, filtered by user (an account picker), action and dates, all in the URL
  (`/admin/audit?userId=&action=&from=&to=`); a click shows the entry with each value before and
  after. USER's "View audit log" opens it on the account: what it did and what was done to it.
- **Built in steps 12 and 18**: a status approved or rejected, with the account type; the reports
  dismissed, the reported conversations read, the specialties and the directory settings changed.
- **Built in step 44 (fourth version)**: under the entry, "RFQ compliance export" for the holder of
  `rfq:report` (the Admin): every request, answer, selection, confirmation and agreement of the
  RFQ between two days, to the millisecond, as CSV.
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the columns keep their text
  (B34), an inverted period is said (B90).
- **Built in step 81** ([step 81](steps/step-81-mobile-money-payments.md)): the mobile money
  actions, grouped: a transfer confirmed or rejected, the automatic rule saved, the payment numbers
  changed, a payments phone registered or revoked.
- **Built in step 82** ([step 82](steps/step-82-payment-information.md)): "Bank account saved",
  with the account before and after.
- **Built in step 99** ([step 99](steps/step-99-eighth-version-done.md), decision 113): CMarket's
  staff reads in their own group (an agreement opened on RFQ AGR, an SVT report downloaded on RFQ
  REP); the actions it did not name yet (the public offers, the calendar events, the payment
  incidents) and the SVT compliance's settings.

## PAY · Analyst payouts (no mockup): done

- **Built**: by analyst and month, the sales, revenue, commission and net payable with its status
  (in progress for the current month, due once closed, paid), the total due in the title bar,
  filters by month, status and analyst in the URL, "Mark paid" for the selected payout in the title
  bar, with a confirmation (also by double click, Enter or the right-click menu). The analyst's
  earnings in PUB NEW show the payment.
- **Mock**: the months up to August are paid, K. Atangana's September too (on 5 October), the
  other analysts' September is due.

## SUBS · Subscription management (screen 14): done

- **Built in step 34**: the counters, the subscriptions of every account and paying organisation
  (search, plan, status and expiry filters, sorted by expiry, CSV), the account's subscription
  with its payments and invoices (each invoice's PDF), Extend, Change plan, Resend last invoice and
  Suspend; "via organisation" for a member. See [step 34](steps/step-34-subscription-management.md).
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the tiles keep their names
  (B29) and say they count accounts, the list adding its organisations' lines (B93).
- **After step 50's release**: the French of a plan change and of a price says "la formule
  Analyse", no longer "de Analyse", and puts the amount before XAF. See
  [step 50](steps/step-50-page-bug-sweep.md#after-the-release).
- **Built in step 70 (seventh version)**: the trials of the accounts created in USER show here and
  are extended or changed as any other (decision 63).

## MPAY · Media payments (screen 18): done

- **Built in step 28**: the month's header, the statements by newspaper with their total, the global
  settings and the transfer file; the click anomalies of the newspaper picked, Invalidate and Keep;
  the statement with its status, a change a second Admin confirms, the newspaper's dispute, Release,
  Recalculate and the PDF; the newspaper's payment settings by month. NEWS NEW shows the newspaper
  its statements and lets it dispute one. See [step 28](steps/step-28-media-payments.md).
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the actions stay in the title
  bar (B28), the tags and statuses whole (B30), the newspapers sort as a dictionary (B94), a
  statement follows the other side's answer (B97).

## SRC · News sources (no mockup): done

- **Built in step 27**: the newspapers by channel (contract, review mode, logo, News providers),
  CMarket AI's review mode and threshold, the views an hour, the ingestion clients (decision 6 of
  the third version).
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the actions stay in the title
  bar (B28), the newspapers sort as a dictionary (B94).

## RFQ · The Admin's agreements (screen 23): done

- **Built in step 46**: the Admin's RFQ entry, before CFG (decision 17), on screen 23 for every
  organisation's agreements: the buyer and the seller in the list, neither side nor role among the
  filters, the mail server's answer to a failed e-mail in the detail, the ticket sent again and a
  concluded agreement cancelled on both parties' letters (decision 26). RFQ REP (step 47) beside
  it under the RFQ's tabs, the entry lit on both. See [step 46](steps/step-46-rfq-agreements.md).
- **Fixed in step 50** ([step 50](steps/step-50-page-bug-sweep.md)): the agreements sort both ways
  on a third click (B81).
- **Built in step 62 (sixth version)**: RFQ CPL beside RFQ AGR and RFQ REP under the RFQ's tabs:
  the completion disputes and their evidence, a case neutralised or a dispute turned down with a
  reason, in AUDT (decision 54); every participant's ratios and the cases of the one picked.

## RFQ REP · Daily reporting to the BEAC (screen 24): done

- **Built in step 47**, in the Admin's back-office under the RFQ entry (decision 17 of the fourth
  version), by its tab beside the agreements since step 46, `rfq:report`: the header of the automatic send, the month's reports by business day,
  the PDF summary of the day picked as it was or will be sent, its send (Send now or Resend, the
  files, the sends logged) and the settings (the send time, the BEAC's address, the copies, the
  nil report). CMarket.Api's job makes and e-mails each report at the send time.
- **To do**: the content and the BEAC's business days, once agreed with the BEAC. The agreements
  concluded by the SVTs (step 45) and cancelled on RFQ AGR (step 46) reach it with nothing more.

- **Built in step 93 (eighth version)**: the Excel's 22 columns and the status, the PDF's and the
  preview's "4. By holder category" (decision 111); a report sent before keeps its 18 columns. The
  Admin reads every agreement's disputes on RFQ AGR. See
  [step 93](steps/step-93-agreement-disputes-and-beac-report.md).
- **Built in step 99** ([step 99](steps/step-99-eighth-version-done.md), decision 113): "SVT
  reports sent", the SVTs' weekly and quarterly reports as sent to the States (the SVT, the
  report, its state and resends, when), each downloaded as the SVT's XLSX and logged in AUDT. The
  Admin's opening of an agreement on RFQ AGR is logged too, once a day per agreement.

## ME · An employee's own settings (no mockup): done

- **Built in step 50** ([step 50](steps/step-50-page-bug-sweep.md), B72, decision 33): the Data
  admin and the Admin change their own profile (name, phone, language, time zone) and security
  (password, where the login codes go) on ME, CFG's two panels, from the user menu's "My settings"
  and the command bar. Until then they changed their password only through "Forgot your password?",
  and nothing else. CMarket.Api's `/me` routes needed no change.

## View as another account type (user menu, no mockup): done

- **Built in step 89** ([step 89](steps/step-89-view-as-account-type.md), decision 96): the Admin and
  the Data admin choose a type in the user menu and see CMarkets as it does, read only, under a
  banner that names the type and leads back to their own. The Admin views as the client types, the
  SVT and the Data admin; the Data admin as the client types and the SVT.
