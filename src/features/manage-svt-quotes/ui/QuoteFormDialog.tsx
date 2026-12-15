import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fitsLot, lotOf } from '@/entities/rfq'
import { spreadUnit, useAmendSvtQuote, usePostSvtQuote } from '@/entities/svt-quote'
import { isApiError } from '@/shared/api'
import type { SvtQuoteDeskDto, SvtQuoteDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { Select } from '@/shared/ui/form/Select'
import { toast } from '@/shared/ui/toast'
import { validityChoices } from '../lib/validity'

interface QuoteFormDialogProps {
  open: boolean
  onClose: () => void
  desk: SvtQuoteDeskDto
  /** The quote amended; none to post one. */
  quote: SvtQuoteDto | null
}

/**
 * "My quotes"' form (spec, screen 45: "security, bid and offer, sizes, firm or indicative,
 * validity (end of session by default)"): a BTA quoted in rate, an OTA in clean price; a firm
 * quote states both sizes, in lots; the server checks the rest, said on each field.
 */
export function QuoteFormDialog({ open, onClose, desk, quote }: QuoteFormDialogProps) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t(quote ? 'rfqQuotes.mine.form.amendTitle' : 'rfqQuotes.mine.form.postTitle')}
      width={440}
    >
      <QuoteForm desk={desk} quote={quote} onDone={onClose} />
    </Dialog>
  )
}

function QuoteForm({
  desk,
  quote,
  onDone,
}: {
  desk: SvtQuoteDeskDto
  quote: SvtQuoteDto | null
  onDone: () => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const post = usePostSvtQuote()
  const amend = useAmendSvtQuote()
  const [securityId, setSecurityId] = useState(quote?.security.id ?? desk.quotable[0]?.id ?? '')
  const [firm, setFirm] = useState(quote?.firm ?? true)
  const [bid, setBid] = useState<number | null>(quote?.bid ?? null)
  const [ask, setAsk] = useState<number | null>(quote?.ask ?? null)
  const [bidSize, setBidSize] = useState<number | null>(quote?.bidSize ?? null)
  const [askSize, setAskSize] = useState<number | null>(quote?.askSize ?? null)
  const [now] = useState(() => Date.now())
  const choices = validityChoices(desk.sessionEnd, now)
  const [validUntil, setValidUntil] = useState(choices[0]!)
  const [submitted, setSubmitted] = useState(false)

  const security = quote?.security ?? desk.quotable.find((line) => line.id === securityId)
  const bill = security?.instrument === 'BTA'
  const lot = lotOf(bill ? 'BTA' : 'OTA')
  const error = post.error ?? amend.error
  const serverErrors = isApiError(error, 400) ? error.problem.errors : undefined
  const otherError = error && !isApiError(error, 400) ? error.message : undefined
  const required = t('rfqQuotes.mine.form.required')
  const sizeError = (size: number | null, field: 'bidSize' | 'askSize') =>
    (submitted && firm && size === null ? required : undefined) ??
    (size !== null && !fitsLot(size, lot)
      ? t('rfqRules.lot.error', {
          instrument: security?.instrument ?? '',
          lot: format.number(lot, 0),
        })
      : undefined) ??
    serverErrors?.[field]?.[0]
  const errors = {
    bid: (submitted && bid === null ? required : undefined) ?? serverErrors?.bid?.[0],
    ask: (submitted && ask === null ? required : undefined) ?? serverErrors?.ask?.[0],
    bidSize: sizeError(bidSize, 'bidSize'),
    askSize: sizeError(askSize, 'askSize'),
  }
  const unit = bill ? '%' : undefined

  const submit = () => {
    setSubmitted(true)
    if (!security || bid === null || ask === null) return
    if (firm && (errors.bidSize || errors.askSize || bidSize === null || askSize === null)) return
    const input = {
      bid,
      ask,
      bidSize: firm ? bidSize : null,
      askSize: firm ? askSize : null,
      firm,
      validUntil,
    }
    const done = () => {
      toast.success(t(quote ? 'rfqQuotes.mine.amended' : 'rfqQuotes.mine.posted'))
      onDone()
    }
    if (quote) amend.mutate({ id: quote.id, input }, { onSuccess: done })
    else post.mutate({ ...input, securityId: security.id }, { onSuccess: done })
  }

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <DialogBody>
        {quote ? (
          <p className="font-mono text-data text-accent-amber">{quote.security.code}</p>
        ) : (
          <Field label={t('rfqQuotes.mine.form.security')} error={serverErrors?.securityId?.[0]}>
            <Select
              value={securityId}
              onChange={setSecurityId}
              options={desk.quotable.map((line) => ({ value: line.id, label: line.code }))}
            />
          </Field>
        )}
        <p className="text-label text-secondary">
          {t(bill ? 'rfqQuotes.mine.form.btaNote' : 'rfqQuotes.mine.form.otaNote')}
        </p>
        <Field label={t('rfqQuotes.mine.form.kind')} group>
          <SegmentedControl<'firm' | 'indicative'>
            value={firm ? 'firm' : 'indicative'}
            onChange={(kind) => setFirm(kind === 'firm')}
            options={[
              { value: 'firm', label: t('rfqQuotes.type.firm') },
              { value: 'indicative', label: t('rfqQuotes.type.indicative') },
            ]}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('rfqQuotes.mine.form.bid')} error={errors.bid}>
            <NumberInput value={bid} onChange={setBid} decimals={2} suffix={unit} />
          </Field>
          <Field label={t('rfqQuotes.mine.form.ask')} error={errors.ask}>
            <NumberInput value={ask} onChange={setAsk} decimals={2} suffix={unit} />
          </Field>
          <Field
            label={t('rfqQuotes.mine.form.bidSize')}
            error={errors.bidSize}
            hint={firm ? undefined : t('rfqQuotes.mine.form.sizeOptional')}
          >
            <NumberInput value={bidSize} onChange={setBidSize} decimals={0} suffix="XAF" />
          </Field>
          <Field
            label={t('rfqQuotes.mine.form.askSize')}
            error={errors.askSize}
            hint={firm ? undefined : t('rfqQuotes.mine.form.sizeOptional')}
          >
            <NumberInput value={askSize} onChange={setAskSize} decimals={0} suffix="XAF" />
          </Field>
        </div>
        {bid !== null && ask !== null && (
          <p className="font-mono text-label text-secondary">
            {t('rfqQuotes.mine.form.spread', {
              spread: format.number(bill ? (bid - ask) * 100 : (ask - bid) * 100, 0),
              unit: spreadUnit(security?.instrument ?? 'OTA'),
            })}
          </p>
        )}
        <Field label={t('rfqQuotes.mine.form.validUntil')} error={serverErrors?.validUntil?.[0]}>
          <Select
            value={validUntil}
            onChange={setValidUntil}
            options={choices.map((at, index) => ({
              value: at,
              label:
                index === 0
                  ? t('rfqQuotes.mine.form.sessionEnd', { time: format.time(at) })
                  : format.time(at),
            }))}
          />
        </Field>
        {otherError && (
          <p role="alert" className="text-data text-down">
            {otherError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {t('rfqQuotes.mine.form.cancel')}
        </Button>
        <Button type="submit" variant="primary" busy={post.isPending || amend.isPending}>
          {t(quote ? 'rfqQuotes.mine.form.amend' : 'rfqQuotes.mine.form.post')}
        </Button>
      </DialogFooter>
    </form>
  )
}
