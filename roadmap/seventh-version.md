# Seventh version of the spec

Planned as steps 69 to 79: see the [order of the roadmap](../ROADMAP.md#order) and the files of
[`steps/`](steps).

The version of 7 December 2026 (177 pages, against 157), compared sentence by sentence and image
by image with the sixth. Section 9 gains screens 22c and 36 to 39 and the ETFs' prices in XAF,
section 8 their codes, section 10 their routes and tables, section 11 the financial statements'
files, section 12 a full menu for every Trader and the new screens in its matrix, section 14 three
groups of formulas (14.7 to 14.9) with their test cases; the rest is unchanged, screen 32's text
included. Of the mockups, screens 15 and 19 are redrawn (the prices in XAF) and four new images
hold screen 22c (its bottom half the two confirmation windows), screens 36 and 37, screen 38 and
screen 39; the other pictures are the sixth version's, several now two to an image (9 and 10, 11
and 12, 19 and 20, 30 and 31: "the mock-up of this screen is in the screen 9 image, bottom half").
In the images of screens 9 to 12 some account types' badges changed colour (the Trader's
grey-blue, the Journalist's beige) where section 9's text keeps #B07CFF and #FF7AB6: the text
stands.

The client's note that came with it puts first, for production, every Trader's full menu, the
RFQ's entry confirmations (found in acceptance testing: "when a trader switches tab while filling
in a request, the request is validated and sent"), RFQ ORG and the ETFs' prices "in xx XAF (xx
€)"; it lists as in the document but not a priority for production "Screen 32 - CAL (without the
auction part), Screen 36 - FA, Screen 38 - LIQ, Screen 39 - BT".

- **Every Trader's menu** (section 12, "Full menu for all traders"): every Trader account sees and
  opens every entry of the side menu, MKT, EQS (with FA and LIQ), YCRV, RFQ (with RFQ ORG), PORT
  (with BT), PUB, NET, MSG, N, ALRT and CFG. The permissions come from the Trader role, "never
  from the individual account or the organisation"; a migration gives the existing Trader
  accounts the full role. The RFQ is open to all Traders and to Managers; publishing a request or
  answering one needs a confirmed SVT, and without one the tab opens and says "Add an SVT to
  publish or answer". The acceptance test: for every Trader account, the 11 entries open with no
  403 and none is hidden.
- **The RFQ's entry confirmations** (screen 22c, bottom half): no navigation publishes a request,
  neither a tab, the menu, a code typed in the command bar, a loss of focus nor Enter in a field.
  From the first change of a field the screen is "entry in progress", and leaving the tab opens
  window ①: "Stay on the request" (the default, Enter and Esc too), "Keep as draft and leave",
  "Discard the request and leave"; closing or reloading the page asks the browser's question. The
  form's "Publish request" sends nothing: it opens window ②, the request's summary (the side, the
  security or criteria, the nominal, the quotation, the settlement, the duration, the SVT, the
  anonymity and the number of traders who will see it, "46 traders from 18 organisations"), and
  only its own "Publish request" publishes; Esc or "Edit the request" goes back to the form. The
  same two steps for "Confirm selection" (the agreements selected) and "Send my answer" (the
  security, price, yield, quantity and SVT). A draft is kept on the server (status `DRAFT`), seen
  by its author only, deleted after 24 hours, never published by itself. `POST /rfq/{id}/publish`
  needs a complete draft and the `confirmationId` made when window ② opens, 409 without it; a
  double click makes one request (an idempotency key). The acceptance test: start a request,
  click EQS and window ① shows; after "Keep as draft and leave" neither the platform's open
  requests nor another trader show it, and RFQ ORG lists it as a draft.
