# Step 87 · The bank transfer kept once CMarkets moves to the Payment Hub (S): done

Step 87 of the [roadmap](../../ROADMAP.md#order), after step 86, on `main`; CMarket.Api's phase 68
and ADR-095. Step 86 offered the balance alone once CMarkets' mobile money moved to the Payment
Hub. The bank transfer waited for the client to say whether it tops up the balance. On 11 December
2026 the client answered that the bank transfer stays as it is (decision 94).

## The client's answers of 11 December

The client answered the questions of 10 December on the Payment Hub
([open questions](../open-questions.md#the-payment-hub)) through the user:

- **Hosting**: the client deploys the hub, its dashboard and the SMS app itself, by the hub's
  `docs/deployment.md`. The move of step 86 follows in its order.
- **Stripe**: the client sends its keys later. Until then the card is tried with the hub's own
  simulator only (step 85).
- **The bank transfer**: it stays as step 83 built it. It pays a plan or a note and is confirmed by
  the Payment admin; it does not top up the balance.
- **Investally**: the client adds the contract's routes to its back end later. Investally and
  Citea come after CMarkets.

The automatic levels, finding the client, the balance's refunds and the dashboard's users have no
answer yet. The choices made meanwhile stand: one rule per platform, the client's reference then
the verified numbers (decision 91), a balance per user that is never refunded.

## What changes

Under `Payments__MobileMoneyGateway=Hub`:

- **Paying**: CFG's checkout and PUB's purchase offer the balance first, then the bank transfer in
  the order `Payments:Methods` lists, but never mobile money, which now tops up the balance
  through the hub. A bank transfer shows CMarkets' account, the amount, the payment's reference
  and its deadline seven days on, as in step 83.
- **The Payment admin** confirms in CMarkets Payments, as before the move:
  - the payments by bank transfer;
  - the renewals' invoices due;
  - the plans renewed by transfer.

  CMarkets Payments only stops forwarding SMS, since its phones now forward them with the hub's
  SMS app.

- **The move's job** leaves the bank transfers alone, as in step 86. A payment by bank transfer
  made after the move waits for the Payment admin.
- **The words**: a payment the move cancelled says that mobile money now goes through the
  balance, and so do its e-mail and its reason. They no longer say that CMarkets takes every
  payment from the balance.

## Built

Built and checked on 11 December 2026, with CMarket.Api's phase 68 (ADR-095).

- **CMarket.Api**: under `Hub`, `PaymentOptions.OfferedMethods` drops mobile money alone. The
  reason `Moved` and the two e-mails of the move now name mobile money. The test of the methods
  under `Hub` also pays a plan by bank transfer: the move's job leaves it waiting, then the Payment
  admin confirms it and the plan renews by transfer.
- **This site**: the sentence of a payment the move cancelled, in English and French. Its test
  reads the balance and the bank transfer again after the move.

## Checked

- CMarket.Api's tests under `Hub`:
  - the balance and the bank transfer are offered, and mobile money is refused;
  - a plan paid by bank transfer is left waiting by the move's job, then confirmed by the Payment
    admin, and it renews by transfer;
  - the e-mail of a payment the move cancelled opens with the new sentence.
- The whole of both: CMarket.Api's 2,227 tests, 2,171 passed and 56 skipped (the SQL Server suite
  without its variable). This site's typecheck, lint and Prettier passed, and so did Vitest's 670
  tests.
- Playwright on a copy of CMarket.Api with the setting (SQLite, a fresh database, the demo data):
  the bank transfer's flow (`mobile-money.spec.ts`: the Admin's bank account, then a new client's
  bank transfer) and the wallet's four flows all passed.
- In the browser, on the same copy:
  - `GET /payments/options` answered the balance and the transfer, not simulated.
  - P. Owona's purchase offered Balance and Bank transfer, no mobile money. A note bought by bank
    transfer showed CMarkets' account, the amount and the payment's reference.
  - The Payment admin's route listed that payment, pending, and confirmed it. The open page then
    said "Payment confirmed" and showed the full note.
  - A new Portfolio manager's checkout offered Balance and Bank transfer. In French the checkout
    and the purchase offered "Solde" and "Virement".
  - Within 10 minutes the move's job moved the demo's 64 plans renewed by mobile money to the
    balance, with no error in the API's log.
  - axe found nothing on the 9 screens: the purchase, its bank transfer before and after, the note
    bought, the checkout and its bank transfer, in English and French, wide and narrow.

## Fixed

- The stars that rate a bought note were 20 pixels wide and side by side, under WCAG 2.2's 24 px
  minimum. axe's `target-size` found them on the note bought by bank transfer. Each star is now
  24 by 24 pixels.

## Later

- Once CMarkets has moved and no mobile money transfer waits for the Payment admin:
  - remove the mobile money routes under `/mobile-money` (the SMS, the transfers, the rules, the
    numbers, the phones), and CMarkets Payments' forwarding and Transfers tab;
  - remove ADMCFG's mobile money numbers, used then only where the API plays the hub;
  - keep the Payment admin, the bank transfers' routes (`/mobile-money/payments`,
    `/mobile-money/invoices`) and CMarkets Payments for the bank transfers.
- The demo site still simulates mobile money and the bank transfer beside the balance. With the
  same setting in its workflow it would offer the balance and the bank transfer.

## Waiting for

- The client's deployment of the hub, then the switch of step 86, in its order.
- Stripe's keys, for the card in Stripe's test mode, then live.
