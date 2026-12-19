import { useTranslation } from 'react-i18next'
import type { BackupPart } from '@/shared/api/contracts'
import { Checkbox } from '@/shared/ui/form/Checkbox'
import { allState, togglePart } from '../lib/selection'

/** A part's row: its size and how long its operation would take, as the Admin reads them. */
export interface PartFigures {
  part: BackupPart
  /** "2,031 rows · 4 tables", "128 files". */
  content: string
  /** "1.2 MB". */
  size: string
  /** "about 5 seconds". */
  time: string
}

interface PartChecklistProps {
  legend: string
  rows: readonly PartFigures[]
  chosen: readonly BackupPart[]
  onChange: (chosen: BackupPart[]) => void
}

/**
 * The parts of the data, each with a box, what it holds, and the estimate of its operation, under
 * "Every part", which chooses them all or none. A fieldset, so that its legend names the group.
 */
export function PartChecklist({ legend, rows, chosen, onChange }: PartChecklistProps) {
  const { t } = useTranslation()
  const offered = rows.map((row) => row.part)
  const all = allState(chosen, offered)
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 font-sans text-label font-semibold">{legend}</legend>
      <div className="flex items-center justify-between gap-2 border-b border-border pb-1">
        <Checkbox
          checked={all === 'all'}
          onChange={(on) => onChange(on ? [...offered] : [])}
          label={t('backups.allParts', { count: offered.length })}
        />
        <span className="font-sans text-caption text-text-secondary" aria-hidden="true">
          {t('backups.estimate.columns')}
        </span>
      </div>
      <ul className="max-h-[46vh] overflow-y-auto">
        {rows.map((row) => (
          <li
            key={row.part}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 border-b border-border/60 py-1.5"
          >
            <div className="min-w-0">
              <Checkbox
                checked={chosen.includes(row.part)}
                onChange={(on) => onChange(togglePart(chosen, row.part, on))}
                label={t(`backups.parts.${row.part}`)}
                aria-describedby={`backup-part-${row.part}`}
              />
              <p
                id={`backup-part-${row.part}`}
                className="ml-6 font-sans text-caption text-text-secondary"
              >
                {t(`backups.partHints.${row.part}`)} · {row.content}
              </p>
            </div>
            <p className="text-right font-mono text-caption tabular-nums whitespace-nowrap">
              {row.size}
              <br />
              <span className="text-text-secondary">{row.time}</span>
            </p>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
