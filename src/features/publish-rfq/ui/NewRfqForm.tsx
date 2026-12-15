import { clsx } from 'clsx'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  criteriaLot,
  criteriaQuery,
  draftInputOf,
  DURATIONS,
  EndClientFields,
  fitsLot,
  entryOfDraft,
  formatQuote,
  newEntry,
  tradingClosedNote,
  useDiscardRfqDraft,
  useOpenRfqConfirmation,
  useRfqEligiblePreview,
  useRfqPricing,
  useSaveRfqDraft,
  type RfqEntry,
  type RfqPricingQuery,
} from '@/entities/rfq'
import { isApiError } from '@/shared/api'
import type {
  RfqDraftDto,
  RfqEligibleQuery,
  RfqRequestDto,
  RfqSetupDto,
} from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { newIdempotencyKey } from '@/shared/lib/idempotencyKey'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { Button } from '@/shared/ui/form/Button'
import { Checkbox } from '@/shared/ui/form/Checkbox'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { Select } from '@/shared/ui/form/Select'
import { toast } from '@/shared/ui/toast'
import { CriteriaFields } from './CriteriaFields'
import { EntryLeaveGuard } from './EntryLeaveGuard'
import { PublishWindow, type PublishWindowState } from './PublishWindow'

interface NewRfqFormProps {
  setup: RfqSetupDto
  /** A security to start from: "Request a price (RFQ)" on BS or a bond's profile. */
  initialSecurityId?: string | null
  /** A draft to go on with (seventh version): its fields, its entry's start. */
  draft?: RfqDraftDto | null
  onPublished: (request: RfqRequestDto) => void
  /** The draft the form went on with was discarded: the panel starts a new request. */
  onDiscarded?: () => void
  /** By criteria, the preview's question as the criteria change (the page shows its list); null otherwise. */
  onCriteriaChange?: (query: RfqEligibleQuery | null) => void
}

/**
 * Screen 22's "New request" (spec section 9): a BTA or an OTA of the list, buy or sell, the face
 * amount, how the answers quote (a BTA in rate, an OTA in clean price or yield), the agreed
 * delivery-versus-payment date among the BEAC's business days, 1 to 30 minutes, one of the
 * trader's confirmed SVTs, anonymous or not; the CMarket curve's reference for the security at
 * that date. By criteria (sixth version, ROADMAP decision 49): a purchase of the amount alone, its
 * criteria optional, the securities they accept counted as they change. Without a confirmed SVT,
 * outside an organisation or while the RFQ is off, it says why (ROADMAP decisions 64 and 65).
 *
 * Nothing here publishes (seventh version, screen 22c; ROADMAP decisions 66 to 68): the first
 * change starts the entry, which window ① guards; Enter in a field submits nothing; "Publish
 * request" saves the entry as a draft and opens window ②, whose own button alone publishes.
 */
