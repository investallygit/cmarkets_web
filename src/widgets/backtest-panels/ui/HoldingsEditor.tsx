import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { holdingKey, MAX_BACKTEST_HOLDINGS, totalWeight } from '@/entities/backtest'
import type { BacktestHoldingInputDto, BacktestUniverseItemDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'

/**
 * The universe and target weights of BT's settings (screen 39): each holding with what it is and
 * its currency, its weight, 100% in all; an ETF, a security or a CMarket index added from the
 * universe; an optimised allocation imported from OPT (the panel's).
 */
export function HoldingsEditor({
  holdings,
  universe,
  onChange,
}: {
  holdings: BacktestHoldingInputDto[]
  universe: readonly BacktestUniverseItemDto[]
  onChange: (holdings: BacktestHoldingInputDto[]) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const items = new Map(universe.map((item) => [holdingKey(item), item]))
  const chosen = new Set(holdings.map(holdingKey))
  const total = totalWeight(holdings)
  const addable = universe.filter((item) => !chosen.has(holdingKey(item)))
  const kindLabel = (item: BacktestUniverseItemDto) =>
    item.kind === 'index' ? t('bt.holdings.index') : (item.detail ?? item.name)

  const setWeight = (index: number, weightPct: number | null) =>
    onChange(
      holdings.map((holding, at) =>
        at === index ? { ...holding, weightPct: weightPct ?? 0 } : holding,
      ),
    )

  return (
    <div className="flex flex-col">
      <ul aria-label={t('bt.holdings.title')}>
        {holdings.map((holding, index) => {
          const item = items.get(holdingKey(holding))
          const code = item?.code ?? holding.id
          return (
            <li key={holdingKey(holding)} className="flex items-center gap-2 border-b py-1">
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-data text-accent-amber">{code}</p>
                <p className="truncate font-sans text-title text-secondary">
                  {item ? `${kindLabel(item)} · ${item.currency}` : holding.id}
                </p>
              </div>
              <NumberInput
                aria-label={t('bt.holdings.weight', { code })}
                value={holding.weightPct}
                onChange={(value) => setWeight(index, value)}
                decimals={2}
                suffix="%"
                className="w-20"
              />
              <button
                type="button"
                aria-label={t('bt.holdings.remove', { code })}
                onClick={() => onChange(holdings.filter((_, at) => at !== index))}
                className="grid size-6 place-items-center text-secondary hover:text-down"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 py-1.5">
        {holdings.length < MAX_BACKTEST_HOLDINGS && addable.length > 0 ? (
          <Select
            aria-label={t('bt.holdings.add')}
            value=""
            options={[
              { value: '', label: t('bt.holdings.add'), disabled: true },
              ...addable.map((item) => ({
                value: holdingKey(item),
                label: `${item.code} · ${item.kind === 'index' ? t('bt.holdings.index') : item.name}`,
              })),
            ]}
            onChange={(key) => {
              const item = addable.find((candidate) => holdingKey(candidate) === key)
              if (item)
                onChange([
                  ...holdings,
                  {
                    kind: item.kind,
                    id: item.id,
                    weightPct: Math.max(0, Math.round((100 - total) * 100) / 100),
                  },
                ])
            }}
            className="min-w-0 flex-1"
          />
        ) : (
          <span />
        )}
        <span
          aria-live="polite"
          className={
            total === 100 ? 'font-mono text-data text-up' : 'font-mono text-data text-down'
          }
        >
          {t('bt.holdings.total', { value: format.percent(total, total % 1 === 0 ? 0 : 2, false) })}
        </span>
      </div>
    </div>
  )
}
