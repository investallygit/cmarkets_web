# Step 82 · The payment information and a reference for each payment (M): done

Step 82 of the [roadmap](../../ROADMAP.md#order), after step 81, on `main` (the user: `main`
first, the pre-production site later); CMarket.Api's phase 61 and ADR-088. The user asks (9
December), outside the spec:

> The Admin can enter the payment information (make a section for it). The users pay with the
> payment information the Admin entered. The payment's content is random, to tell the payments
> apart.

Asked what the information holds, the user chose the mobile money numbers and a bank account,
shown for mobile money and for the bank transfer and printed on the invoice; and, on the demo site,
the same instructions with a line saying no money is sent, the payment still confirmed by itself
(decisions 83 to 85).

## Built

- **ADMCFG's "Payment information"** (decision 83), a panel below the others
  (`widgets/platform-settings-panels`' `PaymentInformationPanel`, `features/edit-platform-settings`'
  `PaymentInformationForm` and `lib/paymentInformation.ts`): CMarkets' mobile money numbers (the
  operator, the number with its country code, the account's name; five at most, each once) and
  its bank account (the bank, the holder, the IBAN or account number, the BIC if any). Until an
  account is entered, the panel says which account of the settings the invoices show. Checked as
  it is typed, saved together (`PUT /payments/information`), each change in AUDT ("Bank account
  saved", the numbers as the app's); the footer gives the account's last change.
- **A reference for each payment** (decision 84): `CM` and six characters drawn at random, given
  by CMarket.Api to each mobile money payment and each invoice due by transfer. CFG's checkout
  and PUB's purchase show it in the transfer's instructions (`TransferInstructions`), with a copy
  button and what it is for: "Write it in the transfer's message". The invoice due by transfer
  (`PlanCheckout`'s `TransferInvoice`) gives the bank, the holder, the IBAN, the BIC and the
  reference; the e-mail and the invoice's PDF too. A transfer whose SMS holds a reference pays that
  payment, whatever number it comes from; without one, the number and the amount pair them as
  before.
- **The demo site** (decision 85): mobile money shows the transfer it simulates, the numbers the
  Admin entered, the amount and the reference, with "Demo: send no money. This payment confirms by
  itself in a few seconds."; it confirms after 10 seconds
  (`Payments__Development__MobileMoneySeconds` in the workflow of `main`), and can be cancelled
  meanwhile. The invoice by transfer says "Demo: send no money. The plan applies at once; the
  invoice stays due."
- **CMarket.Api** (phase 61): the references (unique, drawn again when taken), `usr.BankAccounts`
  (CMarkets' one account, the settings' until it exists), `GET` and `PUT /payments/information`
  (`payments:manage`, which the Admin holds), the SMS read for a reference first, the Payment
  admin's candidates with the payment it names first, the payments' search by reference.
- **CMarkets Payments**: the Payments tab gives each payment's reference and searches by number or
  by reference; a transfer's payments to choose from give theirs.
- **The flows**: `mobile-money.spec.ts` reads the reference at the checkout and has a relative pay
  from another number, the reference in the transfer's message, the rule confirming it; a second
  flow enters a bank account in ADMCFG, finds it in AUDT, sees a new client's invoice give it with
  its reference, then removes it.

## Checked

- Vitest (655, the payment information's rows and account among them), typecheck, lint, Prettier,
  no file over 700 lines; `openapi-routes.txt` refreshed (`GET` and `PUT /payments/information`).
- Playwright on the API of this step, on a fresh SQLite database: mobile money (2), CFG, the Admin,
  research, SUBS (25 in all), no 5xx. axe on ADMCFG's panel (with the bank account's errors), the
  transfer's instructions with their reference and the invoice due by transfer, in English and in
  French; then on the demo's gateway, the simulated transfer before and after it confirmed itself
  (about 10 seconds) and the simulated invoice, in both languages: nothing found.
- CMarket.Api: Domain 824, Architecture 21, Application 919, Integration 336; on SQL Server the new
  `PaymentInformationMigrationTests` (a reference once, the payments without one as many as they
  are, the account kept by an Admin; and back, the payments kept) with the other 10.
- CMarkets Payments: the unit tests and the debug build.

## Left

- The pre-production site gets this step with the next release there; until then it shows the
  settings' account and no reference.
- A payer who leaves the reference out is paired by the number and the amount, as before, or left
  to the Payment admin.
- Orange Money's SMS give the transfer's message only when the payer wrote one; the reference read
  from the SMS was checked with the flows' SMS, not yet with a real transfer.
