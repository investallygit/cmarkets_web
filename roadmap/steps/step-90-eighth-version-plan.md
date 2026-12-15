# Step 90 · The plan (S): done

Step 90 of the [roadmap](../../ROADMAP.md#order), for the
[eighth version of the spec](../eighth-version.md).

The eighth version, received on 15 December 2026 as `CMarket-developer-spec-EN 11.pdf` (now
`CMarket-developer-spec-EN.pdf`, the seventh kept as `-v7.pdf`) with the client's note
`changes.pdf`, brings the government securities in line with the CEMAC texts: [what it changes and
the decisions taken](../eighth-version.md) (97 to 113), the [order](../../ROADMAP.md#order) of its
steps and the [open questions](../open-questions.md#eighth-version) of the eighth version. Each step
still writes its contract first (`shared/api/contracts` and `shared/api/endpoints`), CMarket.Api
serves it, then the screen is built on the API and checked by its Playwright flow and axe. The work
goes on `main` first, as since step 81.

The steps run in one lane. The ground rules first, which every new screen reads: the CIU, the BTA
convention, the T+2 value date, the lots and the end client (step 91); the Back Office and Middle
Office roles, the SVTs as banks or brokerage firms licensed by State, the organisations' AML check
(step 92); screen 23's dispute and screen 24's 22 columns (step 93). Then the three new screens:
RFQ QTE (step 94), RFQ PTM in two parts (steps 95 and 96) and SVT REP (step 97), which reads the
quotes' spreads and the post-trade's delivery fails. ONC and the Treasury's payment incidents, step
98, depend on nothing and may move ahead. Step 99 checks them all and brings them to the site.

The text was compared sentence by sentence, the page headers taken out; of the images only the
new one changed (screens 45 to 47 stacked), the others are the seventh version's, three pairs now
two to an image.

## What it did

- The PDFs renamed: the seventh version to `CMarket-developer-spec-EN-v7.pdf`, the eighth to
  `CMarket-developer-spec-EN.pdf`; the mentions of the spec in force brought up to date.
- The same plan in CMarket.Api's `docs/PLAN.md`, "Eighth version of the spec" (its phases 71 to
  79, ADR-098 onwards as each phase is built).
- A note under each screen it changes or adds in [client screens](../client-screens.md) and
  [back-office screens](../back-office-screens.md), and README's status of what is to come.

## Still to do

- Send the client the open questions that block a step: the BTA formula (step 91), the CRCT
  formats (steps 95 and 96), the contract notes (step 96), the reports' format and addresses and
  the code of conduct (step 97).
