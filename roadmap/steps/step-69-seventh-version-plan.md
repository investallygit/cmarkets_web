# Step 69 · The plan (S): done

Step 69 of the [roadmap](../../ROADMAP.md#order), for the
[seventh version of the spec](../seventh-version.md).

The seventh version is now `CMarket-developer-spec-EN.pdf` and the sixth `-v6.pdf`;
[what it changes, the answers of 7 December and the decisions taken](../seventh-version.md) (62 to
76), the [order](../../ROADMAP.md#order) of its steps, a note under each screen it changes or adds,
the status of the screens to come in the README, the
[open questions](../open-questions.md#seventh-version) of the seventh version, and the same plan
in CMarket.Api's `docs/PLAN.md` (its phases 52 to 59). Each step still writes its contract first
(`shared/api/contracts` and `shared/api/endpoints`), CMarket.Api serves it, then the screen is
built on the API and checked by its Playwright flow and axe.

The steps run in one lane, on the `pre-product` branch of both repositories (the answers of 7
December), in two waves. The first is what the client's note asks for production, in its order:
every Trader's menu (step 70), the RFQ's drafts and confirmation windows (step 71), RFQ ORG (step
72), which lists the drafts, and the ETFs' prices in XAF (step 73); step 74 checks them and
brings them to the pre-production site. The second is what the note leaves for later: FA for a
company (step 75), then for a bank (step 76), LIQ (step 77), whose tab FA's header shows, and BT
(step 78), which reads the prices in XAF and OPT's allocations; step 79 checks them all. CAL has
no step: the note's "without the auction part" is a question for the spec author (decision 71).

The text was compared sentence by sentence, the page headers taken out, and the mockups pixel by
pixel (ImageMagick, 8% fuzz, the two-screen images cut in halves): screens 15 and 19 are redrawn;
the halves of 9 to 12, 20, 30 and 31 are the sixth version's pictures, but for a few hundred
pixels of the account types' badges on 9 to 12.
