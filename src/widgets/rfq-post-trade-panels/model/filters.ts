import type { PostTradeStage } from '@/shared/api/contracts'

/** The list's filters: a stage, the conclusion's days (empty: the server's last 90 days). */
export interface PostTradeFilters {
  stage: PostTradeStage | ''
  from: string | null
  to: string | null
}

export const NO_POST_TRADE_FILTERS: PostTradeFilters = { stage: '', from: null, to: null }
