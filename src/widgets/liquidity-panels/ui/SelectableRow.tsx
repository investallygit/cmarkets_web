import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

/**
 * A row of LIQ's tables: its security's code is a button that shows it in the exit calculator and
 * the sessions' chart; the row shown is marked as current.
 */
export function SelectableRow({
  code,
  name,
  selected,
  onSelect,
  children,
}: {
  code: string
  name: string
  selected: boolean
  onSelect?: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <tr
      aria-current={selected ? 'true' : undefined}
      className={clsx('border-t border-border/40', selected && 'bg-selected')}
    >
      <th scope="row" className="px-2 py-1 text-left font-normal whitespace-nowrap">
        {onSelect ? (
          <button
            type="button"
            title={name}
            aria-label={t('liq.selectRow', { code })}
            onClick={onSelect}
            className="min-h-6 text-accent-amber hover:underline focus-visible:ring-1 focus-visible:ring-accent-amber focus-visible:outline-none"
          >
            {code}
          </button>
        ) : (
          <span title={name} className="text-accent-amber">
            {code}
          </span>
        )}
      </th>
      {children}
    </tr>
  )
}
