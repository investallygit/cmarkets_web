import { useMemo, useRef, useState, type MutableRefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FIGURE_DECIMALS,
  formatFigure,
  useFinancials,
  type FinancialsView,
} from '@/entities/fundamentals'
import type {
  FinancialRowDto,
  FinancialsDto,
  FinancialsStatement,
  StatementModel,
  StatementPeriod,
} from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { ChangeText } from '@/shared/ui/ChangeText'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable, type TableExporter } from '@/shared/ui/DataTable'
import { Panel } from '@/shared/ui/Panel'
import { PanelTabs, PanelToggle } from '@/shared/ui/PanelTabs'
import { QueryView } from '@/shared/ui/QueryView'
import { usePeriodLabel, useRowLabel } from '../lib/labels'
import { TrendBars } from './TrendBars'

const STATEMENTS: Readonly<Record<StatementModel, readonly FinancialsStatement[]>> = {
  company: ['income', 'balance', 'cashflow', 'ratios'],
  bank: ['income', 'balance', 'prudential', 'loans'],
}
const PERIODS: readonly StatementPeriod[] = ['annual', 'halfYear']

const helper = createDataColumnHelper<FinancialRowDto>()
const getCode = (row: FinancialRowDto) => row.code

/**
 * Screen 36, financial statements: Income statement, Balance sheet, Cash flow and Ratios, annual
 * or half-yearly, five periods in millions, the change over one year and a trend; the CMarket
 * adjustments marked ◆ (their explanation on hover), "Figures as published" without them; XLSX.
 * Screen 37's bank model: Income statement and Balance sheet in the COBAC template, Prudential
 * ratios as the bank published them, Loan quality. API /securities/{id}/financials?model=.
 */
export function StatementsPanel({
  securityId,
  code,
  model = 'company',
}: {
  securityId: string
  code: string
  model?: StatementModel
}) {
  const { t } = useTranslation()
  const exportRef = useRef<TableExporter | null>(null)
  const [view, setView] = useState<FinancialsView>({
    statement: 'income',
    period: 'annual',
    published: false,
    version: null,
    model,
  })
  const financials = useFinancials(securityId, view)
  const currency = financials.data?.currency ?? 'XAF'

  return (
    <Panel
      title={t(model === 'bank' ? 'fa.statementsTitleBank' : 'fa.statementsTitle')}
      code="FA"
      options={
        <span className="panel-no-drag">
          {t(view.period === 'halfYear' ? 'fa.unitHalf' : 'fa.unit', { currency })}
        </span>
      }
      bodyClassName="flex min-h-0 flex-col"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-2 py-1">
        <PanelTabs
          value={view.statement}
          options={STATEMENTS[model].map((value) => ({ value, label: t(`fa.tabs.${value}`) }))}
          onChange={(statement) => setView((current) => ({ ...current, statement }))}
        />
        <div className="flex flex-wrap items-center gap-2">
          <PanelTabs
            value={view.period}
            options={PERIODS.map((value) => ({ value, label: t(`fa.periods.${value}`) }))}
            onChange={(period) => setView((current) => ({ ...current, period }))}
          />
          <span title={t('fa.publishedHint')}>
            <PanelToggle
              active={view.published}
              onChange={(published) => setView((current) => ({ ...current, published }))}
            >
              {t('fa.published')}
            </PanelToggle>
          </span>
          <button
            type="button"
            onClick={() => exportRef.current?.('xlsx')}
            aria-label={t('fa.exportAs')}
            className="panel-no-drag font-mono text-data text-info hover:underline"
          >
            {t('fa.export')}
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <QueryView
          query={financials}
          isEmpty={(data) => data.periods.length === 0}
          emptyMessage={t('fa.empty')}
        >
          {(data) => (
            <StatementTable
              data={data}
              exportName={`${code}-${view.statement}-${view.period}`}
              exportRef={exportRef}
            />
          )}
        </QueryView>
      </div>
      {financials.data && financials.data.periods.length > 0 && (
        <p className="shrink-0 border-t px-2 py-1 font-sans text-title text-secondary">
          {model === 'bank'
            ? t('fa.sourceBank')
            : financials.data.periods.some((period) => period.auditStatus === 'audited')
              ? t('fa.source', {
                  years: `${financials.data.periods[0].fiscalYear}-${financials.data.periods[financials.data.periods.length - 1].fiscalYear}`,
                })
              : t('fa.sourceUnaudited')}
        </p>
      )}
    </Panel>
  )
}

function StatementTable({
  data,
  exportName,
  exportRef,
}: {
  data: FinancialsDto
  exportName: string
  exportRef: MutableRefObject<TableExporter | null>
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const label = useRowLabel()
  const periodLabel = usePeriodLabel()

  const columns = useMemo(() => {
    const explanation = (row: FinancialRowDto, index: number) =>
      data.adjustments.find(
        (adjustment) =>
          adjustment.lineItem === row.code &&
          adjustment.fiscalYear === data.periods[index].fiscalYear,
      )?.explanation
    return helper.columns([
      helper.accessor((row) => label(row.code, data.currency), {
        id: 'line',
        header: t('fa.lineItem'),
        meta: { width: 'minmax(180px, 2.4fr)' },
        cell: ({ row, getValue }) => (
          <span
            title={getValue()}
            className={row.original.emphasis ? 'font-sans text-accent-amber' : 'font-sans'}
          >
            {getValue()}
          </span>
        ),
      }),
      ...data.periods.map((period, index) =>
        helper.accessor((row) => row.values[index] ?? undefined, {
          id: `p${index}`,
          header: periodLabel(period),
          meta: { align: 'right' },
          cell: ({ row, getValue }) => {
            const text = formatFigure(
              getValue(),
              row.original.unit,
              format,
              t('fa.days'),
              FIGURE_DECIMALS[row.original.code],
            )
            if (!row.original.adjusted.includes(index)) return text
            return (
              <span title={explanation(row.original, index)}>
                {text}
                <span className="ml-1 text-accent-amber" aria-label={t('fa.adjustedMark')}>
                  ◆
                </span>
              </span>
            )
          },
        }),
      ),
      helper.accessor((row) => row.change ?? undefined, {
        id: 'change',
        header: t('fa.change'),
        meta: { align: 'right', width: '84px' },
        cell: ({ row, getValue }) => {
          const change = getValue()
          if (change === undefined) return '—'
          const points = row.original.unit === 'percent'
          return row.original.emphasis || points ? (
            <ChangeText
              value={change}
              percent={!points}
              decimals={1}
              suffix={points ? ` ${t('fa.points')}` : undefined}
            />
          ) : (
            <span className="text-secondary">{format.percent(change, 1)}</span>
          )
        },
      }),
      helper.display({
        id: 'trend',
        header: t('fa.trend'),
        meta: { width: '56px', exportable: false },
        cell: ({ row }) => <TrendBars values={row.original.values} />,
      }),
    ])
  }, [t, format, label, periodLabel, data])

  return (
    <DataTable
      data={data.rows}
      columns={columns}
      getRowId={getCode}
      enableSorting={false}
      exportName={exportName}
      exportRef={exportRef}
    />
  )
}
