# Step 81 · Mobile money paid by transfer: CMarkets Payments and the Payment admin (L): done

Step 81 of the [roadmap](../../ROADMAP.md#order), after step 80, built on the `pre-product`
branch of both repositories and brought to `main` on 9 December, where the work goes on from now
(the user: focus on `main` first); CMarket.Api's phase 60 and ADR-087. The user asks (8
December), outside the spec:

> Make an app that handles the payments, like investally_admin (which reads the SMS), and an API
> that verifies the payments of the website's plans. When a new payment comes in, the app sends
> it to the back end, and the payments team (Payment admin) manages those payments.

Asked how, the user chose: the Payment admin manages the payments in the app only; a transfer is
confirmed by a rule (a threshold and a total over a window, as Investally's), the rest waits for
the Payment admin; Orange Money first, other SMS formats entered in the app; and, of the methods,
"for now only this one" (decisions 79 to 82).

## Built

- **Mobile money is a transfer** (decision 79). After "Continue", CFG's checkout and PUB's
  purchase dialog give CMarkets' numbers (`entities/subscription`'s `TransferInstructions`), the
  amount, the number to send from and the deadline, 23 hours later; the payment is followed until
  it is confirmed, with the dialog closed or not, and "Cancel this payment" gives it up. An
  expired, cancelled or replaced payment says so. The methods are those CMarket.Api offers
  (`GET /payments/options`): mobile money only on the pre-production site, card, mobile money and
  transfer locally; without a number of CMarkets', mobile money says it opens later. The demo site
  of `main` keeps mobile money confirmed by itself, as the prototype did (decision 79): anyone may
  use its demo logins, so it takes no real transfer (`Payments__MobileMoneyGateway` in its
  workflow). A number is
  shown as `+237 6 99 00 00 00` (`formatMobileMoneyNumber`).
- **CMarket.Api** (phase 60): the transfers a phone posts (`POST /mobile-money/sms`, the phone's
  key), paired with the payment waiting for their number and amount, confirmed by the active rule
  or left to a Payment admin with a reason (decisions 80 and 81); a transfer sent before the
  checkout pays it; the instructions by e-mail; the payments without a transfer fail after 23
  hours; the routes of the Payment admin's app (the transfers, the payments, the rules, CMarkets'
  numbers, the phones). The demo: CMarkets' number +237 6 99 00 00 00, the standard rule
  (1,000,000 francs a transfer, 5,000,000 a day), a phone, a transfer waiting and one rejected.
- **The Payment admin** (decision 82): the type in the contracts, the badges and USER's eleventh
  counter, a type "+ Create account" creates; its home is CFG. ADMCFG's matrix gains its column
  and the row `payments:manage`; AUDT groups the mobile money actions.
- **CMarkets Payments**, the Android app (Kotlin, Jetpack Compose; `mobile/cmarkets_payments`,
  outside both repositories), built from investally_admin: the CMarkets login and its code, for
  the accounts that manage the payments; the phone registered once, its key sealed by the Android
  Keystore; each Orange Money SMS of a transfer to CMarkets' numbers sent as it arrives, even with
  the app closed (a foreground service, WorkManager when the network comes back, the inbox checked
  every 15 minutes); the tabs SMS (the forwarding, CMarkets' numbers, the SMS templates),
  Transfers (to decide, confirm against a payment, reject with a reason), Payments and Rules (the
  rules, the phones). French and English.
- **The flows**: `e2e/mobileMoney.ts` plays the phone (the demo Admin registers it, then it posts
  the SMS); `mobile-money.spec.ts` signs a manager up who pays a plan by transfer, the rule
  confirming it; the research flows pay a note by transfer, cancel another, and follow a payment
  while the reader opens another note.

## Checked

- Vitest (649, the methods offered and the transfer's end among them), typecheck, lint, Prettier,
  no file over 700 lines.
- Playwright on fresh databases: the research flows (10), SUBS (4), then the account types, the
  Admin, mobile money, CFG and the SVT's messages (23), no 5xx. axe on the purchase dialog, the
  transfer's instructions and a payment cancelled, in English and in French: nothing found.
- CMarket.Api: Domain 813, Architecture 21, Application 915, Integration 335; on SQL Server the
  new `MobileMoneySmsMigrationTests` (one active rule, one confirmed transfer a payment, an SMS
  once, and back), `SchemaTests` and the demo's removal and restore.
- CMarkets Payments: 22 unit tests (the SMS read, the numbers, the templates), Android lint
  without an error, the release build. On an emulator against a local API: the login and its code,
  the phone registered, Orange Money SMS sent to the emulator and forwarded, a transfer rejected
  with a reason, one confirmed against a purchase waiting (the note bought), one confirmed by the
  rule. The check found two things, fixed: the Transfers tab now reloads when the phone forwards
  an SMS, and the payments a transfer could pay are radio buttons that TalkBack reads.
- On `main` (9 December), after decision 78: Vitest (650), typecheck, lint; CMarket.Api's four
  suites as above; Playwright on fresh databases, the research flows (10), SUBS (4), then the
  account types, the Admin, mobile money, CFG, the SVT's messages, the Trader's menu and the back
  office (33), no 5xx.

## Left

- The pre-production site, from the app: an Admin creates the Payment admin in USER, who
  registers the phone, enters CMarkets' real number and turns the rule on. Until a number is set,
  a checkout says mobile money opens later.
- The APK is built on this computer (`./gradlew assembleRelease`, the release keystore in
  `local.properties`); it is not published anywhere.
- A forged SMS under the `OrangeMoney` sender name would be confirmed within the rule's limits:
  the threshold and the cap bound it, and the Payment admin compares the transfers with the Orange
  Money account.
- The card comes back with a payment provider; the subscriptions paid by card before renew
  through the card's gateway, still the development one on the pre-production site.
