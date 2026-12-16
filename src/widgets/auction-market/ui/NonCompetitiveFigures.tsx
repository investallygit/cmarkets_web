import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AuctionDto, AuctionNonCompetitiveDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Badge } from '@/shared/ui/Badge'
import { billions } from '../lib/amounts'

/**
 * The ONC badge of a result (screen 33, eighth version; Instruction 01/CRCT/2021): the Treasury
 * opened non-competitive bids after the auction; its name says until when, or that it closed.
 */
export function OncBadge({ round }: { round: AuctionNonCompetitiveDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  return (
    <span
      title={
        round.open
          ? t('auctionMarket.onc.openUntil', { date: format.isoDate(round.deadline) })
          : t('auctionMarket.onc.closed')
      }
    >
      <Badge tone={round.open ? 'info' : 'neutral'}>{t('auctionMarket.onc.badge')}</Badge>
    </span>
  )
}

/**
 * The detail's round (ROADMAP decision 112): its deadline, its cap (half the amount allotted at
 * most), the rate or price it serves at, then the amount raised and the total once told. The bids
 * go through the BEAC's platform, not CMarket.
 */
export function NonCompetitiveFigures({ auction }: { auction: AuctionDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const round = auction.nonCompetitive
  if (!round) return null
  const bn = (millions: number | null) =>
    millions === null
      ? t('auctionMarket.onc.toCome')
      : t('auctionMarket.bn', { amount: format.number(billions(millions), 1) })
  return (
    <section
      aria-label={t('auctionMarket.onc.title')}
      className="min-w-[14rem] flex-[2_1_14rem] font-mono text-data"
    >
      <h3 className="flex items-center gap-2 border-b px-2 py-1 font-sans text-label text-secondary">
        <OncBadge round={round} />
        {t('auctionMarket.onc.title')}
      </h3>
      <dl>
        <Row name={t('auctionMarket.onc.deadline')}>
          {format.isoDate(round.deadline)}
          <span className={round.open ? 'text-info' : 'text-secondary'}>
            {' · '}
            {round.open ? t('auctionMarket.onc.open') : t('auctionMarket.onc.closedShort')}
          </span>
        </Row>
        <Row name={t('auctionMarket.onc.cap')}>{bn(round.cap)}</Row>
        <Row name={t('auctionMarket.onc.servedAt')}>
          {round.ratePct !== null
            ? format.percent(round.ratePct, 2, false)
            : t('auctionMarket.onc.price', { price: format.number(round.pricePct ?? 0, 2) })}
        </Row>
        <Row name={t('auctionMarket.onc.raised')}>{bn(round.raised)}</Row>
        <Row name={t('auctionMarket.onc.total')}>{bn(round.total)}</Row>
      </dl>
      <p className="px-2 py-1 font-sans text-title text-secondary">{t('auctionMarket.onc.note')}</p>
    </section>
  )
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b px-2 py-1 even:bg-row-alt">
      <dt className="font-sans text-secondary">{name}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  )
}
