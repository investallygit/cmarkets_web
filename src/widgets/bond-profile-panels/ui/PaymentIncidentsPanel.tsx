import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { IncidentNature, useBondIncidents } from '@/entities/payment-incident'
import type { PaymentIncidentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const helper = createDataColumnHelper<PaymentIncidentDto>()
const idOf = (incident: PaymentIncidentDto) => incident.id

/**
 * Screen 20, the bond's payment incidents (eighth version; Instruction 01/CRCT/2021, art. 10;
 * ROADMAP decision 112): each coupon or redemption its Treasury paid late, pro rata or not yet,
 * the latest due first, as the Data admin recorded it. API /bonds/{id}/incidents.
 */
export function PaymentIncidentsPanel({ bondId }: { bondId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const incidents = useBondIncidents(bondId)

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('dueDate', {
          header: t('paymentIncidents.columns.due'),
          cell: ({ getValue }) => format.isoDate(getValue()),
        }),
        helper.accessor('kind', {
          header: t('paymentIncidents.columns.payment'),
          cell: ({ getValue }) => t(`paymentIncidents.kinds.${getValue()}`),
        }),
        helper.accessor('nature', {
          header: t('paymentIncidents.columns.outcome'),
          cell: ({ row }) => <IncidentNature incident={row.original} />,
        }),
        helper.accessor('paidOn', {
          header: t('paymentIncidents.columns.paidOn'),
          cell: ({ getValue }) => {
            const paid = getValue()
            return <span className="text-secondary">{paid ? format.isoDate(paid) : '—'}</span>
          },
        }),
        helper.accessor('note', {
          header: t('paymentIncidents.columns.note'),
          cell: ({ getValue }) => (
            <span className="font-sans text-secondary">{getValue() ?? ''}</span>
          ),
        }),
      ]),
    [t, format],
  )

  return (
    <Panel title={t('panels.bondIncidents')} code="DES" bodyClassName="flex flex-col">
      <QueryView
        query={incidents}
        isEmpty={(rows) => rows.length === 0}
        emptyMessage={t('paymentIncidents.bond.empty')}
      >
        {(rows) => (
          <DataTable
            data={rows}
            columns={columns}
            getRowId={idOf}
            // The note the column cuts, whole (ROADMAP step 104).
            rowDetails={(incident) =>
              `${t(`paymentIncidents.kinds.${incident.kind}`)} · ${format.isoDate(incident.dueDate)}`
            }
          />
        )}
      </QueryView>
    </Panel>
  )
}
