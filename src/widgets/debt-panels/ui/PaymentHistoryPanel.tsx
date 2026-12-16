import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { DEBT_ZONE } from '@/entities/debt'
import { IncidentNature, natureCounts, useDebtIncidents } from '@/entities/payment-incident'
import type { PaymentIncidentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { securityPath } from '@/shared/routes/paths'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const helper = createDataColumnHelper<PaymentIncidentDto>()
const idOf = (incident: PaymentIncidentDto) => incident.id

/**
 * DEBT's payment history (screen 35, eighth version; Instruction 01/CRCT/2021, art. 10; ROADMAP
 * decision 112): the state's coupons and redemptions paid late, pro rata or not yet, the latest
 * due first, as the Data admin recorded them; a double click opens the security's profile. The
 * state's column only for the zone. API /debt/{country}/incidents.
 */
export function PaymentHistoryPanel({ country }: { country: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const navigate = useNavigate()
  const incidents = useDebtIncidents(country)
  const zone = country === DEBT_ZONE
  const counts = natureCounts(incidents.data?.items ?? [])

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('dueDate', {
          header: t('paymentIncidents.columns.due'),
          cell: ({ getValue }) => format.isoDate(getValue()),
        }),
        helper.accessor('securityCode', {
          header: t('paymentIncidents.columns.security'),
          cell: ({ getValue }) => <span className="text-accent-amber">{getValue()}</span>,
        }),
        ...(zone
          ? [helper.accessor('country', { header: t('paymentIncidents.columns.country') })]
          : []),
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
          enableSorting: false,
          cell: ({ getValue }) => (
            <span className="font-sans text-secondary">{getValue() ?? ''}</span>
          ),
        }),
      ]),
    [t, format, zone],
  )

  return (
    <Panel
      title={t('panels.debtIncidents')}
      code="DEBT"
      options={t('paymentIncidents.history.options', counts)}
      bodyClassName="flex flex-col"
    >
      <QueryView
        query={incidents}
        isEmpty={(data) => data.items.length === 0}
        emptyMessage={t('paymentIncidents.history.empty')}
      >
        {(data) => (
          <DataTable
            data={data.items}
            columns={columns}
            getRowId={idOf}
            onRowDoubleClick={(incident) => void navigate(securityPath(incident.securityId))}
            exportName={`debt-incidents-${country.toLowerCase()}`}
          />
        )}
      </QueryView>
      <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
        {t('paymentIncidents.history.note')}
      </p>
    </Panel>
  )
}
