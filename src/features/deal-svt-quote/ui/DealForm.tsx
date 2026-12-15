import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  EndClientFields,
  endClientOf,
  fitsLot,
  formatFace,
  formatQuote,
  lotOf,
  NO_END_CLIENT,
  useDescribeEndClient,
  useRfqPricing,
  type EndClientEntry,
} from '@/entities/rfq'
import { securitiesOf, settlementOf, sideOf } from '@/entities/svt-quote'
import { isApiError } from '@/shared/api'
import type { RfqSide, SvtQuoteDeskDto, SvtQuoteDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { Select } from '@/shared/ui/form/Select'
import { SummaryDialog } from '@/shared/ui/SummaryDialog'
import { useDealWindow } from '../model/useDealWindow'

interface DealFormProps {
  quote: SvtQuoteDto
  desk: SvtQuoteDeskDto
}

/**
 * Screen 45's deal panel (spec: "Side, face amount (lot and posted size checked), number of
 * securities, value date (T+2 by default), own or third-party account, end client category and
 * residence, settlement SVT; clean price, accrued interest, dirty price, yield, settlement amount;
 * Deal at posted price button"; ROADMAP decision 105). The buyer takes the offer, the seller hits
 * the bid; window ② then deals, the agreement awaiting the dealer's SVT alone.
 */
export function DealForm({ quote, desk }: DealFormProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const describeEndClient = useDescribeEndClient()
  const [side, setSide] = useState<RfqSide>('buy')
  const [face, setFace] = useState<number | null>(null)
  const [valueDate, setValueDate] = useState(desk.defaultValueDate)
  const [endClient, setEndClient] = useState<EndClientEntry>(NO_END_CLIENT)
  const [svtId, setSvtId] = useState(desk.svts[0]?.id ?? '')
  const [submitted, setSubmitted] = useState(false)
  const deal = useDealWindow(quote.id, () => {
    setFace(null)
    setSubmitted(false)
  })

  const bill = quote.security.instrument === 'BTA'
  const { value, size } = sideOf(quote, side)
  const lot = lotOf(quote.security.instrument === 'OTA' ? 'OTA' : 'BTA')
  const pricing = useRfqPricing({
    securityId: quote.security.id,
    settlementDate: valueDate,
    quoteType: bill ? 'rate' : 'price',
    value,
  })
  const priced = pricing.data?.quote ?? null
  const accrued = pricing.data?.accruedInterest ?? 0
  const settlement = priced && face ? settlementOf(priced.price, accrued, face) : null

  const serverErrors = isApiError(deal.error, 400) ? deal.error.problem.errors : undefined
  const otherError = deal.error && !isApiError(deal.error, 400) ? deal.error.message : undefined
  const faceError =
    (submitted && face === null ? t('rfqQuotes.deal.faceRequired') : undefined) ??
    (face !== null && !fitsLot(face, lot)
      ? t('rfqRules.lot.error', {
          instrument: quote.security.instrument,
          lot: format.number(lot, 0),
        })
      : undefined) ??
    (face !== null && face > (size ?? 0)
      ? t('rfqQuotes.deal.beyondSize', { size: formatFace(size ?? 0, locale) })
      : undefined) ??
    serverErrors?.faceAmount?.[0]
  const client = endClientOf(endClient)
  const required = t('rfqRules.endClient.required')
  const endClientErrors = {
    account: (submitted && !endClient.account ? required : undefined) ?? serverErrors?.account?.[0],
    clientCategory:
      (submitted && !endClient.clientCategory ? required : undefined) ??
      serverErrors?.clientCategory?.[0],
    clientResidence:
      (submitted && !endClient.clientResidence ? required : undefined) ??
      serverErrors?.clientResidence?.[0],
  }
  const svtName = desk.svts.find((svt) => svt.id === svtId)?.name ?? ''
  const percent = (rate: number) => `${formatQuote(rate, locale)} %`

  const submit = () => {
    setSubmitted(true)
    if (face === null || faceError || !client || !svtId || !priced) return
    deal.open({
      input: {
        side,
        faceAmount: face,
        valueDate,
        account: client.account,
        clientCategory: client.category,
        clientResidence: client.residence,
        settlementSvtId: svtId,
      },
      rows: [
        { label: t('rfqQuotes.deal.window.security'), value: quote.security.code, tone: 'accent' },
        {
          label: t('rfqQuotes.deal.window.side'),
          value: t(`rfqQuotes.deal.window.sides.${side}`, { svt: quote.svt.name }),
          tone: side === 'buy' ? 'up' : 'down',
        },
        { label: t('rfqQuotes.deal.face'), value: `XAF ${format.number(face, 0)}` },
        {
          label: t('rfqQuotes.deal.window.price'),
          value: bill ? percent(value) : formatQuote(value, locale),
        },
        { label: t('rfqQuotes.deal.valueDate'), value: format.isoDate(valueDate) },
        {
          label: t('rfqQuotes.deal.settlementAmount'),
          value: settlement ? `XAF ${format.number(settlement.amount, 0)}` : '—',
          tone: 'accent',
        },
        { label: t('rfqQuotes.deal.svt'), value: svtName },
        { label: t('rfqRules.endClient.title'), value: describeEndClient(client) },
      ],
    })
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div>
        <p className="font-mono text-data text-primary">
          {t(`rfqQuotes.deal.headline.${side}`, {
            security: quote.security.code,
            svt: quote.svt.name,
            value: bill ? percent(value) : formatQuote(value, locale),
          })}
        </p>
        <p className="font-mono text-label text-secondary">
          {t('rfqRules.ciuIsin', {
            ciu: quote.security.ciu ?? '—',
            isin: quote.security.isin ?? '—',
          })}
        </p>
      </div>
      <Field label={t('rfqQuotes.deal.side')} group>
        <SegmentedControl<RfqSide>
          value={side}
          onChange={setSide}
          options={[
            { value: 'buy', label: t('rfqQuotes.deal.buy'), tone: 'up' },
            { value: 'sell', label: t('rfqQuotes.deal.sell'), tone: 'down' },
          ]}
        />
      </Field>
      <Field
        label={t('rfqQuotes.deal.face')}
        error={faceError}
        hint={t('rfqQuotes.deal.faceHint', {
          lot: format.number(lot, 0),
          size: formatFace(size ?? 0, locale),
          securities: face ? format.number(securitiesOf(face), 0) : '—',
        })}
      >
        <NumberInput value={face} onChange={setFace} decimals={0} suffix="XAF" />
      </Field>
      <Field label={t('rfqQuotes.deal.valueDate')} error={serverErrors?.valueDate?.[0]}>
        <Select
          value={valueDate}
          onChange={setValueDate}
          options={desk.valueDates.map((date) => ({
            value: date,
            label:
              date === desk.defaultValueDate
                ? t('rfqQuotes.deal.defaultDate', { date: format.isoDate(date) })
                : format.isoDate(date),
          }))}
        />
      </Field>
      <EndClientFields
        value={endClient}
        onChange={(change) => setEndClient((current) => ({ ...current, ...change }))}
        errors={endClientErrors}
      />
      <Field label={t('rfqQuotes.deal.svt')} error={serverErrors?.settlementSvtId?.[0]}>
        <Select
          value={svtId}
          onChange={setSvtId}
          options={desk.svts.map((svt) => ({ value: svt.id, label: svt.name }))}
        />
      </Field>
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t pt-2 font-mono text-data">
        <dt className="text-secondary">{t('rfqQuotes.deal.cleanPrice')}</dt>
        <dd className="text-right tabular-nums">{priced ? format.number(priced.price, 4) : '—'}</dd>
        <dt className="text-secondary">{t('rfqQuotes.deal.accrued')}</dt>
        <dd className="text-right tabular-nums">{priced ? format.number(accrued, 4) : '—'}</dd>
        <dt className="text-secondary">{t('rfqQuotes.deal.dirtyPrice')}</dt>
        <dd className="text-right tabular-nums">
          {priced ? format.number(priced.price + accrued, 4) : '—'}
        </dd>
        <dt className="text-secondary">
          {t(bill ? 'rfqQuotes.deal.rate' : 'rfqQuotes.deal.yield')}
        </dt>
        <dd className="text-right tabular-nums">{priced ? percent(priced.ratePct) : '—'}</dd>
        <dt className="text-secondary">{t('rfqQuotes.deal.settlementAmount')}</dt>
        <dd className="text-right text-accent-amber tabular-nums">
          {settlement ? `XAF ${format.number(settlement.amount, 0)}` : '—'}
        </dd>
      </dl>
      {otherError && (
        <p role="alert" className="text-data text-down">
          {otherError}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={!size}>
        {t('rfqQuotes.deal.submit')}
      </Button>
      <SummaryDialog
        open={deal.pending !== null}
        title={t('rfqQuotes.deal.window.title')}
        intro={t('rfqQuotes.deal.window.intro')}
        rows={deal.pending?.rows ?? []}
        notice={t('rfqQuotes.deal.window.notice')}
        backLabel={t('rfqQuotes.deal.window.back')}
        confirmLabel={t('rfqQuotes.deal.window.confirm')}
        busy={deal.busy}
        onBack={deal.back}
        onConfirm={deal.confirm}
      />
    </form>
  )
}
