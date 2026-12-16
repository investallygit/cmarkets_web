import { useTranslation } from 'react-i18next'
import { useSvtComplianceSettings } from '@/entities/svt-compliance'
import { SvtComplianceSettingsForm } from '@/features/edit-platform-settings'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/** ADMCFG, the SVTs' compliance (ROADMAP step 97): the criteria by State, the code of conduct. */
export function SvtComplianceSettingsPanel() {
  const { t } = useTranslation()
  const settings = useSvtComplianceSettings()
  return (
    <Panel title={t('panels.svtComplianceSettings')} code="CFG">
      <QueryView query={settings}>
        {(data) => <SvtComplianceSettingsForm settings={data} />}
      </QueryView>
    </Panel>
  )
}
