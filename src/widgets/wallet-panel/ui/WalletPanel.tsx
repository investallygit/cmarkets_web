import { Clock, Trash2, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  WALLET_PAGE_SIZE,
  openTopUpDialog,
  useRemoveWalletNumber,
  useWallet,
  useWalletEntries,
} from '@/entities/wallet'
import type {
  CardFailureReason,
  WalletDto,
  WalletEntryDto,
  WalletNoticeDto,
} from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { formatMobileMoneyNumber } from '@/shared/lib/phone'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { createDataColumnHelper } from '@/shared/ui/dataColumns'
import { DataTable } from '@/shared/ui/DataTable'
import { Button } from '@/shared/ui/form/Button'
import { Pager } from '@/shared/ui/Pager'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { describeEntry } from '../lib/describeEntry'

const helper = createDataColumnHelper<WalletEntryDto>()
const getEntryId = (entry: WalletEntryDto) => entry.id

/**
 * CFG, the balance (ROADMAP step 84): what it holds and the button to top it up, the transfers
 * the payments team checks or rejected, the ledger of top-ups and payments with the balance after
 * each, and the numbers that identify the client to the Payment Hub, which they may remove. The
 * balance updates by itself once the hub credits it (WalletChanged).
 */
export function WalletPanel() {
  const { t } = useTranslation()
  const wallet = useWallet()
  return (
    <Panel title={t('panels.wallet')} code="CFG">
      <QueryView query={wallet}>{(data) => <WalletBody wallet={data} />}</QueryView>
    </Panel>
  )
}

function WalletBody({ wallet }: { wallet: WalletDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const xaf = (value: number) => t('wallet.xaf', { amount: format.number(value, 0) })
  return (
    <div className="flex flex-col gap-3 p-2">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-sans text-data text-secondary">{t('wallet.balance')}</span>
          <span className="font-mono text-figure font-semibold text-accent-amber">
            {xaf(wallet.balance)}
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-sans text-data text-secondary">{t('wallet.reference')}</span>
          <span className="font-mono font-semibold tracking-wider">{wallet.reference}</span>
        </div>
        <Button variant="primary" onClick={() => openTopUpDialog()}>
          {t('wallet.topUp')}
        </Button>
      </div>
      {wallet.notices.length > 0 && (
        <ul aria-label={t('wallet.notices.title')} className="flex flex-col gap-1">
          {wallet.notices.map((notice) => (
            <Notice key={notice.id} notice={notice} />
          ))}
        </ul>
      )}
      <Ledger />
      <VerifiedNumbers wallet={wallet} />
    </div>
  )
}

/** The reasons the hub gives for a card top-up that failed (ROADMAP step 85). */
const CARD_FAILURE_REASONS: readonly CardFailureReason[] = [
  'expired',
  'declined',
  'canceled',
  'other',
]

function isCardFailureReason(reason: string | null): reason is CardFailureReason {
  return CARD_FAILURE_REASONS.some((known) => known === reason)
}

/** A transfer the payments team checks, one it rejected, a card top-up that failed. */
function Notice({ notice }: { notice: WalletNoticeDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const amount = t('wallet.xaf', { amount: format.number(notice.amount, 0) })
  const checking = notice.type === 'transferPendingReview'
  const Icon = checking ? Clock : TriangleAlert
  return (
    <li
      className={`flex items-start gap-1.5 border px-2 py-1 font-sans text-data ${checking ? 'text-warning' : 'text-down'}`}
    >
      <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <span>
        {t(`wallet.notices.${notice.type}`, { amount, date: format.date(notice.occurredAt) })}
        {notice.reason && notice.type === 'transferRejected' && (
          <span className="block text-secondary">
            {t('wallet.notices.reason', { reason: notice.reason })}
          </span>
        )}
        {notice.type === 'cardTopUpFailed' && isCardFailureReason(notice.reason) && (
          <span className="block text-secondary">
            {t('wallet.notices.reason', {
              reason: t(`wallet.cardReturn.reasons.${notice.reason}`),
            })}
          </span>
        )}
      </span>
    </li>
  )
}

/** The ledger, newest first, a page at a time. */
function Ledger() {
  const { t } = useTranslation()
  const format = useFormat()
  const [page, setPage] = useState(1)
  const entries = useWalletEntries(page)
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('at', {
          header: t('columns.date'),
          meta: { width: '88px' },
          cell: ({ getValue }) => format.date(getValue()),
        }),
        helper.display({
          id: 'description',
          header: t('wallet.ledger.description'),
          meta: { width: '1.6fr' },
          cell: ({ row }) => {
            const description = describeEntry(t, row.original)
            // The column cuts a long line: its whole text on hover.
            return (
              <span title={description} className="font-sans">
                {description}
              </span>
            )
          },
        }),
        helper.accessor('amount', {
          header: t('wallet.ledger.amount'),
          meta: { align: 'right', width: '96px' },
          cell: ({ row }) =>
            row.original.kind === 'topUp' ? (
              <span className="text-up">+{format.number(row.original.amount, 0)}</span>
            ) : (
              <span className="text-down">−{format.number(row.original.amount, 0)}</span>
            ),
        }),
        helper.accessor('balanceAfter', {
          header: t('wallet.ledger.balanceAfter'),
          meta: { align: 'right', width: '96px' },
          cell: ({ getValue }) => format.number(getValue(), 0),
        }),
      ]),
    [t, format],
  )

  return (
    <section aria-label={t('wallet.ledger.title')} className="flex flex-col gap-1">
      <h3 className="font-sans text-label font-semibold">{t('wallet.ledger.title')}</h3>
      <QueryView query={entries}>
        {(paged) => (
          <>
            <DataTable
              data={paged.items}
              columns={columns}
              getRowId={getEntryId}
              // The description the column cuts, whole, on a phone too (ROADMAP step 104).
              rowDetails={(entry) => `${format.date(entry.at)} · ${describeEntry(t, entry)}`}
              exportName="cmarkets-balance"
              emptyMessage={t('wallet.ledger.empty')}
            />
            {paged.totalCount > WALLET_PAGE_SIZE && (
              <Pager
                page={paged.page}
                pageSize={paged.pageSize}
                totalCount={paged.totalCount}
                onChange={setPage}
              />
            )}
          </>
        )}
      </QueryView>
    </section>
  )
}

