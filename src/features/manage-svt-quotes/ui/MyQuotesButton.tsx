import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatFace, formatQuote } from '@/entities/rfq'
import { spreadUnit, useMySvtQuotes, useWithdrawSvtQuote } from '@/entities/svt-quote'
import type { SvtQuoteDeskDto, SvtQuoteDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'
import { ImportQuotesDialog } from './ImportQuotesDialog'
import { QuoteFormDialog } from './QuoteFormDialog'

/**
 * "My quotes" (spec, screen 45: "Traders of a PD post their quotes from this tab, 'My quotes'
 * button, shown to them only"): the SVT's quotes, live or of today; post, amend, withdraw, and the
 * bulk update by file.
 */
export function MyQuotesButton({ desk }: { desk: SvtQuoteDeskDto }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size="sm" variant="primary" onClick={() => setOpen(true)}>
        {t('rfqQuotes.mine.button')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('rfqQuotes.mine.title', { svt: desk.quoter?.name ?? '' })}
        width={860}
      >
        <MyQuotes desk={desk} />
      </Dialog>
    </>
  )
}

function MyQuotes({ desk }: { desk: SvtQuoteDeskDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const mine = useMySvtQuotes(true)
  const withdraw = useWithdrawSvtQuote()
  const [editing, setEditing] = useState<SvtQuoteDto | 'new' | null>(null)
  const [importing, setImporting] = useState(false)
  const [withdrawing, setWithdrawing] = useState<SvtQuoteDto | null>(null)
  const value = (quote: SvtQuoteDto, entered: number) =>
    quote.security.instrument === 'BTA'
      ? `${formatQuote(entered, locale)} %`
      : formatQuote(entered, locale)
  const size = (amount: number | null) => (amount === null ? '—' : formatFace(amount, locale))

  return (
    <>
      <DialogBody>
        <p className="text-data text-secondary">
          {t('rfqQuotes.mine.states', { states: desk.quoter?.states.join(', ') ?? '' })}
        </p>
        <QueryView
          query={mine}
          isEmpty={(quotes) => quotes.length === 0}
          emptyMessage={t('rfqQuotes.mine.empty')}
        >
          {(quotes) => (
            <table className="w-full font-mono text-data">
              <caption className="sr-only">{t('rfqQuotes.mine.button')}</caption>
              <thead className="text-left text-label text-secondary uppercase">
                <tr>
                  <th className="py-1 font-normal">{t('rfqQuotes.columns.security')}</th>
                  <th className="font-normal">{t('rfqQuotes.columns.type')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.bid')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.size')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.ask')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.size')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.spread')}</th>
                  <th className="pl-3 font-normal">{t('rfqQuotes.mine.validUntil')}</th>
                  <th className="font-normal">{t('rfqQuotes.mine.status')}</th>
                  <th>
                    <span className="sr-only">{t('rfqQuotes.mine.actions')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => (
                  <tr key={quote.id} className="border-t">
                    <td className="py-1 text-accent-amber">{quote.security.code}</td>
                    <td className={quote.firm ? 'text-up' : 'text-secondary'}>
                      {t(
                        quote.firm ? 'rfqQuotes.type.firmShort' : 'rfqQuotes.type.indicativeShort',
                      )}
                    </td>
                    <td className="text-right tabular-nums text-up">{value(quote, quote.bid)}</td>
                    <td className="text-right tabular-nums">{size(quote.bidSize)}</td>
                    <td className="text-right tabular-nums text-down">{value(quote, quote.ask)}</td>
                    <td className="text-right tabular-nums">{size(quote.askSize)}</td>
                    <td className="text-right tabular-nums">
                      {`${format.number(quote.spread, 0)} ${spreadUnit(quote.security.instrument)}`}
                    </td>
                    <td className="pl-3 tabular-nums">{format.time(quote.validUntil)}</td>
                    <td className={quote.status === 'live' ? 'text-up' : 'text-secondary'}>
                      {t(`rfqQuotes.status.${quote.status}`)}
                    </td>
                    <td className="text-right whitespace-nowrap">
                      {quote.status === 'live' && (
                        <span className="inline-flex gap-3">
                          <Button size="sm" variant="link" onClick={() => setEditing(quote)}>
                            {t('rfqQuotes.mine.amend')}
                          </Button>
                          <Button size="sm" variant="link" onClick={() => setWithdrawing(quote)}>
                            {t('rfqQuotes.mine.withdraw')}
                          </Button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </QueryView>
      </DialogBody>
      <DialogFooter>
        <Button onClick={() => setImporting(true)}>{t('rfqQuotes.mine.import.button')}</Button>
        <Button
          variant="primary"
          onClick={() => setEditing('new')}
          disabled={desk.quotable.length === 0}
        >
          {t('rfqQuotes.mine.post')}
        </Button>
      </DialogFooter>
      <QuoteFormDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        desk={desk}
        quote={editing === 'new' ? null : editing}
      />
      <ImportQuotesDialog open={importing} onClose={() => setImporting(false)} />
      <ConfirmDialog
        open={withdrawing !== null}
        onClose={() => setWithdrawing(null)}
        title={t('rfqQuotes.mine.withdrawTitle')}
        message={
          withdrawing
            ? t('rfqQuotes.mine.withdrawMessage', { security: withdrawing.security.code })
            : undefined
        }
        confirmLabel={t('rfqQuotes.mine.withdraw')}
        tone="danger"
        busy={withdraw.isPending}
        onConfirm={() =>
          withdrawing &&
          withdraw.mutate(withdrawing.id, {
            onSuccess: () => {
              toast.success(t('rfqQuotes.mine.withdrawn'))
              setWithdrawing(null)
            },
          })
        }
      />
    </>
  )
}
