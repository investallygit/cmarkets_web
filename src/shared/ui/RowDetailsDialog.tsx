import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from './Dialog'
import { Button } from './form/Button'

/** A column of the row: its header and its cell as the table draws it. */
export interface RowDetailsItem {
  id: string
  label: string
  content: ReactNode
}

interface RowDetailsDialogProps {
  /** The row's title; null while the dialog is closed. */
  title: string | null
  items: readonly RowDetailsItem[]
  /** Where the row is among those shown, from 0. */
  index: number
  count: number
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
}

/**
 * A row of a table in full (DataTable's `rowDetails`, ROADMAP step 104): each column's header and
 * its cell, which the table cuts to its width, on as many lines as it needs; Previous and Next go
 * through the rows as shown, sorting included. The values scroll from the keyboard; at the first
 * or the last row the focus moves to the other arrow.
 */
export function RowDetailsDialog({ title, onClose, ...rest }: RowDetailsDialogProps) {
  return (
    <Dialog open={title !== null} onClose={onClose} title={title ?? ''} width={560}>
      {title !== null && <Details title={title} onClose={onClose} {...rest} />}
    </Dialog>
  )
}

function Details({
  title,
  items,
  index,
  count,
  onPrevious,
  onNext,
  onClose,
}: RowDetailsDialogProps & { title: string }) {
  const { t } = useTranslation()
  const stepsRef = useRef<HTMLDivElement>(null)
  const focusNext = useRef<'previous' | 'next' | null>(null)
  useEffect(() => {
    const target = focusNext.current
    focusNext.current = null
    if (target) stepsRef.current?.querySelector<HTMLElement>(`[data-step="${target}"]`)?.focus()
  }, [index])

  return (
    <>
      <div
        // Focusable, so that the keyboard scrolls a long row (WCAG 2.1.1).
        tabIndex={0}
        role="region"
        aria-label={t('rowDetails.region', { title })}
        className="min-h-0 flex-1 overflow-auto p-3 outline-none focus-visible:ring-1 focus-visible:ring-accent-amber focus-visible:ring-inset"
      >
        <dl className="flex flex-col">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[minmax(7rem,2fr)_minmax(0,3fr)] gap-3 px-1 py-1 even:bg-row-alt"
            >
              <dt className="font-sans text-data text-secondary">{item.label}</dt>
              {/* The cells' own truncation gives way: the whole text, on several lines. */}
              <dd className="min-w-0 font-mono text-data wrap-break-word text-primary [&_*]:overflow-visible [&_*]:whitespace-normal">
                {item.content}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-2">
        <div ref={stepsRef} className="mr-auto flex items-center gap-1">
          <Button
            size="sm"
            icon={ChevronLeft}
            data-step="previous"
            aria-label={t('rowDetails.previous')}
            title={t('rowDetails.previous')}
            disabled={index <= 0}
            onClick={() => {
              if (index - 1 === 0) focusNext.current = 'next'
              onPrevious()
            }}
          />
          <span className="px-1 font-sans text-data text-secondary tabular-nums">
            {t('rowDetails.position', { index: index + 1, count })}
          </span>
          <Button
            size="sm"
            icon={ChevronRight}
            data-step="next"
            aria-label={t('rowDetails.next')}
            title={t('rowDetails.next')}
            disabled={index >= count - 1}
            onClick={() => {
              if (index + 1 === count - 1) focusNext.current = 'previous'
              onNext()
            }}
          />
        </div>
        <Button onClick={onClose}>{t('common.close')}</Button>
      </div>
    </>
  )
}
