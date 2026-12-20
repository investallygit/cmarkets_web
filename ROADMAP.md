# Roadmap

Screen-by-screen plan to finish the front end of `CMarket-developer-spec-EN.pdf`, the version of
14 December 2026; the earlier versions are kept as `CMarket-developer-spec-EN-v1.pdf` (29 October),
`CMarket-developer-spec-EN-v2.pdf` (2 November), `CMarket-developer-spec-EN-v3.pdf` (10 November),
`CMarket-developer-spec-EN-v4.pdf` (13 November), `CMarket-developer-spec-EN-v5.pdf`
(21 November), `CMarket-developer-spec-EN-v6.pdf` (26 November) and
`CMarket-developer-spec-EN-v7.pdf` (7 December). This file is the entry point:
what is built, the order of the steps and their status; the rest is in the [`roadmap/`](roadmap)
folder, listed under [Where things are](#where-things-are).

Every screen of the first three versions is built: the client terminal (MKT, DES with its FA and ANA
tabs, EQS, ETFS, YCRV, BP, BS, PORT, PUB, PUB NEW, NET, MSG, NET ME, N, NEWS NEW, CAL, ALRT and
CFG, DES opening the equity, bond or ETF profile) with the public profile page and the login,
sign-up and password reset pages, the back-office of the Data admin (IMP with DATA, HIST and EODH,
then CORR and NEWS) and that of the Admin (USER with ANLY and MOD, SUBS, MPAY, SRC, ADMCFG, AUDT
and PAY), each employee's own settings (ME, step 50), and the home page that visitors see before
login. The second version added the
Journalist and CEO account types and the professional directory with its messaging (screens 10
to 12): steps 11 to 19, under [Second version of the spec](roadmap/second-version.md). The third
version added a ninth account type, the News provider, a news feed rebuilt around partner
newspapers paid per unique click, and eight screens (13 to 20): steps 23 to 36, under
[Third version of the spec](roadmap/third-version.md). The fourth version adds a tenth account
type, the SVT, requests for quotes on government securities, and nine screens (21 to 29): steps 37
to 49, under [Fourth version of the spec](roadmap/fourth-version.md). The fifth version sets the
BVMAC equities at their fixing, which redraws the security profile (screen 2), prices bonds from a
yield curve (screen 16) and adds the data download (screen 30) and the index profile (screen 31):
steps 52 to 58, under [Fifth version of the spec](roadmap/fifth-version.md). The sixth version
adds to the RFQ (screen 22) a request by criteria and a completion ratio, draws BP's entry panel
(screen 16), rebuilds the calendar (screen 32) and adds the auctions, the BEAC's monetary policy
and the sovereign debt (screens 33 to 35): steps 60 to 68, under
[Sixth version of the spec](roadmap/sixth-version.md). The seventh version opens every entry of
the menu to every Trader, keeps a request for quotes as a draft until two confirmation windows
publish it, lists the company's requests (screen 22c), shows the ETFs' prices in XAF and adds the
financial analysis of a company and of a bank, the securities' liquidity and backtesting (screens
36 to 39): steps 69 to 79, under [Seventh version of the spec](roadmap/seventh-version.md), built
on the `pre-product` branch. The eighth version brings the government securities in line with
the CEMAC texts: the SVTs' quotes (screen 45), the post-trade (screen 46), the SVT's compliance
(screen 47), the Back Office and Middle Office roles and a section of regulatory requirements:
steps 90 to 99, under [Eighth version of the spec](roadmap/eighth-version.md). Step 100 adds
the terms of use and the privacy policy, which the Admin writes in ADMCFG; step 101 lists the
shares from the Securities file and adds a calendar to the date fields; step 109 lets the Admin
back up the data and restore it, every part or some, from ADMCFG, and step 111 downloads each
backup at once instead of keeping it on the server. On `pre-product`, step 114 takes the demo
off the pre-production: ADMCFG's "Demo data", the payments the API simulated, the wording. What
remains is listed under "Still to do" for each screen and for the
[shared groundwork](roadmap/shared-groundwork.md),
in those steps and in the [open questions for the spec author](roadmap/open-questions.md).

