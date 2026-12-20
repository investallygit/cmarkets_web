# CMarket web

Front end of CMarket, built from `CMarket-developer-spec-EN.pdf` (seventh version, 7 December
2026): the client terminal with its professional directory and messaging, the news of partner
newspapers, the bond and ETF screens, the commodities, the macroeconomic and FX dashboards, the
portfolio optimiser and the requests for quotes on government securities with their SVTs'
approval, and the back-office of the Data admin and of the Admin. It takes all its data from
`CMarket.Api`: the REST API and the SignalR hubs.

- [Introduction](#introduction): what the app does, its stack, the status of each screen
- [Installation](#installation): run it, log in, the scripts
- [Structure](#structure): the folders, the rules between them, the data flow, the design system
- [Guides](#guides): where new code goes, a new screen, translations, tests, the back end

## Introduction

The app opens on the home page: what CMarket does, its markets, its users and its plans, with the
free trial and the login; a user already logged in opens the terminal from it (`/app`, the home
screen of the account type). Once in, the user badge at the top right opens the settings (CFG),
switches language (FR / EN) and, with the API's development tools, account type, so every menu and permission of
spec section 12 can be previewed, and logs out. With the development tools, `/_kit` shows the
shared UI components (form controls, dialogs, toasts, price chart, table export) with sample
content.

`CMarket.Api` keeps the accounts, organisations, plans and invoices, each user's watchlists,
alerts, saved screens, portfolios, purchases, layouts and chart drawings, and what the accounts
share: the research library, the news, the professional profiles and the conversations. It sets
off the alerts, applies the visibility and contact rules of spec section 15, runs the upload
checks of spec section 11, the bond calculator of section 14.1 and the portfolio valuation of
sections 14.2 and 14.3, computes each evening the bonds' and the ETFs' figures of sections 14.4
and 14.5, renews the plans and takes the payments, and counts the unique clicks it pays the
partner newspapers for. Since the fourth version it also loads EODHD's rates, exchange rates,
macro indicators and commodities, solves the optimiser's problems of section 14.6, ranks the
answers to a request for quotes and allocates them, keeps each SVT's approval with its
deadline, makes and sends the agreements' tickets, and reports each business day to the BEAC.
The front end only knows the API contract.

Mobile money is paid by a transfer: the payer sends the amount by Orange Money to CMarkets'
number, and the phone of that number runs CMarkets Payments, the Payment admin's Android app
(outside this repository), which forwards the operator's SMS to the API. The API confirms the
payment by its rule, or leaves the transfer to the Payment admin, who decides in the app. The
Admin enters in ADMCFG the numbers and the bank account the clients pay to, and each payment has
a reference drawn at random, which the payer writes in the transfer's message. The demo site
shows the transfer it simulates and confirms it by itself (ROADMAP decisions 79 and 85).

Each client also has a balance (ROADMAP steps 84 and 85), topped up through the Payment Hub that
CMarkets, Investally and Citea share (repositories of its own): a mobile money transfer to CMarkets'
number, with the client's reference in its message, which the hub reads and credits, or a card on
Stripe's page, which the hub opens and credits once Stripe confirms; CFG's checkout and PUB's
purchase pay from it at once, or by card (ROADMAP step 88): the card tops up the balance by the
amount, which then pays at once. The demo site simulates the transfer and the card; the
pre-production, which has no hub, simulates nothing and offers neither the balance nor the card
(ROADMAP step 114). With the hub's
deployment, a setting moves CMarkets' own mobile money to it (ROADMAP step 86): the clients pay
from the balance or by bank transfer (step 87), CMarkets Payments' SMS are refused, the payments
waiting for a mobile money transfer are cancelled and the plans renewed by mobile money renew from
the balance. The Payment admin keeps confirming the bank transfers in CMarkets Payments.

### Stack (spec section 7)

React 18, strict TypeScript, Vite · TanStack Query (server data) · Zustand (layout, preferences,
selection) · TanStack Table + Virtual · TradingView Lightweight Charts (prices) · Recharts
(comparison bars, yield curves, portfolio performance) · react-grid-layout · `@microsoft/signalr`
· Tailwind CSS with the section 8 tokens · i18next (FR / EN) · Vitest, Testing Library,
Playwright · TipTap 3 (the editors of the publishing and news studios, loaded with them only).
Supporting choices: React Router 7, lucide-react icons, flag-icons for the countries' flags,
write-excel-file for the Excel export of tables, read-excel-file to read the Excel templates
before upload.

### Status

| Screen                                                                    | State                                                            |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Home page: the product, markets, users and plans; trial and login         | Done; the plans come from the server before login                |
| App shell: top bar, command bar, ticker, menu by account type, status bar | Done; MSG in the menu counts the unread messages                 |
| Shared UI kit: form controls, dialogs, toasts, price chart, Excel export  | Done, shown on `/_kit`                                           |
| 1 · Market dashboard (MKT)                                                | Done, real-time quotes and indices, watchlists                   |
| 2 · Security profile (DES, GP, FA, DVD, N, DOC, HDS, ANA)                 | Done; DES opens the profile of the security's type               |
| 3 · Equity screener and fundamental analysis (EQS, FA)                    | Done, saved screens; each security's description                 |
| 4 · Yield curves and bond calculator (YCRV)                               | Done; the API computes spec section 14.1                         |
| 5 · Portfolio (PORT)                                                      | Done; sections 14.2 and 14.3, other currencies at the ECB's      |
| 7 · Publishing studio (PUB NEW)                                           | Done, autosave, versions, frozen charts                          |
| 8 · Research library (PUB)                                                | Done; mobile money by a transfer to CMarkets' number, card       |
| News (N), market calendar (CAL), alerts (ALRT): no mockup                 | Done; each news item has a link to share                         |
| Settings (CFG): profile, security, subscription, organisation, invoices   | Done; a change of plan prorated by the day, as in SUBS           |
| Login, OTP, sign-up, password reset, token refresh, logout                | Done; sign-up verified by link, first password changed           |
| Journalist and CEO account types                                          | Done; a CEO reads the portfolios shared with the organisation    |
| 10 · Professional directory (NET), public profile page                    | Done; the demo data lists 1,178 profiles                         |
| 11 · Messaging (MSG)                                                      | Done; read, typing and presence in real time                     |
| 12 · My profile, visibility and contact (NET ME)                          | Done; the API applies the contact rules of section 15            |
| 6 · Data import (IMP) with DATA, HIST and EODH                            | Done; files checked and rolled back; upload order, example set   |
| Data corrections (CORR), news and documents (NEWS): no mockup             | Done; NEWS moderates the news and names the publishers           |
| 9 · Account administration (USER) with ANLY and MOD                       | Done; MOD reviews the directory reports and the news too         |
| Platform settings (ADMCFG), audit log (AUDT), payouts (PAY): no mockup    | Done; ADMCFG also sets the directory; every action is logged     |
| An employee's own settings (ME): profile and security, no mockup          | Done; the Data admin's and the Admin's, from the user menu       |
| News provider account type (third version)                                | Done; it writes in its studio, NEWS NEW                          |
| News rebuilt: ARTICLE and FLASH, newspapers, tags, unique clicks          | Done; the content shown 3 seconds counts a unique click          |
| 13 · News studio (NEWS NEW)                                               | Done; drafts, schedule, withdrawal, file import, earnings        |
| News sources (SRC), AI ingestion, international news: no mockup           | Done; the AI pushes signed items, EODHD news every 15 minutes    |
| 18 · Media payments (MPAY)                                                | Done; a second Admin above XAF 300,000; disputes in NEWS NEW     |
| 17 · Bond screener (BS)                                                   | Done; computed each evening, model prices, yield to worst        |
| 16 · Bond pricing (BP), which YAS opens                                   | Done; a bond of the list or by hand, at the platform's yield     |
| 20 · Bond profile (DES on a bond: DES, GP, BP, CF, RAT, DOC)              | Done; a year of daily figures, model prices drawn lighter        |
| 15 · Fund screener (FS)                                                   | Done; prices in XAF, the ETF box, saved screens                  |
| 19 · ETF profile (DES on an ETF)                                          | Done; prices in XAF, history with NAV, holdings, PERF, DIST      |
| 14 · Subscription management (SUBS)                                       | Done; renewals charged, failures retried, plans prorated         |
| Security descriptions on EQS (screen 3), written in CORR                  | Done; in French and English, EODHD's English standing in         |
| Rate series, CEMAC sovereign yields file (IMP), stale points on YCRV      | Done; EODHD's yields each day, a replaced point confirmed        |
| 26 · FX dashboard (FX)                                                    | Done; the ECB's rates each business day, MKT's on them too       |
| 25 · Macroeconomic dashboard (ECO)                                        | Done; the World Bank's figures each month, a file fills gaps     |
| 21 · Commodities (CMDTY, DES on a commodity)                              | Done; EODHD's 23 series twice a day, the CEMAC's by file         |
| 28, 29 · Portfolio optimisation (OPT, OPT RES)                            | Done; section 14.6's solver, scenarios computed again            |
| SVT account type (fourth version), licensed SVTs, trader links            | Done; links confirmed on TRD, the traders written to on MSG      |
| 22 · Government securities RFQ (RFQ)                                      | Done; ranked answers, the selection confirmed at its version     |
| 27 · SVT approval (SVT)                                                   | Done; both SVTs approve, the ticket e-mailed to four             |
| 23 · Agreements (RFQ AGR)                                                 | Done; tickets resent, cancelled on two letters, disputes         |
| 24 · Daily reporting to the BEAC (RFQ REP)                                | Done; PDF and Excel (22 columns) at 18:00, kept 5 years          |
| The CMarket curve fed by the RFQ agreements (ADMCFG, YCRV)                | Done; an Admin option, off, from XAF 250 million of face         |
| CMarket.Api's messages in the page's language                             | Done; its errors in French on a French page, dates day first     |
| 2 · Security profile at the BVMAC fixing (fifth version), descriptions    | Done; recent sessions, descriptions in versions, DES's Edit      |
| 16 · Bond pricing from a yield curve, custom curves                       | Done; spreads to a reference, paste from Excel, saved curves     |
| 31 · Index profile (DES on an index)                                      | Done; constituents' contributions, BVMAC's reviews on IMP        |
| 30 · Data download (DL), the Download buttons                             | Done; 8 datasets, files over 50,000 rows by a job, schedules     |
| 22 · RFQ by criteria (sixth version): the amount alone                    | Done; eligible list, offers checked and ranked by yield          |
| 22 · RFQ completion ratio, on the board, NET and SVT                      | Done; thresholds, disputes, the Admin's RFQ CPL                  |
| 16 · Bond pricing: the rate entry panel of the sixth version              | Done; entry status, keyboard, helpers beside the table           |
| 33 · BTA and OTA auctions (AUC, AUC NEXT, APE)                            | Done; bids by rate, coming auctions, APE entered in CORR         |
| 34 · BEAC monetary policy and liquidity (BEAC)                            | Done; corridor since 2019, MPC releases, four BEAC files         |
| 35 · Sovereign debt (DEBT)                                                | Done; outstanding, schedule, comparison, ratings behind ADMCFG   |
| 32 · Event calendar (CAL), calendar alerts                                | Done; nine types, agenda by day, ICS, calendar alerts, CORR      |
| Every Trader's full menu (seventh version), plans of the Admin's accounts | Done; the RFQ read only without an SVT, no 403                   |
| 22c · RFQ drafts and the two confirmation windows                         | Done; kept 24 h, nothing published without window ②              |
| 22c · Company RFQ requests (RFQ ORG)                                      | Done; colleagues' requests read only, by trader, XLSX            |
| 15, 19 · The ETFs' prices in XAF, the currency in brackets                | Done; FS's column, the profile's header and chart, PORT          |
| 36, 37 · Financial analysis of a company and of a bank (FA)               | Done; versions approved twice, COBAC ratios, IMP FIN             |
| 38 · Security liquidity (LIQ)                                             | Done; scores each evening, exit calculator, portfolio's          |
| 39 · Backtesting (BT)                                                     | Done; five strategies, run by a job, OTA CEMAC benchmark         |
| Mobile money by transfer; the Payment admin's app (CMarkets Payments)     | Done; the phone forwards the SMS, a rule confirms (step 81)      |
| The payment information (ADMCFG), a reference for each payment            | Done; numbers, bank account, reference in the SMS (step 82)      |
| The balance (CFG, PUB), topped up through the Payment Hub                 | Done; plans and notes paid from it, renewals too (step 84)       |
| The balance topped up by card, on Stripe's page through the hub           | Done; back on the screen left, told how it went (step 85)        |
| CMarkets' mobile money moved to the Payment Hub, behind a setting         | Done; the balance alone, the app's SMS refused (step 86)         |
| The bank transfer kept once CMarkets moves to the hub                     | Done; beside the balance, the Payment admin's (step 87)          |
| Plans and notes paid by card, through the balance                         | Done; Stripe's page, back on the screen left (step 88)           |
| The Admin and the Data admin view CMarkets as another account type        | Done; read only, under a banner leading back (step 89)           |
| Government securities (eighth version): CIU, BTA, T+2, lots, client       | Done; chosen on request and answer, author reads it (step 91)    |
| Back Office and Middle Office roles, SVT brokerage firms                  | Done; CFG's roles, RFQ LIM's limits, USER's AML (step 92)        |
| 45 · SVT quotes (RFQ QTE)                                                 | Done (step 94)                                                   |
| 46 · Post-trade (RFQ PTM)                                                 | Done; reconciliation and contract notes (steps 95 and 96)        |
| 47 · SVT compliance (SVT REP)                                             | Done (step 97)                                                   |
| 33, 35 · Non-competitive bids, Treasury payment incidents                 | Done; ONC on AUC, payment history on DEBT, CAL (step 98)         |
| Section 17: information barrier, staff reads logged, non-residents        | Done; RFQ REP's SVT reports, AUDT, PTM's NR flag (step 99)       |
| Terms of use and privacy policy (/terms, /privacy), written in ADMCFG     | Done; HTML, French and English; texts to come (step 100)         |
| Backups of the data and their restores (ADMCFG)                           | Done; every part or some, estimates, downloaded (steps 109, 111) |

How the screens were built, step by step, what the second version of the spec added (the
Journalist and CEO account types, screens 10 to 12 and what they change on screen 9), what the
third added (the News provider, the news rebuilt, screens 13 to 20 and what they change on
screens 1, 3, 9, 10 and 12), what the fourth added (the SVT account type, requests for quotes on
government securities, screens 21 to 29), what the fifth changes (the BVMAC equities at their
fixing, screen 2 redrawn, bonds priced from a yield curve, screens 30 and 31), what the sixth adds
(a request by criteria and a completion ratio on the RFQ, BP's entry panel, screens 32 to 35),
what the seventh adds (every Trader's full menu, the RFQ's drafts and confirmation windows, the
company's requests, the ETFs' prices in XAF, screens 36 to 39), what the eighth adds (the
government securities under the CEMAC texts: the SVTs' quotes, the post-trade and the SVT's
compliance, screens 45 to 47, the Back Office and Middle Office roles) and the open questions for
the spec author are in the roadmap: [ROADMAP.md](ROADMAP.md) gives the order of the steps and their
status, and leads to the files of [`roadmap/`](roadmap): one per version of the spec, one per
step, the state of each screen and the open questions. The screens follow WCAG 2.2 AA: axe finds
nothing on any of them for any account type, and each works from the keyboard and in a window
down to 320 px wide.

## Installation

Requires Node 22 or later.

```bash
npm install
npm run dev        # http://localhost:5173
```

The dev server needs `CMarket.Api` running on port 5001 (`dotnet run --project src/CMarket.Api
--launch-profile http` in its repository): it forwards `/api` and `/hubs` to it
(`.env.development`). Without the API, the login fails and no screen has data; see
[Connecting the back end](#connecting-the-back-end).

With the API's development tools, the login page lists a demo account per account type, all with
the password `cmarket2026`, and fills in the one-time code; a sign-up gets the 14-day free trial
once its address is verified, the link shown on its page as no e-mail leaves a development API (an
account the Admin creates shows its temporary password the same way).

| Script                          | Purpose                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`                   | Dev server on a `CMarket.Api` running on port 5001 (`.env.development`)                    |
| `npm run build`                 | Type check, then production build in `dist/`                                               |
| `npm run typecheck`             | TypeScript only                                                                            |
| `npm run lint`                  | ESLint, including the layer rules of [Structure](#structure)                               |
| `npm run format`                | Prettier, on every file                                                                    |
| `npm test` / `npm run test:run` | Vitest unit and component tests                                                            |
| `npm run test:api`              | The API module's reads against a running `CMarket.Api`, for each account                   |
| `npm run api:routes`            | Reads the routes of a running `CMarket.Api`'s OpenAPI document again                       |
| `npm run e2e`                   | Playwright flows on a running `CMarket.Api` (first run: `npx playwright install chromium`) |

## Structure

The code follows [Feature-Sliced Design](https://feature-sliced.design) (FSD): six layers, each
split into slices by business domain, each slice into segments (`ui`, `model`, `api`, `lib`,
`config`).

```
src/
  main.tsx    entry point: the hubs of CMarket.Api, then the app
  app/        providers, router, app shell layout, global styles
  pages/      one slice per screen: market-dashboard, commodities (CMDTY), macro-dashboard (ECO),
              fx-dashboard (FX), security-profile (the
              profile of each security type: an equity's, screen 2, a bond's, screen 20, an
              ETF's, screen 19, a commodity's, screen 21), index-profile (screen 31),
              data-download (DL, screen 30),
              equity-screener, etf-screener (FS), yield-curves (YCRV), bond-pricing (BP, which
              YAS opens), bond-screener (BS), rfq (RFQ), rfq-agreements (RFQ AGR, the SVT's AGR,
              the Admin's RFQ), svt-approval (SVT), svt-traders (TRD), portfolio,
              portfolio-optimisation (OPT and OPT RES),
              research-library, publishing-studio, news,
              market-calendar, alerts, settings (CFG), network-directory (NET), messages (MSG),
              network-profile (NET ME), public-profile (/p/{handle}), legal (/terms and
              /privacy), data-import (IMP),
              financial-entry (IMP FIN, the audited accounts),
              data-session (DATA), upload-history (HIST), eodhd (EODH), data-corrections (CORR),
              content (NEWS), admin-users (USER), subscription-management (SUBS), news-sources
              (SRC), media-payments (MPAY),
              analyst-requests (ANLY),
              moderation (MOD), payouts (PAY), rfq-reporting (RFQ REP), rfq-completion (RFQ CPL),
              rfq-limits (RFQ LIM), rfq-quotes (RFQ QTE), platform-settings (ADMCFG),
              auction-market (AUC, AUC NEXT, APE), beac-monetary-policy (BEAC), sovereign-debt (DEBT),
              security-liquidity (LIQ), backtesting (BT),
              audit-log (AUDT), account-settings (ME), home,
              auth (login, sign-up, address verified, first password, password reset), status,
              ui-kit (/_kit)
  widgets/    self-contained blocks: the panels (indices-panel, recent-sessions-panel, news-panel,
              subscription-panel, wallet-panel (CFG's balance), current-upload-panel,
              messaging-panels, news-studio-panels,
              news-moderation-panels, news-sources-panels, media-payments-panels,
              subscription-admin-panels,
              bond-screener-results-panel, bond-analytics-panel, bond-pricing-panels,
              bond-profile-panels, etf-screener-results-panel, etf-blocks-panel,
              etf-profile-panels, index-profile-panels, data-download-panels,
              financial-analysis-panels (FA, screens 36 and 37), financial-entry-panels (IMP FIN),
              liquidity-panels (LIQ, screen 38), backtest-panels (BT, screen 39),
              export-admin-panels, security-description-panel,
              description-editor-panel,
              macro-dashboard-panels, fx-dashboard-panels, commodity-profile-panels, my-svts-panel,
              trader-links-panel, rfq-new-request, rfq-my-request, rfq-board, rfq-blotter,
              rfq-eligible-securities, rfq-completion, auction-market, public-offer-editor-panel, beac-panels,
              calendar-panels (CAL's filters, agenda, event and alerts), calendar-editor-panel (CORR),
              debt-panels (with the payment history), payment-incident-editor-panel (CORR),
              rfq-tabs, rfq-report-panels, svt-approval-panels, rfq-agreement-filters,
              rfq-agreement-list, rfq-agreement-detail, rfq-org-indicators, rfq-org-list,
              rfq-org-detail, rfq-org-by-trader, rfq-limits-panels (RFQ LIM's limits and breaches),
              rfq-quotes-panels (RFQ QTE's counters, quotes, deal and depth),
              svt-compliance-panels (SVT REP's counters, reports, history and commitments),
              opt-setup-panels, opt-result-panels...),
              the security header and the shell bars (top-bar, side-menu, status-bar, ticker-tape)
  features/   user actions: log-in, sign-up, reset-password, log-out, command-bar, download-data,
              security-actions, manage-watchlists, manage-alerts, edit-calendar-event (CORR's
              calendar events), edit-payment-incident (CORR's payment incidents), screen-equities,
              screen-bonds,
              screen-etfs, price-bond, manage-svt-links, decide-trader-link, publish-rfq, answer-rfq,
              confirm-rfq, dispute-rfq-case, decide-rfq-case, export-rfq-audit, send-daily-report,
              download-daily-report, edit-daily-report-settings, decide-svt-approval,
              edit-svt-settings, cancel-rfq-agreement, resend-rfq-ticket, dispute-rfq-agreement,
              duplicate-rfq, deal-svt-quote (RFQ QTE's deal and its window ②), manage-svt-quotes
              ("My quotes": post, amend, withdraw, the file), approve-svt-report,
              import-svt-trades, key-primary-allocations, edit-svt-contacts,
              accept-code-of-conduct (SVT REP's actions),
              manage-portfolios, record-transaction, generate-portfolio-report, import-opt-universe,
              run-optimization, save-opt-scenario, create-portfolio-from-allocation,
              rebalance-portfolio, export-opt-scenario, buy-publication, view-as-role,
              rate-publication, report-publication, follow-analyst, report-profile,
              start-conversation, send-message, share-news, report-conversation, block-user,
              create-publication, edit-publication, edit-news, import-news, report-news,
              moderate-news, edit-publisher, edit-news-source, edit-news-settings,
              manage-ingest-clients, change-statement-status, decide-click-anomaly,
              edit-payment-terms, edit-payment-settings, resolve-statement-dispute,
              manage-subscription,
              dispute-statement, draw-on-chart,
              compare-securities, edit-profile, edit-network-profile, change-password,
              choose-plan, top-up-wallet (the balance's top-up form, opened from CFG or a
              payment: mobile money or a card, and the return from Stripe's page),
              manage-members (CFG's members, their desk roles), edit-rfq-limits (RFQ LIM),
              upload-data-file, review-import, roll-back-import,
              correct-price, describe-security, describe-commodity, edit-public-offer, publish-content,
              create-account,
              manage-account, check-organization-aml (USER's AML check),
              review-analyst-request, moderate-publication, moderate-report, mark-payout-paid,
              edit-platform-settings,
              manage-backups (ADMCFG's backups: back up, download, restore a file, the list),
              edit-legal-document (ADMCFG's terms and privacy, visual or as HTML),
              edit-permissions, switch-language, switch-account, workspace-layout
  entities/   business data: session, data-export (DL), subscription (CFG's plan and
              checkout, the methods offered and a mobile money transfer's instructions, SUBS's
              subscriptions, payments and actions), wallet (the balance, its ledger, the
              top-up form's store, WalletChanged), organization, security (with its
              description in French and English), quote (live
              prices), market, bond (with BS's screener and labels, BP's pricing, the bond
              profile's history, ratings and payments), etf (FS's screener, an ETF's blocks,
              performance and distributions, the profile's history, holdings, allocation and
              calendar years, its labels), yield-curve, fundamentals,
              screener, portfolio, optimizer (OPT's setup, result and scenarios), publication,
              analyst, document, chart-drawing, watchlist, alert, auction, beac, debt (DEBT's
              outstanding, schedule, securities, ratings and documents), payment-incident (the
              Treasuries' incidents of DEBT, the bond profile and CORR), rate, macro (ECO's
              economies, indicators and figures), commodity (CMDTY's series, values and
              statistics), svt-link (a trader's links to the SVTs, a bank's requests and linked
              traders, the RFQ's hub), rfq (the requests for quotes, the board, the answers and the
              selection, the agreements of a request, the blotter, the SVT's approvals and
              settings), rfq-report (RFQ REP's daily reports to the BEAC and their settings),
              rfq-agreement (RFQ AGR's agreements, their filters in the address, the saved
              filters, the ticket), svt-quote (RFQ QTE's quotes, counters, depth and the reader's
              desk, their hub events), svt-compliance (SVT REP's criteria, reports, history,
              trades, allocations, contacts and code of conduct; ADMCFG's settings), news,
              news-source
              (SRC's newspapers, the publishers, CMarket AI's settings and clients), news-statement
              (MPAY's statements, click anomalies and payment settings),
              calendar-event (CAL's events, agenda by day, words and badges), notification, data-import, data-provider (EODHD), stored-price,
              account, analyst-request, moderation, payout, platform-settings, legal-document
              (the terms of use and the privacy policy), backup (ADMCFG's backups, their
              estimates and the upload in parts), audit, profile
              (the professional profiles of the directory), conversation (the messaging)
  shared/     no business knowledge: the API (client, contracts and the module of its endpoints,
              api/endpoints), real-time, config (.env), routes, screen list and the profile of
              each security type (routes/profiles.ts), UI kit (panels, tables, charts, form
              controls with a multiple choice, dialogs, toasts, the countries' flags, HtmlContent
              and lib/sanitizeHtml for HTML written in CMarket), i18n, formatting
e2e/          Playwright flows; auth.setup.ts logs in once and the other specs reuse the session;
              people.ts logs in the other people of a flow, msg.ts finds MSG's panels
public/       the favicon and the photos of the home page
```

### Layer rules

ESLint (`no-restricted-imports` in `eslint.config.js`) enforces the FSD rules:

- A layer only imports the layers below it:
  `app -> pages -> widgets -> features -> entities -> shared`.
- A slice never imports another slice of its own layer: pages compose widgets, widgets compose
  features and entities.
- Another slice is reached only through its public `index.ts` (`@/entities/market`); inside a
  slice, imports are relative and never go up two folders (`../../`).

### File organisation

- A file has at most 700 lines: source, styles, configuration and translation files alike;
  Markdown documents, `package-lock.json`, generated files and images aside.
- A file that grows past it is split. It stays as the parent, at the same path and with the same
  exports, and its parts move into a folder of the same name beside it, one concern per file:
  `src/shared/i18n/locales/en.ts` and `en/`. The code that
  imports the parent does not change; the parts never import their parent.
- No import cycles: when two parts would need each other, the lower one exposes a `set…`
  registration that the higher one calls.
- Inside an FSD slice, a file splits along the segments instead (UI in `ui/`, state in `model/`,
  pure logic in `lib/`, constants in `config/`, requests in `api/`), and the slice's `index.ts`
  stays its public API.
- Files that do the same job share a folder: the endpoints in `shared/api/endpoints/`, the
  translations of each area in `locales/en/` and `fr/`, the parts of a split file in the folder
  named after it.
- The roadmap is split the same way: `ROADMAP.md` stays the entry point, and its parts are in
  `roadmap/`, with a file per step in `roadmap/steps/`.

### Data flow

- **REST**: every endpoint the front end calls is declared in `shared/api/endpoints`, one file
  per controller folder of `CMarket.Api` (`auth.ts`, `market.ts`, `portfolios.ts`...): a route
  table (method, path as the OpenAPI document writes it, type of the answer) and its calls
  (`portfoliosApi.positions(id, signal)`). The calls go through `shared/api/client.ts`, which adds
  the session and the page's language (`Accept-Language`, which CMarket.Api writes its errors
  in), renews it on a 401 and turns errors into RFC 7807 `ApiError`s; ESLint lets no other
  code reach the client. Each entity wraps the calls in TanStack Query hooks
  (`entities/*/api/queries.ts`), which keep the query keys and the cache. DTOs live in
  `shared/api/contracts`: they mirror spec section 10 and `CMarket.Api` follows them. A test
  checks every route of the module against the API's OpenAPI document (`openapi-routes.txt`,
  written by `npm run api:routes` from a running API).
- **Addresses**: `.env` gives the API's origin (`VITE_API_URL`; empty, the site's own), from
  which `shared/config/env.ts` derives the REST API and the three hubs; see
  [Connecting the back end](#connecting-the-back-end).
- **Real time**: `shared/realtime` defines three hub clients with their SignalR implementations:
  `RealtimeClient` for `/hubs/market`, with ref-counted symbol subscriptions, `ChatClient` for
  `/hubs/chat`, with the conversations joined while their thread shows, and `RfqClient` for
  `/hubs/rfq`, open while the user holds a key of the RFQ. Each entity handles
  the hub events it owns (`use*RealtimeSync`, mounted once by `app/layouts/AppShell.tsx`). Live
  quotes go into a Zustand store (`entities/quote/model`), so a tick re-renders one table cell,
  which flashes for 400 ms. BVMAC trades at a fixing, once a session (ROADMAP decision 38): a
  fixing's `QuoteUpdated` also reads a profile's recent sessions again. `ImportStatusChanged`
  moves an upload through its checks, and `DataPublished` (a file published or rolled back, a
  price corrected) refreshes the quotes, histories, indices, auctions and curves the open screens
  show. The chat hub connects for the
  users who write to others: a new message joins its thread and the count on MSG in the menu,
  "typing…" of an open thread and the online status go to a store of `entities/conversation`,
  `ConversationUpdated` (a CMarket.Api event beyond the spec: a request accepted, a member added
  or taken out) reads a conversation again, and a new connection reads them all again.
- **Layouts**: each page declares its panels, their default grid and their names
  (`pages/*/config`, `ScreenPanel`); `features/workspace-layout` saves the user's layout through
  `GET/PUT /me/layouts/{screen}`: the places in the grid, the hidden panels, their order stacked
  below 1280 px, the lock and up to 10 layouts kept under a name (`lib/arrangement.ts`). The
  function code of a panel's title bar opens its layout menu (`PanelLayoutMenu`): without
  dragging, a column or a panel aside, wider or narrower, taller or shorter
  (`shared/ui/workspaceLayout.ts`), or once stacked a place up or down; then hide the panel or
  show a hidden one back, undo or redo (also Ctrl + Z and Ctrl + Y, ⌘Z and ⇧⌘Z, wherever no text
  is typed), lock the layout, the saved layouts, or the screen's default back. A grip before the
  title and the corner, drawn at rest, show that a panel moves and resizes; a locked layout shows
  a padlock instead, and stacked panels neither.
- **Session** (spec section 10): `shared/api/session.ts` keeps the access token (15 minutes) in
  memory only; the refresh token (7 days) is an HttpOnly cookie that `POST /auth/refresh` trades
  for a new access token, at start-up and when a token runs out. A 401 renews the token once and
  sends the request again; several requests share one renewal; a refused renewal ends the session
  and the login page opens on `?next=` the page asked for. The hubs connect with the session and
  take the same token. The tabs of a browser log in and out together (`BroadcastChannel`), and
  30 minutes without an action in any of them log the user out after a one-minute warning. A
  server out of reach is an `ApiError` in the user's language (`fetchApi`), not the browser's
  "Failed to fetch"; `?next=` keeps a path of this site only, as the browser's URL parser reads
  it (`safeNextPath`).
- **Permissions**: `/me` returns the user's permissions and the modules of their plan;
  `entities/session` decides which screens the menu, the command bar and the routes offer, and a
  screen outside the plan offers the plans instead of its content. The server stays the
  authority. The Admin edits the permissions of each account type and the quotas in ADMCFG; a
  user gets them with the next `/me`.
- **Admin's data**: the query keys of the Admin's screens start with `admin`
  (`shared/api/adminData.ts`). An Admin's action refreshes all of them, since it often changes
  several lists and always writes to the audit log; the mutation does not wait for the refresh,
  so its own callbacks run before the refreshed list removes the row that started it.

### Design system

`app/styles/index.css` holds the colour tokens of spec section 8 under their spec names
(`--bg-panel`, `--accent-amber`...) and maps them to Tailwind utilities (`bg-panel`,
`text-accent-amber`, `text-up`...), with the badge colour of each account type of section 9
(`--type-student`...), which `ACCOUNT_TYPE_COLORS` gives wherever a type shows, and the news tags
of section 16 (`--news-flash`, `--news-partner`...; the `news-tag` utility puts the colour at 15%
on the panel, opaque, so that a selected row keeps the text's contrast). Tailwind's default
palette is removed, so only these colours exist. Numbers use `shared/lib/format.ts` (`52 500,25`
in French, `52,500.25` in English, dates `DD/MM/YYYY` in the time zone of the user's profile,
Douala by default; a calendar day keeps its date in every zone, and the session clock stays in
Douala time), and inputs read them back with `shared/lib/parse.ts`. The home page and the login
pages use the brand navy and green, kept for them, the public profile page, the legal documents and
the logo (the "marketing pages" of spec section 8); the home page alone has larger type
(`text-lead`, `text-headline`, `text-display`), photos for its mood (from Pexels, free to use,
listed in `pages/home/config/photos.ts`) and motion: its hero rises into place over a city at night
closing in, the grid of a chart and price lines sliding by, two glows drift behind the page, the
photos of its sections move against the scroll, its sections come in as they scroll into view, and
its picture of the terminal types commands, moves its sample quotes with the 400 ms flash of the
screens and scrolls its tape, only while on screen and until its Pause button;
nothing moves under `prefers-reduced-motion`. The screens keep the flash alone.
Icons come from `lucide-react`; a country's flag from `flag-icons` (MIT), through
`shared/ui/CountryFlag`, which inlines the flags of the countries the platform names (add a
country's SVG there when a new one appears).

Screens build on `shared/ui`: `Panel`, `PanelTabs` and `PanelSelect` (options of a title bar),
`ScreenTabs`, `Pager` (pages of a server list), `ScrollArea` (a box that scrolls and takes the
focus when nothing in it can), `HoverCard` (a card under its trigger on hover and focus, which
stays while the pointer moves onto it, closes on Escape and follows its trigger when the page
scrolls: the newspaper of a news tag), `rich-text` (what the two studios' editors share: the
toolbar's `ToolButton`, `LinkDialog`, `ApiImage`; and `RichTextView`, which draws a document of
theirs for its readers, a publication's charts and a news item's security cards as nodes of their
own; their styles, `publication-text` and the legal documents' `legal-text`, are in
`app/styles/index/rich-text.css`), `HtmlContent` (HTML written in CMarket, the legal documents,
cleaned by `shared/lib/sanitizeHtml` with DOMPurify before it is drawn), `DataTable` (sorting,
right-click menu, Excel and CSV export unless the user lacks `analysis:export`; `exportRef` puts the
export links in a title bar; a `footer` row
stays out of the sorting; `sorting` and `onSortingChange` leave the order to the server for a
paged list; the arrows move the selection, or a cursor where rows are not selected, Enter opens a
row and the menu key or Shift + F10 its menu; `onRowOpen` opens a row on a single click too, as
IMP's rows open in full, and `rowDetails` opens a row whose cells are cut in `RowDetailsDialog`,
each column's header and cell whole; a column given as a share of the width keeps 56 px
at least, so that a table narrower than its columns scrolls sideways in its panel), `ContextMenu`
(takes the focus: arrows, Home, End, Escape; as wide as its longest entry, up to 400 px, then on
two lines; kept inside the window; under a button with `align="end"`; an entry's shortcut shown
and given as `aria-keyshortcuts`),
`charts/` (`PriceChart` with indicator panes, comparison rebased to 100 and drawings;
`AreaChart`; both named for screen readers by `useChartLabel`; `useChartTheme`, the section 8
colours for Recharts, which draws in SVG, and the `--chart-*` series palette checked for
colour-blind separation), `PdfViewer`, `form/` (buttons, fields, selects, a multiple choice that
lists its boxes under its field, number and date inputs in the user's format (a date's button
opening the month's calendar), password inputs,
checkboxes, switches, segmented choices, file drop zone), `CountryFlag`,
`Dialog` (also as a side form; on closing it gives the focus back to the control that opened it),
`ConfirmDialog` (with a required reason), `ReportForm` (the reason and comment of a report) and
`toast`. Entities add small business components, such as the security picker of
`entities/security` or the avatar, type badge and directory card of `entities/profile`.

## Guides

### Where new code goes

| Code                                                         | Place                                                                        |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| A screen of the spec                                         | `SCREENS` in `shared/routes/screens.ts`, its page in `app/routes/pages.ts`   |
| The page of a screen: which panels, default layout           | `pages/<screen>`                                                             |
| The profile of a security type: its tabs, title, menu entry  | `SECURITY_PROFILES` in `shared/routes/profiles.ts`, `pages/security-profile` |
| A panel, or any block shown on several screens               | `widgets/<name>`                                                             |
| A user action (add to a list, create an alert, buy a report) | `features/<verb>-<noun>`                                                     |
| A business object: types, API hooks, live state, small UI    | `entities/<object>`                                                          |
| A call to the API (its route, its answer's type)             | `shared/api/endpoints/<API controller folder>.ts`                            |
| A form opened from several screens (an alert, a list)        | `features/`, opened through a store in `entities/<object>/model`             |
| Anything without business knowledge                          | `shared/`                                                                    |

When two widgets of a page must talk (the Indices panel picks the index of the chart, a screener
row feeds the comparison and the statements), the page holds the state and passes props: see
`pages/market-dashboard/model/indexSelection.ts` and `pages/equity-screener/model/selection.ts`.
When a feature must open the form of another one ("Create an alert" in the right-click menu of a
security), it asks through the entity's store (`openAlertDialog`), since features never import
each other; the app shell mounts the form once.

### A new screen

1. Add it to `SCREENS` in `shared/routes/screens.ts`, and its page to `app/routes/pages.ts`, with
   `lazyPage`: a tab opened before a release then loads the new build by itself.
2. Write its DTOs in `shared/api/contracts`, its routes and calls in `shared/api/endpoints` (the
   file of the API's controller folder). A route the API does not serve yet fails the OpenAPI
   test until `CMarket.Api` has it and `npm run api:routes` reads it again.
3. Build the `pages/<screen>` slice: its panels, their default grid and their names in `config`.
4. Give every string in French and English, and hide or lock the actions by permission and quota.
5. Tables sort, have a right-click menu and export; the layout is saved per user and stacks in one
   column below 1280 px.
6. Cover its logic with Vitest and its main flow with Playwright, then update its line in
   [Status](#status) and the roadmap: the step's file in `roadmap/steps/`, the screen in
   `roadmap/client-screens.md` or `roadmap/back-office-screens.md`, the order in `ROADMAP.md`.

### Translations

Every UI string is in French and English, in `shared/i18n/locales/en/` and `fr/`: one JSON file
per area of the app (`core` for the shell and the shared UI, `forms` for the form kit's own
strings, `home`, `account` for the login and
the settings, `monitoring`, `analysis`, `bonds`, `etfs`, `macro` (ECO, FX and their settings),
`rfq` (RFQ, SVT, TRD and the RFQ's settings), `rfqCriteria` (RFQ's requests by criteria),
`rfqRules` (the government securities' rules: the end client, the lots, the CIU),
`rfqCompletion` (RFQ's completion ratio, its disputes and RFQ CPL),
`rfqReports` (RFQ REP), `rfqAgreements` (RFQ AGR), `deskRoles` (the Back Office and Middle
Office, RFQ LIM's limits, the AML check),
`portfolio`, `optimizer` (OPT and OPT RES), `research`, `network`, `messaging`, `newsStudio`,
`newsAdmin`, `payments`, `mobileMoney` (where to send a mobile money transfer, with its
reference, and ADMCFG's payment information), `legal` (the terms of use and the privacy policy,
their pages and ADMCFG's editor),
`dataAdmin`, `importGuide` (IMP's order of the uploads and the rules of its files),
`importColumns` (the meaning of each column of each file), `admin`, `backups` (ADMCFG's
backups and restores),
`permissions` (the permissions' names)), which `en.ts` and `fr.ts` merge.
Add a key to the same area file in both languages. Keys are typed:
`t('panels.indices')` is checked at compile time. A top-level key lives in one area file only, and
`locales.test.ts` checks it as well as that both languages have the same keys. A new area file
goes in both folders and is added to both `en.ts` and `fr.ts`.

### Tests

- Unit and component tests sit next to the code they test (`*.test.ts`, `*.test.tsx`).
  `npm test` watches, `npm run test:run` runs them once; one file:
  `npx vitest run src/shared/lib/format.test.ts`, one test: add `-t "<its name>"`.
- `npm run test:api` calls the reads of the API module (`shared/api/endpoints`) on a running
  `CMarket.Api` with its development tools and demo data (`CMARKET_API_URL`, port 5001 by
  default): each demo account logs in as the front end does and makes every read its permissions
  and plan allow, which must answer without an error and in the shape of its contract. It is
  apart from `npm run test:run`, which needs no back end.
- `npm run e2e` runs the Playwright flows at 1600 × 900, the resolution of the mockups, on a
  running `CMarket.Api` with its development tools, started on a fresh database, through the dev
  server: it starts one, or uses the one already on port 5173. `e2e/auth.setup.ts` logs in once
  as the demo Analyst and the other specs start from that session. One spec:
  `npx playwright test e2e/portfolio.spec.ts`, one test: add `-g "<its title>"`.
- A flow names a demo record with `demoId()` (`e2e/demoIds.ts`): the GUID the API's seed derives
  from its key. The flows share one database and the stored session, so they run one at a time: a
  flow that logs out takes a session of its own (`ownSession`), one that arranges a screen starts
  from its default layout (`defaultLayout`), one that changes the profile puts it back. The flows
  tagged `@fresh-db` need the demo data as seeded, which the other flows change:
  `E2E_FRESH_DB=1 npx playwright test e2e/<spec>.spec.ts` runs a spec's, on a fresh database.
- A flow where someone else takes part (the messaging in real time) imports `test` from
  `e2e/people.ts`: `person(email)` logs that person in, in a browser context of their own beside
  the test's page, and `apiAs(page)` calls the API as the page's user to set a flow up.
- A change is done when `npm run typecheck`, `npm run lint` and `npm run test:run` pass, and the
  Playwright flow of the screen it touches.

### Connecting the back end

On this machine: start `CMarket.Api` (`dotnet run --project src/CMarket.Api --launch-profile http`
in its repository, port 5001), then `npm run dev`. `.env.development` has the dev server forward
`/api` and `/hubs` to the API, so the site and the API share one origin as in production; the demo
accounts and the code come from the API's development tools. Another address: `DEV_PROXY_TARGET`
in `.env.development.local`. In general:

1. Point `DEV_PROXY_TARGET` at `CMarket.Api` for local development, or set `VITE_API_URL` to
   the origin of a deployed API (`https://api.cmarket.example`): the REST API and the three hubs
   are served under it, and the images the API names by its own path (`/api/v1/profile-photos/…`)
   are shown from it. `VITE_API_BASE_URL`, `VITE_REALTIME_HUB_URL`, `VITE_CHAT_HUB_URL` and
   `VITE_RFQ_HUB_URL` replace one address each. A malformed `VITE_API_URL` stops the dev server
   and the build.
2. Have `POST /auth/otp/verify` and `/auth/refresh` set the refresh token as an `HttpOnly`,
   `Secure` cookie on the `/auth` path. The login calls are sent with credentials; an API on
   another origin needs CORS with credentials for this site, and an API on another site
   (another registrable domain) `SameSite=None` on the cookie, with the API's
   `Auth:RefreshCookie:Partitioned` so that Chrome, Edge and Firefox keep it where they block
   third-party cookies; Safari does not, so one domain (`app.` and `api.`) is the way for every
   browser. Without the cookie, a reload, a new tab or the end of the access token logs out.

The development helpers (the demo accounts of the login page, the code filled in, the account
switch, `/_kit`) follow `VITE_DEV_TOOLS`, true in `.env.development` only: `CMarket.Api` serves
their `/_prototype/*` routes in development. To check the front end against it:
`npm run test:api`, then `npm run e2e` (see
[Tests](#tests)); after a change to the API's routes, `npm run api:routes` and `npm run test:run`.
