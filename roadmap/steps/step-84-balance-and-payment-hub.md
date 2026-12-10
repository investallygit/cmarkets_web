# Step 84 · The balance, topped up through the Payment Hub (L): done

Step 84 of the [roadmap](../../ROADMAP.md#order), after step 83, on `main`; CMarket.Api's phase 65
and ADR-092. The client's messages of 10 December, outside the spec, replace the design of steps
81 to 83:

> It's better to use the app only to push the message to a back end and the web to manage
> everything. That way we can have multiples Numbers, phone all managed by a team using the web.

> I suggest for all the app citea, Investally, cmarkets, clients just charges his accounts in the
> app, and uses the money on its to cover for the whatever he needs to pay (subscription, adding
> money etc...)

> Each app must have an api the back can call to add the money. Each app must have an api to check
> is the user receiving number exists in the corresponding app.

Card payments go through Stripe, as on Investally, for every app: "Basically all using the same
hub for payment". The phones run one app: "Only the phone number will change". The hub lives in
repositories of its own, which the client created (decisions 88 to 91).

## The Payment Hub

Three repositories, CMarkets its first platform, Investally and Citea after it:

| Repository                                                                        | What it is                                                      |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [payment_back_end_api](https://github.com/investallygit/payment_back_end_api)     | The hub's API (.NET 10): SMS read, payers found, rules, credits |
| [payment_web_dashboard](https://github.com/investallygit/payment_web_dashboard)   | The payments team's dashboard, a tab per platform               |
| [sms_payment_mobile_app](https://github.com/investallygit/sms_payment_mobile_app) | The phones' app: it forwards the operators' SMS, nothing else   |

Its phases are in the API's `docs/roadmap.md`. Phases 0 to 4 are built (10 December 2026): the
contract between the hub and the platforms (`docs/contract`: what each platform serves, what the
hub serves, the signature and its example, the flows, the errors and the retries), the hub's core,
the SMS app, the team's dashboard and this step, the hub's phase 4, CMarkets' side.

## Built

Built and checked on 10 December 2026, with CMarket.Api's phase 65 (ADR-092).

- **The balance** (decision 89): an account per client in XAF, opened on the first read with its
  reference, and its ledger (top-ups and payments, each with the balance after it); `balance` is a
  payment method, offered first (`Payments:Methods`).
- **The contract's routes** (decision 90), under `/api/payment-hub/v1` (the base URL entered in the
  hub's dashboard is `https://<api>/api/payment-hub/v1`): `payers/resolve`, `credits` (once per
  `hubTransactionId`), `events`, `health`; each request's signature checked against the contract's
  example, each problem with the contract's `code`.
- **Finding the client** (decision 91): by the reference written in the transfer's message, the
  balance's or a payment's of steps 81 to 83, then by the numbers verified as the client's. A number
  becomes verified when a transfer naming the client's reference came from it, or when the payments
  team links it; the client sees them in CFG and may remove one.
- **CFG's "Balance" panel** (`widgets/wallet-panel`): the balance, the reference, "Top up", the
  transfers the payments team checks or rejected (with its reason), the ledger a page at a time,
  the numbers that identify the client. It updates by itself once the hub credits it
  (`WalletChanged`, `entities/wallet`).
- **Topping up** (`features/top-up-wallet`, opened from CFG or from a payment the balance does not
  cover, over its dialog): CMarkets' numbers as the hub lists them (kept five minutes), the
  reference, each with a copy button. On the demo site, where the API plays the hub, the client
  simulates a transfer, credited after 10 seconds.
- **Paying from the balance**: CFG's checkout and PUB's purchase pay at once, the plan or the note
  with its paid invoice; short of it, they say how much is missing and open the top-up form. A
  plan paid from the balance renews from it; a balance short of it fails the renewal, tried again
  each day for seven days, the client e-mailed once to top up, and a top-up tries it again at once.
- **E-mails**: a top-up credited, a transfer being checked, a transfer rejected with its reason.
- Texts in French and English; SUBS names the balance as a method.

## Checked

- Vitest: the shortfall, the operators, a ledger line's words in French; the routes against the
  API's OpenAPI (`openapi-routes.txt` refreshed).
- Playwright (`e2e/wallet.spec.ts`): a new client tops up through the hub played by the flow
  (`e2e/paymentHub.ts`: `resolve` by the reference, then `credits`, both signed), the balance and
  the verified number show by themselves, the Analysis plan is paid from the balance, its invoice
  paid; a balance short of a plan says what it lacks, the demo's simulated transfer covers it; a
  note of the library bought from the balance. The flows of CFG, PUB, SUBS and mobile money again.
- axe found nothing on CFG's balance, the top-up form (over the checkout too), the checkout and the
  purchase from the balance, the removal of a number, in English and French, wide and narrow.
- On the real hub (payment_back_end_api in development): CMarkets as a test platform, "Test the
  connection" ok, CMarkets' number read from the hub, four Orange Money SMS: credited by the rule
  by the reference, then by the verified number alone; above the level shown as being checked,
  then approved and credited; above the level then rejected, the reason shown; about 5 seconds each.

## Fixed

- `e2e/research.spec.ts` chooses mobile money before buying: the balance is the first method now.
- `e2e/settings.spec.ts`, a trial's checkout: a bank transfer is a payment since step 83, no longer
  an invoice ("Get the invoice" was gone); the flow signs up a new address each run.

## Later

Cards, with the hub's phase 5 (Stripe): `POST /v1/card-top-ups`, the card in the top-up form and
the return from Stripe's page; decision 87 (no card) stands until then. Built in
[step 85](step-85-card-top-ups.md). A number verified by a code sent to it, and the nightly
reconciliation with the hub's transactions.

Step 86, with the hub's phase 6: CMarkets moves from its own mobile money to the hub. Its numbers
and its rule go to the hub, the phone to the new app, CMarket.Api refuses `POST /mobile-money/sms`,
the payments waiting are cancelled with an e-mail, the renewals by mobile money or transfer move
to the balance; then the `/mobile-money` routes, the Payment admin and CMarkets Payments go.

## Waiting for

The client's answers to the [open questions](../open-questions.md#the-payment-hub) (Stripe's
account and currency, the bank transfer, the automatic levels, the balance's refunds, one balance
per user or per company, the hosting); built meanwhile on the plan's choices, an organisation's
plan renewing from the balance of its first administrator.
