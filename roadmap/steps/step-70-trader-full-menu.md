# Step 70 · Every Trader's menu, a plan for the accounts the Admin creates (M): done

Step 70 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 52 (ADR-079).

The client's note, first point: "Every Trader account sees and opens all 11 menu entries (MKT,
EQS, YCRV, RFQ, PORT, PUB, NET, MSG, N, ALRT, CFG). Permissions come from the Trader role, never
from the individual account." Decisions 62 to 65.

## Built (7 December 2026)

- **What hid the entries**: CMarket.Api took the RFQ's keys away while its switch was off (so on a
  database without the demo) and from an account outside any organisation; an account the Admin
  created in USER had no plan, so every module's screen showed its lock; and an Admin could take a
  key away from the Trader role in ADMCFG.
- **Contract** (`contracts/rfqTrading.ts`): `RfqTradingClosed` (`off`, `noOrganization`,
  `noSvt`) and the setup's `closedReason`, null when the user may trade. No new route.
- **CMarket.Api** (phase 52): the Trader role's keys of the 11 entries locked
  (`Permissions.TraderMenu`, 422 "The Trader keeps its menu" when an Admin unticks one) and given
  back at every start; neither the organisation nor the switch takes a reader's or a trader's
  keys away, the switch closing the SVT's screens only; the RFQ's reads answer a Trader outside an
  organisation (the board, an empty list, an empty blotter, no agreement), and what trades
  (publish, answer, improve, confirm, ask an SVT for a link) answers 409 "RFQ trading not open" or
  "Not in an organisation", in French and English; the 403 sentences of the RFQ's routes no longer
  speak of the switch. An account the Admin creates for a client type starts the trial a sign-up
  starts (the type's trial plan, its length, its organisation as payer), unless its organisation
  has a plan, written in AUDT with the plan and its end; on a database without the demo, the client
  accounts and organisations that never had a plan get that trial once at the start (CMarket's own
  organisation left out). The demo's accounts keep the plans its seed gives them.
- **Screen**: New request, the board, the answer forms and My SVTs say why the user may not trade
  (`entities/rfq` `tradingClosedNote`): "Add an SVT to publish or answer." (the spec's words),
  "Your account belongs to no organisation: ask the Admin to attach it to yours to publish or
  answer.", "CMarket has not opened trading on the RFQ yet: requests and answers are read only.";
  My SVTs asks no link outside an organisation or while the RFQ is off. ADMCFG's permission table
  locks the Trader's ten keys with their reason (`lockedPermissionReason`). USER's new account
  form says a client account starts the trial a sign-up starts, which SUBS extends or changes.

## Checked

- CMarket.Api: Domain 741, Application 877 (the classes touched: `SettingsAdminTests`,
  `AccountsAdminTests`, `RfqAdminTests`, `RfqTradingTests`, `MeTests`, `ReferenceSeedTests`, the
  new `PlanBackfillTests`), integration 322 (`RfqEndpointsTests` with the setup's new key and a
  Trader outside an organisation: 200 on every read, 409 on a publication; `SvtLinksEndpointsTests`
  with the new 403 sentence), architecture 21 (the French of each new sentence).
- Web: typecheck, lint, Vitest 589 (`tradingClosed.test.ts`), Prettier.
- Playwright on CMarket.Api (a copy without the `.env`, a fresh SQLite database): every flow but
  the `@fresh-db` ones, 172 passed, and the new `e2e/trader-menu.spec.ts`: the 11 entries in the
  menu and opened with no 403 as T. Bekale, Y. Abessolo (no organisation, no plan: each module's
  lock, the RFQ's reasons) and two Traders the Admin creates (one alone, on the trial; one in Bank
  C, its plan covering him, "Add an SVT to publish or answer."). It lifts Y. Abessolo's suspension,
  which `admin.spec.ts` sets, and does not rely on Bank C's plan, which `settings.spec.ts` changes.
- Left for step 74: the `@fresh-db` flows, the SQL Server suite (no migration here) and the
  pre-production site, where the RFQ stays off until the Admin turns it on.
