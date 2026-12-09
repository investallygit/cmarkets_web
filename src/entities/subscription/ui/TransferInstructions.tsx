import { Copy, FlaskConical, LoaderCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PaymentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { formatMobileMoneyNumber } from '@/shared/lib/phone'
import { toast } from '@/shared/ui/toast'

/**
 * What the payer of a mobile money payment by transfer does (ROADMAP step 81): send its amount to
 * one of CMarkets' numbers, from the number given, before the payment expires, writing in the
 * transfer the reference drawn for the payment (step 82). CMarkets Payments reads the SMS of the
 * transfer and the payment is confirmed; the dialog follows it meanwhile. A payment by bank
 * transfer shows CMarkets' account instead, which the payments team watches (step 83). On the demo
 * site the same shows, marked as the demo's: the payment confirms by itself.
 */
export function TransferInstructions({ payment }: { payment: PaymentDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const transfer = payment.transfer
  if (!transfer) return null
  const bank = transfer.bank
  const amount = t('mobileMoney.amount', { amount: format.number(payment.amount, 0) })
  const copy = (value: string) =>
    void navigator.clipboard.writeText(value).then(
      () => toast.success(t('mobileMoney.copied', { value })),
      () => undefined,
    )
  return (
    <div className="flex flex-col gap-2">
      {transfer.simulated && (
        <p className="flex items-start gap-2 border border-accent-amber px-2 py-1.5 font-sans text-data text-accent-amber">
          <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('mobileMoney.simulated')}
        </p>
      )}
      <p role="status" className="flex items-start gap-2 font-sans text-label">
        <LoaderCircle
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-info motion-safe:animate-spin"
        />
        {bank ? t('bankTransfer.send', { amount }) : t('mobileMoney.send', { amount })}
      </p>
      {bank ? (
        <dl
          aria-label={t('bankTransfer.account')}
          className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border px-2 py-1.5 font-sans text-data"
        >
          <dt className="text-secondary">{t('bankTransfer.bank')}</dt>
          <dd>{bank.bank}</dd>
          {bank.holder && (
            <>
              <dt className="text-secondary">{t('bankTransfer.holder')}</dt>
              <dd>{bank.holder}</dd>
            </>
          )}
          <dt className="text-secondary">{t('bankTransfer.iban')}</dt>
          <dd className="flex items-center gap-1">
            <span className="font-mono font-semibold break-all">{bank.iban}</span>
            <button
              type="button"
              onClick={() => copy(bank.iban)}
              aria-label={t('bankTransfer.copyIban')}
              className="inline-flex size-6 shrink-0 items-center justify-center text-secondary outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-accent-amber"
            >
              <Copy aria-hidden className="size-4" />
            </button>
          </dd>
          {bank.bic && (
            <>
              <dt className="text-secondary">BIC</dt>
              <dd className="font-mono">{bank.bic}</dd>
            </>
          )}
        </dl>
      ) : (
        <ul aria-label={t('mobileMoney.numbers')} className="flex flex-col gap-1">
          {transfer.to.map((number) => (
            <li
              key={number.number}
              className="flex flex-wrap items-baseline justify-between gap-x-3 border px-2 py-1.5"
            >
              <span className="font-sans text-data text-secondary">
                {t(`mobileMoney.operators.${number.operator}`)}
              </span>
              <span className="font-mono text-figure font-semibold">
                {formatMobileMoneyNumber(number.number)}
              </span>
              <span className="w-full font-sans text-data text-secondary">{number.holderName}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-sans text-data">
        {transfer.from && (
          <>
            <dt className="text-secondary">{t('mobileMoney.from')}</dt>
            <dd className="font-mono">{formatMobileMoneyNumber(transfer.from)}</dd>
          </>
        )}
        <dt className="text-secondary">{t('mobileMoney.amountLabel')}</dt>
        <dd className="font-mono text-accent-amber">{amount}</dd>
        {transfer.reference && (
          <>
            <dt className="text-secondary">{t('mobileMoney.reference')}</dt>
            <dd className="flex items-center gap-1">
              <span className="font-mono text-figure font-semibold tracking-wider">
                {transfer.reference}
              </span>
              <button
                type="button"
                onClick={() => copy(transfer.reference ?? '')}
                aria-label={t('mobileMoney.copyReference')}
                className="inline-flex size-6 items-center justify-center text-secondary outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-accent-amber"
              >
                <Copy aria-hidden className="size-4" />
              </button>
            </dd>
          </>
        )}
        <dt className="text-secondary">{t('mobileMoney.before')}</dt>
        <dd className="font-mono">
          {format.date(transfer.deadline)} {format.time(transfer.deadline)}
        </dd>
      </dl>
      {transfer.reference && (
        <p className="font-sans text-data text-secondary">
          {bank ? t('bankTransfer.referenceHint') : t('mobileMoney.referenceHint')}
        </p>
      )}
      <p className="font-sans text-data text-secondary">
        {bank ? t('bankTransfer.hint') : t('mobileMoney.hint')}
      </p>
    </div>
  )
}
