import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  answerSide,
  EndClientFields,
  endClientOf,
  fitsLot,
  formatFace,
  lotOf,
  type EndClientEntry,
  formatQuote,
  quoteDecimals,
  quotedValue,
  RESPONSE_TONES,
  tradingClosedNote,
  useDescribeEndClient,
  useRfqPricing,
  useServerNow,
} from '@/entities/rfq'
import { isApiError } from '@/shared/api'
import type {
  LicensedSvtDto,
  RfqBoardItemDto,
  RfqQuoteType,
  RfqTradingClosed,
} from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'
import { useAnswerWindow } from '../model/useAnswerWindow'
import { AnswerWindow } from './AnswerWindow'
import { CriteriaAnswerForm } from './CriteriaAnswerForm'
import { WithdrawAnswerButton } from './WithdrawAnswerButton'

/** How long an answer stays firm, in minutes (1 to 40: the request's life). */
const VALIDITIES = [1, 2, 5, 10, 15, 30] as const

/** The other side of a quote: a rate's or a yield's price, a price's yield. */
const WORKED_OUT: Readonly<Record<RfqQuoteType, RfqQuoteType>> = {
  rate: 'price',
  yield: 'price',
  price: 'yield',
}

interface RfqAnswerFormProps {
  request: RfqBoardItemDto
  /** The trader's confirmed SVTs, of which one is chosen for the trade. */
  svts: LicensedSvtDto[]
  /** With a confirmed SVT: a trader without one reads the board only. */
  canAnswer: boolean
  /** Why it may not answer (ROADMAP decisions 64 and 65), said in place of the form's note. */
  closedReason: RfqTradingClosed | null
  minimumTradingAmount: number
}

/**
 * Screen 22's answer form under the board (spec section 9; API POST and PUT /rfq/{id}/responses):
 * a price or a rate in the request's quote type, the other worked out by CMarket (a BTA's price on
 * 360 days, an OTA's through the calculator of section 14.1), a quantity up to the face amount, the
 * responder's SVT and a validity; sent, then improved (the price kept or bettered) or withdrawn
 * until the requester confirms. A colleague's request is read, not answered. A request by criteria
 * gets its own form, a security of its eligible list offered (sixth version).
 */
export function RfqAnswerForm(props: RfqAnswerFormProps) {
  const { request } = props
  return request.mode === 'criteria' && request.criteria ? (
    <CriteriaAnswerForm {...props} request={{ ...request, criteria: request.criteria }} />
  ) : (
    <SecurityAnswerForm {...props} />
  )
}

