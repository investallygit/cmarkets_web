import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportColumnDto, ImportType } from '@/shared/api/contracts'
import { HoverCard } from '@/shared/ui/HoverCard'
import { useColumnHelp } from '../lib/useColumnHelp'

/**
 * A file's columns in their order, optional ones marked; each column's meaning shows on hover or
 * focus, its values, units and formats (ROADMAP decision 123).
 */
export function ImportColumnList({
  type,
  columns,
}: {
  type: ImportType
  columns: readonly ImportColumnDto[]
}) {
  const { t } = useTranslation()
  const columnHelp = useColumnHelp()
  return (
    <p className="font-mono text-data break-words text-secondary">
      {columns.map((column, index) => {
        const label = column.required
          ? column.name
          : `${column.name} (${t('dataImport.templates.optional')})`
        const help = columnHelp(type, column.name)
        return (
          <Fragment key={column.name}>
            {index > 0 && ' ; '}
            {help ? (
              <HoverCard
                content={
                  <span className="grid gap-1 text-primary">
                    <span className="font-mono text-accent-amber">{column.name}</span>
                    <span>{help}</span>
                  </span>
                }
              >
                {(describedBy) => (
                  // Focusable, so that the keyboard reads the meaning as the pointer does.
                  <span
                    tabIndex={0}
                    aria-describedby={describedBy}
                    className="cursor-help underline decoration-dotted underline-offset-2 hover:text-primary"
                  >
                    {label}
                  </span>
                )}
              </HoverCard>
            ) : (
              label
            )}
          </Fragment>
        )
      })}
    </p>
  )
}
