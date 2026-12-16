import type { UseQueryResult } from '@tanstack/react-query'
import type { SortingState } from '@tanstack/react-table'
import { clsx } from 'clsx'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  formatCountdown,
  formatFace,
  ORG_STATUS_TONES,
  shortNumber,
  useDescribeCriteria,
  useExportRfqOrg,
  useServerNow,
  type RfqOrgSort,
  type RfqOrgSortKey,
} from '@/entities/rfq'
import type { RfqOrgCriteria, RfqOrgPageDto, RfqOrgRowDto } from '@/shared/api/contracts'
import type { RfqOrgQuery } from '@/shared/api/endpoints'
import { useFormat, useLocale } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Pager } from '@/shared/ui/Pager'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'
import { OrgFilters } from './OrgFilters'

/** A status's colour as text, the mockup's list: "Concluded" green, "SVT refused" red. */
const TONE_TEXT = {
  neutral: 'text-secondary',
  info: 'text-info',
  amber: 'text-accent-amber',
  warning: 'text-warning',
  up: 'text-up',
  down: 'text-down',
} as const

const helper = createDataColumnHelper<RfqOrgRowDto>()
const getId = (row: RfqOrgRowDto) => row.id

interface OrgListPanelProps {
  /** The organisation's name; null outside any, the list then empty and saying why. */
  organization: string | null
  criteria: RfqOrgCriteria & { from: string; to: string }
  /** The page asked for, and the query it came from (the export takes its filters). */
  list: UseQueryResult<RfqOrgPageDto>
  query: RfqOrgQuery
  sort: RfqOrgSort
  onCriteriaChange: (criteria: RfqOrgCriteria) => void
  onMineChange: (mine: boolean) => void
  onSortChange: (sort: RfqOrgSort) => void
  onPageChange: (page: number) => void
  selectedId: string | null
  onSelect: (id: string) => void
  /** A double click on one's own request or draft: opened in RFQ Trading. */
  onOpen: (row: RfqOrgRowDto) => void
}

/**
 * Screen 22c's list (spec: "Ref., creation date, trader, type, side, security or criteria,
 * nominal, anonymous, number of responses, nominal filled, average yield, status; amber bar on
 * one's own requests; real-time updates"), with its filters and XLSX export, sorted and paged by
 * the API; the user's drafts among the requests, without a number. A click shows the request's
 * detail, a double click opens one's own in RFQ Trading.
 */