- **Screen 22c, RFQ ORG** (the company's requests): a fourth tab of the RFQ, between Trading and
  Agreements, open to all traders: every request of the organisation's traders, open or finished,
  with a "My RFQs only" switch (off by default, remembered per user). The blotter stays a list of
  events; RFQ ORG is the table of requests. The indicators (the period's requests, open, awaiting
  SVT, concluded, drafts, the nominal concluded); the filters (the period, the trader, the switch,
  the status, the type, the side; XLSX); the list (ref., creation, trader, type, side, security or
  criteria, nominal, anonymous, responses, nominal filled, average yield, status: Draft, Published
  with its time left, In selection, Awaiting SVT, Concluded, Partial, Expired, Cancelled, SVT
  refused; an amber bar on one's own; live); the detail (the timestamped tracking from the entry
  to the SVTs' approvals and the PDFs sent, the agreements with their approvals; "Open in RFQ
  Trading", "Duplicate", "Agreements PDF"); by trader (the requests, concluded, nominal concluded
  and completion of each over the period). Other traders' requests are read only: only their
  author confirms, cancels or duplicates, "Duplicate" opening a draft in RFQ Trading; the
  organisation's CEO reads the same table. `GET /rfq/org/summary?from=&to=&mine=`,
  `GET /rfq/org?from=&to=&trader=&mine=&status=&type=&side=`, `GET /rfq/{id}/timeline`,
  `GET /rfq/org/by-trader?from=&to=`.
- **The ETFs' prices in XAF** (screens 15 and 19): the price and the NAV show in XAF, the amount in
  the ETF's trading currency in brackets, "665 XAF (€1.01)" or "73,734 XAF ($121.40)", at the
  rate of the price's date: EUR at the fixed parity (€1 = 655.957 XAF), the other currencies
  through the day's ECB reference rate (USD/XAF = 655.957 / EUR-USD); the XAF rounded to the unit,
  the currency to two decimals. The rule holds on ETFS (a "Price in XAF (currency)" column), the
  ETF profile (its header's price and NAV), the portfolios and the backtests; the price charts
  stay in the trading currency, with an XAF toggle.
- **Screen 36, FA for a company** (the FA tab of a share's profile, `SEMC FA`): from the issuer's
  audited financial statements, which the Data admin enters; unaudited accounts (half-year,
  provisional) only once published, marked "unaudited". It replaces screen 3's "Financial
  statements" panel, which now links to it. The security's header (the last fixing, P/E, price to
  book, EV/EBITDA, yield, ROE, net debt to EBITDA; the tabs DES, GP, FA, VAL, LIQ, DVD, N, DOC);
  the statements (income, balance sheet, cash flow, ratios; annual or half-yearly; five years in
  XAF millions, the change over a year, a sparkline; XLSX); the key ratios (profitability,
  financial strength, operations; green better over a year, red worse); revenue and net margin
  over five years; the latest year's cash flow, from operations to the change in net debt, and the
  dividends' cover by free cash flow; the data's source (the year and its audit, the auditor's
  opinion, the publication date, the standard, CMarket's adjustments ◆, the next publication, the
  report's PDF). The Data admin uploads the audited report (`AUDITED_REPORT`: the issuer, the
  year, the publication date, the auditor, the opinion), enters or imports the accounts in the
  SYSCOHADA template (`FIN_STATEMENTS`, a company template and a bank template, each line keeping
  its page of the PDF); checks run before publishing (assets = liabilities, the income
  statement's net income = the balance sheet's, the cash flow's closing cash = the balance
  sheet's, a gap over 1% with the prior year restated flagged); a second Data admin approves (four
  eyes), and publishing computes the ratios and the header; a correction makes a dated version,
  the history kept. CMarket's adjustments are marked ◆ with their explanation, the published
  figures viewable without them.
- **Screen 37, FA for a bank** (the bank model): an issuer of the Bank sector reads the COBAC
  chart of accounts: the header (P/E, price to book, ROE, yield, capital adequacy, cost to
  income); the statements (the income statement from net banking income, the balance sheet, the
  prudential ratios, the loan quality); the bank ratios against the COBAC thresholds; the earnings
  build-up from NBI to net income; the balance sheet summary with the share of government
  securities (the sovereign exposure); the listed banks compared with the CEMAC median. The
  prudential ratios are taken as the bank publishes them, never computed; the thresholds shown
  (10.5% capital, 100% liquidity) are "to be confirmed". The file `BANK_PRUDENTIAL`.
- **Screen 38, LIQ** (`LIQ`, or the LIQ tab of a profile): BVMAC's shares and the government
  securities ranked by liquidity, and the time to exit a position. The indicators (the average
  value traded a session, the share of sessions with trades, the most and least liquid, the RFQ
  agreements, the period of 1, 3 or 12 months); the shares (sessions with trades, average volume
  and value, free-float turnover, price impact in bp a million, sessions for 100 M, the score 0 to
  100); the government securities and bonds (CMarket RFQ or BVMAC, agreements or trades, nominal
  traded, days with trades, average price gap, score); the score's three components; the exit
  calculator (a security, a position in XAF and a share of the volume, 25% by default: the
  sessions to exit, the share sold in a week, a month, three months); the value traded over 60
  sessions; the user's portfolio's liquidity. From the Data admin's prices and volumes, and for
  the government securities only the agreements concluded on CMarket's RFQ; computed each evening
  after the fixing. Section 14.8.
- **Screen 39, BT** (`BT`, or from a portfolio or an OPT result): an allocation tested on history,
  ETFs (EODHD's history) and CEMAC securities (CMarket's OTA bond index, BVMAC shares). The
  settings (five strategies, a fixed allocation rebalanced, risk parity, ETF momentum, a trend
  rule and a CEMAC core with ETF satellites; the holdings and their weights, 100% in all, an OPT
  allocation imported; the period, the rebalancing, the currency, XAF by default, the costs, the
  dividends reinvested, the benchmark, the risk-free rate, a training and test split); the
  indicators against the benchmark; the value and its drawdown; the annual returns; each
  holding's contribution; the realism checks. ETFs in USD or EUR are converted to XAF at each
  date's rate; the calculation runs as a job, `BacktestCompleted` refreshing the screen. Section
  14.9, with the mockup's case (7.32% a year, volatility 5.82%, Sharpe 0.49, drawdown −7.9%, a
  final value of 249).
- **The Data admin's new files** (screen 6): `AUDITED_REPORT` (at each publication),
  `FIN_STATEMENTS` (annual or half-yearly; section 11's "Financial statements" now names both),
  `BANK_PRUDENTIAL` (annual or half-yearly) and `CEMAC_BOND_INDEX` (the history of CMarket's OTA
  bond index, rebuilt before 2019, monthly).
- **The API and the tables** (section 10): `GET /securities/{id}/summary`,
  `/financials?statement=&period=&model=`, `/financials/source`, `/ratios?model=`;
  `/liquidity/summary`, `/liquidity/equities`, `/liquidity/bonds`, `/liquidity/{id}/sessions?n=60`,
  `POST /liquidity/exit`, `/portfolios/{id}/liquidity`; `POST /backtests`, `/backtests/{id}` with
  `/series`, `/annual` and `/contributions`; the event `BacktestCompleted`; the tables
  `fin.Statements`, `fin.StatementLines`, `fin.AuditReports`, `fin.Adjustments`,
  `fin.BankPrudential`, `mkt.LiquidityDaily`, `pf.Backtests`, `pf.BacktestLines`,
  `pf.BacktestSeries`. RFQ ORG's routes are only in screen 22c's table.
- **Codes and the matrix** (sections 8 and 12): FA (`SEMC FA`), LIQ, BT and RFQ ORG; thirty-nine
  screens. The matrix's analysis row adds FA and LIQ; its portfolios row becomes "Portfolios and
  backtests (BT)".

## What is there already

- **The Trader's role** holds every key of the 11 entries in CMarket.Api's starting table. What
  takes entries away is elsewhere: the RFQ's keys go while its switch is off (decision 24, off by
  default, so on a database without the demo) and for an account outside any organisation; an
  account the Admin creates in USER gets no plan, so every module's screen shows its lock; and an
  Admin may take a key away from the role in ADMCFG.
- **The RFQ's forms** (New request and the answers, by criteria too) are HTML forms: Enter in a
  field submits them, and `POST /rfq` publishes at once; there is no draft. Leaving a screen with
  changes not saved asks already, with two choices (`shared/ui/LeaveGuard`, step 50).
- **The organisation's requests**: its CEO reads them on RFQ Trading with the blotter (step 44),
  each trader its requests of the day ("My request"), the completion ratio by trader (step 62).
- **The ETFs**: ETFS lists no price; the profile shows the price and the NAV in the trading
  currency. CMarket.Api converts to XAF at the ECB's daily rates already (DL's prices, OPT, PORT's
  values).
