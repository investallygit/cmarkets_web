# Step 83 · Bank transfer paid as mobile money, no card (M): done

Step 83 of the [roadmap](../../ROADMAP.md#order), after step 82, on `main`; CMarket.Api's phase 63
and ADR-090. The user asks (9 December), outside the spec:

> Remove the card option. The users may choose mobile money or bank transfer (the two work the
> same way).

Asked how long a bank transfer waits, whether the renewals change and whether research is paid by
bank transfer too, the user chose seven days, the renewals unchanged and research too (decisions 86
and 87).

## Built

- **No card** (decision 87): CMarket.Api offers mobile money and bank transfer
  (`GET /payments/options`); CFG's checkout and PUB's purchase show what it offers, mobile money
  first (`CHECKOUT_METHODS`, `PAYMENT_METHODS`).
- **A bank transfer is a payment** (decision 86): CFG's checkout (`PlanCheckout`) and PUB's purchase
  (`PaymentDialog`) follow it as they follow mobile money: "Continue — XAF …", then
  `TransferInstructions` with CMarkets' bank account (the bank, the holder, the IBAN or account
  number with a copy button, the BIC), the amount, the payment's reference and its deadline, seven
  days on, and "Your access opens as soon as our payments team sees the transfer on CMarkets'
  account". "Cancel this payment" and "Close and wait" as for mobile money; the plan or the
  publication opens once a Payment admin confirms the payment in the CMarkets Payments app. The
  checkout's invoice by transfer (`TransferInvoice`) is gone: a renewal's invoice due by transfer
  still shows on CFG's invoices.
- **ADMCFG's Payment information**: its bank account is said to serve the payments by bank transfer
  and the invoices due, no longer the invoices alone ("Until one is entered, the bank transfers
  show the account of the settings").
- **AUDT**: `bank-transfer-confirm` ("Bank transfer confirmed"), on a payment (`payment`, a new
  target) or a renewal's invoice, is an action of the contracts, filed with the bank account saved
  under "Mobile money and bank transfers (CMarkets Payments)".
- **Contracts**: the payment's `transfer.bank` (`TransferDetailsDto`, moved to `research.ts`), the
  options' `bankTransferWindowHours`, `PaymentMethod` with `transfer`. Strings in French and
  English (`bankTransfer` in the `mobileMoney` area file).
- **CMarket.Api** (phase 63): the `bank-transfer` gateway, the payer's e-mail, the expiry after
  seven days, the confirmation by the Payment admin (`POST /mobile-money/payments/{id}/confirm`,
  "Bank transfer confirmed" in AUDT); the app's Payments tab lists the bank transfers and confirms
  them. Phase 64 (ADR-091): the renewals' invoices due by bank transfer are listed and confirmed
  there too (`POST /mobile-money/invoices/{id}/confirm`), CFG's invoice then paid; the phone reads
  CMarkets' numbers with its key alone.

## Checked

- `npm run typecheck`, `npm run lint`, `npm run test:run` (659 tests): `offeredMethods` offers
  mobile money and bank transfer, no card.
- Playwright: `admin.spec.ts` (AUDT among the Admin's screens) with `mobile-money.spec.ts`, 12
  flows on a fresh database.
- Playwright: `mobile-money.spec.ts` (the Orange Money transfer; the Admin's bank account shown to
  a new client paying by bank transfer, no card offered, the payment cancelled) and
  `research.spec.ts` (with `E2E_FRESH_DB=1`, the purchases).
- On CMarket.Api (SQLite) with the app: a client chose a plan by bank transfer, the Payment admin
  confirmed it in the app, and CFG showed the plan and its invoice paid.

## Left

- The pre-production offers mobile money only (its `Payments:Methods`): CMarket.Api's
  pre-product branch needs `Transfer` there.
