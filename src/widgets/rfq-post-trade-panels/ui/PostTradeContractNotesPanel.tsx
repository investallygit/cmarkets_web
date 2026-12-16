import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { contractNoteTone, usePostTradeAgreements } from '@/entities/post-trade'
import { formatFace } from '@/entities/rfq'
import { useHasPermission } from '@/entities/session'
import { ContractNoteDialog } from '@/features/send-contract-note'
import type { PostTradeRowDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

const helper = createDataColumnHelper<PostTradeRowDto>()
const getId = (row: PostTradeRowDto) => row.id

/**
 * Screen 46's contract notes (spec: "PDF note for the end client of every third-party agreement;
 * sending status"; decision 108; ROADMAP step 96): the organisation's live third-party agreements
 * of the last 90 days, those to send first. The Back Office opens a row to write and send its
 * note; the others open the agreement's detail.
 */
export function PostTradeContractNotesPanel({
  onSelect,
}: {
  onSelect: (row: PostTradeRowDto) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const mayKey = useHasPermission('posttrade:write')
  const [openId, setOpenId] = useState<string | null>(null)
  // The agreements list's default query, which the list shares when unfiltered.
  const rows = usePostTradeAgreements({})

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('number', {
          header: t('rfqPostTrade.columns.agreement'),
          meta: { width: '128px' },
          cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
        }),
        helper.accessor((row) => row.security.code, {
          id: 'security',
          header: t('rfqReconciliation.columns.security'),
          meta: { width: '110px' },
        }),
        helper.accessor('side', {
          header: t('rfqReconciliation.columns.side'),
          meta: { width: '56px' },
          cell: ({ getValue }) => (
            <span className={getValue() === 'buy' ? 'text-up' : 'text-down'}>
              {t(`rfqTrading.side.${getValue()}`)}
            </span>
          ),
        }),
        helper.accessor('faceAmount', {
          header: t('rfqReconciliation.columns.face'),
          meta: { align: 'right', width: '56px' },
          cell: ({ getValue }) => (
            <span className="tabular-nums">{formatFace(getValue(), locale)}</span>
          ),
        }),
        helper.accessor('settlementDate', {
          header: t('rfqReconciliation.columns.valueDate'),
          meta: { align: 'right', width: '84px' },
          cell: ({ getValue }) => (
            <span className="tabular-nums">{format.isoDate(getValue())}</span>
          ),
        }),
        helper.accessor('contractNote', {
          header: t('rfqReconciliation.columns.note'),
          meta: { width: '84px' },
          cell: ({ getValue }) => {
            const status = getValue()
            return status ? (
              <span className={contractNoteTone(status)}>
                {t(`rfqReconciliation.notes.${status}`)}
              </span>
            ) : null
          },
        }),
      ]),
    [t, format, locale],
  )

  return (
    <Panel title={t('panels.rfqPostTradeNotes')} code="RFQ PTM">
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1">
          <QueryView
            query={rows}
            isEmpty={(data) => !data.some((row) => row.contractNote !== null)}
            emptyMessage={t('rfqReconciliation.notes.empty')}
          >
            {(data) => (
              <DataTable
                data={data
                  .filter((row) => row.contractNote !== null)
                  .sort(
                    (a, b) => Number(a.contractNote === 'sent') - Number(b.contractNote === 'sent'),
                  )}
                columns={columns}
                getRowId={getId}
                selectedRowId={openId}
                onRowClick={(row) => (mayKey ? setOpenId(row.id) : onSelect(row))}
                exportName="cmarkets-rfq-contract-notes"
                enableSorting={false}
              />
            )}
          </QueryView>
        </div>
      </div>
      <ContractNoteDialog id={openId} onClose={() => setOpenId(null)} />
    </Panel>
  )
}
