import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { useRfqDrafts, useRfqSetup } from '@/entities/rfq'
import { DraftsSelect, NewRfqForm } from '@/features/publish-rfq'
import type { RfqEligibleQuery, RfqRequestDto } from '@/shared/api/contracts'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelLoading } from '@/shared/ui/StatusViews'

interface NewRequestPanelProps {
  onPublished: (request: RfqRequestDto) => void
  /** By criteria, the preview's question as the criteria change; null otherwise. */
  onCriteriaChange?: (query: RfqEligibleQuery | null) => void
}

/**
 * Screen 22's left column, "New request" (spec section 9): the form, on the RFQ's setup. It starts
 * from the security "Request a price (RFQ)" opened the screen with (`?security=`), or goes on with
 * a draft (`?draft=`, seventh version): the title bar lists the trader's drafts. A request
 * published, or its draft discarded, starts the form afresh.
 */
export function NewRequestPanel({ onPublished, onCriteriaChange }: NewRequestPanelProps) {
  const { t } = useTranslation()
  const setup = useRfqSetup()
  const drafts = useRfqDrafts()
  const [params, setParams] = useSearchParams()
  const securityId = params.get('security')
  const draftId = params.get('draft')
  // A new request after each publication: the form's own state starts again.
  const [run, setRun] = useState(0)
  const draft = draftId
    ? (drafts.data?.find((candidate) => candidate.id === draftId) ?? null)
    : null

  const startAfresh = () => {
    setRun((current) => current + 1)
    if (draftId)
      setParams(
        (current) => {
          current.delete('draft')
          return current
        },
        { replace: true },
      )
  }

  return (
    <Panel
      title={t('panels.rfqNewRequest')}
      code="RFQ NEW"
      options={
        setup.data && (
          <DraftsSelect
            setup={setup.data}
            drafts={drafts.data ?? []}
            current={draftId}
            onResume={(id) =>
              setParams((current) => {
                current.delete('security')
                current.set('draft', id)
                return current
              })
            }
          />
        )
      }
    >
      <QueryView query={setup}>
        {(data) =>
          draftId && drafts.isPending ? (
            <PanelLoading />
          ) : (
            // A new security from BS, or a draft resumed, starts the form afresh.
            <NewRfqForm
              key={`${run}:${draftId ?? ''}:${securityId ?? ''}`}
              setup={data}
              initialSecurityId={draft ? null : securityId}
              draft={draft}
              onPublished={(request) => {
                startAfresh()
                onPublished(request)
              }}
              onDiscarded={startAfresh}
              onCriteriaChange={onCriteriaChange}
            />
          )
        }
      </QueryView>
    </Panel>
  )
}
