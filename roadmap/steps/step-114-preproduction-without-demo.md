# Step 114 · The pre-production without the demo (S): done

Step 114 of the [roadmap](../../ROADMAP.md#order), on the `pre-product` branch only, with
CMarket.Api's changes on its `pre-product` branch. The user asks (20 December), showing ADMCFG's
"Demo data" panel on the pre-production site:

> On the pre-prod branch, whatever has to do with the demo is not needed, this panel for one:
> check carefully which things are related and remove them all on pre-prod, and write it down.

Decision 129 records the choices. Step 112 and decision 127 are `main`'s. Step 113 (decision 128)
came onto `pre-product` the same day, after this step: its sign-up page and the Admin's dialog show
the link and the temporary password only where no e-mail leaves the server (`DemoNote`), never on
the pre-production, which sends them by e-mail.

## What the pre-production had of the demo

A sweep of both repositories on `pre-product`, each item checked against the pre-production's
settings (`deploy/pre-product/appsettings.Development.json` in CMarket.Api, over the repository's
`appsettings.json`):

| What                                                    | On the pre-production before                       | Now                                        |
| ------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------ |
| ADMCFG's "Demo data" panel, `/admin/demo-data`          | Shown, counting the Data admin's securities        | Removed from the code, web and API         |
| A plan or a publication paid "by card"                  | Offered, simulated: the plan active without money  | Not offered: no Payment Hub, no simulation |
| CFG's balance, "Simulate the transfer", the card top-up | Shown, simulated: the balance credited for nothing | Panel hidden, simulation refused           |
| The invitation note of "+ Create account"               | "In the prototype, the demo password works."       | The e-mail's invitation only               |
| DEBT's note on the ratings                              | "(example)" marks the demo's values                | The agencies' licences only                |
| The demo's data (`Database:SeedDemoData`)               | Off                                                | Off, code kept                             |
| The development tools, demo logins (`DevTools:Enabled`) | Off (`/_prototype` answers 401)                    | Off, code kept                             |
| The demo market's simulator, the market always open     | Off                                                | Off, code kept                             |
| The fixed one-time code                                 | Removed on 6 December (codes by e-mail)            | Unchanged                                  |
| Mobile money and bank transfer confirmed by themselves  | Off (the Sms gateway: the Payment admin decides)   | Unchanged                                  |

The code the settings keep off stays: the flows, the Vitest and the API's tests run on the demo's
data in development, and `main`'s steps reach `pre-product` by cherry-pick.

## Built

- **ADMCFG without "Demo data"**: the panel, `features/manage-demo-data`, the hooks, the routes
  and contracts, the strings in English and French, and `/admin/demo-data` (its controller, use
  cases, `DemoDataActions` and its SQL, `Database:DemoDataActions`) are removed. A layout saved
  with the panel drops it; DL's sources take the row's whole width.
- **No payment simulated without a Payment Hub** (CMarket.Api): `PaymentHub:Simulate`, off unless a
  setting turns it on, decides whether the API, playing the hub where none is set, simulates its
  credits. The repository's development settings and the tests turn it on; the pre-production's
  do not. Off, the card is offered nowhere (the checkout, a purchase, a top-up: 400 or 404), a
  simulated transfer is refused (404) and `GET /wallet` says `simulated: false` without a card.
  Before, `Payments:Gateway` Hub of `appsettings.json` and no `PaymentHub:BaseUrl` offered the card
  first at every checkout of the pre-production, and the played hub simulated it: checked on a
  copy of the API with the pre-production's settings, a Professional plan paid by card (83,475
  XAF) went active with a paid invoice and no money, since the deployment of 17 December.
- **CFG's balance where the settings offer it**: the panel shows only when `GET /payments/options`
  lists the balance, which the pre-production's methods (mobile money, bank transfer) do not; the
  invoices and the organisation then sit under the subscription.
- **The wording**: the Admin's invitation note and DEBT's note on the ratings say nothing of the
  demo.

## Checked

- CMarket.Api: every suite (2,411 tests, 0 failed, the SQL Server ones skipped), with
  `PreProductionPaymentsTests` (the pre-production's settings offer neither the card nor a
  simulated top-up, the development's still simulate); the SQL Server backups test, which emptied
  the tables by removing the demo and now empties them itself, passed on SQL Server 2022.
- A copy of the API with the pre-production's settings, on SQLite: before the change, the card
  simulated and the plan active, as above; after it, `/payments/options` lists mobile money and
  bank transfer only, a checkout by card answers 400 ("This payment method is not offered."), a
  card top-up and a simulated top-up 404, `GET /wallet` says `simulated: false` without a card,
  the plan stays in its trial, `/admin/demo-data` answers 404; no 5xx in its log.
- Web: typecheck, lint, Vitest (220 files, 772 tests, with `SettingsPage.test.tsx`: the balance
  shown where offered, left out on the pre-production), and on a copy of the API in development
  `admin.spec.ts` (ADMCFG has no "Demo data"), `settings.spec.ts`, `wallet.spec.ts` and
  `debt.spec.ts`: 23 passed.

## Still to do

- Deploy `pre-product` (both repositories) for the site to change.
- A plan paid by card on the pre-production between 17 and 20 December was not paid: the Admin can
  find it in SUBS (method "card") and correct it.
