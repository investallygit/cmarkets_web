import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useColumnLabel, useImportCell, useIssueText } from '@/entities/data-import'
import { AlertCheckedBox } from '@/features/review-import'
import type { ImportColumnDto, ImportDto, ImportRowDto } from '@/shared/api/contracts'
import { Dialog } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { alertField } from '../lib/alertField'

/** Where a row stands: its status, an alert ticked "checked" apart. */
type Standing = ImportRowDto['status'] | 'alertChecked'

const TONES: Record<Standing, string> = {
  new: 'text-up',
  changed: 'text-accent-amber',
  unchanged: 'text-secondary',
  alert: 'text-warning',
  alertChecked: 'text-up',
  error: 'text-down',
}

interface ImportRowDialogProps {
  upload: ImportDto
  /** The rows of the table, in its order: Previous and Next go through them. */
  rows: readonly ImportRowDto[]
  /** The row shown; null while the dialog is closed. */
  row: ImportRowDto | null
  /** The template's columns found in the file. */
  columns: readonly ImportColumnDto[]
  /** The rows can still change: Fix row and the "Alert checked" tick. */
  editable: boolean
  /** Previous or Next: the row to show, which the table selects as well. */
  onShow: (row: ImportRowDto) => void
  /** Fix row: the dialog closes for the form. */
  onFix: (row: ImportRowDto) => void
  onClose: () => void
}

/**
 * A row of the upload in full, opened by a click on it (ROADMAP step 103): the table cuts its
 * cells to the panel's width ("CM00…", "Repu…"), the dialog shows each value as read, the stored
 * one under a value that changes it, and the checks whole; "Alert checked" and Fix row from there,
 * Previous and Next to go through the rows.
 */
export function ImportRowDialog({ row, onClose, ...rest }: ImportRowDialogProps) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={row !== null}
      onClose={onClose}
      title={row ? t('dataImport.details.title', { row: row.line - 1 }) : ''}
      width={600}
    >
      {row && <RowDetails row={row} onClose={onClose} {...rest} />}
    </Dialog>
  )
}

function RowDetails({
  upload,
  rows,
  row,
  columns,
  editable,
  onShow,
  onFix,
  onClose,
}: ImportRowDialogProps & { row: ImportRowDto }) {
  const { t } = useTranslation()
  const cell = useImportCell()
  const issueText = useIssueText()
  const columnLabel = useColumnLabel()
  const stepsRef = useRef<HTMLDivElement>(null)
  // Previous or Next turned disabled at the first or the last row: the focus goes to the other.
  const focusNext = useRef<'previous' | 'next' | null>(null)
  useEffect(() => {
    const target = focusNext.current
    focusNext.current = null
    if (target) stepsRef.current?.querySelector<HTMLElement>(`[data-step="${target}"]`)?.focus()
  }, [row.id])

  const index = rows.findIndex((candidate) => candidate.id === row.id)
  const previous = index > 0 ? rows[index - 1] : null
  const next = index !== -1 && index < rows.length - 1 ? rows[index + 1] : null
  const go = (target: ImportRowDto, other: 'previous' | 'next', end: boolean) => {
    if (end) focusNext.current = other
    onShow(target)
  }

  const standing: Standing = row.status === 'alert' && row.checked ? 'alertChecked' : row.status
  const field = alertField(row)
  const source = t(`dataImport.sources.${upload.type}`)
  // What to do with the row, while the file waits for its publication.
  const hint = !editable
    ? null
    : standing === 'alert'
      ? field
        ? t('dataImport.details.hint.alert', {
            field: t(`dataImport.checkFields.${field}`),
            source,
          })
        : t('dataImport.details.hint.alertRow', { source })
      : t(`dataImport.details.hint.${standing}`)
  const empty = <span className="font-sans text-secondary">{t('dataImport.details.empty')}</span>

  return (
    <>
      <div
        // Focusable, so that the keyboard scrolls a long row (WCAG 2.1.1).
        tabIndex={0}
        role="region"
        aria-label={t('dataImport.details.region', { row: row.line - 1 })}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3 outline-none focus-visible:ring-1 focus-visible:ring-accent-amber focus-visible:ring-inset"
      >
        <div className="flex flex-col gap-1 font-sans text-data">
          <p>
            <span className={clsx('font-semibold', TONES[standing])}>
              {t(`dataImport.details.status.${standing}`)}
            </span>
            <span className="text-secondary">
              {' · '}
              {t('dataImport.details.line', { line: row.line })}
              {row.edited && ` · ${t('dataImport.details.edited')}`}
            </span>
          </p>
          {hint && <p className="text-secondary">{hint}</p>}
        </div>
        {row.issues.length > 0 && (
          <ul className="flex flex-col gap-1 font-sans text-data">
            {row.issues.map((issue, position) => (
              <li
                key={`${issue.code}-${issue.column ?? ''}-${position}`}
                className={issue.severity === 'error' ? 'text-down' : 'text-warning'}
              >
                <span aria-hidden>{issue.severity === 'error' ? '✕ ' : '! '}</span>
                {issueText(issue)}
              </li>
            ))}
          </ul>
        )}
        {row.status === 'alert' && (
          // A row of its own: the error of a tick refused stays with its row.
          <AlertCheckedBox key={row.id} upload={upload} row={row} editable={editable} />
        )}
        <dl className="flex flex-col">
          {columns.map((column) => {
            const value = row.values[column.name]
            const shown = cell(column, value)
            const stored = row.stored
            const changed =
              stored !== null && column.name in stored && stored[column.name] !== value
            const issue = row.issues.find((candidate) => candidate.column === column.name)
            return (
              <div
                key={column.name}
                className="grid grid-cols-[minmax(7rem,2fr)_minmax(0,3fr)] gap-3 px-1 py-1 even:bg-row-alt"
              >
                <dt className="font-sans text-data text-secondary">{columnLabel(column.name)}</dt>
                <dd
                  className={clsx(
                    'font-mono text-data wrap-break-word',
                    issue?.severity === 'error'
                      ? 'text-down underline decoration-dotted'
                      : issue
                        ? 'text-warning'
                        : changed
                          ? 'text-accent-amber'
                          : 'text-primary',
                  )}
                >
                  {shown || empty}
                  {changed && (
                    <span className="block font-sans text-secondary">
                      {t('dataImport.stored', {
                        value: cell(column, stored[column.name]) || t('dataImport.details.empty'),
                      })}
                    </span>
                  )}
                </dd>
              </div>
            )
          })}
        </dl>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-2">
        <div ref={stepsRef} className="mr-auto flex items-center gap-1">
          <Button
            size="sm"
            icon={ChevronLeft}
            data-step="previous"
            aria-label={t('dataImport.details.previous')}
            title={t('dataImport.details.previous')}
            disabled={!previous}
            onClick={() => previous && go(previous, 'next', index - 1 === 0)}
          />
          {index !== -1 && (
            <span className="px-1 font-sans text-data text-secondary tabular-nums">
              {t('dataImport.details.position', { index: index + 1, count: rows.length })}
            </span>
          )}
          <Button
            size="sm"
            icon={ChevronRight}
            data-step="next"
            aria-label={t('dataImport.details.next')}
            title={t('dataImport.details.next')}
            disabled={!next}
            onClick={() => next && go(next, 'previous', index + 1 === rows.length - 1)}
          />
        </div>
        {editable && <Button onClick={() => onFix(row)}>{t('dataImport.fixRow')}</Button>}
        <Button onClick={onClose}>{t('common.close')}</Button>
      </div>
    </>
  )
}
