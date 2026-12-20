# Eighth version of the spec

Planned as steps 90 to 99: see the [order of the roadmap](../ROADMAP.md#order) and the files of
[`steps/`](steps).

The version of 14 December 2026 (178 pages, against 177), received on 15 December as
`CMarket-developer-spec-EN 11.pdf` (now `CMarket-developer-spec-EN.pdf`, the seventh `-v7`) with the
client's note `changes.pdf`, compared sentence by sentence with the seventh (the page headers taken
out) and image by image. It brings the government securities in line with the CEMAC texts:
Regulation No. 03/19/CEMAC/UMAC/CM, the CRCT General Rules, the Market Convention, the SVT
specifications and the CRCT instructions (001/CRCT/2024, 002/CRCT/2023, 01/CRCT/2021). Section 9
gains screens 45 to 47 and changes screens 22, 23, 24, 27, 33 and 35; section 8 their codes; section
10 their routes and the schemas `pt` and `svt`; section 12 the Back Office and Middle Office roles;
a new section 17 maps each requirement to its text and its screen, and the V2 enhancements become
section 18. Screens 40 to 44 are reserved for an EMS module, "removed for now": nothing to build. Of
the mockups, one new image (1600 × 2740) stacks screens 45, 46 and 47; screens 3 and 4, 5 and 6, 7
and 8 now share an image ("bottom half"), their pictures unchanged; screens 22 to 27 keep the
seventh version's images, which therefore do not show the new fields.

The client's note gives no order of priority.

- **Screen 45, RFQ QTE** (a new tab of the RFQ, "SVT quotes"): the traders of an organisation
  licensed as SVT post a bid and an offer, each with its size, on BTA and OTA lines, firm or
  indicative, valid until the end of the session (16:00 at the latest). Any trader with a confirmed
  SVT deals on a firm quote at the posted price, up to the posted size: `POST /quotes/{id}/hit`
  creates the agreement (origin "firm quote"), 409 when the size is gone, first come first served;
  the quoting SVT is bound, no approval of its price; the agreement then follows the normal flow
  (the other party's settlement SVT on screen 27, then the back offices on screen 46). An
  indicative quote's RFQ button opens a prefilled request (screen 22). The counters (lines quoted,
  firm, indicative, contributing SVTs, average spread of the firm quotes against the reference
  spread, amount dealt today); the filters (type, country, SVT, quote type, "Firm only"); the
  quotes; the deal panel (side, face amount checked against the lot and the size, number of
  securities, value date T+2, own or third-party account, end client category and residence,
  settlement SVT; clean price, accrued interest, dirty price, yield, settlement amount); the depth
  (every quote on the line, CMarket's fair value, the last three agreements); "My quotes" (post,
  amend, withdraw, bulk update by file). Quotes only on the securities of the States that licensed
  the SVT, a list the Admin keeps. Spread in bp for a BTA, in price cents for an OTA; each SVT's
  weighted average spread against the BEAC's reference spread feeds screen 47. Every quote and
  change kept 5 years. Tables `rfq.Quotes`, `rfq.QuoteEvents`; on `/hubs/rfq` `QuotePosted`,
  `QuoteUpdated`, `QuoteWithdrawn`, `QuoteHit`.
- **Screen 46, RFQ PTM** (a new tab of the RFQ, "Post-trade", the organisation's Back Office and
  Middle Office; read only for the CEO and the traders): every concluded agreement from the back
  office's confirmation to settlement. Two confirmations per party (Market Convention, art. 10):
  the trader's by dealing, then the back office's after the SVTs' approval, within 30 minutes of
  conclusion and before 16:00 (settings); only back-office users declared signatories confirm, two
  signatures above XAF 1 bn (setting). Once both back offices have confirmed, CMarket generates the
  CRCT matching instruction (the fields of article 17-2 of the CRCT General Rules, PDF and XLSX,
  versioned with a SHA-256 hash), which the SVT sends to the CRCT through its own channels. The
  CRCT statuses (issued, matched, unmatched, settled, rejected, fail) are keyed in or imported:
  CMarket is not connected to the CRCT. A delivery fail is notified to both parties and their SVTs
  and counts in the failing party's completion ratio and, for an SVT, in its incidents. A confirmed
  agreement is cancelled only by both parties before settlement. Reconciliation: the CRCT statement
  the account keeper sends is imported and matched by security and date; a break must be reported
  within 7 days (art. 16-4), a reminder 2 days before. Contract notes: a PDF in the end client's
  name for every third-party agreement (Regulation 03/19, art. 16). Schema `pt` (`Confirmations`,
  `Instructions`, `SettlementStatus`, `Statements`, `StatementLines`, `Breaks`, `ContractNotes`),
  routes `/posttrade/*`, on `/hubs/rfq` `BackOfficeConfirmed`, `InstructionIssued`,
  `SettlementUpdated`, `BreakDetected`.
