import { useTranslation } from 'react-i18next'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  XAxis,
  YAxis,
} from 'recharts'
import { useLiquiditySessions } from '@/entities/liquidity'
import { useFormat } from '@/shared/i18n'
import { useChartTheme } from '@/shared/ui/charts/chartTheme'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelEmpty } from '@/shared/ui/StatusViews'
import { sessionBars } from '../lib/sessionBars'

const SESSIONS = 60

/**
 * LIQ's value traded per session (screen 38): the last 60 sessions of the security shown, in XAF
 * millions (the face for a government security on the RFQ), their average as a dashed line, a red
 * dot for each session without a trade. API /liquidity/{id}/sessions?n=60.
 */
export function SessionValuePanel({ securityId }: { securityId: string | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const theme = useChartTheme()
  const sessions = useLiquiditySessions(securityId, SESSIONS)
  const code = sessions.data?.code

  return (
    <Panel
      title={code ? t('liq.sessions.title', { code }) : t('liq.sessions.titleEmpty')}
      code="LIQ"
      options={t('liq.sessions.options', { count: SESSIONS })}
      bodyClassName="flex min-h-0 flex-col"
    >
      {securityId === null ? (
        <PanelEmpty message={t('liq.exit.choose')} />
      ) : (
        <QueryView query={sessions}>
          {(data) => {
            const bars = sessionBars(data.sessions)
            const average = data.averageValue / 1_000_000
            return (
              <>
                <div
                  role="img"
                  aria-label={t('liq.sessions.label', {
                    code: data.code,
                    total: data.sessions.length,
                    average: format.number(average, 1),
                    untraded: data.untraded,
                  })}
                  className="flex min-h-40 flex-1 flex-col px-1 pt-1"
                >
                  <p aria-hidden className="shrink-0 pl-10 font-mono text-title text-info">
                    - - {t('liq.sessions.average', { value: format.number(average, 1) })}
                  </p>
                  <div className="min-h-0 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={bars} margin={{ top: 16, right: 8, bottom: 0, left: 0 }}>
                        <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="2 4" />
                        <XAxis dataKey="date" hide />
                        <YAxis tick={theme.tick} stroke={theme.grid} width={36} />
                        <Bar dataKey="value" fill={theme.amber} isAnimationActive={false} />
                        <Scatter dataKey="dot" fill={theme.down} isAnimationActive={false} />
                        <ReferenceLine y={average} stroke={theme.info} strokeDasharray="4 4" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
                  {t('liq.sessions.note', { count: data.untraded, total: data.sessions.length })}
                </p>
              </>
            )
          }}
        </QueryView>
      )}
    </Panel>
  )
}
