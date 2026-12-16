import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { formatFace, formatQuote } from '@/entities/rfq'
import { spreadUnit, useSvtQuoteDesk, useSvtQuotes } from '@/entities/svt-quote'
import { MyQuotesButton } from '@/features/manage-svt-quotes'
import type { SvtQuoteDto, SvtQuoteQuery } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Button } from '@/shared/ui/form/Button'
import { Select } from '@/shared/ui/form/Select'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import type { QuoteFilters, QuoteKind } from '../model/filters'

const helper = createDataColumnHelper<SvtQuoteDto>()
const getId = (quote: SvtQuoteDto) => quote.id

interface QuotesPanelProps {
  filters: QuoteFilters
  onFiltersChange: (filters: QuoteFilters) => void
  selectedId: string | null
  onSelect: (quote: SvtQuoteDto) => void
}

/**
 * Screen 45's quotes (spec: "Security, maturity, CIU, SVT, type, SVT bid and size, SVT offer and
 * size, spread, update time; Deal button (firm) or RFQ (indicative); sorted by security then best
 * price"), with the filters "Security type, country, SVT, quote type, 'Firm only' button". A BTA's
 * bid and offer are rates, an OTA's clean prices; an indicative quote's RFQ opens screen 22 on the
 * line. The traders of an SVT reach "My quotes" from the title bar.
 */
