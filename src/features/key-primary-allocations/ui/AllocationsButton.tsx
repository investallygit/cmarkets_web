import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useKeyAllocation,
  usePrimaryAllocations,
  useRemoveAllocation,
} from '@/entities/svt-compliance'
import { isApiError } from '@/shared/api'
import type { SvtAuctionDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

interface AllocationsButtonProps {
  state: string
  year: number
}

/**
 * "Allocations keyed in by the SVT" (spec, screen 47): the State's auctions of the year, newest
 * first (screen 33's results), and what the SVT bid and was awarded at each, which the attendance,
 * the share of amounts awarded and the resale read. A row added, corrected or removed at a time.
 */
export function AllocationsButton({ state, year }: AllocationsButtonProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size="sm" variant="info" onClick={() => setOpen(true)}>
        {t('svtCompliance.filters.allocations')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('svtCompliance.allocations.dialog', { state: format.country(state), year })}
        width={760}
      >
        {open && <Allocations state={state} year={year} onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  )
}

function Allocations({ state, year, onDone }: AllocationsButtonProps & { onDone: () => void }) {
  const { t } = useTranslation()
  const auctions = usePrimaryAllocations(state, year)
  return (
    <>
      <DialogBody>
        <p className="text-data text-secondary">{t('svtCompliance.allocations.intro')}</p>
        <QueryView query={auctions}>
          {(rows) =>
            rows.length === 0 ? (
              <p className="text-data text-secondary">{t('svtCompliance.allocations.empty')}</p>
            ) : (
              <div className="max-h-[55vh] overflow-auto">
                <table
                  className="w-full text-data"
                  aria-label={t('svtCompliance.allocations.table')}
                >
                  <thead className="sticky top-0 bg-panel text-left text-secondary">
                    <tr>
                      <th className="py-1 font-normal">{t('svtCompliance.allocations.date')}</th>
                      <th className="font-normal">{t('svtCompliance.allocations.auction')}</th>
                      <th className="text-right font-normal">
                        {t('svtCompliance.allocations.allotted')}
                      </th>
                      <th className="text-right font-normal">
                        {t('svtCompliance.allocations.bid')}
                      </th>
                      <th className="text-right font-normal">
                        {t('svtCompliance.allocations.awarded')}
                      </th>
                      <th>
                        <span className="sr-only">{t('svtCompliance.allocations.save')}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((auction) => (
                      <AllocationRow key={auction.auctionId} auction={auction} />
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </QueryView>
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {t('svtCompliance.close')}
        </Button>
      </DialogFooter>
    </>
  )
}

function AllocationRow({ auction }: { auction: SvtAuctionDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [bid, setBid] = useState<number | null>(auction.amountBid)
  const [awarded, setAwarded] = useState<number | null>(auction.amountAwarded)
  const key = useKeyAllocation()
  const remove = useRemoveAllocation()
  const errors = isApiError(key.error, 400) ? key.error.problem.errors : undefined
  const name = `${auction.instrument} ${auction.term}`
  const changed = bid !== auction.amountBid || awarded !== auction.amountAwarded
  return (
    <tr className="border-t border-border align-top">
      <td className="py-1 font-mono whitespace-nowrap">{format.isoDate(auction.date)}</td>
      <td className="font-mono whitespace-nowrap">{name}</td>
      <td className="text-right font-mono whitespace-nowrap">
        {format.compact(auction.amountAllotted)}
      </td>
      <td className="w-40 pl-2">
        <NumberInput
          value={bid}
          onChange={setBid}
          decimals={0}
          aria-label={`${t('svtCompliance.allocations.bid')} · ${name}`}
          invalid={Boolean(errors?.amountBid)}
        />
      </td>
      <td className="w-40 pl-2">
        <NumberInput
          value={awarded}
          onChange={setAwarded}
          decimals={0}
          aria-label={`${t('svtCompliance.allocations.awarded')} · ${name}`}
          invalid={Boolean(errors?.amountAwarded)}
        />
        {errors && (
          <p role="alert" className="text-caption text-down">
            {Object.values(errors).flat()[0]}
          </p>
        )}
      </td>
      <td className="flex gap-1 pl-2 whitespace-nowrap">
        <Button
          size="sm"
          variant="success"
          disabled={!changed || bid === null}
          busy={key.isPending}
          onClick={() =>
            key.mutate(
              { auctionId: auction.auctionId, amountBid: bid ?? 0, amountAwarded: awarded ?? 0 },
              { onSuccess: () => toast.success(t('svtCompliance.allocations.savedToast')) },
            )
          }
        >
          {t('svtCompliance.allocations.save')}
        </Button>
        {auction.amountBid !== null && (
          <Button
            size="sm"
            busy={remove.isPending}
            onClick={() =>
              remove.mutate(auction.auctionId, {
                onSuccess: () => {
                  setBid(null)
                  setAwarded(null)
                  toast.success(t('svtCompliance.allocations.removedToast'))
                },
              })
            }
          >
            {t('svtCompliance.allocations.remove')}
          </Button>
        )}
      </td>
    </tr>
  )
}
