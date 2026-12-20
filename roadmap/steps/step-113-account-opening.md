# Step 113 · A sign-up verified by a link; a first password e-mailed (S): done

Step 113 of the [roadmap](../../ROADMAP.md#order), after step 111 (step 112 is IMP's wording), on
`main`; with CMarket.Api's phase 87 (ADR-114). The user asks (20 December):

> When an Admin creates a new account, send the user the password of the first login (a random
> password) by e-mail at once; at the first login, show a screen that asks to change the password.
> When a user creates an account from the sign-up page, an e-mail comes with a link to verify the
> account; a click on it verifies the account and the user can then use it. An account the Admin
> creates needs none of that.

Decision 128 records the choices.

## Built

- **A sign-up's link** (`features/sign-up`, `pages/auth`): after "Create the account", the form
  gives way to "Your account is created. A link to verify your address was sent to k•••@…", valid
  24 hours, with "Send the link again" after a minute (`POST /auth/email/verification`, the same
  answer whether a sign-up waits there or not). The link opens `/verify-email?id=…&token=…`, which
  takes the token out of the address bar, sends it once (`POST /auth/email/verify`) and says the
  address is verified, with "Log in" to the login page, the address filled in (`?email=`); a link
  expired or used already says so, and leads to the login too. The link opens no session: it only
  verifies, so that an e-mail scanner that follows it opens nothing.
- **The login waits for the link**: a sign-up whose address is not verified gets, after its right
  password only, "Your address is not verified yet: open the link we sent to it", with "Send the
  link again" (CMarket.Api's 403, code `emailNotVerified`). A password reset by the code sent to
  the address verifies it too.
- **An Admin's account** (`features/create-account`): CMarket.Api makes a temporary password of 12
  characters (letters of both cases and digits, none read alike) and e-mails it at once, in the
  user's language, with the login page of the site the Admin works on; no job keeps it. An e-mail
  that fails leaves the account made, and a critical job sends a new temporary password. The
  address needs no link. The dialog's note says so; on a site where no e-mail leaves the server
  (development, the demo site), the dialog shows the password instead of closing, with "Done".
- **The first login** (`app/routes/RequirePasswordChosen.tsx`, `pages/auth/FirstPasswordPage`,
  `features/change-password/FirstPasswordForm`): after the code, an account whose password is the
  temporary one gets "Choose your password" instead of the app, in the profile's language: the
  temporary password, the new one twice (not the temporary one again), "Save and continue" or
  "Log out". `PUT /me/password` saves it and `/me` is read again, which opens the app. Until then
  CMarket.Api answers the profile and the change only (403, code `passwordChangeRequired`), the
  market's hub aside, which the web connects with the session.
- **USER**: an account's details say "First login: Temporary password not changed yet" or
  "Address not verified yet" until then (`emailVerified`, `mustChangePassword` of the details).
- **The demo site**: no e-mail leaves it (CMarket.Api's development sender), so the sign-up's
  page shows "Open the verification link" and the Admin's dialog the temporary password, as the
  answers carry them there only (`demoLink`, `demoTemporaryPassword`). The pre-production site
  sends the e-mails and shows neither.
- **The accounts made before**: verified, as their address received a code at the sign-up or the
  login; none has a temporary password.

## Checked

- CMarket.Api: Application tests (the link sent to the site signed up on, in the user's language,
  valid a day; the login refused until it is opened, a wrong password still told first; the link
  spent once, refused after a day or with a wrong token; a new link after a minute that replaces
  the first, none for an unknown or verified address; a reset's code verifies; the temporary
  password e-mailed in English and French, the login with it, `mustChangePassword` until the
  change, a job's new password when the e-mail fails, none once a password is chosen, a reset
  ending it; the answers' demo fields where e-mails only go to the log); HTTP tests (the sign-up's
  link and the 403 before it, the guard's 403 and the market's hub open, the details' shape, the
  open routes); every suite, 2,426 tests.
- Vitest: the verification page sends the link once, even under React's double effects, takes the
  token out of the address and leads to the login with the address; an expired link; the inbox
  page and its new link; the login's unverified address and its new link, a suspended account
  still told as such; the first password refused when it is the temporary one, then saved and
  `/me` read again; the app held back while the password is temporary; the whole suite, 785.
- Playwright (`e2e/signup-first-login.spec.ts`, after `admin.spec.ts`, whose counters it would
  change): a sign-up refused at the login before its link, verified by it, the link refused when
  opened again, then logged in to its trial; the pages in French; an account the Admin opens,
  its temporary password, its first login on "Choisissez votre mot de passe", a wrong temporary
  password refused, then the app; axe on every new page in English and French. The flows that
  sign up or create accounts (`auth`, `admin`, `settings`, `wallet`, `mobile-money`,
  `trader-menu`, `home`, `legal`, and `rfq`'s SVT on a fresh database) on CMarket.Api.
