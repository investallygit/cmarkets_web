import { ListOrdered } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ImportGuideDialog, useCoverage, useImports } from '@/entities/data-import'
import { ScreenWorkspace } from '@/features/workspace-layout'
import { routes } from '@/shared/routes/paths'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelLoading } from '@/shared/ui/StatusViews'
import { CurrentUploadPanel } from '@/widgets/current-upload-panel'
import { EodhdPanel } from '@/widgets/eodhd-panel'
import { SessionCoveragePanel } from '@/widgets/session-coverage-panel'
import { UploadHistoryPanel } from '@/widgets/upload-history-panel'
import { DATA_IMPORT_LAYOUT } from '../config/layout'

/** ?import=new opens the upload form even while another upload waits. */
const NEW_UPLOAD = 'new'

/**
 * IMP, screen 6 (spec sections 9 and 11): the session coverage, the EODHD connector, the current
 * upload and the history. The upload shown is in the URL (?import=); by default the latest one
 * still waiting, or the upload form.
 */
export function DataImportPage() {
  const { t } = useTranslation()
  const [params, updateParams] = useSearchParamsUpdate()
  const requested = params.get('import')
  const coverage = useCoverage()
  const pending = useImports({ status: ['format', 'checks', 'ready', 'rolledBack'], pageSize: 1 })
  const importId =
    requested === NEW_UPLOAD ? null : (requested ?? pending.data?.items[0]?.id ?? null)
  const open = useCallback(
    (id: string | null) =>
      updateParams((current) => withParams(current, { import: id ?? NEW_UPLOAD })),
    [updateParams],
  )
  // The upload chosen by default goes into the URL, so it stays shown once published.
  const waiting = pending.data?.items[0]?.id
  useEffect(() => {
    if (requested === null && pending.isSuccess) open(waiting ?? null)
  }, [requested, pending.isSuccess, waiting, open])
  const deciding = requested === null
  const [guideOpen, setGuideOpen] = useState(false)

  const panels = {
    coverage: <SessionCoveragePanel onOpenImport={open} />,
    eodhd: <EodhdPanel />,
    upload: deciding ? (
      // Until the uploads waiting are known; a failure to list them shows here, with Retry.
      <Panel title={t('panels.newUpload')} code="IMP">
        <QueryView query={pending}>{() => <PanelLoading />}</QueryView>
      </Panel>
    ) : (
      <CurrentUploadPanel
        importId={importId}
        sessionDate={coverage.data?.date ?? null}
        onOpen={open}
      />
    ),
    history: (
      <UploadHistoryPanel
        variant="recent"
        selectedId={importId}
        onOpen={(upload) => open(upload.id)}
      />
    ),
  }
  return (
    <div className="flex h-full flex-col">
      {/* The audited accounts of screen 36 (seventh version) have a view of their own: a PDF, then
          an entry approved by a second Data admin, not a file's checks. */}
      <p className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1 px-2 pt-2 font-sans text-data">
        {/* The order of the uploads first: a file naming a security waits for the one listing it
            (ROADMAP decision 121). */}
        <button
          type="button"
          className="inline-flex min-h-6 items-center gap-1.5 text-accent-amber hover:underline"
          onClick={() => setGuideOpen(true)}
        >
          <ListOrdered aria-hidden className="size-4" />
          {t('importGuide.open')}
        </button>
        <Link to={routes.dataFinancials} className="text-info hover:underline">
          {t('finEntry.impLink')}
        </Link>
      </p>
      <ImportGuideDialog open={guideOpen} onClose={() => setGuideOpen(false)} />
      <div className="min-h-0 flex-1">
        <ScreenWorkspace screenId="IMP" defaultLayout={DATA_IMPORT_LAYOUT} panels={panels} />
      </div>
    </div>
  )
}
