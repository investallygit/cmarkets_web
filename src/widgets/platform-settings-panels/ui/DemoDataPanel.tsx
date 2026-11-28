import { useTranslation } from 'react-i18next'
import { useDemoData } from '@/entities/platform-settings'
import { DemoDataActions } from '@/features/manage-demo-data'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/** ADMCFG, the demo data: what the database holds of it, removed or restored in one click. */
export function DemoDataPanel() {
  const { t } = useTranslation()
  const status = useDemoData()
  return (
    <Panel title={t('panels.demoData')} code="CFG">
      <QueryView query={status}>{(data) => <DemoDataActions status={data} />}</QueryView>
    </Panel>
  )
}