- **FA**: the profile's FA tab shows five years of statements, the ratios and the peer comparison
  of EQS (step 4), from IMP's "Financial statements" file; nothing on the audit, no versions.
- **CAL** (step 67) holds the auctions and their results among its nine types; AUC (step 64) is
  the bottom half of screen 32's image.

## The answers of 7 December

The plan was put to the project on 7 December. Its answers:

- **The branch**: the seventh version is built on `pre-product`, in both repositories, until asked
  otherwise.
- **The plans**: a plan works only once activated (the trial a sign-up starts, a plan paid in CFG)
  or given by the Admin, and the Admin's runs for a term too. The modules stay the subscription's,
  the Trader's as any client's: section 12's rule concerns the role's permissions (decisions 62
  and 63).
- **The rest as proposed**: the RFQ's switch kept, no longer hiding the entries (decision 64);
  FA's bank model right after the company's (step 76).

## Decisions taken

The decisions of the earlier versions stand (1 to 61), decisions 62 and 64 amending 18 and 24.
Where the seventh is silent or contradicts itself, steps 70 to 79 follow these; each is also an
[open question](open-questions.md#seventh-version) for the spec author.

62. **Every Trader's menu**: a Trader's keys are its role's. The organisation no longer takes the
    RFQ away (decision 18 amended): `rfq:read` and `rfq:trade` stay with every Trader, the server
    asking for a confirmed SVT to publish or answer (decision 65). The Trader role's keys of the 11
    entries (`market:read`, `analysis:read`, `rfq:read`, `rfq:trade`, `portfolios:read`,
    `portfolios:write`, `research:read`, `directory:list`, `messages:write`, `alerts:write`) are
    locked in ADMCFG's permission table as the Admin's `settings:manage` is, and a migration gives
    the role back any of them an Admin took away. The 11 entries are the spec's; the menu keeps
    the entries of their own that decision 15 gave (CMDTY, ECO, FX, ETFS, BP, BS, OPT). The
    acceptance test runs on the demo's Traders and three more: one outside any organisation, one
    without an SVT, one the Admin created.
63. **The modules stay the plan's** (the answers of 7 December): a plan opens its modules once
    activated (the trial a sign-up starts, a plan paid in CFG) or given by the Admin, and only for
    its term. An account the Admin creates in USER for a client type starts the trial a sign-up
    starts, the same plan for the same length and the same payer (its organisation when it has
    one), unless its organisation's plan covers it already; SUBS extends it or changes its plan as
    any other, and USER's form says so. A client account without any plan (those created in USER
    until now) gets that trial once, from the migration's day. When a Trader's plan ends, its 11
    entries stay, each module's screen showing its lock (no 403): the acceptance test counts the
    Traders whose plan is in force.
