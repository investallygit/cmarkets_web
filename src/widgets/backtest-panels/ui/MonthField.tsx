import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/ui/form/Select'

/** The years a period may reach: BT's history goes back to the ETFs' first, some twenty years. */
const FIRST_YEAR = 2000

/**
 * A month as two selects, the month and the year (yyyy-MM): the browser's month input follows its
 * own locale and is missing from some browsers.
 */
export function MonthField({
  label,
  value,
  lastYear,
  onChange,
}: {
  label: string
  value: string
  lastYear: number
  onChange: (value: string) => void
}) {
  const { t } = useTranslation()
  // Ids of their own: the field's one id would be the two selects'.
  const id = useId()
  const [year, month] = value.split('-')
  const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, index) =>
    String(lastYear - index),
  )
  const months = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'))
  return (
    <span className="flex gap-1">
      <Select
        id={`${id}-month`}
        aria-label={t('bt.rules.month', { field: label })}
        value={month}
        options={months.map((value) => ({ value, label: value }))}
        onChange={(next) => onChange(`${year}-${next}`)}
        className="w-16"
      />
      <Select
        id={`${id}-year`}
        aria-label={t('bt.rules.year', { field: label })}
        value={year}
        options={years.map((value) => ({ value, label: value }))}
        onChange={(next) => onChange(`${next}-${month}`)}
        className="w-20"
      />
    </span>
  )
}
