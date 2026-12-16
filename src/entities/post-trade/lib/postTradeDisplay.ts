import type {
  BackOfficeStatus,
  CrctStatus,
  PostTradeDetailsDto,
  PostTradePartyDto,
  PostTradeStage,
} from '@/shared/api/contracts'

/** The list's stages in the order an agreement goes through them, for its filter. */
export const POST_TRADE_STAGES: readonly PostTradeStage[] = [
  'awaitingConfirmation',
  'backOfficeRejected',
  'toIssue',
  'issued',
  'matched',
  'unmatched',
  'settled',
  'crctRejected',
  'fail',
  'cancelled',
]

/** The colour token of a stage: settled up, a refusal or a fail down, work to do amber. */
export function stageTone(stage: PostTradeStage): string {
  switch (stage) {
    case 'settled':
      return 'text-up'
    case 'backOfficeRejected':
    case 'crctRejected':
    case 'unmatched':
    case 'fail':
      return 'text-down'
    case 'awaitingConfirmation':
    case 'toIssue':
      return 'text-accent-amber'
    case 'issued':
    case 'matched':
      return 'text-info'
    default:
      return 'text-secondary'
  }
}

export function confirmationTone(status: BackOfficeStatus): string {
  return status === 'confirmed'
    ? 'text-up'
    : status === 'rejected'
      ? 'text-down'
      : 'text-accent-amber'
}

export function crctTone(status: CrctStatus | null): string {
  if (status === null) return 'text-secondary'
  return status === 'settled'
    ? 'text-up'
    : status === 'matched' || status === 'issued'
      ? 'text-info'
      : 'text-down'
}

/**
 * The list's "matching" and "settlement" columns of a CRCT status (spec, screen 46): matched,
 * unmatched or rejected at matching; settled or failed at settlement, once matched.
 */
export function matchingOf(status: CrctStatus | null): CrctStatus | null {
  if (status === 'settled' || status === 'fail') return 'matched'
  return status === 'issued' ? null : status
}

export function settlementOf(status: CrctStatus | null): CrctStatus | null {
  return status === 'settled' || status === 'fail' ? status : null
}

/** The reader's party and the counterparty's, from the detail. */
export function partiesOf(details: PostTradeDetailsDto): {
  own: PostTradePartyDto
  other: PostTradePartyDto
} {
  return details.party === 'buyer'
    ? { own: details.buyer, other: details.seller }
    : { own: details.seller, other: details.buyer }
}
