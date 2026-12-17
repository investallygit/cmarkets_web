# Step 105 · Log out asks first (S): done

Step 105 of the [roadmap](../../ROADMAP.md#order), after step 104, on `main`; the web alone. The
user asks (18 December):

> When users log out, a message should ask them to confirm.

"Log out", at the end of the user menu, ended the session at once, in every tab of the browser.
Decision 120 records the choice.

## Built

- **The confirmation** (`features/log-out/model/useLogoutMenu.tsx`, which replaces
  `useLogoutMenuItems`): "Log out" opens "Log out?": "You will be logged out of CMarkets, in this
  tab and in the others open in this browser.", Cancel and Log out. The focus starts on Cancel,
  so that Enter never logs out by mistake; Cancel, Escape or the close button keep the session and
  give the focus back. Log out turns busy until CMarket.Api has revoked the session, then every
  tab goes to the login page as before. The user menu mounts the dialog beside it, since the menu
  closes on the choice.
- **Left as it was**: the warning before the automatic logout ("Still there?"), whose "Log out"
  is already the answer to a question; the automatic logout itself, which asks nothing.

## Checked

- Vitest: the hook (Cancel keeps the session and calls nothing, Log out calls `POST /auth/logout`);
  every file (744 tests), typecheck, lint, Prettier, no file over 700 lines.
- Playwright on the API (SQLite, fresh databases): every flow that logs out confirms it (`auth`,
  `settings`, `admin`, `wallet`, `mobile-money`), and `keyboard.spec.ts` reaches the dialog from the
  keyboard, finds the focus on Cancel, closes it with Escape still logged in, then Tab and Enter
  log out. The six specs: 44 of 45 at the first run, the keyboard flow failing once ("element not
  found"), then passing alone, six times in a row, after `auth.spec.ts` and after `admin.spec.ts`
  and `auth.spec.ts` on fresh databases (31 of 31); no 5xx in the API's log.
