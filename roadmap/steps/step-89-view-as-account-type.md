# Step 89 · The Admin and the Data admin view CMarkets as another account type (M): done

Step 89 of the [roadmap](../../ROADMAP.md#order), after step 88, on `main`; CMarket.Api's phase 70
and ADR-097. On 14 December 2026 the client asked that the Admin and the Data admin have access to
all the menus. Asked how, the user chose (decision 96): the Data admin gets none of the Admin's
back-office; both choose an account type and see CMarkets as that type does, told which type they
view as, with a button to leave.

## What changes

- **The user menu** of the Admin and the Data admin gains "View CMarkets as": their own account,
  ticked, then each type they may view as, "Trader (read only)". The Admin views as the seven client
  types, the SVT and the Data admin; the Data admin as the client types and the SVT, never as the
  Admin. The list comes from the server (`viewAsRoles` of `/me`); the other types have none.
- **Choosing a type** keeps it for the tab (`sessionStorage`) and reloads the app from `/app`, as
  the prototype's account switch does: every request then sends `X-View-As`, and `/me` answers the
  type's permissions, quotas and menu, every module open (the staff pay no plan), a type that needs
  an approval approved. The home screen, the left menu, the command bar and the screens follow.
- **The banner** above the top bar says "Viewing CMarkets as: Trader. Read only: nothing is saved
  while you view as another account type." and "Back to Admin" leaves the view, reloading the app
  on the employee's own home screen. A reload keeps the view; another tab, or a new login, opens on
  the employee's own type.
- **Read only**: the server refuses every change while viewing (403, `viewAsReadOnly`, its message
  in French and English), but for the requests that only compute: EQS's screener, LIQ's exit, BP's
  calculations, OPT's estimates, check, run, frontier point and rebalancing, DL's preview, and the
  layout of a screen. A type the server no longer lets the user view as (403, `viewAs`) takes the
  tab back to the user's own type.
- **The hubs**: MSG's and the RFQ's are not opened while viewing (they answer the user's own type,
  and the view writes nothing); the market's are, with the user's own access.

## Checked

- Typecheck, lint, Prettier, Vitest (687 tests, among them the header of every request and the way
  back when the server refuses the type, the banner and the menu's entries).
- On a copy of CMarket.Api (a fresh database), `e2e/view-as.spec.ts`: the Admin views as a Trader
  (its menu, EQS run, the view kept across a reload) and comes back to USER; the Data admin views as
  the SVT, without the Admin among its types, and comes back to IMP. With them `back-office`,
  `settings`, `smoke`, `account-types`, `portfolio`, `research` and `wallet`: 47 flows, no 5xx in
  the API's log. The prototype's switches in the flows now name their type exactly, as the menu of
  an employee lists each type twice.
- CMarket.Api: phase 70's tests and every suite (see its phase file).

## Not changed

- An employee's data stays its own while viewing: no organisation, bank, newspaper or portfolio of
  the type's, so the screens that need one say what is missing, as for a new account of the type.
- The `pre-product` branch: not yet.