/** The numbers the hub finds the client by; a number given away is removed. */
function VerifiedNumbers({ wallet }: { wallet: WalletDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const remove = useRemoveWalletNumber()
  const [removing, setRemoving] = useState<string | null>(null)
  return (
    <section aria-labelledby="wallet-numbers" className="flex flex-col gap-1">
      <h3 id="wallet-numbers" className="font-sans text-label font-semibold">
        {t('wallet.verified.title')}
      </h3>
      {wallet.verifiedNumbers.length === 0 ? (
        <p className="font-sans text-data text-secondary">{t('wallet.verified.none')}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {wallet.verifiedNumbers.map((number) => {
            const shown = formatMobileMoneyNumber(number.number)
            return (
              <li
                key={number.number}
                className="flex items-center justify-between gap-2 border px-2 py-1"
              >
                <span className="flex flex-col">
                  <span className="font-mono">{shown}</span>
                  <span className="font-sans text-data text-secondary">
                    {t(`wallet.verified.${number.source}`, {
                      date: format.date(number.verifiedAt),
                    })}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setRemoving(number.number)}
                  aria-label={t('wallet.verified.remove', { number: shown })}
                  className="inline-flex size-6 shrink-0 items-center justify-center text-secondary outline-none hover:text-down focus-visible:ring-1 focus-visible:ring-accent-amber"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <p className="font-sans text-data text-secondary">{t('wallet.verified.hint')}</p>
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={t('wallet.verified.removeTitle')}
        message={t('wallet.verified.removeMessage', {
          number: removing ? formatMobileMoneyNumber(removing) : '',
        })}
        confirmLabel={t('wallet.verified.removeConfirm')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate(removing, { onSuccess: () => setRemoving(null) })
        }}
      />
    </section>
  )
}