- **Screen 47, SVT REP** (a new "Compliance" entry of the SVT's menu): the SVT's assessment
  criteria by State and period (auction attendance ≥ 60%, share of amounts awarded ≥ 5%, resale
  of subscriptions ≥ 30%, secondary market share ≥ 2%, average posted spread against the reference
  spread, incidents over 12 months with suspension at 3), thresholds set by the Admin per State; an
  alert when a criterion is below its threshold, with the volume still needed before 31 December;
  the weekly report (each BTA and OTA line: trades, buys, sells, average price or rate, low, high),
  sent on Monday at 12:00 to the central bank and each State's Treasury after two people approved
  it; the quarterly report (secondary activity by residual maturity, client type and geographic
  zone), within 10 days of the quarter's end; the submission history; the contacts (front office,
  back office, risk control, compliance and AML), due to the regulator before 31 January with a
  reminder on 15 January; the acceptance of the SVT Association's code of conduct at activation and
  at each new version. Sources: CMarket's agreements and quotes, the off-platform trades the SVT
  imports (`SVT_TRADES`), auction results (screen 33) and the allocations the SVT keys in. An SVT
  sees its own figures only; no ranking is published. Schema `svt`, routes `/svt/compliance`,
  `/svt/reports/*`, `/svt/external-trades/import`, `/svt/primary-allocations`, `/svt/contacts`,
  `/svt/code-of-conduct/accept`.
- **Screen 22, the RFQ's rules**: the value date T+2 business days of the BEAC payment system by
  default, editable; lots, a BTA's face amount a multiple of XAF 1,000,000 and an OTA's of XAF
  10,000, other amounts refused; every request and answer states the account (own or third party),
  the end client's category (bank, insurer, fund, pension fund, company, individual) and residence
  (a CEMAC country or non-resident), seen only by the back office and the SVT of the party
  concerned; every security carries its CRCT code (CIU) and, where there is one, its ISIN, both on
  the agreement PDF and the instruction; the BTA convention is fixed: "interest paid in advance,
  360-day basis" (Regulation 03/19, art. 5), where the seventh version said "to be confirmed". The
  Back Office and Middle Office roles complete the profiles (section 12): granted by the
  organisation's administrator to an existing account, the Back Office has the whole Post-trade
  tab and reads the organisation's agreements; the Middle Office sets the traders' limits, receives
  the breach alerts and reads requests, agreements and post-trade; neither publishes requests or
  quotes.
- **Screen 23**: "Raise a dispute" on a concluded agreement (a reason, documents): the
  counterparty and both SVTs are notified and the agreement shows a DISPUTE badge; failing an
  amicable settlement the dispute goes to the regulator (Market Convention, art. 32).
  `POST /rfq/agreements/{id}/dispute`.
- **Screen 24**: the Excel file goes from 17 to 22 columns (origin RFQ or firm quote, CIU and ISIN
  apart, value date, own or third-party account for each party, the end client's category and
  residence) and the PDF gains a part "4. By holder category" (face amount by category and
  residence, Instruction 002/CRCT/2023, art. 17).
- **Screen 27**: the SVT profile is open to the back-office officers of a bank or a brokerage firm
  licensed as SVT; the SVT's menu gains Compliance (screen 47).
- **Screens 33 and 35**: non-competitive bids (ONC, Instruction 01/CRCT/2021): an ONC badge on the
  auction's result with its deadline, its cap (50% of the amount accepted) and its rate or price,
  then the amount raised and the total, from a new `AUCTION_NONCOMP` file; Treasury payment
  incidents (art. 10), a redemption or coupon paid late or pro rata, recorded by the Data admin and
  shown on the security profile, screen 35's payment history and the calendar.
