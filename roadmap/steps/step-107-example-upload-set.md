# Step 107 · An example file of each upload, and "Upload after" as links (M): done

Step 107 of the [roadmap](../../ROADMAP.md#order), after step 106, on `main`; CMarket.Api's phase
83 and ADR-110. The user asks (18 December), after step 106:

> Does the guide give the order of the uploads and example files (not the templates: an example
> file of a whole upload)? Make the example set for all five steps, with illustrative figures.
> A click on "Upload after: …" moves to that file's line and puts its name in bold.

Each template had one example line, written for the demo site: taken in the order of the uploads on
the pre-production site, without the demo, five of them named what no earlier file listed (the
Index list's "Banking", BVMAC-A's member BANGE, SAFACAM's dividend, a rating of ECMR 6.25% 2029,
its payment incident). Decision 122 records the choices.

## Built

- **The example set** (CMarket.Api's `ImportExamples`): a file of each type the Data admin uploads,
  27 in all (the financial statements are IMP FIN's), with fictitious companies whose codes start
  with `EX-` and illustrative figures: four shares (a bank, a brewery and plantations in Cameroon,
  a telecom in Gabon whose sector is new, an alert to tick), the bank's bond and a treasury bond
  repaid by fifths, a CEMAC equity fund listed on BVMAC, a file index `EX-ALL` with its four
  members and a computed index of Cameroon's banks `EX-CM-BANK`, then each file of steps 3 to 5
  naming them. The dates follow the session of the day: its prices and levels, the three sessions
  before as the history, the next Ascension Day closed and a session a fortnight on closing early.
  `GET /data/import-types/{type}/example?format=csv|xlsx` gives one file,
  `GET /data/import-examples` the set as a zip, `00_README.txt` (how to try them, in English and
  French) then `01_session_calendar.csv` to `27_sovereign_ratings.csv`.
- **On IMP and DATA**: the guide gives "Example files" after the rules of every file, what the set
  is and "Download all the example files (zip)"; each file gives "Template: CSV · Excel" and
  "Example: CSV · Excel" (`TemplateLinks`' `kind`); so does the upload form for the chosen type.
- **"Upload after" as links**: each file it names is a button that scrolls the list to that file,
  puts its name in bold and amber and gives it the focus (from the keyboard too); another link
  moves the bold on. No smooth scrolling, so that nothing moves under `prefers-reduced-motion`.
- Step 4's text no longer names the accounts, which IMP FIN enters.

## Checked

- CMarket.Api: `ExampleSetTests` (3): every current type once in the order; on a database with the
  reference data alone, the 27 files as downloaded go up one after the other, pass their checks
  (alerts ticked) and are published; the zip's entries and the CSV; every suite.
- Vitest: the list goes to a file from "Upload after" (bold, focused, the bold moving on), downloads
  an example file and the set; every file, typecheck, lint, Prettier, no file over 700 lines.
- Playwright on the API of this step (SQLite, a fresh database): `e2e/import-guide.spec.ts` follows
  two "Upload after" links (focus, bold, in view), downloads an example file and the zip, axe on the
  dialog.

## Left

- The set is fixed in the API's code: a new file type or a new check must keep `ExampleSetTests`
  passing.
