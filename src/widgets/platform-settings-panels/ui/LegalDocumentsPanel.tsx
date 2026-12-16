import { useTranslation } from 'react-i18next'
import { useAdminLegalDocuments } from '@/entities/legal-document'
import { LegalDocumentsForm } from '@/features/edit-legal-document'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * ADMCFG, the terms of use and the privacy policy (ROADMAP step 100): what visitors read on /terms
 * and /privacy, written by the Admin as HTML in both languages.
 */
export function LegalDocumentsPanel() {
  const { t } = useTranslation()
  const documents = useAdminLegalDocuments()
  return (
    <Panel title={t('panels.legalDocuments')} code="CFG">
      <QueryView query={documents}>{(data) => <LegalDocumentsForm documents={data} />}</QueryView>
    </Panel>
  )
}