ANLY and MOD were built with USER: in the mockups they are panels of the same screen. Sizes are
relative: S < M < L < XL.

## Where things are

| Document                                                  | What it holds                                                                                                          |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [Second version of the spec](roadmap/second-version.md)   | What the spec of 2 November 2026 changed                                                                               |
| [Third version of the spec](roadmap/third-version.md)     | What the spec of 10 November 2026 changed, the decisions taken where it is silent (1 to 13), the spec author's answers |
| [Fourth version of the spec](roadmap/fourth-version.md)   | What the spec of 13 November 2026 changed, the decisions taken (14 to 37)                                              |
| [Fifth version of the spec](roadmap/fifth-version.md)     | What the spec of 21 November 2026 changed, the decisions taken (38 to 48)                                              |
| [Sixth version of the spec](roadmap/sixth-version.md)     | What the spec of 26 November 2026 changed, the decisions taken (49 to 61)                                              |
| [Seventh version of the spec](roadmap/seventh-version.md) | What the spec of 7 December 2026 changes, the answers of 7 December, the decisions taken (from 62)                     |
| [Eighth version of the spec](roadmap/eighth-version.md)   | What the spec of 14 December 2026 changes, the decisions taken (from 97)                                               |
| [Steps](roadmap/steps)                                    | A file per step from step 11, named after its number: what it built, checked, fixed and left to do                     |
| [Client screens](roadmap/client-screens.md)               | Each screen of the terminal: what is built, by which step, what is still to do                                         |
| [Back-office screens](roadmap/back-office-screens.md)     | The same for the screens of the Data admin and of the Admin                                                            |
| [Shared groundwork](roadmap/shared-groundwork.md)         | What steps 1 to 10 added to the shared kit, and what it still lacks                                                    |
| [Open questions](roadmap/open-questions.md)               | The questions for the spec author, by version of the spec, each with the choice made meanwhile                         |
| [Lanes](roadmap/lanes.md)                                 | Steps 41 to 48 in three lanes at once: who does which step, what waits for what, the files they share                  |

