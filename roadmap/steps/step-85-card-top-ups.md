# Step 85 · The balance topped up by card, through the Payment Hub (M): done

Step 85 of the [roadmap](../../ROADMAP.md#order), after step 84, on `main`; CMarket.Api's phase 66
and ADR-093; the Payment Hub's phase 5. The client's messages of 10 December (step 84): each client
tops up their balance in the app and pays from it, the card going through Stripe "as on
Investally", for every app (decision 89 brings the card back as a way to top up; decision 92).

## Built

Built and checked on 10 December 2026, with CMarket.Api's phase 66 (ADR-093) and the hub's phase
5, against the hub's own Stripe simulator: Stripe's test mode waits for the client's keys.

- **How to top up** (`features/top-up-wallet`): the top-up form, from CFG or over a payment the
  balance does not cover, asks "How to top up", mobile money or card, when the server offers the
  card (`GET /wallet`'s `card`, with its least and most); mobile money's steps are step 84's.
- **The card** (`CardTopUpForm`, decision 92): an amount within the limits (500 to 1,000,000 XAF),
  said before paying; "Pay by card" opens a top-up through the hub (`POST /wallet/card-top-ups`
  with the page the client is on) and sends the client to Stripe's page. No card number is typed
  on CMarkets. On the demo site, where the API plays the hub, no card is charged: "Simulate the
  card payment", credited a few seconds later by Stripe's test card.
- **Back from Stripe's page** (`CardTopUpReturn`, mounted with the top-up form): the address
  carries `?topUp=<id>`, and `&cancelled=1` from the page's way back. A dialog says how it went,
  asking every two seconds and at once when the hub credits the balance (`WalletChanged`):
  confirming, accepted and being credited, then "Your balance was topped up with XAF 25,000."; a
  payment that did not go through, and why (the card declined, Stripe's page closed before the
  payment, cancelled); "You left the card payment: nothing was charged."; a top-up not known.
  After 30 seconds it says that the balance updates by itself once Stripe confirms. Closing it
  takes the top-up out of the address.
- **CFG's "Balance" panel**: a card's top-up in the ledger as "Card ending in 4242"; one that ended
  unpaid among the notices, with its reason.
- Texts in French and English.

## Checked

- Vitest: a top-up's id and when a card top-up is settled; the form (an amount within the limits,
  the client sent to Stripe and back to the same page); the return (confirming until credited, the
  address cleaned on closing; why a payment did not go through; nothing charged when the client
  left; an id that is not one never asked); the routes against the API's OpenAPI
  (`openapi-routes.txt` refreshed). 668 tests.
- Playwright (`e2e/wallet.spec.ts`, on the demo site): a client chooses the card, an amount below
  the least is refused, 25,000 simulated and credited by card 4242 in the ledger; back on CFG with
  the top-up's id, "Your balance was topped up with XAF 25,000.", the address cleaned on closing;
  with `&cancelled=1`, nothing charged. The wallet's flows of step 84 again.
- On the real hub (payment_back_end_api in development, its simulator playing Stripe): CMarkets'
  cards turned on in the hub's dashboard; a card paid on Stripe's page, credited about 5 seconds
  after the return ("Card ending in 4242"); a card declined, then the page left to expire (nothing
  charged, the card declined said); the way back from the page (nothing charged). The hub's
  history: received, approved by the card, credited.
- axe found nothing on the form, the return's states and the panel's notice, in English and
  French, wide and narrow; nor on the hub's pages of the same flow.

## Fixed

- `e2e/wallet.spec.ts`, a note bought from the balance: the confirmation shows in the dialog and in
  the toast at once, for a moment; the flow reads the toast's, in the page, not the dialog's.

## Later

- Stripe's test mode with the client's keys, then live mode with the hub's deployment: Stripe's own
  page, XAF and the statement's line tried on Stripe itself.
- Step 86, with the hub's phase 6: CMarkets moves from its own mobile money to the hub, as step 84
  says ([Later](step-84-balance-and-payment-hub.md#later)).

## Waiting for

The client's answers to the [open questions](../open-questions.md#the-payment-hub): Stripe's
account and keys, the currency, a top-up credited in full or after the card's fees (in full
meanwhile).
