import type {
  RfqDraftDto,
  RfqDraftInput,
  RfqMode,
  RfqQuoteType,
  RfqSetupDto,
  RfqSide,
} from '@/shared/api/contracts'
import type { CriteriaDraft } from './criteria'
import { NO_END_CLIENT, type EndClientEntry } from './endClient'

/** "Request duration (1 to 30 minutes)", the choices the form offers. */
export const DURATIONS = [1, 2, 3, 5, 10, 15, 20, 30] as const

/** A face amount the server takes: whole francs, up to XAF 10 trillion. */
const MAX_FACE_AMOUNT = 10_000_000_000_000

/**
 * The New request's fields as the form holds them (screen 22): both modes' at once, so that the
 * trader may switch back, as a draft keeps them (seventh version, ROADMAP decision 66).
 */
export interface RfqEntry extends EndClientEntry {
  mode: RfqMode
  securityId: string
  side: RfqSide
  faceAmount: number | null
  quoteType: RfqQuoteType
  settlementDate: string
  /** Minutes, one of DURATIONS. */
  duration: number
  svtId: string
  anonymous: boolean
  /** The minimum responder completion, in percent (sixth version, ROADMAP decision 53). */
  minCompletion: number | null
  excludeNewcomers: boolean
  criteria: CriteriaDraft
}

const NO_CRITERIA: CriteriaDraft = {
  minYield: null,
  maxMaturityYears: null,
  countries: [],
  securityTypes: [],
}

/**
 * A new request's first state: the security asked for (BS's "Request a price (RFQ)") or the list's
 * first, a purchase quoted as its kind first is, the value date T+2, the second date offered
 * (eighth version, ROADMAP decision 99), 5 minutes, the first confirmed SVT, anonymous; the end
 * client to choose.
 */
export function newEntry(setup: RfqSetupDto, securityId?: string | null): RfqEntry {
  const security =
    setup.securities.find((candidate) => candidate.id === securityId) ?? setup.securities[0]
  return {
    mode: 'security',
    securityId: security?.id ?? '',
    side: 'buy',
    faceAmount: null,
    quoteType: security?.quoteTypes[0] ?? 'price',
    settlementDate: setup.settlementDates[1] ?? setup.settlementDates[0] ?? '',
    duration: 5,
    svtId: setup.svts[0]?.id ?? '',
    anonymous: true,
    minCompletion: null,
    excludeNewcomers: false,
    criteria: NO_CRITERIA,
    ...NO_END_CLIENT,
  }
}

/**
 * The entry a draft gives back, a field the setup no longer offers (a security matured, a date
 * passed, an SVT gone, a quote type its security does not take) back to the new entry's.
 */
export function entryOfDraft(draft: RfqDraftDto, setup: RfqSetupDto): RfqEntry {
  const fresh = newEntry(setup, draft.securityId)
  const security = setup.securities.find((candidate) => candidate.id === fresh.securityId)
  const duration = DURATIONS.find((minutes) => minutes * 60 === draft.durationSeconds)
  return {
    ...fresh,
    mode: draft.mode,
    side: draft.side ?? fresh.side,
    faceAmount: draft.faceAmount,
    quoteType:
      draft.quoteType && security?.quoteTypes.includes(draft.quoteType)
        ? draft.quoteType
        : fresh.quoteType,
    settlementDate:
      draft.settlementDate && setup.settlementDates.includes(draft.settlementDate)
        ? draft.settlementDate
        : fresh.settlementDate,
    duration: duration ?? fresh.duration,
    svtId: setup.svts.some((svt) => svt.id === draft.svtId) ? draft.svtId! : fresh.svtId,
    anonymous: draft.anonymous,
    minCompletion: draft.minResponderCompletion,
    excludeNewcomers: draft.excludeNewcomers,
    criteria: {
      minYield: draft.minYield,
      maxMaturityYears: draft.maxMaturityYears,
      countries: draft.countries,
      securityTypes: draft.securityTypes,
    },
    account: draft.account ?? '',
    clientCategory: draft.clientCategory ?? '',
    clientResidence: draft.clientResidence ?? '',
  }
}

const within = (value: number | null, low: number, high: number) =>
  value !== null && value >= low && value <= high ? value : null

/**
 * The draft's body (POST /rfq, PUT /rfq/{id}): what was entered, a value no request could take
 * left out, so that "Keep as draft and leave" keeps the rest whatever was typed. By criteria a
 * purchase in yield, as the server keeps it.
 */
export function draftInputOf(entry: RfqEntry, entryStartedAt: Date | null): RfqDraftInput {
  const byCriteria = entry.mode === 'criteria'
  const face = entry.faceAmount
  const completion = entry.minCompletion
  return {
    mode: entry.mode,
    securityId: entry.securityId || null,
    side: byCriteria ? 'buy' : entry.side,
    faceAmount: face !== null && Number.isInteger(face) ? within(face, 1, MAX_FACE_AMOUNT) : null,
    quoteType: byCriteria ? 'yield' : entry.quoteType,
    settlementDate: entry.settlementDate || null,
    durationSeconds: entry.duration * 60,
    svtId: entry.svtId || null,
    anonymous: entry.anonymous,
    minYield: within(entry.criteria.minYield, 0, 100),
    maxMaturityYears: within(entry.criteria.maxMaturityYears, 0.25, 50),
    countries: entry.criteria.countries,
    securityTypes: entry.criteria.securityTypes,
    minResponderCompletion:
      completion !== null && Number.isInteger(completion) ? within(completion, 1, 100) : null,
    excludeNewcomers: entry.excludeNewcomers,
    account: entry.account || null,
    clientCategory: entry.clientCategory || null,
    clientResidence: entry.clientResidence || null,
    ...(entryStartedAt ? { entryStartedAt: entryStartedAt.toISOString() } : {}),
  }
}

/**
 * "7 of 9 fields filled" (window ①): the fields of the mode entered, the request's type among them.
 * By criteria, each criterion counts once it imposes something.
 */
export function entryFilled(entry: RfqEntry): { filled: number; total: number } {
  const common = [
    true,
    entry.faceAmount !== null,
    entry.settlementDate !== '',
    entry.duration > 0,
    entry.svtId !== '',
    true,
    entry.account !== '',
    entry.clientCategory !== '',
    entry.clientResidence !== '',
  ]
  const own =
    entry.mode === 'criteria'
      ? [
          entry.criteria.minYield !== null,
          entry.criteria.maxMaturityYears !== null,
          entry.criteria.countries.length > 0,
          entry.criteria.securityTypes.length > 0,
        ]
      : [entry.securityId !== '', true, true]
  const fields = [...common, ...own]
  return { filled: fields.filter(Boolean).length, total: fields.length }
}