export function OrgListPanel({
  organization,
  criteria,
  list,
  query,
  sort,
  onCriteriaChange,
  onMineChange,
  onSortChange,
  onPageChange,
  selectedId,
  onSelect,
  onOpen,
}: OrgListPanelProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const describe = useDescribeCriteria()
  const exportList = useExportRfqOrg()
  const sorting: SortingState = [{ id: sort.id, desc: sort.desc }]

  const columns = useMemo(() => {
    const face = (value: number | null) => (value === null ? '—' : formatFace(value, locale))
    return helper.columns([
      helper.accessor((row) => row.number ?? '', {
        id: 'number',
        header: t('rfqOrg.list.columns.number'),
        meta: { width: '84px' },
        cell: ({ row }) =>
          row.original.number ? (
            <span className="text-info" title={row.original.number}>
              {shortNumber(row.original.number)}
            </span>
          ) : (
            <span className="text-secondary">—</span>
          ),
      }),
      helper.accessor('createdAt', {
        header: t('rfqOrg.list.columns.createdAt'),
        meta: { width: '84px' },
        cell: ({ getValue }) => (
          <span className="text-secondary tabular-nums">
            {`${format.dayMonth(getValue())} ${format.time(getValue())}`}
          </span>
        ),
      }),
      helper.accessor((row) => row.trader.name, {
        id: 'trader',
        header: t('rfqOrg.list.columns.trader'),
        meta: { width: 'minmax(72px, 1fr)' },
        cell: ({ row, getValue }) => (
          <span className={row.original.mine ? 'text-accent-amber' : undefined}>{getValue()}</span>
        ),
      }),
      helper.accessor((row) => t(`rfqOrg.types.${row.mode}`), {
        id: 'type',
        header: t('rfqOrg.list.columns.type'),
        enableSorting: false,
        meta: { width: '64px' },
        cell: ({ getValue }) => <span className="text-secondary">{getValue()}</span>,
      }),
      helper.accessor((row) => row.side ?? '', {
        id: 'side',
        header: t('rfqOrg.list.columns.side'),
        enableSorting: false,
        meta: { width: '44px' },
        cell: ({ row }) =>
          row.original.side ? (
            <span className={row.original.side === 'buy' ? 'text-up' : 'text-down'}>
              {t(`rfqTrading.sideUpper.${row.original.side}`)}
            </span>
          ) : (
            <span className="text-secondary">—</span>
          ),
      }),
      helper.accessor(
        (row) => row.security?.code ?? (row.criteria ? describe(row.criteria).short : '—'),
        {
          id: 'subject',
          header: t('rfqOrg.list.columns.subject'),
          enableSorting: false,
          meta: { width: 'minmax(128px, 2fr)' },
        },
      ),
      helper.accessor('faceAmount', {
        header: t('rfqOrg.list.columns.faceAmount'),
        meta: { align: 'right', width: '60px' },
        cell: ({ getValue }) => <span className="tabular-nums">{face(getValue())}</span>,
      }),
      helper.accessor((row) => t(row.anonymous ? 'rfqOrg.list.yes' : 'rfqOrg.list.no'), {
        id: 'anonymous',
        header: t('rfqOrg.list.columns.anonymous'),
        enableSorting: false,
        meta: { width: '44px' },
        cell: ({ getValue }) => <span className="text-secondary">{getValue()}</span>,
      }),
      helper.accessor('responses', {
        header: t('rfqOrg.list.columns.responses'),
        meta: { align: 'right', width: '44px' },
        cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? '—'}</span>,
      }),
      helper.accessor('filled', {
        header: t('rfqOrg.list.columns.filled'),
        meta: { align: 'right', width: '60px' },
        cell: ({ getValue }) => <span className="tabular-nums">{face(getValue())}</span>,
      }),
      helper.accessor('averageYield', {
        header: t('rfqOrg.list.columns.averageYield'),
        meta: { align: 'right', width: '64px' },
        cell: ({ getValue }) => {
          const value = getValue()
          return (
            <span className="tabular-nums">
              {value === null ? '—' : format.percent(value, 2, false)}
            </span>
          )
        },
      }),
      helper.accessor((row) => t(`rfqOrg.status.${row.status}`), {
        id: 'status',
        header: t('rfqOrg.list.columns.status'),
        meta: { width: 'minmax(112px, 1.2fr)' },
        cell: ({ row, getValue }) => (
          <span className={TONE_TEXT[ORG_STATUS_TONES[row.original.status]]}>
            {getValue()}
            {row.original.status === 'published' && row.original.closesAt && (
              <TimeLeft closesAt={row.original.closesAt} />
            )}
          </span>
        ),
      }),
    ])
  }, [describe, format, locale, t])

  const exportAll = () =>
    // Every page of the filters, in the list's order.
    exportList.mutate(
      { ...query, page: undefined, pageSize: undefined },
      {
        onSuccess: (blob) => saveBlob(blob, `cmarkets-rfq-org-${query.from}-${query.to}.xlsx`),
        onError: (error) =>
          toast.error(t('rfqOrg.filters.exportFailed', { message: error.message })),
      },
    )

  const sortText =
    sort.id === 'createdAt' && sort.desc
      ? t('rfqOrg.list.newestFirst')
      : `${t(`rfqOrg.list.columns.${sort.id}`)} ${sort.desc ? '↓' : '↑'}`
  const filtered = Boolean(criteria.trader || criteria.status || criteria.type || criteria.side)

  return (
    <Panel
      title={organization ? t('rfqOrg.list.title', { organization }) : t('panels.rfqOrgRequests')}
      code="RFQ ORG"
      options={
        list.data ? (
          <span className="uppercase">
            {t('rfqOrg.list.summary', { count: list.data.total, sort: sortText })}
          </span>
        ) : undefined
      }
      bodyClassName="flex flex-col"
    >
      {organization === null ? (
        <p className="p-2 font-sans text-label text-secondary">{t('rfqOrg.list.noOrganization')}</p>
      ) : (
        <>
          <div className="flex shrink-0 items-center border-b">
            <OrgFilters
              criteria={criteria}
              onChange={onCriteriaChange}
              onMineChange={onMineChange}
            />
            <button
              type="button"
              onClick={exportAll}
              disabled={exportList.isPending}
              className="panel-no-drag ml-auto mr-2 h-6 shrink-0 rounded-sm border border-info px-2 font-sans text-data text-info hover:bg-panel-header disabled:opacity-50"
            >
              {t('rfqOrg.filters.export')}
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <QueryView query={list}>
              {(result) => (
                <DataTable
                  data={result.items}
                  columns={columns}
                  getRowId={getId}
                  selectedRowId={selectedId}
                  onRowClick={(row) => onSelect(row.id)}
                  onRowDoubleClick={(row) => row.mine && onOpen(row)}
                  sorting={sorting}
                  onSortingChange={(next) => {
                    const [first] = next
                    if (first) onSortChange({ id: first.id as RfqOrgSortKey, desc: first.desc })
                  }}
                  rowClassName={(row) =>
                    clsx(
                      row.mine && 'shadow-[inset_3px_0_0_var(--accent-amber)]',
                      row.status === 'draft' && 'text-secondary',
                    )
                  }
                  emptyMessage={filtered ? t('rfqOrg.list.noneFiltered') : t('rfqOrg.list.none')}
                />
              )}
            </QueryView>
          </div>
          {list.data && (
            <Pager
              page={list.data.page}
              pageSize={list.data.pageSize}
              totalCount={list.data.total}
              onChange={onPageChange}
            />
          )}
          <p className="shrink-0 border-t px-2 py-1 font-sans text-data text-secondary">
            {t('rfqOrg.list.notes')}
            <br />
            {t('rfqOrg.list.draftNote')}
          </p>
        </>
      )}
    </Panel>
  )
}

/** "Published · 02:51": the time left on the board, by the server's clock. */
function TimeLeft({ closesAt }: { closesAt: string }) {
  const now = useServerNow()
  return <span className="tabular-nums">{` · ${formatCountdown(Date.parse(closesAt) - now)}`}</span>
}
