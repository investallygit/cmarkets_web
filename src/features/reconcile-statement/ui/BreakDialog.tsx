import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { breakTone, useBreak, useUpdateBreak } from '@/entities/post-trade'
import { formatFace } from '@/entities/rfq'
import { isApiError } from '@/shared/api'
import type { BreakDetailsDto, BreakDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { Textarea } from '@/shared/ui/form/Textarea'
import { TextInput } from '@/shared/ui/form/TextInput'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

const MESSAGE_MAX_LENGTH = 2000
const RESOLUTION_MAX_LENGTH = 500

/**
 * A statement's break (spec, screen 46: "breaks with their deadline; Report the break (e-mail to
 * the account keeper) and Mark resolved buttons"; ROADMAP step 96): the movement and the agreement
 * it concerns, its deadline; the Back Office reports it once, by an e-mail to the account keeper's
 * address (the last one used offered), and resolves it saying how. The others read it.
 */
export function BreakDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { t } = useTranslation()
  const details = useBreak(id)
  const kind = details.data?.break.kind
  return (
    <Dialog
      open={id !== null}
      onClose={onClose}
      title={
        kind
          ? t('rfqReconciliation.break.title', { kind: t(`rfqReconciliation.kind.${kind}`) })
          : ''
      }
      width={560}
    >
      {id !== null && (
        <QueryView query={details}>
          {(data) => <BreakBody key={data.break.status} details={data} onClose={onClose} />}
        </QueryView>
      )}
    </Dialog>
  )
}

type Mode = 'view' | 'report' | 'resolve'