The code's comments cite a step or a decision by its number ("ROADMAP step 27", "ROADMAP decision
6"): a step is its file of [`roadmap/steps/`](roadmap/steps), decisions 1 to 13 are in the
[third version](roadmap/third-version.md#decisions-taken), 14 to 37 in the
[fourth](roadmap/fourth-version.md#decisions-taken), 38 to 48 in the
[fifth](roadmap/fifth-version.md#decisions-taken), 49 to 61 in the
[sixth](roadmap/sixth-version.md#decisions-taken), 62 to 96 in the
[seventh](roadmap/seventh-version.md#decisions-taken) and those from 97 in the
[eighth](roadmap/eighth-version.md#decisions-taken).

A step has its file from the day it is planned. When it is done, its title says so, and its line
in the order below, the screens it touched and the README's status are brought up to date.

## Order

| Step | Work                                                                                                                 | Status |
| ---- | -------------------------------------------------------------------------------------------------------------------- | ------ |
| 1    | Shared groundwork, batch 1: form kit, `PriceChart`, XLSX export                                                      | Done   |
| 2    | DES                                                                                                                  | Done   |
| 3    | Watchlist editing (MKT), N, CAL, ALRT                                                                                | Done   |
| 4    | EQS / FA, then YCRV / YAS                                                                                            | Done   |
| 5    | PORT                                                                                                                 | Done   |
| 6    | PUB, then PUB NEW                                                                                                    | Done   |
| 7    | CFG, login and OTP (needed before connecting the real back end)                                                      | Done   |
| 8    | Back-office: IMP (with DATA, HIST, EODH), then CORR, then NEWS                                                       | Done   |
| 9    | Admin: USER (with ANLY, MOD), then ADMCFG, AUDT, PAY                                                                 | Done   |
| 10   | Home page, before login: the product, markets, users, plans                                                          | Done   |
| 11   | [Second version of the spec: the plan, its open questions](roadmap/steps/step-11-second-version-plan.md)             | Done   |
| 12   | [Journalist and CEO account types, approved by the Admin](roadmap/steps/step-12-journalist-and-ceo.md)               | Done   |
| 13   | [Portfolios shared with the organisation, read by its CEO](roadmap/steps/step-13-organisation-portfolios.md)         | Done   |
| 14   | [NET ME: professional profile, visibility and contact rules](roadmap/steps/step-14-net-me-profile.md)                | Done   |
| 15   | [NET: professional directory, public profile page](roadmap/steps/step-15-net-directory.md)                           | Done   |
| 16   | [MSG: conversations, contact requests, files, shared objects](roadmap/steps/step-16-msg-messaging.md)                | Done   |
| 17   | [MSG in real time: the `/hubs/chat` hub](roadmap/steps/step-17-msg-real-time.md)                                     | Done   |
| 18   | [Admin: reported profiles and conversations, directory settings](roadmap/steps/step-18-admin-directory-messaging.md) | Done   |
| 19   | [Second version done: README, accessibility, every flow](roadmap/steps/step-19-second-version-done.md)               | Done   |
| 20   | [Connecting `CMarket.Api`: `.env`, the API module, its checks](roadmap/steps/step-20-connecting-the-api.md)          | Done   |
| 21   | [The mock removed: every screen on `CMarket.Api`](roadmap/steps/step-21-mock-removed.md)                             | Done   |
| 22   | [The Azure demo checked](roadmap/steps/step-22-azure-demo-checked.md)                                                | Done   |
| 23   | [Third version of the spec: the plan, its decisions, questions](roadmap/steps/step-23-third-version-plan.md)         | Done   |
| 24   | [News provider account type, approved by the Admin](roadmap/steps/step-24-news-provider.md)                          | Done   |
| 25   | [News rebuilt: ARTICLE, FLASH, newspapers, tags, unique clicks](roadmap/steps/step-25-news-rebuilt.md)               | Done   |
| 26   | [NEWS NEW: the news studio of a News provider (screen 13)](roadmap/steps/step-26-news-studio.md)                     | Done   |
| 27   | [News administration, AI ingestion, international news](roadmap/steps/step-27-news-administration.md)                | Done   |
| 28   | [MPAY: media payments (screen 18)](roadmap/steps/step-28-media-payments.md)                                          | Done   |
| 29   | [Daily bond analytics, BS: bond screener (screen 17)](roadmap/steps/step-29-bond-screener.md)                        | Done   |
| 30   | [BP: bond pricing (screen 16)](roadmap/steps/step-30-bond-pricing.md)                                                | Done   |
| 31   | [Bond profile (screen 20), the profile chosen by security type](roadmap/steps/step-31-bond-profile.md)               | Done   |
| 32   | [ETF data, ETFS: ETF screener (screen 15)](roadmap/steps/step-32-etf-screener.md)                                    | Done   |
| 33   | [ETF profile (screen 19)](roadmap/steps/step-33-etf-profile.md)                                                      | Done   |
| 34   | [SUBS: subscription management (screen 14)](roadmap/steps/step-34-subscription-management.md)                        | Done   |
| 35   | [Security descriptions on EQS (screen 3)](roadmap/steps/step-35-security-descriptions.md)                            | Done   |
| 36   | [Third version done: README, accessibility, every flow](roadmap/steps/step-36-third-version-done.md)                 | Done   |
| 37   | [Fourth version of the spec: the plan, its decisions, questions](roadmap/steps/step-37-fourth-version-plan.md)       | Done   |
| 38   | [Rate series, the CEMAC sovereign yields file, stale curve points](roadmap/steps/step-38-rate-series.md)             | Done   |
| 39   | [FX: the XAF's cross rates on the ECB's reference rates (screen 26)](roadmap/steps/step-39-fx-dashboard.md)          | Done   |
| 40   | [ECO: macroeconomic dashboard (screen 25)](roadmap/steps/step-40-macro-dashboard.md)                                 | Done   |
| 41   | [CMDTY: commodities, the profile of a commodity (screen 21)](roadmap/steps/step-41-commodities.md)                   | Done   |
| 42   | [OPT, OPT RES: portfolio optimisation (screens 28 and 29)](roadmap/steps/step-42-portfolio-optimisation.md)          | Done   |
| 43   | [SVT account type, licensed SVTs, trader links, `/hubs/rfq`](roadmap/steps/step-43-svt-accounts.md)                  | Done   |
| 44   | [RFQ: requests for quotes on BTA and OTA (screen 22)](roadmap/steps/step-44-rfq-trading.md)                          | Done   |
| 45   | [SVT: approval of the agreements, tickets by e-mail (screen 27)](roadmap/steps/step-45-svt-approval.md)              | Done   |
| 46   | [RFQ AGR: agreements (screen 23)](roadmap/steps/step-46-rfq-agreements.md)                                           | Done   |
| 47   | [RFQ REP: daily reporting to the BEAC (screen 24)](roadmap/steps/step-47-beac-reporting.md)                          | Done   |
| 48   | [Fourth version done: README, accessibility, every flow](roadmap/steps/step-48-fourth-version-done.md)               | Done   |
| 49   | [The CMarket curve fed by the RFQ agreements above an amount](roadmap/steps/step-49-rfq-curve-feed.md)               | Done   |
| 50   | [Every page checked for bugs, then the bugs fixed](roadmap/steps/step-50-page-bug-sweep.md)                          | Done   |
| 51   | [CMarket.Api's messages in the user's language](roadmap/steps/step-51-api-messages-by-language.md)                   | Done   |
| 52   | [MSG and N on the live site, the client's report](roadmap/steps/step-52-msg-and-n-on-the-live-site.md)               | Done   |
| 53   | [Fifth version of the spec: the plan, its decisions, questions](roadmap/steps/step-53-fifth-version-plan.md)         | Done   |
| 54   | [DES at the BVMAC fixing, the descriptions (screen 2)](roadmap/steps/step-54-security-profile-at-the-fixing.md)      | Done   |
| 55   | [BP from a curve, custom curves (screen 16)](roadmap/steps/step-55-bond-pricing-from-a-curve.md)                     | Done   |
| 56   | [DES on an index: the index profile (screen 31)](roadmap/steps/step-56-index-profile.md)                             | Done   |
| 57   | [DL: data download (screen 30), the Download buttons](roadmap/steps/step-57-data-download.md)                        | Done   |
| 58   | [Fifth version done: README, accessibility, every flow](roadmap/steps/step-58-fifth-version-done.md)                 | Done   |
| 59   | [Tabs open across a release, the client's report](roadmap/steps/step-59-tabs-open-across-a-release.md)               | Done   |
| 60   | [Sixth version of the spec: the plan, its decisions, questions](roadmap/steps/step-60-sixth-version-plan.md)         | Done   |
| 61   | [RFQ: a request by criteria (screen 22)](roadmap/steps/step-61-rfq-by-criteria.md)                                   | Done   |
| 62   | [RFQ: the completion ratio (screens 22, 10, 27)](roadmap/steps/step-62-rfq-completion-ratio.md)                      | Done   |
| 63   | [BP: the rate entry panel as the spec draws it (screen 16)](roadmap/steps/step-63-bp-rate-entry-panel.md)            | Done   |
| 64   | [AUC: the BTA and OTA auctions (screen 33)](roadmap/steps/step-64-auctions.md)                                       | Done   |
| 65   | [BEAC: monetary policy and liquidity (screen 34)](roadmap/steps/step-65-beac-monetary-policy.md)                     | Done   |
| 66   | [DEBT: the sovereign debt (screen 35)](roadmap/steps/step-66-sovereign-debt.md)                                      | Done   |
| 67   | [CAL: the event calendar (screen 32)](roadmap/steps/step-67-event-calendar.md)                                       | Done   |
| 68   | [Sixth version done: README, accessibility, every flow](roadmap/steps/step-68-sixth-version-done.md)                 | Done   |
| 69   | [Seventh version of the spec: the plan, its decisions, questions](roadmap/steps/step-69-seventh-version-plan.md)     | Done   |
| 70   | [Every Trader's menu, a plan for the accounts the Admin creates](roadmap/steps/step-70-trader-full-menu.md)          | Done   |
| 71   | [RFQ: drafts and the two confirmation windows (screen 22c)](roadmap/steps/step-71-rfq-drafts-and-confirmations.md)   | Done   |
| 72   | [RFQ ORG: the company's requests (screen 22c)](roadmap/steps/step-72-rfq-company-requests.md)                        | Done   |
| 73   | [The ETFs' prices in XAF (screens 15, 19 and 5)](roadmap/steps/step-73-etf-prices-in-xaf.md)                         | Done   |
| 74   | [The first wave checked and brought to the pre-production site](roadmap/steps/step-74-first-wave-released.md)        | To do  |
| 75   | [FA: a company's financial analysis (screen 36)](roadmap/steps/step-75-company-financial-analysis.md)                | Done   |
| 76   | [FA: the bank model (screen 37)](roadmap/steps/step-76-bank-financial-analysis.md)                                   | Done   |
| 77   | [LIQ: the securities' liquidity (screen 38)](roadmap/steps/step-77-security-liquidity.md)                            | Done   |
| 78   | [BT: backtesting (screen 39)](roadmap/steps/step-78-backtesting.md)                                                  | Done   |
| 79   | [Seventh version done: README, accessibility, every flow](roadmap/steps/step-79-seventh-version-done.md)             | Done   |
| 80   | [The client's note of 8 December: CMarkets, FS, home page](roadmap/steps/step-80-client-changes.md)                  | Done   |
| 81   | [Mobile money by transfer: CMarkets Payments, the Payment admin](roadmap/steps/step-81-mobile-money-payments.md)     | Done   |
| 82   | [The payment information in ADMCFG, a reference for each payment](roadmap/steps/step-82-payment-information.md)      | Done   |
| 83   | [Bank transfer paid as mobile money, no card](roadmap/steps/step-83-bank-transfers.md)                               | Done   |
| 84   | [The balance, topped up through the Payment Hub](roadmap/steps/step-84-balance-and-payment-hub.md)                   | Done   |
| 85   | [The balance topped up by card, through the Payment Hub](roadmap/steps/step-85-card-top-ups.md)                      | Done   |
| 86   | [CMarkets' own mobile money moved to the Payment Hub](roadmap/steps/step-86-payment-hub-move.md)                     | Done   |
| 87   | [The bank transfer kept once CMarkets moves to the hub](roadmap/steps/step-87-bank-transfer-kept.md)                 | Done   |
| 88   | [Plans and notes paid by card, through the balance](roadmap/steps/step-88-card-payments.md)                          | Done   |
| 89   | [The Admin and the Data admin view CMarkets as another type](roadmap/steps/step-89-view-as-account-type.md)          | Done   |
| 90   | [Eighth version of the spec: the plan, its decisions, questions](roadmap/steps/step-90-eighth-version-plan.md)       | Done   |
| 91   | [Government securities: CIU, BTA, T+2, lots, end client](roadmap/steps/step-91-government-securities-rules.md)       | Done   |
| 92   | [Back Office, Middle Office, SVT firms, AML check](roadmap/steps/step-92-back-office-and-middle-office.md)           | Done   |
| 93   | [Screen 23's dispute, screen 24's 22 columns](roadmap/steps/step-93-agreement-disputes-and-beac-report.md)           | Done   |
| 94   | [RFQ QTE: the SVTs' quotes (screen 45)](roadmap/steps/step-94-svt-quotes.md)                                         | Done   |
| 95   | [RFQ PTM: confirmations, CRCT instruction (screen 46)](roadmap/steps/step-95-post-trade-confirmations.md)            | Done   |
| 96   | [RFQ PTM: reconciliation, contract notes (screen 46)](roadmap/steps/step-96-post-trade-reconciliation.md)            | Done   |
| 97   | [SVT REP: the SVT's compliance (screen 47)](roadmap/steps/step-97-svt-compliance.md)                                 | Done   |
| 98   | [ONC and payment incidents (screens 33, 35)](roadmap/steps/step-98-noncompetitive-bids-and-payment-incidents.md)     | Done   |
| 99   | [Eighth version done: section 17, README, every flow](roadmap/steps/step-99-eighth-version-done.md)                  | Done   |
| 100  | [The terms of use and the privacy policy, written in ADMCFG](roadmap/steps/step-100-terms-and-privacy.md)            | Done   |
| 101  | [The Securities file lists shares; a date calendar](roadmap/steps/step-101-securities-file-and-date-picker.md)       | Done   |
| 102  | [The index list and the session calendar files](roadmap/steps/step-102-index-list-and-session-calendar.md)           | Done   |
| 103  | [A row of an upload opened in full on IMP](roadmap/steps/step-103-import-row-details.md)                             | Done   |
| 104  | [Rows in full on the other tables that cut them](roadmap/steps/step-104-table-row-details.md)                        | Done   |
| 105  | [Log out asks first](roadmap/steps/step-105-logout-confirmation.md)                                                  | Done   |
| 106  | [The order of the uploads, templates and rules on IMP](roadmap/steps/step-106-upload-order-guide.md)                 | Done   |
| 107  | [An example file of each upload; "Upload after" as links](roadmap/steps/step-107-example-upload-set.md)              | Done   |
| 108  | [Each column of the files explained on hover](roadmap/steps/step-108-column-help.md)                                 | Done   |
| 109  | [Backups of the data and their restores, on ADMCFG](roadmap/steps/step-109-data-backups.md)                          | Done   |
| 110  | [What loading the pre-production site showed, fixed](roadmap/steps/step-110-data-load-fixes.md)                      | Done   |
| 111  | [Backups downloaded at once, not kept on the server](roadmap/steps/step-111-backups-downloaded.md)                   | Done   |
| 113  | [A sign-up verified by a link; a first password e-mailed](roadmap/steps/step-113-account-opening.md)                 | Done   |
| 114  | [The pre-production without the demo](roadmap/steps/step-114-preproduction-without-demo.md)                          | Done   |

Steps 41 to 48 run in three lanes at once, each with its own steps: see [Lanes](roadmap/lanes.md),
which also says what waits for what. Step 49 came after them, on a rule step 48 had left open.
Step 50 then uses every page as each account type, to find the bugs before fixing them; step 51
translates CMarket.Api's messages, which step 50 found in English on French pages (B18).
Step 52 checked the menus a client found "not working" (MSG and N): they work, and the client's
answer named the fifth version's four screens instead; steps 53 to 58 are the fifth version, in
one lane, step 55's second part adding the entry panel of that answer (decision 46). Step 59 answers
the client's report of errors on opening screens, after the fifth version's release. Steps 60 to
68 are the sixth version, in one lane, screen 22's two additions first, as the client's note of
26 November asks. Steps 69 to 79 are the seventh version, in one lane on the `pre-product` branch
of both repositories: the four points the client's note of 7 December asks for production first
(steps 70 to 73), checked and brought to the pre-production site in step 74, then the screens it
leaves for later (steps 75 to 78). Step 80 makes the changes the client's note of 8 December asks
once the seventh version was on the pre-production site. Step 81, the user's request of the same
day, pays mobile money by a transfer to CMarkets' number, which CMarkets Payments, the Payment
admin's Android app, reads from the operator's SMS. Step 82, the user's request of 9 December,
lets the Admin enter in ADMCFG what the clients pay to, and gives each payment a reference drawn
at random that its transfer carries; from step 81 the work goes on `main` first. Step 83 makes
the bank transfer a payment as mobile money's, without the card. Step 84, the client's messages
of 10 December, gives each client a balance, topped up through a Payment Hub shared with
Investally and Citea (repositories of its own), and pays the plans and the research from it; step
85 tops it up by card too, on Stripe's page through the hub. Step 86 moves CMarkets' own mobile
money to the hub, behind a setting turned on with the hub's deployment. Step 87, the client's
answers of 11 December, keeps the bank transfer beside the balance once CMarkets has moved. Step
88, asked on 13 December, offers the card at CFG's checkout and PUB's purchase, through the
balance. Step 89, asked on 14 December, lets the Admin and the Data admin view CMarkets as another
account type, read only. Steps 90 to 99 are the eighth version, in one lane on `main`: the
government securities' ground rules first (steps 91 to 93), then the three new screens (steps 94
to 97); step 98 depends on nothing and may move ahead. Step 100, asked on 17 December, lets the
Admin write the terms of use and the privacy policy in ADMCFG, as HTML in French and in English,
which visitors read on `/terms` and `/privacy` before signing up, and names the product CMarkets wherever a user
meets it. Step 101, asked the same day, lets the Data admin list the BVMAC shares with the Securities
file, which the pre-production site, without the demo, lacked, and opens a month's calendar from
every date field. Step 102, asked next, adds and describes the indices with an "Index list" file,
works the CMarkets indices out from the Data admin's price files, gives a security its first quote
and an index its first level from its file, and closes BVMAC's days with a "Session calendar" file:
what the demo's seed and simulator alone wrote before. Step 103, asked on 18 December, opens a row
of an upload in full on IMP, the values the table cuts whole, with its checks and its actions;
step 104 does the same for the other tables whose rows opened nothing. Step 105 asks the user to
confirm before logging out. Step 106, asked the same day from the client's message, shows on IMP
the order of the uploads, the files the others wait for first, with each file's template and
rules; step 107 adds an example set of the uploads, which a site without the demo takes whole, and
makes the files "Upload after" names links to their place; step 108 explains each column of each
file on hover. Step 110, after the whole upload was tried on the pre-production site on 19
December, makes the quotes and index levels follow the latest session stored whatever the order of
the files, adds an "Index history" file for the levels of past sessions, shows an index's last
close however old, and reads the Bond list's ACT/365 and Excel's 2E+11. Step 113, asked on 20
December, has a sign-up verify its address with a link e-mailed to it before its first login, and
an account the Admin opens receive a temporary password by e-mail, to change at its first login.

Steps 1 to 10 built the first version, screen by screen, and have no file of their own: their
record is under each screen in [Client screens](roadmap/client-screens.md) and
[Back-office screens](roadmap/back-office-screens.md), and in
[Shared groundwork](roadmap/shared-groundwork.md).

## Done for every screen

- DTOs in `shared/api/contracts` and the calls in `shared/api/endpoints`, served by `CMarket.Api`
  with demo data from the mockup (the mock handlers until step 21).
- A `pages/<screen>` slice, registered in `app/routes/pages.ts`.
- French and English strings; actions hidden or locked by permission and quota.
- Tables: sorting, right-click menu, export. Layout saved per user, one column below 1280 px.
- Vitest for the logic and one Playwright flow; README status updated.
