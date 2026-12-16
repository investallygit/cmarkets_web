# Step 98 · Non-competitive bids and the Treasury's payment incidents (screens 33, 35) (M): done

Step 98 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 78. Decision 112; it depended on no other step.

## What it built

- **ONC** (screen 33; Instruction 01/CRCT/2021): the Data admin's `AUCTION_NONCOMP` file and its
  template (screen 6): a row an auction of `AUCTION_RESULTS` (its day, state and security), the
  deadline, the cap in millions of XAF (half the amount allotted when left empty, never more),
  the rate (a BTA's) or the price per 100 (an OTA's) it serves at, one of the two, and the amount
  raised once published, within the cap. A row of an auction without a result is an error; a row
  of the same auction replaces the round, which a rollback puts back. The deadline falls on the
  auction's day or within three days (the next working day after a Friday).
- **AUC** shows the ONC badge beside the security of a result whose Treasury opened a round,
  blue while it is open (until the end of its deadline, no amount raised told), grey once
  closed; the auction's detail adds the round: its deadline and whether it is open, its cap, the
  rate or price it serves at, then the amount raised and the total with the auction ("to come"
  until told), and that the SVTs bid on the BEAC's platform, not CMarket.
- **Payment incidents** (Instruction 01/CRCT/2021, art. 10): the Data admin's
  `PAYMENT_INCIDENTS` file and the same entry by hand in CORR, as the calendar's events: a bond
  of the master, the payment (coupon or redemption, in English or French), its due date, the day
  it was paid (empty while unpaid) and the share paid (100% when left empty once paid, 0 while
  unpaid), a note. Late in full, pro rata or unpaid; the days late to the payment, or to today.
  One incident a security, payment and due date: a second entry is refused, the file's row
  replaces it. Each entry, correction and deletion in AUDT.
- **DEBT** (screen 35) gains the payment history, the width of the screen under the four
  panels: the state's incidents, or the zone's with the state's column, the latest due first,
  how each ended (amber when late, red pro rata or unpaid), the day paid and the note; the
  counts by outcome above; a double click opens the security's profile.
- **The bond profile** (screen 20) gains the bond's incidents under DES and CF.
- **CAL** shows an incident on its due date as a redemption event: "coupon paid late", "coupon
  paid pro rata", "redemption unpaid", with the day and the share paid ("Paid on 13/11 · 60%").
- **The demo**: Cameroon's latest 26-week BTA has its round open, at its average rate, half its
  allotment; Gabon's latest 3-year OTA its round closed, at 99.35, its amount raised told. Chad's
  OTA coupon paid in full 19 days late, Congo's paid 60% 12 days late, Equatorial Guinea's still
  unpaid; each marked as an example in its note.

## Checked

- CMarket.Api: see its phase 78. The SQL Server suite was not run (Docker was not running): the
  migration `NonCompetitiveBidsAndPaymentIncidents` was tried on SQLite.
- The web: typecheck, lint, Vitest (718: CAL's words of an incident, the incidents' counts and
  tones, CORR's form); `openapi-routes.txt` refreshed from the API (6 routes).
  `e2e/treasury-incidents.spec.ts`: the ONC badge of Cameroon's BTA and its round, Gabon's
  closed round, DEBT's history of Chad and of the zone, a row opening the bond's incidents; the
  Data admin enters an incident in CORR, which DEBT shows, then deletes it. axe finds nothing on
  AUC's round (its row selected), DEBT's history (a row selected), the bond profile's incidents,
  CORR's panel and its dialog with errors, in English and French.
- The whole Playwright suite on a fresh database of the API's copy: 223 of 241 at once; the 11
  specs of the 18 others (the `@fresh-db` flows and those whose counts the flows before them
  change) each run again on a fresh database, all pass.
