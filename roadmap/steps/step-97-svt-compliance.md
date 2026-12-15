# Step 97 · SVT REP: the SVT's compliance (screen 47) (L)

Step 97 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 77. Decisions 109 and 112; after steps 94 and 95.

## What changes

- "Compliance" in the SVT's menu (REP), by State and period.
- **The criteria**: auction attendance, share awarded, resale of subscriptions, secondary market
  share, average posted spread, incidents (suspension at 3 in 12 months); thresholds per State in
  ADMCFG; the alert with the volume still needed before 31 December.
- **The sources**: agreements and quotes, the `SVT_TRADES` import and the primary allocations the
  SVT keys in (decision 112), auction results (screen 33).
- **The reports**: weekly (each BTA and OTA line) and quarterly (by residual maturity, client type,
  zone), approved by two different users, sent by e-mail (decision 109) on Monday at 12:00 and
  within 10 days of the quarter's end; XLSX download; the submission history.
- **Contacts and commitments**: the declared contacts, the 31 January deadline and its reminder
  on 15 January; the acceptance of the code of conduct, asked again at each new version.
- An SVT reads only its own figures; no ranking.

## Checks

A flow where two users approve and send a weekly report; the criteria's unit tests on a seeded
quarter; axe on the screen.
