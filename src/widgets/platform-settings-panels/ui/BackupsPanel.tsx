import { useTranslation } from 'react-i18next'
import { useBackups } from '@/entities/backup'
import { BackupsManager } from '@/features/manage-backups'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/** ADMCFG, the backups of the data (ROADMAP step 109): back up, restore, upload, the list. */
export function BackupsPanel() {
  const { t } = useTranslation()
  const status = useBackups()
  return (
    <Panel title={t('panels.backups')} code="CFG">
      <QueryView query={status}>{(data) => <BackupsManager status={data} />}</QueryView>
    </Panel>
  )
}
