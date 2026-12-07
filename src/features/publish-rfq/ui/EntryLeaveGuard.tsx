import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useBlocker, useLocation } from 'react-router'
import {
  draftInputOf,
  entryFilled,
  useDiscardRfqDraft,
  useSaveRfqDraft,
  type RfqEntry,
} from '@/entities/rfq'
import type { RfqSetupDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { screenAtPath } from '@/shared/routes/screenAtPath'
import { Dialog, DialogBody } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { toast } from '@/shared/ui/toast'
import { leavesEntry } from '../lib/leavesEntry'
import { useEntryLines } from '../lib/useEntryLines'

interface EntryLeaveGuardProps {
  setup: RfqSetupDto
  entry: RfqEntry
  startedAt: Date
  /** The draft the entry was saved as, if it was. */
  draftId: string | null
}

/**
 * Window ① (seventh version, screen 22c, point 2; ROADMAP decision 67), mounted while a new
 * request is being entered: leaving RFQ Trading in the app (the RFQ's tabs, the menu, a code typed
 * in the command bar, a link, the browser's back) or opening another request in its place asks
 * first, and closing or reloading the page asks the browser's question. "Stay on the request", its
 * first button and the focus, is what Enter and Escape choose; "Keep as draft and leave" saves the
 * entry as its author's draft, "Discard the request and leave" deletes the draft saved before.
 * Nothing is ever published from here.
 */
export function EntryLeaveGuard({ setup, entry, startedAt, draftId }: EntryLeaveGuardProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const lines = useEntryLines(setup)(entry)
  const filled = entryFilled(entry)
  const here = useLocation()
  const save = useSaveRfqDraft()
  const discard = useDiscardRfqDraft()
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    leavesEntry(currentLocation, nextLocation),
  )

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const blocked = blocker.state === 'blocked'
  // "You are about to leave RFQ Trading for EQS Analysis.", or for another request of RFQ Trading.
  const next = blocker.location
  const screen = next && next.pathname !== here.pathname ? screenAtPath(next.pathname) : null
  const destination = !next
    ? ''
    : next.pathname === here.pathname
      ? t('rfqEntry.leave.toAnother')
      : screen
        ? t('rfqEntry.leave.toScreen', {
            code: screen.menuCode ?? screen.code,
            name: t(screen.menuKey),
          })
        : t('rfqEntry.leave.toPage')
  const stay = () => {
    save.reset()
    blocker.reset?.()
  }
  const keep = () =>
    save.mutate(
      { id: draftId, input: draftInputOf(entry, startedAt) },
      {
        onSuccess: () => {
          toast.success(t('rfqEntry.drafts.kept'))
          blocker.proceed?.()
        },
      },
    )
  const leave = () => {
    if (!draftId) return blocker.proceed?.()
    discard.mutate(draftId, {
      onSuccess: () => {
        toast.success(t('rfqEntry.drafts.discarded'))
        blocker.proceed?.()
      },
    })
  }

  return (
    <Dialog open={blocked} onClose={stay} title={t('rfqEntry.leave.title')} width={560}>
      <DialogBody>
        <p className="font-sans text-data">{blocked && destination}</p>
        <p className="font-sans text-data">{t('rfqEntry.leave.notSent')}</p>
        <div className="flex flex-col gap-1 border bg-row-alt px-3 py-2">
          <p className="font-mono text-data font-semibold">{lines.head}</p>
          <p className="font-sans text-label text-secondary">{lines.details}</p>
          <p className="font-sans text-label text-secondary">
            {t('rfqEntry.leave.started', {
              time: format.time(startedAt.toISOString(), true),
              filled: filled.filled,
              total: filled.total,
            })}
          </p>
        </div>
        {(save.error ?? discard.error) && (
          <p role="alert" className="font-sans text-data text-down">
            {t('rfqEntry.leave.failed', { message: (save.error ?? discard.error)!.message })}
          </p>
        )}
        <Button size="lg" variant="primary" onClick={stay}>
          {t('rfqEntry.leave.stay')}
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" variant="info" busy={save.isPending} onClick={keep}>
            {t('rfqEntry.leave.keep')}
          </Button>
          <Button size="lg" variant="danger" busy={discard.isPending} onClick={leave}>
            {t('rfqEntry.leave.discard')}
          </Button>
        </div>
        <p className="font-sans text-label text-secondary">{t('rfqEntry.leave.footnote')}</p>
      </DialogBody>
    </Dialog>
  )
}
