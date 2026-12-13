# Step 88 · Plans and notes paid by card, through the balance (M): done

Step 88 of the [roadmap](../../ROADMAP.md#order), after step 87, on `main`; CMarket.Api's phase 69
and ADR-096. Step 85 brought the card back for the balance's top-ups only: a plan or a note was
paid from the balance, the top-up form opened over the checkout offering the card. On 13 December
2026 the user asked, for the client, that choosing a plan offer the card too (decision 95).

## What changes

- **CFG's checkout and PUB's purchase** offer the card right after the balance, when the server
  offers it (`GET /payments/options`, `card: {minAmount, maxAmount}`). The card says that the
  payment is made on Stripe's secure page and that the plan starts, or the note is the reader's,
  as soon as Stripe confirms. An amount out of the card's limits (500 to 1,000,000 XAF by default)
  says them, and the button stays off.
- **Paying**: "Pay XAF … by card" sends `returnPath` (the page's path) and goes to Stripe's page
  (`checkoutUrl`). No card number is typed on CMarkets.
- **Back from Stripe's page**, on the screen the client left (`?payment=<id>`), the dialog "Card
  payment" (`features/card-payment-return`, mounted by the app shell) asks the payment every two
  seconds: confirming, then the plan active or the note theirs, or why it ended. After 30 seconds
  it says that the payment completes by itself. Back without paying (`&cancelled=1`), it cancels
  the payment first and says that nothing was charged. Closing takes the parameters off the
  address.
- **The server**: the card tops up the balance through the Payment Hub by the amount to pay; the
  hub's credit pays the plan or the note from the balance at once, whether the client comes back
  or not. The ledger shows the card's top-up ("Card ending in 4242") and then the payment. The
  plan renews from the balance, the invoice saying card. When the payment can no longer be paid
  (left, replaced, the note bought already, the balance spent since), the card's money stays in
  the balance.
- **Why a card's payment ended** comes as a code (`cardEnded`): expired, declined, cancelled,
  left, replaced, unavailable, refused, balanceSpent, boughtAlready, failed; said in French and
  English.
- **The demo site** where the API plays the hub: no page, the card simulated and credited a few
  seconds later, the checkout's dialog following the payment to its confirmation. Where the API
  calls the hub (the demo site on Azure, with the hub's test keys), Stripe's test page opens.

## Checked

- Typecheck, lint, Vitest (679 tests, among them the return dialog, the card's limits and ends,
  PUB's dialog sending the reader to Stripe).
- On a copy of CMarket.Api (a fresh database), `e2e/wallet.spec.ts`, with the new flow: a new
  client pays the Analysis plan by card, the plan active, the ledger with the card's top-up and the
  plan, the invoice paid, then the dialog back from Stripe's page.
- CMarket.Api: phase 69's tests and every suite (see its phase file).

## Not changed

- A renewal's invoice due by bank transfer is still paid by transfer, confirmed by the Payment
  admin; a plan bought by card renews from the balance, which the card tops up when short.
- The `pre-product` branch has no Payment Hub (steps 84 to 87): the card waits for it there.
