import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  ORG_PAGE_SIZE,
  orgCriteriaFromParams,
  orgSortFromParams,
  orgSortParam,
  useRfqOrg,
} from '@/entities/rfq'
import { useCurrentUser, useUpdatePreferences } from '@/entities/session'
import type { RfqOrgCriteria, RfqOrgRowDto } from '@/shared/api/contracts'
import { useMarketDay } from '@/shared/lib/useMarketDay'
import { routes } from '@/shared/routes/paths'
import type { ScreenProps } from '@/shared/routes/screens'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import { toast } from '@/shared/ui/toast'
import { ScreenWorkspace } from '@/features/workspace-layout'
import { ByTraderPanel } from '@/widgets/rfq-org-by-trader'
import { OrgDetailPanel } from '@/widgets/rfq-org-detail'
import { OrgIndicatorsPanel } from '@/widgets/rfq-org-indicators'
import { OrgListPanel } from '@/widgets/rfq-org-list'
import { RfqTabs } from '@/widgets/rfq-tabs'
import { RFQ_ORG_LAYOUT } from '../config/layout'

/**
 * Screen 22c, RFQ ORG (spec section 9; ROADMAP step 72): every request of the organisation's
 * traders, open or finished, and the user's own drafts; its indicators, its filters and export,
 * the request picked with its tracking and agreements, and the table by trader. Other traders'
 * requests and the CEO's view are read only. The filters, the order, the page and the request
 * picked live in the address; "My RFQs only" with the user's preferences on the server.
 */
export function RfqOrgPage({ screenId }: ScreenProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const today = useMarketDay()
  const preferences = useUpdatePreferences()
  const [params, updateParams] = useSearchParamsUpdate()
  const mine = user.preferences.rfqMineOnly
  const criteria = useMemo(() => orgCriteriaFromParams(params, today, mine), [params, today, mine])
  const sort = orgSortFromParams(params)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const query = {
    ...criteria,
    trader: mine ? undefined : criteria.trader,
    sort: orgSortParam(sort) || undefined,
    page,
    pageSize: ORG_PAGE_SIZE,
  }
  const list = useRfqOrg(query)
  const selectedId = params.get('request')
  const selected = list.data?.items.find((row) => row.id === selectedId) ?? null

  const changeCriteria = (next: RfqOrgCriteria) =>
    updateParams((current) =>
      withParams(current, {
        from: next.from ?? '',
        to: next.to ?? '',
        trader: next.trader ?? '',
        status: next.status ?? '',
        type: next.type ?? '',
        side: next.side ?? '',
        page: '',
      }),
    )
  const changeMine = (next: boolean) => {
    preferences.mutate(
      { rfqMineOnly: next },
      {
        onError: (error) => toast.error(t('rfqOrg.filters.mineFailed', { message: error.message })),
      },
    )
    updateParams((current) => withParams(current, { page: '' }))
  }
  // One's own request opens in "My request", a draft in the new request (step 71).
  const open = (row: RfqOrgRowDto) =>
    void navigate(
      row.status === 'draft' ? `${routes.rfq}?draft=${row.id}` : `${routes.rfq}?request=${row.id}`,
    )

  const panels = {
    indicators: <OrgIndicatorsPanel criteria={criteria} />,
    requests: (
      <OrgListPanel
        organization={user.organization?.name ?? null}
        criteria={criteria}
        list={list}
        query={query}
        sort={sort}
        onCriteriaChange={changeCriteria}
        onMineChange={changeMine}
        onSortChange={(next) =>
          updateParams((current) => withParams(current, { sort: orgSortParam(next), page: '' }))
        }
        onPageChange={(next) =>
          updateParams((current) => withParams(current, { page: next > 1 ? String(next) : '' }))
        }
        selectedId={selectedId}
        onSelect={(id) => updateParams((current) => withParams(current, { request: id }))}
        onOpen={open}
      />
    ),
    detail: <OrgDetailPanel row={selected} onOpen={open} />,
    byTrader: <ByTraderPanel period={{ from: criteria.from, to: criteria.to }} />,
  }

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-2 empty:hidden">
        <RfqTabs />
      </div>
      <div className="min-h-0 flex-1">
        <ScreenWorkspace screenId={screenId} defaultLayout={RFQ_ORG_LAYOUT} panels={panels} />
      </div>
    </div>
  )
}
