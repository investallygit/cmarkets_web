# Step 86 · CMarkets' own mobile money moved to the Payment Hub (M): done

Step 86 of the [roadmap](../../ROADMAP.md#order), after step 85, on `main`; CMarket.Api's phase 67
and ADR-094. Steps 84 and 85 gave each client a balance topped up through the Payment Hub, beside
the mobile money and bank transfer of steps 81 to 83. This step ends CMarkets' own mobile money
once the hub is deployed (decision 93). The move is one setting of CMarket.Api,
`Payments__MobileMoneyGateway=Hub`, set with the hub's deployment; until then CMarkets takes mobile
money as before.

## The move

When the setting is on:

- **Paying**: CFG's checkout and PUB's purchase offer the balance alone. The client tops it up by
  mobile money to the numbers the hub lists, or by card on Stripe's page.
- **CMarkets Payments**: its phones' SMS are refused. `POST /mobile-money/sms` and
  `GET /mobile-money/sms/numbers` answer 410 with the code `movedToHub`. The app shows the
  detail and does not send the SMS again, since it never retries a 4xx other than 408 and 429.
  The phone then pairs with the hub's SMS app.
- **The payments waiting for a mobile money transfer** are cancelled, but only once no transfer
  waits for the Payment admin, who may still confirm one against them. A job does it every 10
  minutes. Each payer gets an e-mail in their language: nothing was charged, and a transfer sent
  for the payment with its reference is credited to their balance (the hub finds the payer by a
  payment's reference, decision 91).
- **The plans renewed by mobile money** renew from the balance. The same job moves them, and each
  payer gets an e-mail with the amount of the next renewal and its date. A renewal that already
  failed is tried again each day until its last day. A plan the job has not reached yet renews
  from the balance anyway.
- **Left with the Payment admin**:
  - the payments by bank transfer still waiting (seven days for the money to reach CMarkets'
    account);
  - the renewals' invoices due by bank transfer;
  - the plans renewed by bank transfer (the Admin's arrangements with companies).

  They stay until the client says whether a bank transfer tops up the balance
  ([open question](../open-questions.md#the-payment-hub)). The Payment admin keeps CMarkets
  Payments for them. The client answered on 11 December that the bank transfer stays as it is:
  [step 87](step-87-bank-transfer-kept.md) offers it beside the balance after the move too.

- **On screen**: a payment the move cancelled says so and offers no second try. The methods are
  read again at once, the balance alone.

## The switch, in order

With the hub's deployment, as CMarket.Api's runbook and the hub's `docs/deployment.md` say:

1. Deploy the hub. Add CMarkets as a live platform, its base URL
   `https://<api>/api/payment-hub/v1`. Enter in the hub's dashboard its numbers and its rule,
   CMarkets Payments' active rule. Set `PaymentHub__BaseUrl`, `ApiKey` and `SigningSecret` on
   CMarket.Api.
2. Pair the phone of each number with the hub's SMS app. CMarkets Payments stops forwarding on it.
3. The Payment admin decides in CMarkets Payments the transfers still waiting.
4. Set `Payments__MobileMoneyGateway=Hub` on CMarket.Api. Within 10 minutes the job cancels the
   payments and moves the renewals, and its log says how many.

## Built

Built and checked on 10 December 2026, with CMarket.Api's phase 67 (ADR-094).

- **CMarket.Api**: the gateway `Hub` (`Payments:MobileMoneyGateway`), under which the methods
  offered are the balance first, never mobile money or a bank transfer. The 410 of the two SMS
  routes. `MoveToPaymentHubCommand`, the job `payment-hub-move` every 10 minutes, which does
  nothing before the setting. `Subscription.MoveToBalance`. The renewal from the balance of a
  plan still by mobile money. The failure "moved" (`ended: "moved"` on the payment's transfer).
  Its two e-mails, in English and French, and the French of the 410.
- **This site**: the payment's `ended` is `moved` too, with its sentence in both languages. The
  purchase's dialog of a payment the move cancelled has Close alone. Both the dialog and the
  checkout read the methods again at once (`useOptionsAfterMove`).

## Checked

- CMarket.Api's tests: the balance alone at the checkout, the 410 even with a registered key,
  the plans moved once with their e-mail, a renewal from the balance before the move reached it,
  the payment held while a transfer waits then cancelled with its e-mail, the bank transfer left
  to the Payment admin, a renewal waiting for its transfer cancelled and tried again from the
  balance, nothing moved before the setting.
- Vitest: the end `moved`; the dialog of a cancelled payment (its sentence, no second try, Close,
  the methods read again).
- The whole of both: CMarket.Api's 2,227 tests, 2,171 passed and 56 skipped (the SQL Server suite
  without its variable); this site's typecheck, lint and Prettier, and Vitest's 670 tests.
- Playwright, before the setting (a copy of CMarket.Api, SQLite, `Development`): PUB's flows on
  a fresh database (`research.spec.ts`, 9), then the wallet's (4) and mobile money's (2), all
  passed.
- **On a copy of CMarket.Api and this site** (SQLite, the demo data):
  - Before the setting: P. Owona bought a note by mobile money, which waited for its transfer.
    CMarkets Payments' phone sent an SMS from a number no payment waited for.
  - The API restarted with the setting. The phone's SMS and numbers answered 410, and the options
    offered the balance alone.
  - The job's first run held the payment while two transfers waited for the Payment admin. It
    moved the 64 plans the demo renews by mobile money and sent 27 e-mails, in French and English,
    to the payers whose plans renew by themselves.
  - Once the Payment admin had rejected the two transfers, the next run cancelled the payment and
    e-mailed P. Owona. The dialog left open on the payment said so, offered Close alone, and the
    purchase offered the balance alone without a reload.
  - axe found nothing on the dialog or the purchase.

## Fixed

- The first run on the copy showed two faults. The dialog of a payment the move cancelled offered
  "Try again" by mobile money, which the server now refuses. The purchase also kept offering
  mobile money and bank transfer until it read the methods again, five minutes later. The dialog
  now offers Close alone, and the methods are read again at once.

## Later

- Once CMarkets has moved and nothing waits for the Payment admin:
  - remove the `/mobile-money` routes, the Payment admin's account type and permission, and
    CMarkets Payments;
  - remove ADMCFG's mobile money numbers, used then only where the API plays the hub.
- The demo site still simulates mobile money and bank transfer beside the balance. To show the
  balance alone there, set the same setting in its workflow. Its demo plans renewed by mobile
  money would then renew from empty balances and end after their seven days of tries.

## Waiting for

- The hub's deployment: the client deploys it itself (its answer of 11 December).
- The client's answer on the bank transfer: it stays as it is (11 December,
  [step 87](step-87-bank-transfer-kept.md)), and so does the Payment admin; step 87's "Later"
  replaces this step's.
