import { useQueryClient } from '@tanstack/react-query'
import { RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStartDemoData } from '@/entities/platform-settings'
import type { DemoDataAction, DemoDataDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Button } from '@/shared/ui/form/Button'
import { toast } from '@/shared/ui/toast'
import { demoDataLine, demoDataOffers } from '../lib/demoDataState'

const COUNTS = [
  'accounts',
  'securities',
  'news',
  'conversations',
  'publications',
  'requests',
] as const

/**
 * ADMCFG's demo data in one click (client's question of 28 November 2026): what the database
 * holds of it, and the two actions, each after a confirmation. The action runs on the server for
 * a few minutes; once it ends, every screen's data is read again.
 */
export function DemoDataActions({ status }: { status: DemoDataDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const queryClient = useQueryClient()
  const start = useStartDemoData()
  const [asking, setAsking] = useState<DemoDataAction | null>(null)
  const line = demoDataLine(status)
  const offers = demoDataOffers(status)

  // An action that ends while the panel is open: everything it changed is read again.
  const finishedAt = status.last?.finishedAt ?? null
  const seen = useRef(finishedAt)
  const last = status.last
  useEffect(() => {
    if (finishedAt === seen.current) return
    seen.current = finishedAt
    if (!last || !finishedAt) return
    void queryClient.invalidateQueries()
    if (last.succeeded) toast.success(t(`demoData.finished.${last.action}`))
    else
      toast.error(
        t(`demoData.failed.${last.action}`, {
          time: format.time(finishedAt),
          error: last.error ?? '',
        }),
      )
  }, [finishedAt, last, queryClient, t, format])

  return (
    <div className="flex flex-col gap-3 p-3 font-sans text-label">
      <p className="text-text-secondary">{t('demoData.intro')}</p>
      <p className="font-semibold">{t(status.present ? 'demoData.present' : 'demoData.absent')}</p>
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
        {COUNTS.map((key) => (
          <div key={key} className="contents">
            <dt className="text-text-secondary">{t(`demoData.counts.${key}`)}</dt>
            <dd className="text-right font-mono tabular-nums">
              {format.number(status.counts[key], 0)}
            </dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="text-text-secondary">{t('demoData.kept')}</p>
        <ul className="mt-1 font-mono text-caption break-all">
          {status.keptLogins.map((email) => (
            <li key={email}>{email}</li>
          ))}
        </ul>
      </div>
      {status.blocker && (
        <p role="status" className="text-accent-amber">
          {t(`demoData.blocker.${status.blocker}`)}
        </p>
      )}
      {line && (
        <p role="status" className={line.kind === 'failed' ? 'text-down' : undefined}>
          {line.kind === 'failed'
            ? t(`demoData.failed.${line.action}`, { time: format.time(line.at), error: line.error })
            : t(`demoData.${line.kind}.${line.action}`, { time: format.time(line.at) })}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          icon={RotateCcw}
          disabled={!offers.restore}
          busy={status.running?.action === 'restore'}
          onClick={() => setAsking('restore')}
        >
          {t('demoData.restore')}
        </Button>
        <Button
          variant="danger"
          icon={Trash2}
          disabled={!offers.remove}
          busy={status.running?.action === 'remove'}
          onClick={() => setAsking('remove')}
        >
          {t('demoData.remove')}
        </Button>
      </div>
      <ConfirmDialog
        open={asking !== null}
        onClose={() => {
          start.reset()
          setAsking(null)
        }}
        title={t(asking === 'restore' ? 'demoData.restoreTitle' : 'demoData.removeTitle')}
        message={
          <>
            {t(asking === 'restore' ? 'demoData.restoreMessage' : 'demoData.removeMessage')}
            {start.error && (
              <span role="alert" className="mt-2 block text-down">
                {start.error.message}
              </span>
            )}
          </>
        }
        confirmLabel={t(asking === 'restore' ? 'demoData.restore' : 'demoData.remove')}
        tone={asking === 'remove' ? 'danger' : 'primary'}
        busy={start.isPending}
        onConfirm={() => {
          if (asking) start.mutate(asking, { onSuccess: () => setAsking(null) })
        }}
      />
    </div>
  )
}