64. **The RFQ's switch** (decision 24 amended): it stays the Admin's, off on a database without
    the demo until the BEAC's answer, but no longer takes the entries away: off, RFQ, RFQ ORG and
    RFQ AGR open for those who read them, read only, under a notice that trading is not open yet;
    publishing, answering, confirming and asking an SVT for a link are refused (409, the API's
    sentence). The SVT's own screens still close while it is off; the Admin's stay open.
65. **Without an SVT or an organisation**: RFQ opens on the board, read only; New request says
    "Add an SVT to publish or answer" and leads to My SVTs, and the answer form shows the same
    line. Trading still needs an organisation (screen 22's participants are "a Trader or Manager
    account of a registered organisation"): outside one, My SVTs says to ask the Admin to attach
    the account to its organisation, and RFQ ORG opens empty, saying why.
66. **Drafts**: a request is a draft until published, with its entry's start, shown with the
    status `Draft`; CMarket.Api keeps it beside the requests (rfq.Drafts, ADR-080, step 71), its
    fields optional, the request taking its id. It has no number until published (the list's
    "—") and stays out of the board, the hub's events to others, the blotter, the SVTs, the
    BEAC's report, the completion ratio, the curve feed and DL; its author alone reads it, in RFQ
    ORG and RFQ Trading. It is saved when window ② opens and by "Keep as draft and leave"; "Discard" deletes it; a draft not changed
    for 24 hours is deleted by a job every 15 minutes, never published. "Duplicate" makes a draft
    of the same fields, the settlement date moved to the first one offered when the old one has
    passed. The "Drafts" indicator counts the user's own.
67. **The two windows** (screen 22c, points 1 to 4): the new request is in progress from its first
    change; window ① then opens on any way out of RFQ Trading (the RFQ's tabs, the menu, a code
    typed in the command bar, a link, the browser's back), the browser's own question on closing
    or reloading; its focus on "Stay on the request", which Enter and Esc choose. Enter in a field
    never submits: the form's "Publish request" opens window ②, whose figures come from the
    server (the draft as saved; the traders and organisations who may answer it, counted with the
    request's own filters); "Edit the request" and Esc go back with the form as it was. The same
    window ② before "Confirm selection" (each agreement's counterparty, security, quantity, price
    or yield and SVT; the average) and before "Send my answer" or an improvement (the security,
    price, yield, quantity and SVT). Window ① guards the new request only, as the spec draws it.
68. **Publishing on the server** (point 6): `POST /rfq` saves a draft and answers its id,
    `PUT /rfq/{id}` changes it, `DELETE /rfq/{id}` discards it; `POST /rfq/{id}/confirmation`
    checks the draft as publishing would and answers the summary with a `confirmationId` good for
    10 minutes and for the draft as it stands (a change voids it); `POST /rfq/{id}/publish` with
    it publishes, 409 without it or with a spent one. Publishing, confirming a selection and
    answering take an `Idempotency-Key` header: the same key answers the first result again, so a
    double click makes one request, one confirmation, one answer. Nothing publishes in one call
    any more: a tab still on the old version makes a draft with its `POST /rfq`.
69. **RFQ ORG**: the requests of the organisation's Traders and Managers by creation, the user's
    drafts among them. The statuses: Draft; Published (its time left); In selection (the answers'
    time over, not confirmed yet); Awaiting SVT (an agreement waiting for an approval); Concluded
    (every agreement concluded, for the whole amount); Partial (confirmed for part of the amount,
    or some agreements concluded and others failed); Expired; Cancelled (its agreements too, after
    their conclusion); SVT refused (none concluded, one rejected by an SVT). "Nominal filled" is the
    face of the agreements concluded or awaiting their SVTs (amended in step 72, as the mockup's row
    awaiting its SVTs shows it), the average yield theirs weighted by it; the indicators' "Nominal
    concluded" counts the concluded alone. "My RFQs only" is kept on the server with the user's
    preferences. The XLSX takes the filters (`GET /rfq/org/export`, the plan's route). The
    tracking reads the RFQ's audit trail; "Open in RFQ Trading" opens the request there,
    "Duplicate" (its author) a draft, "Agreements PDF" one file of its agreements' tickets
    (`GET /rfq/{id}/agreements.pdf`, the plan's). By trader: each of the organisation's traders,
    the completion as requester (decision 51) over the period. The CEO reads it all; another
    trader's row offers no action but the PDF. The list follows `/hubs/rfq`.
70. **Prices in XAF**: CMarket.Api gives each price its XAF amount at the rate of its date, EUR at
    655.957, another currency at 655.957 over the ECB's EUR rate of that date or the last before
    it, rounded to the franc, the currency's amount to two decimals; `shared/lib/format.ts`
    writes "73 734 XAF (121,40 $)" in French and "73,734 XAF ($121.40)" in English. ETFS gains
    "Price in XAF (currency)", sorted by the XAF amount and exported as two columns; the ETF
    profile's header shows the price in XAF with the currency's amount below it, the NAV as the
    mockup, and block C's market price and NAV the same way; AUM stays in the trading currency, as
    both mockups. The price chart keeps the trading currency and gains an "XAF" toggle, each point
    at its date's rate (`GET /etfs/{id}/history?in=XAF`, the plan's). PORT shows every line priced
    in another currency the same way, ETFs and European or US shares alike, so that one table
    reads one way; BT's holdings come with step 78.
71. **CAL** (the client's note): CAL stays as step 67 built it, its auctions and results among its
    types. "Without the auction part" is read as "CAL, not the AUC screen in the bottom half of its
    image", which leaves nothing to change; were it CAL without its auction events, an ADMCFG
    switch would take those two types out (a small step), which the spec author is asked.
72. **FA for a company** (screen 36): the FA tab of a share outside the Bank sector, from the
    statements published, the audited version first; the statements stored today become each
    year's first version, "unaudited" until a report backs them (the demo's get the mockup's
    audited reports). The Data admin's entry on IMP: `AUDITED_REPORT` (the PDF and its fields),
    then `FIN_STATEMENTS` in the company template, on screen or as a file, each line with its
    page; the spec's three checks block the publication, the 1% gap with the prior year's
    comparative is flagged without blocking; a second Data admin approves (not the one who
    entered); a correction makes a dated version, the earlier ones readable. An adjustment ◆ keeps
    its explanation and the figure as published, a switch showing the figures without them. The
    header's tabs are DES, GP, FA, LIQ (step 77), DVD, N and DOC: VAL is defined nowhere, so it
    waits for the spec; "Compare with peers (RV)" opens FA's peer comparison of today (step 4).
    EQS's "Financial statements" panel links to the tab.
    (Step 75: the accounts state their shares outstanding, which the per-share ratios rest on; the
    entry is IMP FIN, `/imp/financials`, from IMP; the old "Financial statements" file is retired.)
73. **FA for a bank** (screen 37): an issuer of the Bank sector reads the bank template (the COBAC
    chart of accounts) and the bank ratios; the prudential ratios are `BANK_PRUDENTIAL`'s, as
    published; the COBAC thresholds (10.5% capital, 100% one-month liquidity) are ADMCFG settings,
    shown "for guidance" as the mockup does until the spec author confirms them. The comparison
    takes BVMAC's listed banks and their median; the mockup's sub-Saharan banks from EODHD wait
    for its fundamentals in the licence (refused to the key on 25 November).
    (Step 76: the prudential figures are entered on IMP FIN and replaced, not approved, as the
    bank publishes them; the demo's listed banks are BANGE and REGIONALE; a charge's change over a
    year is its size's on both screens, as their mockups print it.)
74. **LIQ** (screen 38): section 14.8's score each evening after the fixing (a job), for 1, 3 and
    12 months, kept in `mkt.LiquidityDaily`: the shares from BVMAC's sessions (the Data admin's
    prices and volumes), the government securities from the RFQ agreements concluded (approved by
    both SVTs), BVMAC's bonds from their quotes. The free float, which the securities master
    lacks, is the Data admin's to enter; without it the turnover shows "—". How soon a portfolio's
    government securities and ETFs count as sold ("within 1 week, configurable") is an ADMCFG
    setting. LIQ lights EQS, as its mockup; the LIQ tab shows on a share's and a bond's profile.
    (Step 77: the averages a session count the sessions without a trade, so that the calculator's
    "average volume per session" is what a session absorbs; a BVMAC session with a volume is one
    trade, the fixing; the free float is entered on IMP FIN; a portfolio's other holdings than
    BVMAC's, ETFs and foreign listings too, count as sold within the horizon, its cash is not a
    holding; the demo's RFQ has the agreements its trading concluded, so LIQ ranks those.)
75. **BT** (screen 39): a backtest runs as a job and is kept (`pf.Backtests`, `pf.BacktestLines`,
    `pf.BacktestSeries`), `BacktestCompleted` going to its author; monthly steps by section 14.9;
    the universe is ETFS's ETFs (EODHD's adjusted monthly closes), BVMAC's shares and CMarket's
    indices, CMarket's OTA bond index read from `CEMAC_BOND_INDEX` before 2019; the mockup's five
    strategies; "Import an optimised allocation" reads an OPT result. PORT ("Backtest") and OPT RES
    open it; BT lights PORT. A user keeps as many backtests as its type may have portfolios in the
    matrix (3, 5 or unlimited), counted apart from them. (Step 78: the closes are the sessions'
    own, the dividends added in the month they are paid when the run reinvests them, so that
    "dividends reinvested" can be left out; OTA CEMAC is the CEMAC_BOND_INDEX file's months
    throughout, those before 2019 marked rebuilt, CMarket computing no OTA index of its own; the
    strategies' rules where the mockup only names them, the first allocation free, the
    contributions scaled to add up to the annualised return; a period starts once every holding
    has a price, and the currency a rate, the month before.)
76. **Who reads the new screens**: the matrix's rows. FA and LIQ follow `analysis:read` (every
    client type; not the SVT, decision 16), BT `portfolios:write` with the portfolio module (a CEO,
    who only reads portfolios, runs none), RFQ ORG `rfq:read`. FA and LIQ are tabs of a profile
    and codes (`SEMC FA`, `LIQ`, `SEMC LIQ`), BT a code; none gets an entry of its own in the menu.
77. **FS's "ETF" box** (the client's note of 8 December, step 80): checked, it keeps the ETFs
    only, as the boxes above it keep the UCITS, accumulating or hedged funds only. A fund that is
    not an ETF comes from the "ETF profiles" file, its optional column `etf` set to NO; left
    empty, the fund is an ETF, as every fund listed before.
78. **CAL, LIQ and BT in the menu** (the client's question of 8 December, step 80): each gets an
    entry of its own in the client's left menu, CAL after FX, LIQ after EQS, BT after OPT,
    amending decision 76 ("none gets an entry of its own") and the lighting of EQS by LIQ and of
    PORT by BT (decisions 74 and 75). Each entry follows the screen's permission and module.
79. **Mobile money paid by a transfer** (the user's request of 8 December, step 81): a plan or a
    research note is paid by sending the amount by Orange Money to CMarkets' number. The payer
    gives the number they pay from; the payment waits 23 hours for a transfer from that number of
    that amount, and the checkout, the payment's page and an e-mail say where to send it and
    until when. Choosing again replaces the payment waiting; the payer may cancel it. On the
    pre-production site mobile money is the only method offered (the user: "for now only this
    method"); the card stays in the code, offered locally to the demo, and comes back with a
    payment provider. The demo site of `main` keeps mobile money confirmed by itself, as the
    prototype did: anyone may use its demo logins, and could then change the number CMarkets is
    paid to (the user's choice of 9 December).
80. **The phone of CMarkets' number forwards the operator's SMS**: CMarkets Payments, an Android
    app, sends CMarket.Api each Orange Money SMS of a transfer to CMarkets' numbers, signed with
    the key CMarket gives the phone when a Payment admin registers it. A transfer pays the payment
    waiting for the same number (its national digits, any CEMAC country code) and the same amount;
    one sent before the client chose, up to 7 days earlier, pays the payment chosen after it. The
    Orange Money SMS read by default are those of a transfer received; other formats are read with
    templates the Payment admin enters in the app.
81. **The automatic rule**, as Investally's: a transfer paired with its payment confirms it at once
    when the active rule allows it, its amount within the maximum per transfer and the rule's
    confirmations over its window within the maximum per window (1,000,000 and 5,000,000 francs a
    day in the demo). Without an active rule, beyond it, or without one payment of that number and
    amount, the transfer waits for a Payment admin, who confirms it against a payment waiting (a
    transfer at least its amount) or rejects it with a reason.
82. **The Payment admin**, an account type of the back office between the Data admin and the
    Admin: no plan, no quota, the permission `payments:manage`, which the Admin holds too. It
    manages the payments in the app only (the transfers, the rule, CMarkets' numbers, the phones);
    on the web its home is CFG. An Admin creates it in USER; AUDT lists its decisions.
83. **The payment information** (the user's request of 9 December, step 82): an Admin enters in
    ADMCFG what the clients pay to, CMarkets' mobile money numbers (those of decision 80, which the
    Payment admin's app still edits) and its bank account for the invoices due by transfer (the
    bank, the holder, the IBAN or account number, the BIC if any). The account replaces the
    settings' once entered; removed, the settings' comes back. Each change is in AUDT. The checkout,
    the purchase, the e-mail and the invoice's PDF give what was entered.
84. **A reference for each payment** (step 82): each mobile money payment and each invoice due by
    transfer gets its own, `CM` and six characters drawn at random among 31 (no 0, 1, I, L or O,
    so that it is read and copied without doubt; at least one digit, so that a word such as
    CMARKETS is never taken for one), never given twice. The payer writes it in the transfer's
    message; a transfer whose SMS holds it pays that payment, whatever number it comes from (a
    relative's, a shop's), the amount and the rule as in decision 81; without it, the number and
    the amount pair them as in decision 80. An invoice keeps its number; the reference is what the
    transfer carries.
85. **The demo site's mobile money** (decision 79 amended, the user's choice of 9 December): the
    checkout and the purchase show the transfer the demo simulates as they show a real one, the
    numbers the Admin entered, the amount and the reference, with a line saying that no money is
    to be sent; the payment confirms by itself after 10 seconds and may be cancelled meanwhile. The
    invoice due by transfer says the same.
86. **A bank transfer is a payment, as mobile money's** (step 83, the user's request of 9 December;
    CMarket.Api's ADR-090): chosen at checkout or for a publication, it waits for its transfer to
    CMarkets' bank account with the payment's own reference (decision 84), seven days at most,
    rather than changing the plan at once against an invoice due in 15 days. No SMS reports it: a
    Payment admin confirms it in the app's Payments tab once the money is on the account, and the
    plan or the publication opens with its invoice paid. The client may cancel it or choose again
    before. A renewal by bank transfer stays an invoice due in 15 days, the plan going on (the
    user's choice), and the demo site confirms a bank transfer by itself as its mobile money.
87. **No card** (step 83, the user's request): the settings offer mobile money and bank transfer
    only; the card's code stays for a deployment that offers it again.
88. **A Payment Hub shared by the apps** (the client's messages of 10 December, step 84): CMarkets,
    Investally and Citea are platforms of one hub, in repositories of its own (its API, its
    dashboard, its SMS app). The phones of the receiving numbers run one app, which only forwards
    the operators' SMS to the hub; the payments team works in the hub's web dashboard, several
    people at once, with several numbers and phones, a platform linked to one number or more. Once
    CMarkets moves to the hub (step 86), this replaces decisions 80 and 82: CMarkets Payments, the
    management in the app and the Payment admin go.
89. **A balance topped up, then spent** (step 84): a client tops up their CMarkets balance by
    mobile money, a transfer to CMarkets' number, or by card (Stripe, through the hub), and pays
    plans and research notes from it; a renewal takes its amount from the balance. This replaces
    decision 79 and, for the payments, decisions 84 and 86; it ends decision 87, the card coming
    back as a way to top up. An invoice is issued when the balance pays; a top-up has a receipt.
90. **The contract with the hub** (step 84, `docs/contract` of payment_back_end_api): CMarket.Api
    serves `resolve`, `credits`, `events` and `health`, each request signed by the hub
    (HMAC-SHA256, within 5 minutes), a credit made once per `hubTransactionId`; it calls the hub's
    `numbers`, `card-top-ups` and `transactions` with its key. The hub's rule, per platform,
    decides what is credited without a person (decision 81's threshold and cap, moved to the hub).
91. **Finding the client** (step 84, an open question meanwhile): by the reference each client
    gets (`CM` and six characters, decision 84's alphabet), written in the transfer's message, then
    by the client's verified numbers. A number becomes verified when a transfer carrying the
    client's reference came from it, when the payments team credits a transfer from it to the
    client, or by a code sent to it; a number only typed in identifies no one, since anyone could
    type another's number and receive their money.
92. **A card tops up the balance, on Stripe's page** (step 85, the client's messages of 10
    December; CMarket.Api's ADR-093, the hub's phase 5): the top-up form offers the card beside
    mobile money, an amount from 500 to 1,000,000 XAF said before paying, and sends the client to
    Stripe's page, opened by the hub; no card number is typed on CMarkets. Stripe brings the client
    back to the screen they left, which says how it went, and the hub credits the balance once
    Stripe confirms. A card only tops up: CFG's checkout and PUB's purchase still pay from the
    balance, the top-up opened over them offering the card. The demo site simulates the card's
    payment, credited a few seconds later, as it simulates a transfer.
93. **CMarkets' own mobile money moves to the Payment Hub, behind a setting** (step 86,
    CMarket.Api's ADR-094): with the hub's deployment, `Payments:MobileMoneyGateway` becomes
    `Hub`. The checkout and the purchase then offer the balance alone, and CMarkets Payments' SMS
    are refused. The payments waiting for a mobile money transfer are cancelled once no transfer
    waits for the Payment admin, their payers e-mailed that a transfer naming them reaches the
    balance. The plans renewed by mobile money renew from the balance, their payers e-mailed when
    and how much. What waits by bank transfer (payments, renewals' invoices, plans renewed by
    transfer) stays with the Payment admin until the client says whether a bank transfer tops up
    the balance. Until the setting, CMarkets takes mobile money as in steps 81 to 83.
94. **The bank transfer stays as it is** (step 87, the client's answer of 11 December;
    CMarket.Api's ADR-095): the bank transfer of step 83 does not top up the balance, and it is not
    removed. Once CMarkets moves to the hub, the checkout and the purchase offer the balance first,
    then the bank transfer, never mobile money. The Payment admin keeps confirming the bank
    transfers in CMarkets Payments: the payments, the renewals' invoices and the plans renewed by
    transfer. The hub's contract keeps `bank_transfer`, which CMarkets does not use. The same day
    the client said it deploys the hub itself and sends Stripe's keys later, and that Investally and
    Citea come after CMarkets.
95. **A plan or a note is paid by card too, through the balance** (step 88, asked on 13
    December; CMarket.Api's ADR-096): CFG's checkout and PUB's purchase offer the card after the
    balance, within its limits. The card tops up the balance on Stripe's page through the hub, by
    the amount to pay, and the hub's credit pays the plan or the note from the balance at once,
    whether the client comes back or not; the hub itself is unchanged. Back on the screen left, a
    dialog says how it went. The plan renews from the balance. A payment that can no longer be paid
    leaves the card's money in the balance.
96. **The Admin and the Data admin view CMarkets as another account type** (step 89, asked on 14
    December, "the admin, data admin account should have access to all menus"; CMarket.Api's
    ADR-097): asked how, the user chose that the Data admin gets none of the Admin's back-office,
    and that both choose a type from the user menu and see CMarkets as it does, under a banner that
    names the type and leads back. The Admin views as the client types, the SVT and the Data admin;
    the Data admin as the client types and the SVT. The view only reads: the server refuses every
    change but the requests that only compute.
