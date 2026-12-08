/**
 * The statements' trend: a bar a year, the last in amber, the others grey (screen 36 mockup); a
 * negative figure draws from the same base, as its size.
 */
export function TrendBars({ values }: { values: readonly (number | null)[] }) {
  const known = values.map((value) => (value === null ? null : Math.abs(value)))
  const max = Math.max(...known.map((value) => value ?? 0)) || 1
  const width = 6
  const gap = 2
  const height = 16
  return (
    <svg
      aria-hidden
      width={values.length * (width + gap)}
      height={height}
      viewBox={`0 0 ${values.length * (width + gap)} ${height}`}
    >
      {known.map((value, index) => {
        if (value === null) return null
        const barHeight = Math.max(2, (value / max) * height)
        return (
          <rect
            key={index}
            x={index * (width + gap)}
            y={height - barHeight}
            width={width}
            height={barHeight}
            className={index === values.length - 1 ? 'fill-accent-amber' : 'fill-secondary/50'}
          />
        )
      })}
    </svg>
  )
}
