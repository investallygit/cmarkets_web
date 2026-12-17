import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/i18n'
import { addDays, addMonths, monthGrid, startOfWeek } from '@/shared/lib/isoDate'

/** Space between the field and the calendar, and between the calendar and the window's edges. */
const MARGIN = 4

interface DatePickerProps {
  id: string
  /** The date the field holds: the calendar opens on it, else on today. */
  value: string | null
  /** The field's frame: the calendar sits under it, or above it near the bottom of the window. */
  anchor: RefObject<HTMLElement | null>
  /** The button that opened the calendar: a click on it is no click outside. */
  opener: RefObject<HTMLElement | null>
  onSelect: (day: string) => void
  /** Escape, a choice, a click outside or the focus leaving; `refocus` gives the focus back to the opener. */
  onClose: (refocus: boolean) => void
}

/**
 * The month's calendar of a DateInput (ROADMAP step 101), as the date picker dialog of the WAI-ARIA
 * practices: the arrows move a day or a week, Home and End to the week's ends, Page Up and Page
 * Down a month (with Shift a year), Enter or Space choose, Escape closes. It is a popover in the
 * top layer: above a modal dialog, unclipped by a scrolling panel, following its field.
 */
export function DatePicker({ id, value, anchor, opener, onSelect, onClose }: DatePickerProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const titleId = useId()
  const popover = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLTableElement>(null)
  const [today] = useState(() => format.day(Date.now()))
  const [focused, setFocused] = useState(value ?? today)
  /** The focus follows the focused day when the keyboard moved it and on opening, not from the month's buttons. */
  const [followFocus, setFollowFocus] = useState(true)
  const month = focused.slice(0, 7)
  const weeks = monthGrid(month)

  // In the top layer, then under the field, or above it near the bottom of the window, within the
  // window's width; it follows the field when the page scrolls.
  useLayoutEffect(() => {
    const element = popover.current
    const frame = anchor.current
    if (!element || !frame) return
    if (typeof element.showPopover === 'function') {
      if (!element.hasAttribute('popover')) element.setAttribute('popover', 'manual')
      if (!element.matches(':popover-open')) element.showPopover()
    }
    const place = () => {
      const field = frame.getBoundingClientRect()
      const size = element.getBoundingClientRect()
      const below = field.bottom + MARGIN
      const top =
        below + size.height > window.innerHeight - MARGIN
          ? Math.max(MARGIN, field.top - size.height - MARGIN)
          : below
      element.style.left = `${Math.max(MARGIN, Math.min(field.left, window.innerWidth - size.width - MARGIN))}px`
      element.style.top = `${top}px`
      element.style.visibility = 'visible'
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor])

  // A click outside the calendar and its button closes it.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (popover.current?.contains(target) || opener.current?.contains(target)) return
      onClose(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [onClose, opener])

  useEffect(() => {
    if (followFocus) grid.current?.querySelector<HTMLElement>(`[data-day="${focused}"]`)?.focus()
  }, [focused, followFocus])

  const moveTo = (day: string, fromKeyboard: boolean) => {
    setFollowFocus(fromKeyboard)
    setFocused(day)
  }

  const onGridKeyDown = (event: KeyboardEvent) => {
    const year = event.shiftKey ? 12 : 1
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => startOfWeek(focused),
      End: () => addDays(startOfWeek(focused), 6),
      PageUp: () => addMonths(focused, -year),
      PageDown: () => addMonths(focused, year),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    moveTo(move(), true)
  }

  const choose = (day: string) => {
    onSelect(day)
    onClose(true)
  }

  const monthButton = 'flex size-6 shrink-0 cursor-pointer items-center justify-center'

  return (
    <div
      ref={popover}
      id={id}
      role="dialog"
      aria-label={t('form.chooseDate')}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        // The calendar closes, not the dialog or the panel around the field.
        event.preventDefault()
        event.stopPropagation()
        onClose(true)
      }}
      onBlur={(event) => {
        const next = event.relatedTarget
        if (
          next instanceof Node &&
          (event.currentTarget.contains(next) || opener.current?.contains(next))
        )
          return
        if (next !== null) onClose(false)
      }}
      className="invisible fixed inset-auto top-0 left-0 z-50 m-0 overflow-visible border bg-panel-header p-1 text-primary shadow-lg outline-none"
    >
      <div className="flex items-center justify-between gap-2 pb-1">
        <button
          type="button"
          aria-label={t('form.previousMonth')}
          onClick={() => moveTo(addMonths(focused, -1), false)}
          className={clsx(monthButton, 'text-secondary hover:text-primary')}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        <h2
          id={titleId}
          aria-live="polite"
          className="font-sans text-label font-medium first-letter:uppercase"
        >
          {format.month(month)}
        </h2>
        <button
          type="button"
          aria-label={t('form.nextMonth')}
          onClick={() => moveTo(addMonths(focused, 1), false)}
          className={clsx(monthButton, 'text-secondary hover:text-primary')}
        >
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
      <table
        ref={grid}
        role="grid"
        aria-labelledby={titleId}
        onKeyDown={onGridKeyDown}
        className="border-collapse"
      >
        <thead>
          <tr>
            {weeks[0].map((day) => (
              <th
                key={day}
                scope="col"
                abbr={format.weekday(day, 'long')}
                className="h-6 w-8 font-sans text-caption font-normal text-secondary"
              >
                {format.weekday(day, 'short')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const selected = day === value
                return (
                  <td key={day} aria-selected={selected || undefined} className="p-0">
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === focused ? 0 : -1}
                      aria-label={format.longDate(day)}
                      aria-current={day === today ? 'date' : undefined}
                      onClick={() => choose(day)}
                      className={clsx(
                        'h-7 w-8 cursor-pointer font-mono text-data tabular-nums outline-none',
                        'focus-visible:ring-1 focus-visible:ring-accent-amber focus-visible:ring-inset',
                        selected ? 'bg-accent-amber text-app' : 'hover:bg-selected',
                        !selected && !day.startsWith(month) && 'text-secondary',
                        day === today &&
                          !selected &&
                          'underline decoration-accent-amber decoration-2 underline-offset-3',
                      )}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => choose(today)}
          className="h-6 cursor-pointer px-2 font-sans text-data text-info hover:underline"
        >
          {t('form.today')}
        </button>
      </div>
    </div>
  )
}