export function QuotesPanel({ filters, onFiltersChange, selectedId, onSelect }: QuotesPanelProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const desk = useSvtQuoteDesk()
  const query: SvtQuoteQuery = {
    ...(filters.type && { type: filters.type }),
    ...(filters.country && { country: filters.country }),
    ...(filters.svt && { svt: filters.svt }),
    ...(filters.kind === 'firm' && { firm: true }),
  }
  const quotes = useSvtQuotes(query)
  // The SVTs and States quoting, for the filters: from every live quote, whatever the filters keep.
  const all = useSvtQuotes({})
  const svts = useMemo(
    () => [...new Map((all.data ?? []).map((quote) => [quote.svt.id, quote.svt.name])).entries()],
    [all.data],
  )
  const countries = useMemo(
    () => [...new Set((all.data ?? []).map((quote) => quote.security.country))].sort(),
    [all.data],
  )
  const update = (change: Partial<QuoteFilters>) => onFiltersChange({ ...filters, ...change })

  const columns = useMemo(() => {
    const value = (entered: number) => formatQuote(entered, locale)
    const size = (amount: number | null) => (amount === null ? '—' : formatFace(amount, locale))
    return helper.columns([
      helper.accessor((quote) => quote.security.code, {
        id: 'security',
        header: t('rfqQuotes.columns.security'),
        meta: { width: 'minmax(120px, 1.6fr)' },
        cell: ({ getValue }) => <span className="text-accent-amber">{getValue()}</span>,
      }),
      helper.accessor((quote) => quote.security.maturityDate, {
        id: 'maturity',
        header: t('rfqQuotes.columns.maturity'),
        meta: { width: '76px' },
        cell: ({ getValue }) => (
          <span className="text-secondary">{format.isoDate(getValue())}</span>
        ),
      }),
      helper.accessor((quote) => quote.security.ciu ?? '—', {
        id: 'ciu',
        header: t('rfqQuotes.columns.ciu'),
        meta: { width: 'minmax(96px, 1fr)' },
        cell: ({ getValue }) => <span className="text-secondary">{getValue()}</span>,
      }),
      helper.accessor((quote) => quote.svt.name, {
        id: 'svt',
        header: t('rfqQuotes.columns.svt'),
        meta: { width: 'minmax(64px, 0.8fr)' },
        cell: ({ getValue, row }) => (
          <span className={row.original.svt.kind === 'brokerageFirm' ? 'text-accent-amber' : ''}>
            {getValue()}
          </span>
        ),
      }),
      helper.accessor((quote) => (quote.firm ? 'firm' : 'indicative'), {
        id: 'type',
        header: t('rfqQuotes.columns.type'),
        meta: { width: '64px' },
        cell: ({ getValue }) => (
          <span className={getValue() === 'firm' ? 'text-up' : 'text-secondary'}>
            {t(
              getValue() === 'firm' ? 'rfqQuotes.type.firmShort' : 'rfqQuotes.type.indicativeShort',
            )}
          </span>
        ),
      }),
      helper.accessor('bid', {
        header: t('rfqQuotes.columns.bid'),
        meta: { align: 'right', width: '64px' },
        cell: ({ getValue }) => <span className="text-up tabular-nums">{value(getValue())}</span>,
      }),
      helper.accessor('bidSize', {
        header: t('rfqQuotes.columns.size'),
        meta: { align: 'right', width: '56px' },
        cell: ({ getValue }) => <span className="tabular-nums">{size(getValue())}</span>,
      }),
      helper.accessor('ask', {
        header: t('rfqQuotes.columns.ask'),
        meta: { align: 'right', width: '64px' },
        cell: ({ getValue }) => <span className="text-down tabular-nums">{value(getValue())}</span>,
      }),
      helper.accessor('askSize', {
        id: 'askSize',
        header: t('rfqQuotes.columns.size'),
        meta: { align: 'right', width: '56px' },
        cell: ({ getValue }) => <span className="tabular-nums">{size(getValue())}</span>,
      }),
      helper.accessor('spread', {
        header: t('rfqQuotes.columns.spread'),
        meta: { align: 'right', width: '56px' },
        cell: ({ getValue, row }) => (
          <span className="tabular-nums">
            {`${format.number(getValue(), 0)} ${spreadUnit(row.original.security.instrument)}`}
          </span>
        ),
      }),
      helper.accessor('updatedAt', {
        header: t('rfqQuotes.columns.updated'),
        meta: { align: 'right', width: '48px' },
        cell: ({ getValue }) => (
          <span className="text-secondary tabular-nums">{format.time(getValue())}</span>
        ),
      }),
      // What the row leads to, as the mockup's column says it: the row itself is the target (a
      // 22 px row holds no 24 px button, WCAG 2.5.8), picked by a click or the arrow keys.
      helper.display({
        id: 'action',
        header: () => <span className="sr-only">{t('rfqQuotes.columns.action')}</span>,
        meta: { align: 'right', width: '48px', exportable: false },
        cell: ({ row }) =>
          row.original.canDeal ? (
            <span className="text-info">{t('rfqQuotes.deal.button')}</span>
          ) : !row.original.firm ? (
            <span className="text-info">{t('rfqQuotes.rfq')}</span>
          ) : null,
      }),
    ])
  }, [t, format, locale])

  const shown = (quotes.data ?? []).filter((quote) => filters.kind !== 'indicative' || !quote.firm)

  return (
    <Panel
      title={t('panels.rfqQuotes')}
      code="RFQ QTE"
      options={desk.data?.quoter ? <MyQuotesButton desk={desk.data} /> : undefined}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-2 py-1.5">
          <Select
            aria-label={t('rfqQuotes.filters.type')}
            prefix={t('rfqQuotes.filters.type')}
            value={filters.type}
            onChange={(type) => update({ type })}
            options={[
              { value: '', label: t('rfqQuotes.filters.both') },
              { value: 'BTA', label: 'BTA' },
              { value: 'OTA', label: 'OTA' },
            ]}
          />
          <Select
            aria-label={t('rfqQuotes.filters.country')}
            prefix={t('rfqQuotes.filters.country')}
            value={filters.country}
            onChange={(country) => update({ country })}
            options={[
              { value: '', label: t('rfqQuotes.filters.all') },
              ...countries.map((code) => ({ value: code, label: format.country(code) })),
            ]}
          />
          <Select
            aria-label={t('rfqQuotes.filters.svt')}
            prefix={t('rfqQuotes.filters.svt')}
            value={filters.svt}
            onChange={(svt) => update({ svt })}
            options={[
              { value: '', label: t('rfqQuotes.filters.all') },
              ...svts.map(([id, name]) => ({ value: id, label: name })),
            ]}
          />
          <Select<QuoteKind>
            aria-label={t('rfqQuotes.filters.kind')}
            prefix={t('rfqQuotes.filters.kind')}
            value={filters.kind}
            onChange={(kind) => update({ kind })}
            options={[
              { value: 'all', label: t('rfqQuotes.filters.firmAndIndicative') },
              { value: 'firm', label: t('rfqQuotes.type.firm') },
              { value: 'indicative', label: t('rfqQuotes.type.indicative') },
            ]}
          />
          <Button
            size="sm"
            variant={filters.kind === 'firm' ? 'primary' : 'secondary'}
            aria-pressed={filters.kind === 'firm'}
            onClick={() => update({ kind: filters.kind === 'firm' ? 'all' : 'firm' })}
          >
            {t('rfqQuotes.filters.firmOnly')}
          </Button>
        </div>
        <div className="min-h-0 flex-1">
          <QueryView
            query={quotes}
            isEmpty={() => shown.length === 0}
            emptyMessage={t('rfqQuotes.empty')}
          >
            {() => (
              <DataTable
                data={shown}
                columns={columns}
                getRowId={getId}
                selectedRowId={selectedId}
                onRowClick={onSelect}
                exportName="cmarkets-rfq-quotes"
                enableSorting={false}
              />
            )}
          </QueryView>
        </div>
        <p className="border-t px-2 py-1 text-caption text-secondary">{t('rfqQuotes.note')}</p>
      </div>
    </Panel>
  )
}
