# Step 70 · Every Trader's menu, a plan for the accounts the Admin creates (M): to do

Step 70 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md). CMarket.Api's phase 52 (ADR-079).

The client's note, first point: "Every Trader account sees and opens all 11 menu entries (MKT,
EQS, YCRV, RFQ, PORT, PUB, NET, MSG, N, ALRT, CFG). Permissions come from the Trader role, never
from the individual account." Decisions 62 to 65.

- **Contract**: `MeDto` unchanged (the keys, the modules); the RFQ's setup says why trading is
  closed to the user (the switch off, no organisation, no confirmed SVT); the Admin's role table
  marks the keys locked; `POST /admin/users` answers the plan it started.
- **CMarket.Api**: neither the organisation nor the switch takes `rfq:read` away, nor the
  organisation `rfq:trade`; publishing, answering, confirming and asking for a link are refused
  while the switch is off or outside an organisation (409, in French and English); the RFQ's
  reads answer a Trader outside an organisation with an empty page, not a 403; the Trader role's
  keys of the 11 entries locked and given back by a migration; an account the Admin creates for a
  client type starts the trial a sign-up starts unless its organisation's plan covers it, and the
  client accounts without any plan get it once, from the migration's day (decision 63).
- **Screen**: RFQ for every Trader: the board read only, "Add an SVT to publish or answer" in New
  request and in place of the answer form, My SVTs telling a trader outside an organisation to
  ask the Admin, the switch's notice; ADMCFG's permission table showing the Trader's locked keys;
  USER's new account form saying the trial it starts.
- **Checked by**: Vitest on the access rules; a Playwright flow opening the 11 entries as each
  demo Trader and as three more (outside an organisation, without an SVT, created by the Admin),
  none hidden, no 403; the switch off, then on again; the API's integration tests on the locked
  keys and the plans; axe on the RFQ's new states in both languages.