- **Section 17, regulatory requirements**: the table of requirements, their texts and their
  screens, and CMarket's governance: CMarket never quotes, is never counterparty, holds no
  securities or funds and settles nothing; an information barrier between organisations (none,
  even one linked to CMarket's founders, reads another's requests, answers, end clients or SVT
  reports), CMarket's staff access named and logged; AML checks of each organisation at
  registration (licence, managers, beneficial owners), a non-resident end client flagged to the
  back office; disputes; CMarket's request to the BEAC to be recognised as a display and trading
  platform. The texts still to obtain: the SVT Association's code of conduct, the CRCT membership
  agreement, the format of the weekly report and of trade declarations, the SVT specifications of
  the States other than Cameroon.

## What is there already

- The RFQ module and its tabs (`widgets/rfq-tabs`: Trading, RFQ ORG, Agreements, and the Admin's
  BEAC reporting, RFQ REP), its hub `/hubs/rfq`, drafts and confirmation windows (step 71), the
  agreements' PDF and their cancellation (step 46), screen 27 and the trader links with a daily
  limit per client (step 44), the BEAC daily report with its 17 columns (step 47), the completion
  ratio and its disputes (step 62, a different thing from screen 23's new dispute).
- The organisation's members with an administrator role (CFG), the organisation's limits per
  request and per day, the Admin's list of licensed SVTs, each a bank (ADMCFG).
- CMarket.Api's `RfqPricing` prices a BTA as simple interest on 360 days,
  `price = 100 / (1 + r × d / 360)`: the convention now fixed is another (decision 97).
- AUC (screen 33), DEBT (screen 35) and CAL (screen 32), fed by the Data admin's files.

## Decisions taken

Numbered after the seventh version's (62 to 96). Each is also an
[open question](open-questions.md#eighth-version) until the client confirms it.

97. **The BTA convention**: "interest paid in advance, 360-day basis" names the convention
    CMarket already applies, so nothing changes: the bill is bought at
    100 / (1 + r × d / 360), its interest paid in advance in the discount, no accrued interest.
    Section 14 of this version still converts an auction's BTA rate as simple interest on 360
    days, y = (1 + r × d / 360)^(365 / d) − 1 with its example (4.95 %, 182 days, 5.0819 %),
    and section 17's table points to section 14.1 for the convention; a true discount,
    100 × (1 − r × d / 360), would break that example (5.2140 %). Revised in step 91, when the
    plan of step 90 had chosen the discount; the client is asked to confirm.
98. **Lots and existing requests**: the lot rule applies to new requests, answers, quotes and
    drafts being published; open requests and drafts that break it stay as they are, a draft
    asking for a valid amount before window ②.
99. **The value date**: the second of the business days the RFQ already offers (the home
    calendar's next sessions), preselected; the requester may choose another of them, never one on
    or after maturity.
100.  **The end client**: three required fields on a request, an answer, a deal on a firm quote and
      a draft before publishing; they are shown to their author, the author's organisation's Back
      Office and Middle Office, and the settlement SVT of that party, never to the counterparty nor
      to the other traders of the board.
101.  **CIU and ISIN**: the bond list (`BOND_MASTER`) gains a last column `ciu`, optional so that
      the files before it still read (the list stays keyed by ISIN), a code of up to 20 capital
      letters, digits and dashes, unique; DES, the RFQ, window ②, the agreements, the ticket and
      the export show both, "—" for the one missing.
102.  **Back Office and Middle Office** are two flags of an organisation's member, which its
      administrator sets in CFG's members, on an active Trader, Manager or CEO (an account may hold
      both); "signatory" is a third flag, for the Back Office only, which the CRCT's authorised
      signatures need. `/me` lists them and the menu follows. A flag adds the post-trade
      (`posttrade:*`) or the limits (`limits:write`) to the type's permissions and takes away
      `rfq:trade`: the Market Convention (art. 6) keeps the back and middle office from publishing
      or answering a request. The flags' permissions are no role table's, so the Admin's matrix
      cannot give them to a whole type. Refined in step 92, which found publishing to remove.
103.  **The Middle Office's limits**: the organisation's limits (per request, per day) become the
      Middle Office's to set, per trader as well as for the organisation; a breach refuses the
      request as today and alerts the Middle Office. The SVT's daily limit per client stays on
      screen 27. The Middle Office alone reads and sets them, on a tab of the RFQ of its own (RFQ
      LIM), with the breaches of 30 days; an empty field is no limit. Refined in step 92: the plan
      had them on CFG, whose grid is full, and CMarket had no organisation limits yet to move.
104.  **Who quotes**: an SVT of the Admin's list becomes an organisation, a bank or a brokerage
      firm, with the States that licensed it; its Trader and Manager accounts post quotes, on the
      securities of those States only. The SVT account type stays the back office that approves.
      Refined in step 94: a desk role (Back Office, Middle Office) neither quotes nor deals, as it
      neither publishes nor answers; an SVT quotes a line once at a time and amends it; the demo
      gives Bank D, Bank E and Bank F a trader each.
105.  **A deal on a firm quote**: one transaction takes the size from the quote (409 if too little
      is left) and creates the agreement at the posted price, awaiting the dealer's settlement SVT;
      the quoting side's SVT is not asked, the quote binding it. A quote ends at its validity, at
      16:00 Douala time at the latest, or when its size is used. Refined in step 94: the dealer
      approves on its leg alone, also when it settles through the quoting SVT; the quoting side
      trades for its own account, a bank as a bank and a brokerage firm as a company, resident in
      the first State that licensed it, which the BEAC report reads; after the cut-off a quote is
      posted for the next business day's session; the deals count in the Middle Office's limits
      and in the SVT's daily limit of the dealer; an organisation's traders do not deal on its own
      quotes. The reference spreads are 25 bp and 50 cents until screen 47 lets the Admin set them.
106.  **CMarket's fair value** in the depth: the security's price from BS's daily calculation on
      the CEMAC curve (section 14.4), the last one before the session. Refined in step 94: at the
      value date by default, T+2, as the RFQ's reference.
107.  **The CRCT files** CMarket cannot read yet: the statement and the status import take a
      CMarket template (CSV or XLSX) until the CRCT's format is obtained. Refined in step 95: the
      statuses' file has a row per agreement (its number, the status in English or French, the
      party that failed on a fail, a note), all rows or none, a row at its current status left
      unchanged; a status only moves forward (issued; matched, unmatched or rejected; then settled
      or failed, from the settlement date; a fail settled late), keyed in by either party's Back
      Office, signatory or not. Refined in step 96: the statement's file has a row per movement
      (date, security by its ISIN, CIU or code, Received or Delivered, face amount, amount and
      reference optional), the day it was received given on import (today by default, 30 days
      back at most), the same file once; its movements match the agreements of their days that
      the CRCT matched or settled, by security, day and direction, the same face amount first, a
      cash amount within 1 XAF; each break is reported once and resolved with a note.
108.  **Contract notes**: the Back Office downloads the PDF or sends it to an e-mail address it
      enters; CMarket keeps the end client's name and address for that note only, and records the
      status (to send, sent). Refined in step 96: a note per party of a live third-party
      agreement, in the writer's language; a corrected note may be sent again and stays sent;
      only the Back Office reads the client's name and address, and the RFQ's audit log keeps
      the address it went to, never the name; the counter counts the last 90 days' notes.
109.  **The reports' sending**: the weekly and quarterly reports go by e-mail, as the BEAC daily
      report does, to the addresses the Admin sets per State (the central bank, the Treasury),
      XLSX and PDF, once two different authorised users of the SVT's organisation approved; the
      format follows the mockup until the BEAC gives its own. Refined in step 97: the users are
      the SVT's accounts, each approving the figures once, by their fingerprint; the SVT's back
      office is in copy; the Monday 12:00 job sends the last week's reports two approved; figures
      that change after a sending need two approvals again and go as a correction ("Resent");
      the quarter's report is due on the tenth day after its end.
110.  **Screen 23's dispute**: either party raises it, once per agreement while one is open; its
      states are Open, Settled amicably, Referred to the regulator; either party closes it (refined
      in step 93: a party's Trader, Manager or Back Office raises and closes it, its CEO and Middle
      Office, the SVTs and the Admin read every one). It neither cancels nor stops the agreement's
      settlement. The notices are in the app: the counterparty and both SVTs.
111.  **The BEAC report's account columns**: "own or third-party account (for each party)", the end
      client's category and its residence are one column each, writing both parties, "buyer /
      seller" ("Own / Third party"), which keeps the spec's count of 22 (revised in step 93: the
      plan had one account column per party, 23). "4. By holder category" counts each side of each
      agreement once, bought and sold.