export function NewRfqForm({
  setup,
  initialSecurityId,
  draft,
  onPublished,
  onDiscarded,
  onCriteriaChange,
}: NewRfqFormProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const save = useSaveRfqDraft()
  const discard = useDiscardRfqDraft()
  const confirmation = useOpenRfqConfirmation()
  const [entry, setEntry] = useState<RfqEntry>(() =>
    draft ? entryOfDraft(draft, setup) : newEntry(setup, initialSecurityId),
  )
  // The entry is in progress from its first change, or from its draft's.
  const [startedAt, setStartedAt] = useState<Date | null>(() =>
    draft ? new Date(draft.entryStartedAt) : null,
  )
  const [draftId, setDraftId] = useState<string | null>(draft?.id ?? null)
  const [keptUntil, setKeptUntil] = useState<string | null>(draft?.expiresAt ?? null)
  const [submitted, setSubmitted] = useState(false)
  const [publication, setPublication] = useState<PublishWindowState | null>(null)
  const update = (change: Partial<RfqEntry>) => {
    setEntry((current) => ({ ...current, ...change }))
    setStartedAt((current) => current ?? new Date())
  }
  const byCriteria = entry.mode === 'criteria'

  // By criteria, the securities the criteria accept now, asked again a moment after a change.
  const typedCriteria = useDebouncedValue(entry.criteria, 300)
  const preview = useMemo(
    () =>
      byCriteria && entry.settlementDate
        ? criteriaQuery(typedCriteria, entry.settlementDate)
        : null,
    [byCriteria, entry.settlementDate, typedCriteria],
  )
  const eligible = useRfqEligiblePreview(preview)
  const eligibleCount = eligible.data?.length ?? null
  useEffect(() => onCriteriaChange?.(preview), [onCriteriaChange, preview])

  const security = setup.securities.find((candidate) => candidate.id === entry.securityId)
  const pricingQuery: RfqPricingQuery | null =
    entry.securityId && entry.settlementDate && !byCriteria
      ? { securityId: entry.securityId, settlementDate: entry.settlementDate }
      : null
  const pricing = useRfqPricing(pricingQuery)
  const reference = pricing.data?.reference

  const minimum = setup.minimumTradingAmount
  const face = entry.faceAmount
  // The lots (eighth version, ROADMAP decision 98): a BTA by the million, an OTA by ten thousand.
  const lot = byCriteria ? criteriaLot(entry.criteria.securityTypes) : (security?.lot ?? 1)
  const faceInvalid = face === null || face < minimum || !Number.isInteger(face)
  const offLot = !faceInvalid && face !== null && !fitsLot(face, lot)
  const refused = confirmation.error ?? save.error
  const serverErrors = isApiError(refused, 400) ? refused.problem.errors : undefined
  const faceError =
    (submitted && faceInvalid
      ? t('rfqTrading.newRequest.errors.faceAmount', { minimum: format.number(minimum, 0) })
      : undefined) ??
    (submitted && offLot
      ? t('rfqRules.lot.error', {
          instrument: lot === 10_000 ? 'OTA' : 'BTA',
          lot: format.number(lot, 0),
        })
      : undefined) ??
    serverErrors?.faceAmount?.[0]
  // The end client (eighth version, ROADMAP decision 100): each field to choose.
  const needed = (chosen: string, field: string) =>
    (submitted && !chosen ? t('rfqRules.endClient.required') : undefined) ??
    serverErrors?.[field]?.[0]
  const endClientMissing = !entry.account || !entry.clientCategory || !entry.clientResidence
  const otherError = refused && !isApiError(refused, 400) ? refused.message : undefined
  const completion = entry.minCompletion
  const completionInvalid =
    completion !== null && (completion < 1 || completion > 100 || !Number.isInteger(completion))
  const completionError =
    (submitted && completionInvalid ? t('rfqCompletion.newRequest.invalid') : undefined) ??
    serverErrors?.minResponderCompletion?.[0]

  const chooseSecurity = (id: string) => {
    const next = setup.securities.find((candidate) => candidate.id === id)
    update({
      securityId: id,
      ...(next && !next.quoteTypes.includes(entry.quoteType)
        ? { quoteType: next.quoteTypes[0] ?? 'price' }
        : {}),
    })
  }

  // "Publish request" sends nothing: the entry saved as a draft, window ② opens on its summary.
  const openWindow = async () => {
    setSubmitted(true)
    if (faceInvalid || offLot || (!byCriteria && !security) || !entry.svtId) return
    if (!entry.settlementDate || endClientMissing) return
    if ((byCriteria && eligibleCount === 0) || completionInvalid) return
    confirmation.reset()
    try {
      const saved = await save.mutateAsync({
        id: draftId,
        input: draftInputOf(entry, startedAt ?? new Date()),
      })
      setDraftId(saved.id)
      setKeptUntil(saved.expiresAt)
      setStartedAt((current) => current ?? new Date(saved.entryStartedAt))
      const summary = await confirmation.mutateAsync(saved.id)
      setPublication({ summary, key: newIdempotencyKey() })
    } catch {
      // Said under the form: the fields refused, or why the trader may not publish.
    }
  }

  if (!security && !byCriteria)
    return (
      <p className="p-2 font-sans text-data text-secondary">
        {t('rfqTrading.newRequest.noSecurity')}
      </p>
    )

  return (
    <form
      className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2"
      // Enter in a field submits nothing (screen 22c, point 1): only window ② publishes.
      onSubmit={(event) => event.preventDefault()}
      noValidate
    >
      {startedAt && (
        <EntryLeaveGuard setup={setup} entry={entry} startedAt={startedAt} draftId={draftId} />
      )}
      <PublishWindow
        state={publication}
        onBack={() => setPublication(null)}
        onPublished={(request) => {
          setPublication(null)
          toast.success(
            t('rfqTrading.newRequest.published', {
              number: request.number,
              minutes: entry.duration,
            }),
          )
          onPublished(request)
        }}
      />
      <Field label={t('rfqCriteria.requestType')} group>
        <SegmentedControl
          value={entry.mode}
          onChange={(mode) => update({ mode })}
          options={[
            { value: 'security', label: t('rfqCriteria.types.security') },
            { value: 'criteria', label: t('rfqCriteria.types.criteria') },
          ]}
        />
      </Field>
      {!byCriteria && security && (
        <Field label={t('rfqTrading.newRequest.security')} error={serverErrors?.securityId?.[0]}>
          <Select
            value={entry.securityId}
            onChange={chooseSecurity}
            options={setup.securities.map((candidate) => ({
              value: candidate.id,
              label: candidate.code,
            }))}
          />
        </Field>
      )}
      <Field
        label={t('rfqTrading.newRequest.side')}
        hint={byCriteria ? t('rfqCriteria.buyOnly') : undefined}
        group
      >
        <SegmentedControl
          value={byCriteria ? 'buy' : entry.side}
          onChange={(side) => update({ side })}
          options={[
            { value: 'buy', label: t('rfqTrading.side.buy'), tone: 'up' },
            { value: 'sell', label: t('rfqTrading.side.sell'), tone: 'down', disabled: byCriteria },
          ]}
        />
      </Field>
      <Field
        label={byCriteria ? t('rfqCriteria.amount') : t('rfqTrading.newRequest.faceAmount')}
        hint={t('rfqRules.lot.hint', { lot: format.number(lot, 0) })}
        error={faceError}
      >
        <NumberInput
          value={entry.faceAmount}
          onChange={(faceAmount) => update({ faceAmount })}
          decimals={0}
        />
      </Field>
      {byCriteria ? (
        <CriteriaFields
          draft={entry.criteria}
          onChange={(criteria) => update({ criteria })}
          errors={{
            minYield: serverErrors?.minYield?.[0],
            maxMaturityYears: serverErrors?.maxMaturityYears?.[0],
            countries: serverErrors?.countries?.[0],
            securityTypes: serverErrors?.securityTypes?.[0],
          }}
        />
      ) : (
        <Field label={t('rfqTrading.newRequest.quoteType')} error={serverErrors?.quoteType?.[0]}>
          <Select
            value={entry.quoteType}
            onChange={(quoteType) => update({ quoteType })}
            options={(security?.quoteTypes ?? []).map((type) => ({
              value: type,
              label: t(`rfqTrading.quoteType.${type}`),
            }))}
          />
        </Field>
      )}
      <Field
        label={t('rfqTrading.newRequest.settlementDate')}
        error={serverErrors?.settlementDate?.[0]}
      >
        <Select
          value={entry.settlementDate}
          onChange={(settlementDate) => update({ settlementDate })}
          options={setup.settlementDates.map((date) => ({
            value: date,
            label: format.isoDate(date),
          }))}
        />
      </Field>
      <Field label={t('rfqTrading.newRequest.duration')}>
        <Select
          value={String(entry.duration)}
          onChange={(minutes) => update({ duration: Number(minutes) })}
          options={DURATIONS.map((minutes) => ({
            value: String(minutes),
            label: t('rfqTrading.newRequest.minutes', { count: minutes }),
          }))}
        />
      </Field>
      <Field label={t('rfqTrading.newRequest.svt')} error={serverErrors?.svtId?.[0]}>
        <Select
          value={entry.svtId}
          onChange={(svtId) => update({ svtId })}
          disabled={!setup.canTrade}
          options={
            setup.canTrade
              ? setup.svts.map((svt) => ({
                  value: svt.id,
                  label: t('rfq.mySvts.svtName', { name: svt.name }),
                }))
              : [{ value: '', label: t('rfqTrading.newRequest.noSvtOption') }]
          }
        />
      </Field>
      <EndClientFields
        value={entry}
        onChange={update}
        disabled={!setup.canTrade}
        errors={{
          account: needed(entry.account, 'account'),
          clientCategory: needed(entry.clientCategory, 'clientCategory'),
          clientResidence: needed(entry.clientResidence, 'clientResidence'),
        }}
      />
      <Field label={t('rfqTrading.newRequest.anonymous')} group>
        <SegmentedControl
          value={entry.anonymous ? 'yes' : 'no'}
          onChange={(value) => update({ anonymous: value === 'yes' })}
          options={[
            { value: 'yes', label: t('rfqTrading.newRequest.yes') },
            { value: 'no', label: t('rfqTrading.newRequest.no') },
          ]}
        />
      </Field>
      <Field
        label={
          <span className="flex justify-between gap-2">
            {t('rfqCompletion.newRequest.minimum')}
            <span className="text-label text-secondary">{t('rfqCriteria.optional')}</span>
          </span>
        }
        error={completionError}
      >
        <NumberInput
          value={entry.minCompletion}
          onChange={(minCompletion) => update({ minCompletion })}
          decimals={0}
          suffix="%"
        />
      </Field>
      <Checkbox
        checked={entry.excludeNewcomers}
        onChange={(excludeNewcomers) => update({ excludeNewcomers })}
        label={t('rfqCompletion.newRequest.excludeNewcomers')}
      />
      {byCriteria ? (
        <>
          <p
            className={clsx('font-sans text-data', eligibleCount === 0 ? 'text-down' : 'text-info')}
            aria-live="polite"
          >
            {eligibleCount === null
              ? ' '
              : eligibleCount === 0
                ? t('rfqCriteria.noneEligible')
                : t('rfqCriteria.eligible', { count: eligibleCount })}
          </p>
          <p className="border px-2 py-1 font-sans text-label text-secondary">
            {t('rfqCriteria.emptyNote')}
          </p>
        </>
      ) : (
        <p className="flex flex-wrap justify-between gap-2 font-sans text-data">
          <span className="text-secondary">{t('rfqTrading.newRequest.reference')}</span>
          <span className="font-mono tabular-nums text-info">
            {reference
              ? `${formatQuote(reference.price, locale)} · ${format.number(reference.ratePct, 2)}%`
              : t('rfqTrading.newRequest.noReference')}
          </span>
        </p>
      )}
      <p className="font-sans text-label text-secondary">
        {t(tradingClosedNote(setup.closedReason) ?? 'rfqTrading.newRequest.note')}
      </p>
      {otherError && (
        <p role="alert" className="font-sans text-data text-down">
          {otherError}
        </p>
      )}
      <div className="mt-auto flex flex-col gap-2">
        {draftId && keptUntil && (
          <p className="flex flex-wrap items-center justify-between gap-2 font-sans text-label text-secondary">
            {t('rfqEntry.drafts.until', {
              date: format.date(keptUntil),
              time: format.time(keptUntil),
            })}
            <Button
              size="sm"
              variant="link"
              busy={discard.isPending}
              onClick={() =>
                discard.mutate(draftId, {
                  onSuccess: () => {
                    toast.success(t('rfqEntry.drafts.discarded'))
                    onDiscarded?.()
                  },
                })
              }
            >
              {t('rfqEntry.drafts.discard')}
            </Button>
          </p>
        )}
        <Button
          variant="primary"
          className="w-full"
          busy={save.isPending || confirmation.isPending}
          disabled={!setup.canTrade || (byCriteria && eligibleCount === 0)}
          onClick={() => void openWindow()}
        >
          {t('rfqTrading.newRequest.publish')}
        </Button>
      </div>
    </form>
  )
}