function SecurityAnswerForm({
  request,
  svts,
  canAnswer,
  closedReason,
  minimumTradingAmount,
}: RfqAnswerFormProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const now = useServerNow()
  const describeClient = useDescribeEndClient()
  const [submitted, setSubmitted] = useState(false)
  const answer = useAnswerWindow(request, () => setSubmitted(false))
  const mine = request.myResponse
  const inForce = mine !== null && (mine.status === 'sent' || mine.status === 'improved')
  const live = inForce && Date.parse(mine.validUntil) > now
  // An answer in force past its validity reads as expired before the job writes it.
  const shownStatus = mine && inForce && !live ? 'expired' : mine?.status
  const [value, setValue] = useState<number | null>(
    mine ? quotedValue(request.quoteType, mine) : null,
  )
  const [quantity, setQuantity] = useState<number | null>(mine?.quantity ?? null)
  const [svtId, setSvtId] = useState(mine?.svt.id ?? svts[0]?.id ?? '')
  // The end client (eighth version, ROADMAP decision 100): chosen for a new answer, kept by an
  // improvement.
  const [client, setClient] = useState<EndClientEntry>({
    account: mine?.endClient?.account ?? '',
    clientCategory: mine?.endClient?.category ?? '',
    clientResidence: mine?.endClient?.residence ?? '',
  })
  // The answer's validity among the choices: the nearest above, 30 minutes at most.
  const [validity, setValidity] = useState(() => {
    const minutes = mine ? Math.round(mine.validitySeconds / 60) : 5
    return String(VALIDITIES.find((choice) => choice >= minutes) ?? 30)
  })

  const typed = useDebouncedValue(value, 300)
  const pricing = useRfqPricing({
    securityId: request.security?.id ?? '',
    settlementDate: request.settlementDate,
    ...(typed !== null && typed > 0 ? { quoteType: request.quoteType, value: typed } : {}),
  })
  const workedOut =
    typed !== null && pricing.data?.quote
      ? quotedValue(WORKED_OUT[request.quoteType], pricing.data.quote)
      : null
  const reference = pricing.data?.reference

  const ownSide =
    answerSide(request.side) === 'buy' ? t('rfqTrading.answer.bid') : t('rfqTrading.answer.offer')
  const open = Date.parse(request.closesAt) > now
  const confirmable = Date.parse(request.expiresAt) > now
  // A new answer meets the requester's completion threshold (sixth version, ROADMAP decision 53);
  // an answer in force is improved or withdrawn as before.
  const belowThreshold = !live && !request.completionAllows
  const blocked =
    !canAnswer || request.ownOrganization || (live ? !confirmable : !open || belowThreshold)
  const least = Math.min(minimumTradingAmount, request.faceAmount)
  // The security's lots (eighth version, ROADMAP decision 98).
  const instrument = request.security?.instrument ?? null
  const lot = lotOf(instrument)
  const quantityInvalid =
    quantity === null ||
    quantity < least ||
    quantity > request.faceAmount ||
    !Number.isInteger(quantity)
  const offLot = !quantityInvalid && !fitsLot(quantity, lot)
  const endClient = endClientOf(client)
  const pending = answer.busy
  const error = answer.error
  const serverErrors = isApiError(error, 400) ? error.problem.errors : undefined
  const valueError =
    (submitted && (value === null || value <= 0)
      ? t('rfqTrading.answer.errors.value')
      : undefined) ?? serverErrors?.value?.[0]
  const quantityError =
    (submitted && quantityInvalid
      ? t('rfqTrading.answer.errors.quantity', {
          minimum: format.number(least, 0),
          face: format.number(request.faceAmount, 0),
        })
      : undefined) ??
    (submitted && offLot
      ? t('rfqRules.lot.error', { instrument: instrument ?? 'BTA', lot: format.number(lot, 0) })
      : undefined) ??
    serverErrors?.quantity?.[0]
  const needed = (chosen: string, field: string) =>
    (submitted && !live && !chosen ? t('rfqRules.endClient.required') : undefined) ??
    serverErrors?.[field]?.[0]
  const otherError = error && !isApiError(error, 400) ? error.message : undefined

  const quoted = request.quoteType
  const label = (type: RfqQuoteType, withSide: boolean) =>
    withSide ? t(`rfqTrading.answer.${type}`, { side: ownSide }) : t(`rfqTrading.quoteType.${type}`)
  const shown = (type: RfqQuoteType, amount: number) =>
    type === 'price'
      ? formatQuote(amount, locale)
      : `${format.number(amount, quoteDecimals(amount))}%`

  // "Send my answer" sends nothing: window ② shows the answer, its own button sends it.
  const check = () => {
    setSubmitted(true)
    if (blocked || value === null || value <= 0 || quantityInvalid || offLot || !svtId) return
    if (!live && !endClient) return
    const svt = svts.find((candidate) => candidate.id === svtId)
    answer.open({
      input: {
        value,
        quantity: quantity!,
        svtId,
        validitySeconds: Number(validity) * 60,
        ...(!live && endClient
          ? {
              account: endClient.account,
              clientCategory: endClient.category,
              clientResidence: endClient.residence,
            }
          : {}),
      },
      responseId: live && mine ? mine.id : null,
      rows: [
        { label: t('rfqEntry.answer.request'), value: request.number },
        {
          label: t('rfqEntry.answer.security'),
          value: request.security?.code ?? '',
          tone: 'accent',
        },
        { label: t(`rfqEntry.answer.${quoted}`), value: shown(quoted, value) },
        ...(workedOut !== null
          ? [
              {
                label: t(`rfqEntry.answer.${WORKED_OUT[quoted]}`),
                value: shown(WORKED_OUT[quoted], workedOut),
              },
            ]
          : []),
        { label: t('rfqEntry.answer.quantity'), value: `${format.number(quantity!, 0)} XAF` },
        { label: t('rfqEntry.answer.svt'), value: svt ? `${svt.name} (SVT)` : '' },
        ...(endClient
          ? [{ label: t('rfqRules.endClient.title'), value: describeClient(endClient) }]
          : []),
        {
          label: t('rfqEntry.answer.validity'),
          value: t('rfqTrading.newRequest.minutes', { count: Number(validity) }),
        },
      ],
    })
  }

  return (
    <form
      className="flex flex-col gap-2 border-t p-2"
      // Enter in a field sends nothing (screen 22c, point 1): window ②'s button alone does.
      onSubmit={(event) => event.preventDefault()}
      noValidate
      aria-label={t('rfqTrading.answer.formLabel', { number: request.number })}
    >
      <AnswerWindow answer={answer} />
      <h3 className="font-sans text-label font-semibold tracking-title text-accent-amber uppercase">
        {t('rfqTrading.answer.title', {
          number: request.number,
          side: t(
            request.side === 'buy'
              ? 'rfqTrading.answer.requesterBuys'
              : 'rfqTrading.answer.requesterSells',
          ),
          face: formatFace(request.faceAmount, locale),
          security: request.security?.code ?? '',
        })}
      </h3>
      {mine && (
        <p className="flex flex-wrap items-center gap-2 font-sans text-data text-secondary">
          <Badge tone={RESPONSE_TONES[shownStatus ?? mine.status]}>
            {t(`rfqTrading.responseStatus.${shownStatus ?? mine.status}`)}
          </Badge>
          <span>
            {t('rfqTrading.answer.mine', {
              value: formatQuote(quotedValue(quoted, mine), locale),
              quantity: formatFace(mine.quantity, locale),
              time: format.time(mine.validUntil, true),
            })}
          </span>
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(5,minmax(0,1fr))]">
        <Field label={label(quoted, true)} error={valueError}>
          <NumberInput
            value={value}
            onChange={setValue}
            decimals={quoteDecimals(value)}
            disabled={blocked}
            suffix={quoted === 'price' ? undefined : '%'}
          />
        </Field>
        <Field label={label(WORKED_OUT[quoted], false)} hint={t('rfqTrading.answer.workedOut')}>
          <NumberInput
            value={workedOut}
            onChange={() => undefined}
            decimals={4}
            readOnly
            disabled
            suffix={WORKED_OUT[quoted] === 'price' ? undefined : '%'}
          />
        </Field>
        <Field
          label={t('rfqTrading.answer.quantity', { face: formatFace(request.faceAmount, locale) })}
          hint={t('rfqRules.lot.hint', { lot: format.number(lot, 0) })}
          error={quantityError}
        >
          <NumberInput value={quantity} onChange={setQuantity} decimals={0} disabled={blocked} />
        </Field>
        <Field label={t('rfqTrading.answer.svt')} error={serverErrors?.svtId?.[0]}>
          <Select
            value={svtId}
            onChange={setSvtId}
            disabled={blocked || svts.length === 0}
            options={
              svts.length > 0
                ? svts.map((svt) => ({
                    value: svt.id,
                    label: t('rfq.mySvts.svtName', { name: svt.name }),
                  }))
                : [{ value: '', label: t('rfqTrading.newRequest.noSvtOption') }]
            }
          />
        </Field>
        <Field label={t('rfqTrading.answer.validity')}>
          <Select
            value={validity}
            onChange={setValidity}
            disabled={blocked}
            options={VALIDITIES.map((minutes) => ({
              value: String(minutes),
              label: t('rfqTrading.answer.validityMinutes', { count: minutes }),
            }))}
          />
        </Field>
      </div>
      <EndClientFields
        row
        value={client}
        onChange={(change) => setClient((current) => ({ ...current, ...change }))}
        disabled={blocked || live}
        errors={{
          account: needed(client.account, 'account'),
          clientCategory: needed(client.clientCategory, 'clientCategory'),
          clientResidence: needed(client.clientResidence, 'clientResidence'),
        }}
      />
      <p className="font-sans text-label text-secondary">
        {reference &&
          `${t('rfqTrading.answer.reference', { value: quoted === 'price' ? formatQuote(reference.price, locale) : `${format.number(reference.ratePct, 2)}%` })} · `}
        {t(`rfqTrading.answer.convention.${quoted}`)}
      </p>
      {otherError && (
        <p role="alert" className="font-sans text-data text-down">
          {otherError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" busy={pending} disabled={blocked} onClick={check}>
          {live ? t('rfqTrading.answer.improve') : t('rfqTrading.answer.send')}
        </Button>
        {live && mine && confirmable && (
          <WithdrawAnswerButton
            requestId={request.id}
            responseId={mine.id}
            number={request.number}
          />
        )}
      </div>
      <p className="font-sans text-label text-secondary">
        {request.ownOrganization
          ? t('rfqTrading.answer.ownOrganization')
          : belowThreshold && open
            ? request.minResponderCompletion !== null
              ? t('rfqCompletion.answer.belowMinimum', {
                  percent: request.minResponderCompletion,
                })
              : t('rfqCompletion.answer.noNewcomers')
            : !canAnswer
              ? t(tradingClosedNote(closedReason) ?? 'rfqTrading.closed.noSvt')
              : !open && !live
                ? t('rfqTrading.answer.closed')
                : t('rfqTrading.answer.note')}
      </p>
    </form>
  )
}
