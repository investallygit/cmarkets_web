import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { BAND_FILL, BAND_TEXT, scoreBand } from '@/entities/liquidity'

/** A score from 0 to 100 as the mockup draws it: a bar in its band's colour, then the number. */
export function ScoreBar({ score }: { score: number }) {
  const { t } = useTranslation()
  const band = scoreBand(score)
  return (
    <span className="inline-flex items-center justify-end gap-1.5">
      <span aria-hidden className="h-2.5 w-12 bg-row-alt">
        <span
          className={clsx('block h-full', BAND_FILL[band])}
          style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
        />
      </span>
      <span className={clsx('w-6 text-right font-semibold', BAND_TEXT[band])}>
        <span className="sr-only">{t('liq.scoreLabel', { score })}</span>
        <span aria-hidden>{score}</span>
      </span>
    </span>
  )
}
