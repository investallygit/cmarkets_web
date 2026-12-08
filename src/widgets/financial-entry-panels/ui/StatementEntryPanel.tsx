import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useStatementEntry,
  useStatementEntryActions,
  useStatementTemplate,
} from '@/entities/fundamentals'
import { useCurrentUser } from '@/entities/session'
import type { StatementEntryDto, TemplateLineDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { TextInput } from '@/shared/ui/form/TextInput'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { ScrollArea } from '@/shared/ui/ScrollArea'
import { PanelEmpty } from '@/shared/ui/StatusViews'
import { toast } from '@/shared/ui/toast'
import { draftOf, inputOf, type DraftAdjustment, type DraftLines } from '../lib/entryDraft'
import { AdjustmentsEditor, ChecksList, LineGrid } from './EntryParts'

/**
 * An entry of FIN_STATEMENTS (screen 36, entry steps 2 to 5): the template's lines (the company's,
 * a bank's COBAC template for an issuer of the Bank sector, screen 37), each
 * with its value, the report's page and the prior year as the report restates it; the CMarket
 * adjustments ◆; the three checks and the comparatives flagged; its author saves, submits or
 * discards it, another Data admin approves or sends it back with a reason.
 */
export function StatementEntryPanel({
  entryId,
  onClosed,
}: {
  entryId: string | null
  onClosed: () => void
}) {
  const { t } = useTranslation()
  const entry = useStatementEntry(entryId)
  // A bank's entry follows the bank template (COBAC, screen 37).
  const template = useStatementTemplate(entry.data?.model ?? 'company')
  return (
    <Panel title={t('finEntry.panel')} code="IMP" bodyClassName="flex min-h-0 flex-col">
      {entryId === null ? (
        <PanelEmpty message={t('finEntry.entry.pick')} />
      ) : (
        <QueryView query={entry}>
          {(data) => (
            <QueryView query={template}>
              {(lines) => (
                <EntryEditor
                  key={`${data.id}-${data.state}-${data.enteredAt}`}
                  entry={data}
                  template={lines.lines}
                  onClosed={onClosed}
                />
              )}
            </QueryView>
          )}
        </QueryView>
      )}
    </Panel>
  )
}

function EntryEditor({
  entry,
  template,
  onClosed,
}: {
  entry: StatementEntryDto
  template: TemplateLineDto[]
  onClosed: () => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const me = useCurrentUser()
  const actions = useStatementEntryActions()
  const initial = draftOf(entry)
  const [lines, setLines] = useState<DraftLines>(initial.lines)
  const [adjustments, setAdjustments] = useState<DraftAdjustment[]>(initial.adjustments)
  const [reason, setReason] = useState('')
  const mine = entry.enteredById === me.id
  const editable = mine && entry.state === 'draft'
  const order = template.filter((line) => !line.computed).map((line) => line.code)
  const fail = (error: Error) => toast.error(error.message)
  const save = (then?: () => void) =>
    actions.update.mutate(
      { id: entry.id, input: inputOf(entry, order, lines, adjustments) },
      {
        onSuccess: () => (then ? then() : toast.success(t('finEntry.entry.saved'))),
        onError: fail,
      },
    )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b px-3 py-2 font-sans text-data">
        <h3 className="font-semibold">
          {t('finEntry.entry.title', {
            code: entry.securityCode,
            year: entry.fiscalYear,
            period: entry.period === 'halfYear' ? ' H1' : '',
            version: entry.version,
          })}{' '}
          · <span className="text-secondary">{t(`fa.states.${entry.state}`)}</span> ·{' '}
          <span className="text-secondary">{t(`fa.audit.${entry.auditStatus}`)}</span>
        </h3>
        <p className="text-secondary">
          {t('finEntry.entry.enteredBy', {
            name: entry.enteredBy ?? '—',
            date: format.date(entry.enteredAt),
          })}
          {entry.approvedBy
            ? ` · ${t('finEntry.entry.approvedBy', { name: entry.approvedBy })}`
            : ''}
        </p>
        {entry.returnReason && (
          <p className="text-warning">
            {t('finEntry.entry.returnedBecause', { reason: entry.returnReason })}
          </p>
        )}
      </div>
      <ScrollArea className="min-h-0 flex-1 px-3 py-2">
        <LineGrid
          template={template}
          lines={lines}
          figures={entry.figures}
          currency={entry.currency}
          editable={editable}
          onChange={(code, line) => setLines((current) => ({ ...current, [code]: line }))}
        />
        <AdjustmentsEditor
          adjustments={adjustments}
          lineCodes={order.filter(
            (code) => lines[code]?.value !== undefined && lines[code]?.value !== null,
          )}
          currency={entry.currency}
          editable={editable}
          onChange={setAdjustments}
        />
        <ChecksList checks={entry.checks} currency={entry.currency} />
      </ScrollArea>
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-2">
        {editable && (
          <>
            <Button variant="secondary" busy={actions.update.isPending} onClick={() => save()}>
              {t('finEntry.entry.save')}
            </Button>
            <Button
              variant="primary"
              busy={actions.submit.isPending}
              onClick={() =>
                save(() =>
                  actions.submit.mutate(entry.id, {
                    onSuccess: () => toast.success(t('finEntry.entry.submitted')),
                    onError: fail,
                  }),
                )
              }
            >
              {t('finEntry.entry.submit')}
            </Button>
            <Button
              variant="danger"
              busy={actions.discard.isPending}
              onClick={() =>
                actions.discard.mutate(entry.id, {
                  onSuccess: () => {
                    toast.success(t('finEntry.entry.discarded'))
                    onClosed()
                  },
                  onError: fail,
                })
              }
            >
              {t('finEntry.entry.discard')}
            </Button>
          </>
        )}
        {entry.state === 'submitted' && mine && (
          <p className="font-sans text-data text-secondary">{t('finEntry.entry.yours')}</p>
        )}
        {entry.state === 'submitted' && !mine && (
          <>
            <Button
              variant="success"
              busy={actions.approve.isPending}
              onClick={() =>
                actions.approve.mutate(entry.id, {
                  onSuccess: () =>
                    toast.success(
                      t('finEntry.entry.approved', {
                        code: entry.securityCode,
                        year: entry.fiscalYear,
                      }),
                    ),
                  onError: fail,
                })
              }
            >
              {t('finEntry.entry.approve')}
            </Button>
            <TextInput
              value={reason}
              onChange={setReason}
              placeholder={t('finEntry.entry.reason')}
              aria-label={t('finEntry.entry.reason')}
              maxLength={400}
              className="min-w-48 flex-1"
            />
            <Button
              variant="secondary"
              disabled={!reason.trim()}
              busy={actions.sendBack.isPending}
              onClick={() =>
                actions.sendBack.mutate(
                  { id: entry.id, reason: reason.trim() },
                  {
                    onSuccess: () =>
                      toast.success(t('finEntry.entry.returned', { name: entry.enteredBy ?? '' })),
                    onError: fail,
                  },
                )
              }
            >
              {t('finEntry.entry.return')}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
