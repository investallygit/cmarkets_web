# Step 95 · RFQ PTM: confirmations, the CRCT instruction and statuses (screen 46, part 1) (L)

Step 95 of the [roadmap](../../ROADMAP.md#order), for the [eighth version](../eighth-version.md);
CMarket.Api's phase 75. Decision 107; it needs step 92.

## What changes

- A new tab of the RFQ after Agreements, for the Back Office and the Middle Office, read only for
  the CEO and the traders.
- The counters; the agreements in post-trade (front and back-office confirmations, instruction,
  matching, settlement; filters, XLSX); the detail with the fields of article 17-2 and the four
  confirmations.
- **Confirming**: Confirm (back office) and Reject with a reason, by a signatory, within the
  deadline (30 minutes, before 16:00, settings), two signatures above XAF 1 bn.
- **The instruction**: generated once both back offices confirmed, PDF and XLSX, versioned with
  its SHA-256.
- **The CRCT statuses** keyed in or imported (decision 107); a delivery fail notifies both parties
  and their SVTs and counts in the completion ratio (step 62) and the SVT's incidents.
- **Cancellation** (screen 23): only by both parties and before settlement; once matched, the
  screen says the instructions must also be cancelled with the CRCT.
- Live through `BackOfficeConfirmed`, `InstructionIssued`, `SettlementUpdated`.

## Checks

A flow from the agreement's conclusion to "Settled" with two back offices; the instruction's
fields against article 17-2; axe on the tab.
