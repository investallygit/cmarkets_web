import { useTranslation } from 'react-i18next'
import { ImportTemplateList } from '@/entities/data-import'
import { Panel } from '@/shared/ui/Panel'

/**
 * DATA, the file templates (GET /data/import-types) in the order of the uploads: the rules of
 * every file, then each step's files with their downloads, columns, checks and rules.
 */
export function ImportTemplatesPanel() {
  const { t } = useTranslation()
  return (
    <Panel title={t('panels.importTemplates')} code="DATA">
      <ImportTemplateList />
    </Panel>
  )
}
