# Step 92 · Back Office and Middle Office; SVTs as banks or brokerage firms; AML check (M)

Step 92 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 72. Decisions 102 to 104 and 113.

## What changes

- **The roles** (decision 102): CFG's members, for the organisation's administrator, gain the
  flags Back Office, Middle Office and Signatory; `/me` lists them; the permissions `posttrade:*`
  (Back Office) and `limits:*` (Middle Office) join the account type's; the menu and the RFQ's
  tabs follow.
- **The Middle Office's limits** (decision 103): the organisation's limits per request and per
  day, and per trader, set by the Middle Office; a breach alerts it.
- **The SVTs** (decision 104): ADMCFG's list of licensed SVTs names an organisation, a bank or a
  brokerage firm, and the States that licensed it; screen 27's text and the SVT account's sign-up
  say "bank or brokerage firm".
- **The AML check** (decision 113): the Admin's organisation record (USER) gains the licence, the
  managers, the beneficial owners, and who checked them when.

## Checks

A flow where an administrator grants Back Office to a member, who then sees what it opens; the
FSD and permission tests; axe on CFG and ADMCFG.
