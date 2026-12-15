# Step 94 · RFQ QTE: the SVTs' quotes (screen 45) (L): done

Step 94 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 74. Decisions 104 to 106; it needed steps 91 and 92.

## What it built

- **The tab** (screen 45): RFQ QTE, "SVT quotes", a tab of the RFQ between RFQ ORG and
  Agreements, for every reader of the RFQ. Four panels, as the mockup lays them out:
  - the counters: lines quoted out of the live lines, firm and indicative quotes, the
    contributing SVTs (the brokerage firms among them), the firm quotes' average spread (bp for a
    BTA, price cents for an OTA) beside the BEAC's reference spread, the face dealt on quotes
    today;
  - the quotes, by security then best price, with the filters (type, country, SVT, quote type
    and the "Firm only" button): security, maturity, CIU, SVT, type, bid and size, offer and size,
    spread, update time. The last column says what the row leads to: "Deal" on a firm quote the
    reader may deal on, "RFQ" on an indicative one;
  - the deal on the firm quote picked (decision 105): side, face amount (the lot and the size
    left checked as it is typed), number of securities, value date (T+2 by default), account and
    end client, settlement SVT; the clean price, accrued interest, dirty price, rate or yield and
    settlement amount at the posted price. "Deal at posted price" opens window ②, whose own
    button deals; an indicative quote's panel offers instead the request on its line (screen 22,
    prefilled);
  - the depth of the line picked: every live quote with the yield of its bid and offer at T+2,
    CMarket's fair value (decision 106) and the line's last three agreements, without their
    parties, from a request or a firm quote.
- **My quotes** (decision 104): a trader of an organisation licensed as SVT, Trader or Manager
  without a desk role, sees "My quotes" in the title bar: its SVT's quotes, live or of the day;
  "Post a quote" on a line of the States that licensed the SVT (a BTA in rate, an OTA in clean
  price, firm with both sizes in lots or indicative without), "Amend" (the sizes posted again in
  full), "Withdraw", and "Bulk update by file" (a CSV or Excel template, a line a row, all rows or
  none, the errors listed by row). A quote is valid until the end of the session, 16:00 Douala at
  the latest, or an earlier half hour; one live quote per SVT and line.
- **The deal** (`POST /quotes/{id}/hit`): the agreement is made at the posted price, its origin
  "firm quote", awaiting the dealer's settlement SVT alone (one approval, on the dealer's leg);
  the quote's size falls by the deal, the quote filled when nothing is left. The checks: lots,
  the size left (409 "Size no longer available" saying what is left, the second of two traders
  dealing at once served in its turn), the value date before maturity, a confirmed SVT, its daily
  limit with the dealer and the Middle Office's limits (step 92), which now count the deals on
  quotes too. An organisation's traders do not deal on its own quotes.
- **Everywhere else**: RFQ AGR's detail names the firm quote a deal came from ("QTE-… of Bank E,
  dealt at the posted price") in place of the request; the ticket and the e-mails say "firm
  quote" and that the dealer's SVT approved; the BEAC report's origin column says "Firm quote";
  quotes are live on `/hubs/rfq` (`QuotePosted`, `QuoteUpdated`, `QuoteWithdrawn`, `QuoteHit`).
- **The demo**: three traders of licensed SVTs, R. Tsimi (Bank D), J. Ondzie (Bank E) and
  P. Bitang (Bank F, a brokerage firm), and their quotes around the CEMAC curve, posted again at
  start-up whenever none is live. Bank E leaves Cameroon's lines unquoted, for the flows.
- **Fixed on the way**:
  - a dialog opened from another (the quote's form from "My quotes") closed both when it closed:
    its close event passed up React's tree to the first. `shared/ui/Dialog` now closes on its
    own events only; a test keeps it.
  - a quote such as 4.69 showed as "4.690": floating point made 4.69 × 100 a fraction.
    `quoteDecimals` reads the decimals from the number's text.

## Checked

- CMarket.Api: Domain 864, architecture 21, Application 993 and API integration 355 tests pass;
  new tests for the quote's rules (lots, crossed prices, validity, sizes, fill), the deal's
  agreement, who quotes and on which lines, the daily limit, the file, the expiry job, and two
  traders dealing at the same moment over HTTP, the first served and the second answered 409.
  The SQL Server suite was not run (Docker was not running).
- The web: typecheck, lint, Vitest 701; `e2e/rfq-quotes.spec.ts` (J. Ondzie posts a firm quote
  from "My quotes", T. Bekale deals on it through window ②, the size falls, A. Tchakounté's deal
  beyond what is left is refused by the form, then by the server for a screen that had not caught
  up; the agreement waits for T. Bekale's SVT) on a fresh database. axe finds nothing on the tab,
  the deal form with its errors, window ②, "My quotes", the quote's form and the file's dialog, in
  English and in French. axe found the rows' Deal and RFQ buttons under 24 px (a row is 22 px
  high): the row is now the target, by a click or the arrow keys, its last column saying where it
  leads.
- The whole Playwright suite on a fresh database: 198 of 202 the first time. RFQ's tabs now list
  RFQ QTE and USER counts 351 Traders (the three quoters), both fixed and passing again. The run
  crossed midnight in Douala, so NEWS's "Tomorrow 08:00" became "Today" (passing on a database
  seeded after midnight). The CEO's flow fails before 00:50 in Douala: the demo publishes
  C. Abena's sale 50 minutes before start-up, the day before at that hour, so the organisation's
  requests of today are empty. This was there before this step.

## Left to later steps

- Each SVT's weighted average spread against the reference, and the Admin's reference spreads
  (25 bp and 50 cents until then): screen 47, step 97. The back offices' confirmations of a deal:
  step 95.