112.  **Payment incidents**: a new `PAYMENT_INCIDENTS` file of the Data admin and the same entry by
      hand, like the calendar's events; `AUCTION_NONCOMP` and `SVT_TRADES`, whose columns section 11
      does not give, take the columns the screens show, with a template each. Refined in step 97:
      `SVT_TRADES` is reference, date, security (ISIN, CIU or code), side, face, price (an OTA)
      or rate (a BTA), the client's category and residence; all rows or none, the errors by row,
      a reference already declared corrects its trade. Refined in step 98: `AUCTION_NONCOMP` is
      date, country, security (the auction's, as `AUCTION_RESULTS`), deadline (the auction's day
      to three days after), cap (half the allotment when empty, never more), rate or price (one of
      the two), raised (within the cap); `PAYMENT_INCIDENTS` is code (a bond), type (coupon or
      redemption), due date, paid date (empty while unpaid), share paid (100 once paid when
      empty, 0 while unpaid), comment; one incident a security, payment and due date. CAL shows
      an incident as a redemption event on its due date; the bond profile under DES and CF.
113.  **Section 17's governance**: the Admin's organisation record gains the AML check (licence,
      managers, beneficial owners, checked by whom and when), shown in USER's account details of
      each of its members, the managers and owners required, each record audited; the information
      barrier is a test of every new route (another organisation's data answers 404); CMarket's
      staff reading another organisation's post-trade or SVT reports is logged in the audit log.
      Refined in step 99: the staff reads no organisation's post-trade (RFQ PTM is its members'
      only); what it reads, an agreement on RFQ AGR (once a day per agreement and reader) and an
      SVT's report as sent, downloaded from RFQ REP (each time), is written to AUDT under "CMarket
      staff reads". A non-resident end client is flagged NR to its own Back Office on RFQ PTM, with
      the exchange-control check (Regulation 03/19, art. 32).
