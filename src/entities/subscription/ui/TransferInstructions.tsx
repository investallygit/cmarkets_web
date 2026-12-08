import { LoaderCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PaymentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { formatMobileMoneyNumber } from '@/shared/lib/phone'

/**
 * What the payer of a mobile money payment by transfer does (ROADMAP step 81): send its amount to
 * one of CMarkets' numbers, from the number given, before the payment expires. CMarkets Payments
 * reads the SMS of the transfer and the payment is confirmed; the dialog follows it meanwhile.
 */
export function TransferInstructions({ payment }: { payment: PaymentDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const transfer = payment.transfer
  if (!transfer) return null
  const amount = t('mobileMoney.amount', { amount: format.number(payment.amount, 0) })
  return (
    <div className="flex flex-col gap-2">
      <p role="status" className="flex items-start gap-2 font-sans text-label">
        <LoaderCircle
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-info motion-safe:animate-spin"
        />
        {t('mobileMoney.send', { amount })}
      </p>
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
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-sans text-data">
        {transfer.from && (
          <>
            <dt className="text-secondary">{t('mobileMoney.from')}</dt>
            <dd className="font-mono">{formatMobileMoneyNumber(transfer.from)}</dd>
          </>
        )}
        <dt className="text-secondary">{t('mobileMoney.amountLabel')}</dt>
        <dd className="font-mono text-accent-amber">{amount}</dd>
        <dt className="text-secondary">{t('mobileMoney.before')}</dt>
        <dd className="font-mono">
          {format.date(transfer.deadline)} {format.time(transfer.deadline)}
        </dd>
      </dl>
      <p className="font-sans text-data text-secondary">{t('mobileMoney.hint')}</p>
    </div>
  )
}