function BreakBody({ details, onClose }: { details: BreakDetailsDto; onClose: () => void }) {
  const { t } = useTranslation()
  const item = details.break
  const update = useUpdateBreak()
  const [mode, setMode] = useState<Mode>('view')
  const [email, setEmail] = useState(details.suggestedEmail ?? '')
  const [message, setMessage] = useState('')
  const [resolution, setResolution] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const server = isApiError(update.error, 400) ? update.error.problem.errors : undefined
  const otherError = update.error && !isApiError(update.error, 400) ? update.error.message : null
  const emailError =
    (submitted && email.trim() === '' ? t('rfqReconciliation.break.email') : undefined) ??
    server?.email?.[0]
  const resolutionError =
    (submitted && resolution.trim() === '' ? t('rfqReconciliation.break.resolution') : undefined) ??
    server?.resolution?.[0]
  const choose = (next: Mode) => {
    setSubmitted(false)
    update.reset()
    setMode(next)
  }

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (mode === 'report') {
          if (email.trim() === '') return
          update.mutate(
            {
              id: item.id,
              input: {
                status: 'reported',
                email: email.trim(),
                message: message.trim() === '' ? null : message.trim(),
              },
            },
            {
              onSuccess: () => {
                toast.success(t('rfqReconciliation.break.reported', { to: email.trim() }))
                onClose()
              },
            },
          )
        } else if (mode === 'resolve') {
          if (resolution.trim() === '') return
          update.mutate(
            { id: item.id, input: { status: 'resolved', resolution: resolution.trim() } },
            {
              onSuccess: () => {
                toast.success(t('rfqReconciliation.break.resolvedToast'))
                onClose()
              },
            },
          )
        }
      }}
    >
      <DialogBody>
        <BreakFacts item={item} />
        {!details.mayReport && !details.mayResolve && item.status !== 'resolved' && (
          <p className="text-data text-secondary">{t('rfqReconciliation.break.readOnly')}</p>
        )}
        {mode === 'report' && (
          <>
            <Field label={t('rfqReconciliation.break.email')} error={emailError}>
              <TextInput type="email" value={email} onChange={setEmail} maxLength={254} />
            </Field>
            <Field label={t('rfqReconciliation.break.message')} error={server?.message?.[0]}>
              <Textarea
                value={message}
                onChange={setMessage}
                rows={3}
                maxLength={MESSAGE_MAX_LENGTH}
              />
            </Field>
          </>
        )}
        {mode === 'resolve' && (
          <Field label={t('rfqReconciliation.break.resolution')} error={resolutionError}>
            <Textarea
              value={resolution}
              onChange={setResolution}
              rows={3}
              maxLength={RESOLUTION_MAX_LENGTH}
            />
          </Field>
        )}
        {otherError && (
          <p role="alert" className="font-sans text-data text-down">
            {otherError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        {mode === 'view' ? (
          <>
            <Button type="button" onClick={onClose}>
              {t('rfqReconciliation.close')}
            </Button>
            {details.mayResolve && (
              <Button type="button" variant="secondary" onClick={() => choose('resolve')}>
                {t('rfqReconciliation.break.resolve')}
              </Button>
            )}
            {details.mayReport && (
              <Button type="button" variant="primary" onClick={() => choose('report')}>
                {t('rfqReconciliation.break.report')}
              </Button>
            )}
          </>
        ) : (
          <>
            <Button type="button" onClick={() => choose('view')}>
              {t('rfqReconciliation.cancel')}
            </Button>
            <Button type="submit" variant="primary" busy={update.isPending}>
              {mode === 'report'
                ? t('rfqReconciliation.break.send')
                : t('rfqReconciliation.break.save')}
            </Button>
          </>
        )}
      </DialogFooter>
    </form>
  )
}

/** What the break concerns, its deadline and its course. */
function BreakFacts({ item }: { item: BreakDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const { line, agreement, statement } = item
  const rows: [string, ReactNode][] = [
    [
      t('rfqReconciliation.break.statement'),
      t('rfqReconciliation.break.received', {
        file: statement.fileName,
        date: format.isoDate(statement.receivedOn),
      }),
    ],
    ...(statement.accountKeeper
      ? [[t('rfqReconciliation.break.keeper'), statement.accountKeeper] as [string, ReactNode]]
      : []),
    [
      t('rfqReconciliation.break.deadline'),
      <span key="deadline" className={`tabular-nums ${breakTone(item)}`}>
        {format.isoDate(item.deadline)} · {t(`rfqReconciliation.status.${item.status}`)}
      </span>,
    ],
    [
      line
        ? t('rfqReconciliation.break.movement', { row: line.row })
        : t('rfqReconciliation.columns.movement'),
      line ? (
        <span className="tabular-nums">
          {format.isoDate(line.date)} · {line.security} ·{' '}
          {t(`rfqReconciliation.direction.${line.direction}`)} ·{' '}
          {formatFace(line.faceAmount, locale)}
          {line.amount !== null && ` · ${format.number(line.amount, 0)} XAF`}
          {line.reference && ` · ${line.reference}`}
        </span>
      ) : (
        <span className="text-secondary">{t('rfqReconciliation.break.noMovement')}</span>
      ),
    ],
    [
      t('rfqReconciliation.break.agreement'),
      agreement ? (
        <span className="tabular-nums">
          {agreement.number} · {agreement.security} · {t(`rfqTrading.side.${agreement.side}`)} ·{' '}
          {formatFace(agreement.faceAmount, locale)} ·{' '}
          {format.number(agreement.settlementAmount, 0)} XAF ·{' '}
          {format.isoDate(agreement.settlementDate)}
        </span>
      ) : (
        <span className="text-secondary">{t('rfqReconciliation.break.noAgreement')}</span>
      ),
    ],
  ]
  return (
    <div className="flex flex-col gap-2 font-sans text-data">
      <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-3 gap-y-1">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-secondary">{label}</dt>
            <dd className="text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      {item.reportedAt && (
        <p className="text-info">
          {t('rfqReconciliation.break.reportedLine', {
            to: item.reportedTo,
            date: `${format.date(item.reportedAt)} ${format.time(item.reportedAt)}`,
            by: item.reportedBy,
          })}
        </p>
      )}
      {item.resolvedAt && (
        <p className="text-up">
          {t('rfqReconciliation.break.resolvedLine', {
            date: `${format.date(item.resolvedAt)} ${format.time(item.resolvedAt)}`,
            by: item.resolvedBy,
          })}
          {item.resolution && ` — ${item.resolution}`}
        </p>
      )}
    </div>
  )
}
