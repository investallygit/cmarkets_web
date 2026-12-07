import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Dialog, DialogBody } from './Dialog'
import { Button } from './form/Button'

/** A line of the summary: its label on the left, its value on the right. */
export interface SummaryRow {
  label: string
  value: ReactNode
  tone?: 'up' | 'down' | 'info' | 'accent'
}

const TONES: Record<NonNullable<SummaryRow['tone']>, string> = {
  up: 'text-up',
  down: 'text-down',
  info: 'text-info',
  accent: 'text-accent-amber',
}

interface SummaryDialogProps {
  open: boolean
  title: string
  /** The sentence above the rows ("Check the request before making it visible on the platform."). */
  intro: string
  rows: readonly SummaryRow[]
  /** The framed lines under the rows: what the action does once confirmed. */
  notice?: ReactNode
  /** "Edit the request": Escape and the close button go back too, with nothing sent. */
  backLabel: string
  confirmLabel: string
  /** Waiting for the server after the confirmation. */
  busy?: boolean
  /** The server's word when the action was refused; the window stays open. */
  error?: string
  /** The small print under the buttons. */
  footnote?: string
  onBack: () => void
  onConfirm: () => void
}

/**
 * The window that stops an action from being sent by mistake (seventh version, screen 22c,
 * window ②): the summary of what will be sent, and two buttons. Only the confirm button sends;
 * Escape, the close button and the back button go back to the form as it was. The focus starts on
 * the back button, so that Enter never sends.
 */
export function SummaryDialog({
  open,
  title,
  intro,
  rows,
  notice,
  backLabel,
  confirmLabel,
  busy = false,
  error,
  footnote,
  onBack,
  onConfirm,
}: SummaryDialogProps) {
  return (
    <Dialog open={open} onClose={onBack} title={title} width={560}>
      <DialogBody>
        <p className="font-sans text-data">{intro}</p>
        <dl className="flex flex-col">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 px-1 py-1.5 font-sans text-data even:bg-row-alt"
            >
              <dt className="text-secondary">{row.label}</dt>
              <dd
                className={clsx(
                  'text-right font-mono font-semibold tabular-nums',
                  row.tone && TONES[row.tone],
                )}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
        {notice && (
          <div className="border border-accent-amber/70 px-3 py-2 font-sans text-data text-accent-amber">
            {notice}
          </div>
        )}
        {error && (
          <p role="alert" className="font-sans text-data text-down">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" onClick={onBack}>
            {backLabel}
          </Button>
          <Button size="lg" variant="primary" busy={busy} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
        {footnote && <p className="font-sans text-label text-secondary">{footnote}</p>}
      </DialogBody>
    </Dialog>
  )
}
