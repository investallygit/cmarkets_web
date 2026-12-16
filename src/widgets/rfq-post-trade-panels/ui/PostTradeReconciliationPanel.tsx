import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BREAK_FILTERS, breakTone, daysLeft, useBreaks } from '@/entities/post-trade'
import { formatFace } from '@/entities/rfq'
import { useHasPermission } from '@/entities/session'
import { BreakDialog, ImportStatementButton } from '@/features/reconcile-statement'
import type { BreakDto, BreakFilter } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { useNow } from '@/shared/lib/useNow'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Select } from '@/shared/ui/form/Select'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const helper = createDataColumnHelper<BreakDto>()
const getId = (row: BreakDto) => row.id

/**
 * Screen 46's reconciliation (spec: "Import of the CRCT statement sent by the account keeper,
 * automatic matching by security and date, breaks with their deadline; Report the break (e-mail to
 * the account keeper) and Mark resolved buttons"; ROADMAP step 96): the breaks of the
 * organisation's statements, those to resolve first by their deadline, the days left beside it. A
 * row opens the break; the Back Office imports a statement from the title bar.
 */
export function PostTradeReconciliationPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const today = format.day(useNow(60_000))
  const mayKey = useHasPermission('posttrade:write')
  const [filter, setFilter] = useState<BreakFilter>('unresolved')
  const [openId, setOpenId] = useState<string | null>(null)
  const breaks = useBreaks(filter)

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('deadline', {
          header: t('rfqReconciliation.columns.deadline'),
          meta: { width: '132px' },
          cell: ({ getValue, row }) => {
            const left = daysLeft(getValue(), today)
            const open = row.original.status === 'open'
            return (
              <span className={`tabular-nums ${breakTone(row.original)}`}>
                {format.isoDate(getValue())}
                {open &&
                  ` · ${
                    left > 0
                      ? t('rfqReconciliation.daysLeft', { count: left })
                      : left === 0
                        ? t('rfqReconciliation.dueToday')
                        : t('rfqReconciliation.overdue', { count: -left })
                  }`}
              </span>
            )
          },
        }),
        helper.accessor('kind', {
          header: t('rfqReconciliation.columns.kind'),
          meta: { width: '150px' },
          cell: ({ getValue }) => t(`rfqReconciliation.kind.${getValue()}`),
        }),
        helper.accessor((row) => row.line?.security ?? null, {
          id: 'movement',
          header: t('rfqReconciliation.columns.movement'),
          meta: { width: '340px' },
          cell: ({ row }) => {
            const line = row.original.line
            return line ? (
              <span className="tabular-nums">
                {format.isoDate(line.date)} · {line.security} ·{' '}
                {t(`rfqReconciliation.direction.${line.direction}`)} ·{' '}
                {formatFace(line.faceAmount, locale)}
              </span>
            ) : (
              <span className="text-secondary">—</span>
            )
          },
        }),
        helper.accessor((row) => row.agreement?.number ?? null, {
          id: 'agreement',
          header: t('rfqReconciliation.columns.agreement'),
          meta: { width: '180px' },
          cell: ({ row }) => {
            const agreement = row.original.agreement
            return agreement ? (
              <span className="tabular-nums">
                {agreement.number} · {formatFace(agreement.faceAmount, locale)}
              </span>
            ) : (
              <span className="text-secondary">—</span>
            )
          },
        }),
        helper.accessor('status', {
          header: t('rfqReconciliation.columns.status'),
          meta: { width: '84px' },
          cell: ({ getValue, row }) => (
            <span className={breakTone(row.original)}>
              {t(`rfqReconciliation.status.${getValue()}`)}
            </span>
          ),
        }),
      ]),
    [t, format, locale, today],
  )

  return (
    <Panel
      title={t('panels.rfqPostTradeReconciliation')}
      code="RFQ PTM"
      options={mayKey ? <ImportStatementButton /> : undefined}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-2 py-1.5">
          <Select<BreakFilter>
            aria-label={t('rfqReconciliation.filters.status')}
            prefix={t('rfqReconciliation.filters.status')}
            value={filter}
            onChange={setFilter}
            options={BREAK_FILTERS.map((value) => ({
              value,
              label: t(`rfqReconciliation.filters.${value}`),
            }))}
          />
        </div>
        <div className="min-h-0 flex-1">
          <QueryView
            query={breaks}
            isEmpty={(data) => data.length === 0}
            emptyMessage={t('rfqReconciliation.empty')}
          >
            {(data) => (
              <DataTable
                data={data}
                columns={columns}
                getRowId={getId}
                selectedRowId={openId}
                onRowClick={(row) => setOpenId(row.id)}
                exportName="cmarkets-rfq-breaks"
                enableSorting={false}
              />
            )}
          </QueryView>
        </div>
        <p className="border-t px-2 py-1 text-caption text-secondary">
          {t('rfqReconciliation.note')}
        </p>
      </div>
      <BreakDialog id={openId} onClose={() => setOpenId(null)} />
    </Panel>
  )
}
