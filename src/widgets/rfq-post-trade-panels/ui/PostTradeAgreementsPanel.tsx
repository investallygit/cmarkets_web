import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  confirmationTone,
  crctTone,
  matchingOf,
  POST_TRADE_STAGES,
  settlementOf,
  stageTone,
  useExportPostTrade,
  usePostTradeAgreements,
} from '@/entities/post-trade'
import { formatFace, formatQuote } from '@/entities/rfq'
import { useHasPermission } from '@/entities/session'
import { ImportStatusesButton } from '@/features/key-settlement-status'
import type { PostTradeQuery, PostTradeRowDto, PostTradeStage } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Button } from '@/shared/ui/form/Button'
import { DateInput } from '@/shared/ui/form/DateInput'
import { Select } from '@/shared/ui/form/Select'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import type { PostTradeFilters } from '../model/filters'

const helper = createDataColumnHelper<PostTradeRowDto>()
const getId = (row: PostTradeRowDto) => row.id

interface PostTradeAgreementsPanelProps {
  filters: PostTradeFilters
  onFiltersChange: (filters: PostTradeFilters) => void
  selectedId: string | null
  onSelect: (row: PostTradeRowDto) => void
}

/**
 * Screen 46's agreements in post-trade (spec: "Agreement, security, side, counterparty, face
 * amount, price or rate, value date, account (own or third party), front confirmation,
 * back-office confirmation, CRCT instruction, matching, settlement; filters, XLSX export"), from
 * the reader's side, the latest concluded first; an agreement past its back offices' deadline
 * marked. The Back Office imports the CRCT's statuses from the title bar.
 */
