import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useRfqLimits } from '@/entities/organization'
import type { RfqLimitBreachDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const helper = createDataColumnHelper<RfqLimitBreachDto>()
const getBreachId = (breach: RfqLimitBreachDto) => breach.id

/**
 * RFQ LIM's breaches (ROADMAP decision 103): the requests refused for a limit in 30 days, the
 * latest first, of which the Middle Office was notified one by one.
 */
export function BreachesPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const limits = useRfqLimits(true)
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('at', {
          header: t('deskRoles.breaches.at'),
          meta: { width: '112px' },
          cell: ({ getValue }) => (
            <span className="font-mono tabular-nums">
              {`${format.dayMonth(getValue())} ${format.time(getValue())}`}
            </span>
          ),
        }),
        helper.accessor('traderName', {
          header: t('deskRoles.breaches.trader'),
          cell: ({ row, getValue }) => (
            <span
              className="font-sans"
              title={t(`deskRoles.breaches.which.${row.original.scope}.${row.original.kind}`)}
            >
              {getValue()}
              <span className="block text-secondary">
                {t(`deskRoles.breaches.which.${row.original.scope}.${row.original.kind}`)}
              </span>
            </span>
          ),
        }),
        helper.accessor('faceAmount', {
          header: t('deskRoles.breaches.faceAmount'),
          meta: { align: 'right' },
          cell: ({ getValue }) => format.number(getValue(), 0),
        }),
        helper.accessor('usedToday', {
          header: t('deskRoles.breaches.usedToday'),
          meta: { align: 'right' },
          cell: ({ getValue }) => format.number(getValue(), 0),
        }),
        helper.accessor('limit', {
          header: t('deskRoles.breaches.limit'),
          meta: { align: 'right' },
          cell: ({ getValue }) => format.number(getValue(), 0),
        }),
      ]),
    [t, format],
  )
  return (
    <Panel title={t('panels.rfqLimitBreaches')} code="RFQ LIM">
      <QueryView query={limits}>
        {(data) =>
          data.breaches.length === 0 ? (
            <p className="p-3 font-sans text-data text-secondary">
              {t('deskRoles.breaches.empty')}
            </p>
          ) : (
            <DataTable
              data={data.breaches}
              columns={columns}
              getRowId={getBreachId}
              exportName="cmarkets-rfq-limit-breaches"
            />
          )
        }
      </QueryView>
    </Panel>
  )
}
