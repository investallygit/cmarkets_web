import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  IncidentNature,
  useDeletePaymentIncident,
  usePaymentIncidents,
} from '@/entities/payment-incident'
import { PaymentIncidentDialog } from '@/features/edit-payment-incident'
import type { PaymentIncidentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

/**
 * CORR's payment incidents of the Treasuries (eighth version; Instruction 01/CRCT/2021, art. 10;
 * ROADMAP decision 112): each coupon or redemption paid late, pro rata or not yet, the latest due
 * first, loaded from PAYMENT_INCIDENTS or entered here; each corrected (the day it was paid at
 * last) or deleted, a new one entered; each save in AUDT.
 */
export function PaymentIncidentEditorPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const incidents = usePaymentIncidents()
  const remove = useDeletePaymentIncident()
  const [editing, setEditing] = useState<PaymentIncidentDto | 'new' | null>(null)
  const [deleting, setDeleting] = useState<PaymentIncidentDto | null>(null)
  const title = (incident: PaymentIncidentDto) =>
    `${incident.securityCode} · ${t(`paymentIncidents.kinds.${incident.kind}`)} ${format.isoDate(incident.dueDate)}`

  return (
    <Panel
      title={t('panels.paymentIncidentEditor')}
      code="CORR"
      options={
        <Button size="sm" icon={Plus} onClick={() => setEditing('new')}>
          {t('paymentIncidents.corr.add')}
        </Button>
      }
    >
      <QueryView
        query={incidents}
        isEmpty={(rows) => rows.length === 0}
        emptyMessage={t('paymentIncidents.corr.empty')}
      >
        {(rows) => (
          <ul className="divide-y">
            {rows.map((incident) => (
              <li
                key={incident.id}
                className="flex items-center gap-2 px-2 py-1.5 font-sans text-data"
              >
                <span className="w-24 shrink-0 font-mono text-secondary">
                  {format.isoDate(incident.dueDate)}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <span className="text-accent-amber">{incident.securityCode}</span>
                  {' · '}
                  {t(`paymentIncidents.kinds.${incident.kind}`)}
                  {' · '}
                  <IncidentNature incident={incident} />
                  <span className="text-secondary">
                    {' · '}
                    {t(`paymentIncidents.corr.sources.${incident.source}`)}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={t('paymentIncidents.corr.edit', { title: title(incident) })}
                  onClick={() => setEditing(incident)}
                  className="inline-flex size-6 items-center justify-center text-secondary hover:text-primary"
                >
                  <Pencil size={14} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={t('paymentIncidents.corr.delete', { title: title(incident) })}
                  onClick={() => setDeleting(incident)}
                  className="inline-flex size-6 items-center justify-center text-secondary hover:text-down"
                >
                  <Trash2 size={14} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
      <PaymentIncidentDialog
        open={editing !== null}
        incident={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('paymentIncidents.corr.confirmTitle', { title: deleting ? title(deleting) : '' })}
        message={t('paymentIncidents.corr.confirmMessage')}
        confirmLabel={t('paymentIncidents.corr.delete', { title: deleting ? title(deleting) : '' })}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (!deleting) return
          const label = title(deleting)
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast.success(t('paymentIncidents.corr.deleted', { title: label }))
              setDeleting(null)
            },
          })
        }}
      />
    </Panel>
  )
}
