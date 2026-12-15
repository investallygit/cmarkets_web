import { clsx } from 'clsx'
import { CEMAC_STATES, type CemacState } from '@/shared/api/contracts'

/**
 * The CEMAC States that licensed an SVT (ROADMAP decision 104), one toggle each, pressed when it
 * licensed it; the values keep the States' order.
 */
export function StatesToggle({
  values,
  onChange,
  label,
}: {
  values: readonly CemacState[]
  onChange: (values: CemacState[]) => void
  label: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {CEMAC_STATES.map((state) => {
        const pressed = values.includes(state)
        return (
          <button
            key={state}
            type="button"
            aria-pressed={pressed}
            onClick={() =>
              onChange(
                CEMAC_STATES.filter((code) => (code === state ? !pressed : values.includes(code))),
              )
            }
            className={clsx(
              'h-6 min-w-8 border px-1 font-mono text-data',
              pressed ? 'bg-brand-green text-brand-navy' : 'text-secondary hover:text-primary',
            )}
          >
            {state}
          </button>
        )
      })}
    </div>
  )
}