export function PostTradeAgreementsPanel({
  filters,
  onFiltersChange,
  selectedId,
  onSelect,
}: PostTradeAgreementsPanelProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const mayKey = useHasPermission('posttrade:write')
  const query: PostTradeQuery = {
    ...(filters.stage && { status: filters.stage }),
    ...(filters.from && { from: filters.from }),
    ...(filters.to && { to: filters.to }),
  }
  const rows = usePostTradeAgreements(query)
  const exporting = useExportPostTrade()
  const update = (change: Partial<PostTradeFilters>) => onFiltersChange({ ...filters, ...change })

  const columns = useMemo(() => {
    const status = (value: string | null, tone: string, label: string | null) =>
      value === null ? (
        <span className="text-secondary">—</span>
      ) : (
        <span className={tone}>{label}</span>
      )
    return helper.columns([
      helper.accessor('number', {
        header: t('rfqPostTrade.columns.agreement'),
        meta: { width: '128px' },
        cell: ({ getValue, row }) => (
          <span className="tabular-nums">
            {getValue()}
            {row.original.overdue && (
              <span className="ml-1 text-down" title={t('rfqPostTrade.detail.overdue')}>
                !
              </span>
            )}
          </span>
        ),
      }),
      helper.accessor((row) => row.security.code, {
        id: 'security',
        header: t('rfqPostTrade.columns.security'),
        meta: { width: '120px' },
      }),
      helper.accessor('side', {
        header: t('rfqPostTrade.columns.side'),
        meta: { width: '56px' },
        cell: ({ getValue }) => (
          <span className={getValue() === 'buy' ? 'text-up' : 'text-down'}>
            {t(`rfqTrading.side.${getValue()}`)}
          </span>
        ),
      }),
      helper.accessor('counterparty', {
        header: t('rfqPostTrade.columns.counterparty'),
        meta: { width: '110px' },
      }),
      helper.accessor('faceAmount', {
        header: t('rfqPostTrade.columns.face'),
        meta: { align: 'right', width: '56px' },
        cell: ({ getValue }) => (
          <span className="tabular-nums">{formatFace(getValue(), locale)}</span>
        ),
      }),
      helper.accessor('price', {
        header: t('rfqPostTrade.columns.price'),
        meta: { align: 'right', width: '64px' },
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.security.instrument === 'BTA'
              ? `${formatQuote(row.original.ratePct, locale)} %`
              : formatQuote(row.original.price, locale)}
          </span>
        ),
      }),
      helper.accessor('settlementDate', {
        header: t('rfqPostTrade.columns.valueDate'),
        meta: { align: 'right', width: '84px' },
        cell: ({ getValue }) => <span className="tabular-nums">{format.isoDate(getValue())}</span>,
      }),
      helper.accessor('account', {
        header: t('rfqPostTrade.columns.account'),
        meta: { width: '96px' },
        cell: ({ getValue, row }) => {
          const account = getValue()
          return (
            <>
              {account ? t(`rfqPostTrade.account.${account}`) : '—'}
              {row.original.nonResident && (
                <abbr
                  title={t('rfqPostTrade.nonResident.label')}
                  className="ml-1 text-warning no-underline"
                >
                  {t('rfqPostTrade.nonResident.short')}
                </abbr>
              )}
            </>
          )
        },
      }),
      helper.accessor('concludedAt', {
        header: t('rfqPostTrade.columns.front'),
        meta: { align: 'right', width: '48px' },
        cell: ({ getValue }) => (
          <span className="text-up tabular-nums">{format.time(getValue())}</span>
        ),
      }),
      helper.accessor('ownConfirmation', {
        header: t('rfqPostTrade.columns.ownBackOffice'),
        meta: { width: '84px' },
        cell: ({ getValue }) => (
          <span className={confirmationTone(getValue())}>
            {t(`rfqPostTrade.confirmation.${getValue()}`)}
          </span>
        ),
      }),
      helper.accessor('otherConfirmation', {
        header: t('rfqPostTrade.columns.otherBackOffice'),
        meta: { width: '84px' },
        cell: ({ getValue }) => (
          <span className={confirmationTone(getValue())}>
            {t(`rfqPostTrade.confirmation.${getValue()}`)}
          </span>
        ),
      }),
      helper.accessor('instructionVersion', {
        header: t('rfqPostTrade.columns.instruction'),
        meta: { align: 'right', width: '48px' },
        cell: ({ getValue }) => {
          const version = getValue()
          return version === null ? <span className="text-secondary">—</span> : `v${version}`
        },
      }),
      helper.accessor((row) => matchingOf(row.crct), {
        id: 'matching',
        header: t('rfqPostTrade.columns.matching'),
        meta: { width: '84px' },
        cell: ({ getValue }) => {
          const value = getValue()
          return status(value, crctTone(value), value && t(`rfqPostTrade.crct.${value}`))
        },
      }),
      helper.accessor((row) => settlementOf(row.crct), {
        id: 'settlement',
        header: t('rfqPostTrade.columns.settlement'),
        meta: { width: '120px' },
        cell: ({ getValue, row }) => {
          const value = getValue()
          return value === null ? (
            <span className={stageTone(row.original.stage)}>
              {t(`rfqPostTrade.stages.${row.original.stage}`)}
            </span>
          ) : (
            status(value, crctTone(value), t(`rfqPostTrade.crct.${value}`))
          )
        },
      }),
    ])
  }, [t, format, locale])

  return (
    <Panel
      title={t('panels.rfqPostTradeAgreements')}
      code="RFQ PTM"
      options={mayKey ? <ImportStatusesButton /> : undefined}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-2 py-1.5">
          <Select<PostTradeStage | ''>
            aria-label={t('rfqPostTrade.filters.stage')}
            prefix={t('rfqPostTrade.filters.stage')}
            value={filters.stage}
            onChange={(stage) => update({ stage })}
            options={[
              { value: '', label: t('rfqPostTrade.filters.allStages') },
              ...POST_TRADE_STAGES.map((stage) => ({
                value: stage,
                label: t(`rfqPostTrade.stages.${stage}`),
              })),
            ]}
          />
          <DateInput
            aria-label={t('rfqPostTrade.filters.from')}
            value={filters.from}
            onChange={(from) => update({ from })}
          />
          <DateInput
            aria-label={t('rfqPostTrade.filters.to')}
            value={filters.to}
            onChange={(to) => update({ to })}
          />
          <Button
            size="sm"
            variant="info"
            busy={exporting.isPending}
            onClick={() =>
              exporting.mutate(query, {
                onSuccess: (blob) => saveBlob(blob, 'cmarkets-post-trade.xlsx'),
              })
            }
          >
            {t('rfqPostTrade.filters.export')}
          </Button>
        </div>
        <div className="min-h-0 flex-1">
          <QueryView
            query={rows}
            isEmpty={(data) => data.length === 0}
            emptyMessage={t('rfqPostTrade.empty')}
          >
            {(data) => (
              <DataTable
                data={data}
                columns={columns}
                getRowId={getId}
                selectedRowId={selectedId}
                onRowClick={onSelect}
                exportName="cmarkets-rfq-post-trade"
                enableSorting={false}
              />
            )}
          </QueryView>
        </div>
        <p className="border-t px-2 py-1 text-caption text-secondary">{t('rfqPostTrade.note')}</p>
      </div>
    </Panel>
  )
}
