import { useTranslation } from 'react-i18next'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { ImportTemplateList } from './ImportTemplateList'

/**
 * "Upload order, templates and rules" (ROADMAP decision 121): opened from IMP's first line and
 * from the session coverage, the templates in the order of the uploads.
 */
export function ImportGuideDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <Dialog open={open} onClose={onClose} title={t('importGuide.title')} width={760}>
      <DialogBody>
        <ImportTemplateList />
      </DialogBody>
      <DialogFooter>
        <Button onClick={onClose}>{t('common.close')}</Button>
      </DialogFooter>
    </Dialog>
  )
}
