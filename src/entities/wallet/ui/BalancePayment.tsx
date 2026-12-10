import { Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { useWallet } from '../api/queries'
import { shortfall } from '../lib/wallet'
import { openTopUpDialog } from '../model/topUpDialog'

/**
 * The balance a payment is taken from, at a checkout or a purchase (ROADMAP step 84): what it
 * holds and, when it does not cover the amount, what it lacks with a way to top it up; the dialog
 * of the payment stays open meanwhile, and the balance is read again once the hub credits it.
 */
export function BalancePayment({ amount, hint }: { amount: number; hint: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const wallet = useWallet()
  const xaf = (value: number) => t('wallet.xaf', { amount: format.number(value, 0) })
  if (wallet.isPending)
    return (
      <p role="status" className="font-sans text-data text-secondary">
        {t('wallet.loading')}
      </p>
    )
  if (!wallet.data)
    return (
      <p role="alert" className="font-sans text-label text-down">
        {wallet.error?.message ?? t('wallet.unavailable')}
      </p>
    )
  const missing = shortfall(wallet.data.balance, amount)
  return (
    <div className="flex flex-col gap-1.5 border px-2 py-1.5 font-sans text-data">
      <p className="flex items-center gap-1.5">
        <Wallet aria-hidden className="size-3.5 shrink-0 text-secondary" />
        {t('wallet.current')}
        <span className="ml-auto font-mono font-semibold">{xaf(wallet.data.balance)}</span>
      </p>
      {missing > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="alert" className="text-down">
            {t('wallet.missing', { amount: xaf(missing) })}
          </p>
          <Button size="sm" onClick={() => openTopUpDialog({ missing })}>
            {t('wallet.topUp')}
          </Button>
        </div>
      ) : (
        <p className="text-secondary">{hint}</p>
      )}
    </div>
  )
}
