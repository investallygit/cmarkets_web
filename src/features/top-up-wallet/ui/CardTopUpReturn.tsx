import { CircleCheck, CircleX, Info, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isTopUpId, useCardTopUp } from '@/entities/wallet'
import { isApiError } from '@/shared/api'
import type { CardTopUpStatusDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'

/** After this long without an answer, the client hears that Stripe takes longer than usual. */
const SLOW_MS = 30_000

/**
 * The client back from Stripe's page (ROADMAP step 85): `?topUp=ctu_…` on the page they left,
 * `&cancelled=1` when they came back without paying. The top-up's state is asked until the hub has
 * credited it or it ended; closing takes the parameters off the address, the page staying as it was.
 */
export function CardTopUpReturn() {
  const { t } = useTranslation()
  const [params, update] = useSearchParamsUpdate()
  const raw = params.get('topUp')
  const cancelled = params.get('cancelled') === '1'
  const topUpId = isTopUpId(raw) ? raw : null
  const status = useCardTopUp(cancelled ? null : topUpId)
  const close = () => update((current) => withParams(current, { topUp: '', cancelled: '' }))
  if (raw === null) return null
  return (
    <Dialog open onClose={close} title={t('wallet.cardReturn.title')} width={440}>
      <DialogBody>
        {cancelled ? (
          <Message tone="info">{t('wallet.cardReturn.cancelled')}</Message>
        ) : topUpId === null || isApiError(status.error, 404) ? (
          <Message tone="down">{t('wallet.cardReturn.unknown')}</Message>
        ) : status.error ? (
          <Message tone="down">{status.error.message}</Message>
        ) : (
          <Outcome status={status.data} />
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={close}>
          {t('common.close')}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

function Outcome({ status }: { status: CardTopUpStatusDto | undefined }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_MS)
    return () => window.clearTimeout(timer)
  }, [])
  if (status?.status === 'credited')
    return (
      <Message tone="up">
        {status.amount === null
          ? t('wallet.cardReturn.creditedPlain')
          : t('wallet.cardReturn.credited', {
              amount: t('wallet.xaf', { amount: format.number(status.amount, 0) }),
            })}
      </Message>
    )
  if (status?.status === 'failed' || status?.status === 'expired')
    return (
      <Message tone="down">
        {t('wallet.cardReturn.failed', {
          reason: t(`wallet.cardReturn.reasons.${status.failureReason ?? 'other'}`),
        })}
      </Message>
    )
  return (
    <div className="flex flex-col gap-2">
      <p role="status" className="flex items-center gap-2 font-sans text-data">
        <LoaderCircle
          aria-hidden
          className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
        />
        {status?.status === 'paid'
          ? t('wallet.cardReturn.paid')
          : t('wallet.cardReturn.confirming')}
      </p>
      {slow && <p className="font-sans text-data text-secondary">{t('wallet.cardReturn.slow')}</p>}
    </div>
  )
}

function Message({ tone, children }: { tone: 'up' | 'down' | 'info'; children: string }) {
  const Icon = tone === 'up' ? CircleCheck : tone === 'down' ? CircleX : Info
  return (
    <p
      role={tone === 'down' ? 'alert' : 'status'}
      className={`flex items-start gap-2 font-sans text-data ${tone === 'up' ? 'text-up' : tone === 'down' ? 'text-down' : 'text-primary'}`}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}