114.  **The back offices' confirmations** (taken in step 95): a party is confirmed once the
      confirmations of different signatories of its Back Office, since its last rejection, reach
      the signatures its settlement amount needs (two above the Admin's threshold, XAF 1 billion);
      a rejection, with its reason, voids the signatures before it and the party may confirm
      afterwards. The deadline (30 minutes from the conclusion, the cut-off at the latest, both
      the Admin's) is shown, and a late confirmation is taken, the list marking it: refusing it
      would leave the agreement stuck. The instruction is issued by the confirmation that
      completes both parties, version 1; a new version only after the CRCT rejected it. Each party
      reads its own end client on the instruction, the other's left out (decision 100). A
      delivery fail adds a failure to the failing party's completion ratio, in its role on the
      agreement, beside the success of its conclusion; the Admin may neutralise it (decision 54).
      A settled agreement is no longer cancelled. The CEO and the traders read the tab; the Admin
      and the SVT accounts do not read it yet.
115.  **The terms of use and the privacy policy** (taken in step 100, the user's request of 17
      December, outside the spec): two documents, each in French and in English, which the Admin
      writes in ADMCFG as HTML, in a visual editor (TipTap) or as HTML beside its preview, and
      saves a document at a time with both its languages. CMarket.Api keeps only formatting
      (headings, paragraphs, emphasis, lists, quotes, tables, links to web pages, e-mail
      addresses, telephone numbers and the site's own pages), the rest taken out with its content
      (scripts, styles, classes, frames, forms, images), and the page cleans it again before
      drawing it. Visitors read them on `/terms` and `/privacy`, without login, in their language
      or in the other while only it is written; the sign-up form, the login pages, the home page
      and the public profiles link to them. One version is kept per document, its changes in AUDT
      by the length of each language's HTML; which version a new account accepted is not
      recorded yet. The texts themselves are the client's, to be written with its lawyer.
116.  **The name, CMarkets everywhere** (taken in step 100, the user's request of 17 December):
      what step 80 left as "CMarket" until the client asked now reads "CMarkets" wherever a user
      meets it, on the web and in CMarket.Api's messages, e-mails, SMS, PDFs and file names. The
      names of code (repositories, namespaces, headers, cookie, tokens, databases) and the demo's
      rows keep "CMarket"; the latter change with a fresh seed or by hand.
117.  **The Securities file lists the shares** (taken in step 101, the user's request of 17
      December, as spec section 11 says: "create or update a security"): the Data admin lists
      and describes the BVMAC shares with it, which only the demo's seed did before, so that a
      site without the demo could take no price of a share. A row is a share, found by its code,
      else listed on BVMAC with its issuer (a company found by name and country, else added);
      the issuer's country and sector are set from the row. A bond keeps coming with the bond
      list, which gives its terms. The sector is the file's own words: an existing sector named by
      its code or either name, else a new one named as written, after an alert to tick; the
      client's sectors ("Réassurance", "Holding bancaire") are kept rather than forced into the
      prototype's ten. An empty `shares` keeps the stored figure. A rollback takes the shares the
      file listed off the lists and writes back what it replaced, unless a later file named the
      share or it changed since; a sector it added stays. Who lists a share: the Data admin, with
      the checks, the preview and the rollback of IMP, as the spec gives the files to the Data
      admin; no second approval (a new BVMAC listing is rare and the preview shows it).
118.  **Indices and the session calendar come with files; a site without the demo takes its
      prices** (taken in step 102, the user's request of 17 December after the client's "Can we
      do the same for indexes? They seem to be loaded already and can't add new one", and a check
      of every file for the same gap). The "Index list" file (INDEX_LIST, on demand) adds an
      index or describes one again, as the Securities file does a share: its code (never a
      security's), its name, its source ("file": its values come with the Indices file and its
      members with Index constituents, as BVMAC-A's; "cmarkets": CMarkets works it out from the
      prices of its members, the securities of a kind, a CEMAC state and a sector, an empty
      filter taking every one), its kind and its currency; an empty source, kind, currency or
      members keeps what the index has, a new one taking file, price, XAF and equity. The seven
      indices were the reference data's and none could be added. A rollback takes an added index
      away with what CMarkets worked out for it, unless values, members, a document, a
      description or a portfolio's benchmark name it since. A CMarkets index is worked out from
      the Data admin's price files, not from the demo's simulator alone: each session over whose
      prices are stored gets its close, a new index starting at 1,000 on its members' first
      session (MCAP at their capitalisation in XAF billions) and a history loaded later worked out
      back from that start; the session under way keeps a live level. A security's first price
      file gives it its quote, and an index's first Indices file its level: they came from the
      demo's seed alone, so that the pre-production site showed no last price after its files and
      no index on MKT. The "Session calendar" file, which section 11's table of sources names for
      the session status, closes a day of BVMAC, gives it special hours or opens it at its usual
      hours again: the fixed public holidays stay the reference data's, the feasts whose dates
      move (Good Friday, Ascension Day, the Eids) come with the file. The other files were checked
      for the same gap: the bonds come with the bond list, the ETFs with their profiles, the BTA
      with the auction results and the shares with the Securities file (decision 117); the
      commodities, the macro indicators, the CEMAC yields' series, the rating agencies and the
      countries are the spec's closed lists.
119.  **A row of an upload opens in full by a click** (taken in step 103, the user's request of 18
      December): IMP's table of the current upload cuts its cells to the panel's width ("CM00…",
      "Repu…" in a bond list), and spec section 9 shows a row only selected, for Fix row. A click
      on a row, or Enter, selects it and opens it in a dialog: where it stands and its line in the
      file, what to do with it while the file waits, its checks whole, then each column's value as
      read and the stored one under a value that changes it; "Alert checked" and Fix row act from
      there, and Previous and Next go through the rows the table shows, its filter kept. The
      arrows of the keyboard only move the selection, and the panel keeps Fix row and the tick for
      the row selected. Step 104 opens in full the rows of the other tables that cut their text
      and whose rows opened nothing (EODH's loads, USER's download log, DL's preview, an anomaly's
      clicks, APE, a bond's payment incidents, the balance's ledger): each column's header and
      cell, Previous and Next.
120.  **Log out asks first** (taken in step 105, the user's request of 18 December): "Log out" in
      the user menu opens "Log out?", which says the session ends in every tab of the browser, its
      focus on Cancel so that Enter never logs out by mistake. The warning before the automatic
      logout keeps its own "Log out", already the answer to a question, and the automatic logout
      asks nothing.
121.  **The order of the uploads** (taken in step 106, the client's message of 18 December, "some
      data must be loaded first […] the template and rules please"): IMP's templates come in five
      steps, the files the others wait for first (Session calendar, Securities, Bond list, ETF
      profiles; then the Index list and Index constituents; then the prices), each file with what
      it waits for, as CMarket.Api checks its rows, and the rules of the first three steps' files
      (their columns, the values a cell takes); the market and macro files, which name no listed
      security, at any time. The same list on IMP, from a link on its first line and from the
      session coverage, and on DATA; the upload form says what the chosen file waits for, and an
      unknown security, ETF or index names the file that lists it. The order is the web's: the
      API keeps checking each row, whatever the order.
122.  **An example set of the uploads, and "Upload after" as links** (taken in step 107, the user's
      request of 18 December): besides each file's template, a file of an example set, fictitious
      companies (codes EX-…) and illustrative figures, each file naming only what the files before
      it list, dated by the session of the day, so that a site without the demo takes the whole set
      in the order of the uploads; one file as CSV or Excel, or all as a zip numbered in that order.
      The templates keep their one line. In the guide, each file named by "Upload after" is a link
      to its place, its name then in bold and focused.
123.  **Each column explained on hover** (taken in step 108, the user's request of 18 December): in
      IMP's guide, each column of each file shows its meaning, values, units and formats when the
      pointer is over it or the focus on it, a file's own wording before the one the files share.
      A hover card in a modal dialog goes into it, and Escape closes the card alone.
124.  **The Admin's backups of the data** (taken in step 109, the user's request of 19 December): on
      ADMCFG, beside the database's own backups that the operators keep (spec section 7). The
      data is in 13 parts by its tables, most by schema, the stored files a fourteenth; the code's
      lookups, sessions, codes and jobs are in none. A backup copies the parts chosen, in one
      snapshot, into a zip kept on the server, which downloads; its estimate (size and time, by
      part, adding up) comes from the last backup's speed. A restore puts parts back in one
      transaction, after a backup of what they hold unless the Admin unticks it: a part's tables
      get the backup's rows, the audit logs only get back what they lack, the invoices' counter
      never goes back, the files missing are written back; a link the restore would break undoes
      it and names the parts to add. The settings of every schema make one part; the Admin who
      restores the accounts must stay an active Admin. A backup restores on the database engine
      it was made on, and SQL Server's message bodies only on the database that encrypted them.
125.  **The latest session stored, an index history, Excel's figures** (taken in step 110, the
      client's load of the pre-production site, 19 December): a security's quote and an index's
      level follow the latest session stored, whatever the order of the files: the first one, or
      one left on an older session, takes it, and a session opens at the latest close stored before
      it however far back. The levels of past sessions come in one "Index history" file, as the
      prices in the price history; the BVMAC indices file stays one session's. An index profile
      reads back from its last close, and counts its first. The Bond list reads ACT/365 as ACT/365F;
      a figure in scientific notation (2E+11) is read with an alert to tick, as Excel may have
      rounded it. A rollback of a Securities file still keeps a sector it added: the company it
      created holds it, and its share is taken off the lists, not deleted (step 101).
126.  **The backups downloaded, not kept** (taken in step 111, the user's request of 19 December):
      a backup downloads to the Admin's computer as soon as it is made, and the server deletes its
      copy once the browser holds it whole; a file nobody downloads goes a day after, an uploaded
      one once restored or a day after, the backup made before a restore that changed nothing at
      once. The records stay, for the list and the estimates. A restore starts from a file chosen
      on the computer. The server keeps no backup: the copies are the Admin's to keep.

<!-- Decision 127 is step 112's, IMP's wording, written with that step. -->

128.  **A sign-up verified by a link, an Admin's account by a temporary password** (taken in step
      113, the user's request of 20 December): a sign-up's address is verified by a link e-mailed
      to it, valid a day, a new one after a minute; the login waits for it, telling a right
      password only, and a code received by a password reset verifies the address too. The link
      verifies only, and opens no session: the user logs in afterwards with the password and the
      code. An account the Admin opens receives a temporary password by e-mail at once, sent from
      the request so that no job keeps it (a job sends a new one when that e-mail fails); its
      address needs no link. At the first login, after the code, the user chooses a password of
      their own before anything else, and the API answers nothing else until then but the market's
      hub. Where no e-mail leaves the server (the demo site), the answers carry the link and the
      password, which the pages show. The accounts made before are verified.

129.  **The pre-production without the demo** (taken in step 114 on `pre-product`, the user's
      request of 20 December): nothing of the demo shows or works on the pre-production. ADMCFG's
      "Demo data" and `/admin/demo-data` are removed from the branch; without a Payment Hub the API
      simulates no payment (`PaymentHub:Simulate`, on only in development and the tests), so the
      card is not offered there and no top-up is simulated; CFG shows the balance only where the
      settings offer it; the wording no longer names the demo or the prototype. The demo's data,
      the development tools and the market's simulator stay in the code, off in the
      pre-production's settings: the tests and the development run on them.
