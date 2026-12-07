import { useTranslation } from 'react-i18next'
import { entryOfDraft } from '@/entities/rfq'
import type { RfqDraftDto, RfqSetupDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { PanelSelect } from '@/shared/ui/PanelSelect'
import { useEntryLines } from '../lib/useEntryLines'

interface DraftsSelectProps {
  setup: RfqSetupDto
  drafts: readonly RfqDraftDto[]
  /** The draft New request goes on with, if any. */
  current: string | null
  onResume: (draftId: string) => void
}

/**
 * The trader's drafts in New request's title bar (seventh version, ROADMAP decision 66), the last
 * changed first: one chosen goes on in the form. Nothing without a draft.
 */
export function DraftsSelect({ setup, drafts, current, onResume }: DraftsSelectProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const lines = useEntryLines(setup)
  if (drafts.length === 0) return null
  const options = [
    { value: '', label: t('rfqEntry.drafts.count', { count: drafts.length }) },
    ...drafts.map((draft) => ({
      value: draft.id,
      label: `${lines(entryOfDraft(draft, setup)).head} · ${format.time(draft.updatedAt)}`,
    })),
  ]
  return (
    <PanelSelect
      value={drafts.some((draft) => draft.id === current) ? current! : ''}
      options={options}
      onChange={(id) => id && onResume(id)}
      aria-label={t('rfqEntry.drafts.label')}
      className="max-w-56"
    />
  )
}
