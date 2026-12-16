import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAcceptCodeOfConduct } from '@/entities/svt-compliance'
import type { SvtCodeOfConductDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { toast } from '@/shared/ui/toast'

/**
 * The SVT Association's code of conduct (spec, screen 47: "each SVT accepts the current version
 * when the profile is activated and at each new version"): its text read, then accepted on behalf
 * of the SVT; once accepted, read only.
 */
export function CodeOfConductButton({ code }: { code: SvtCodeOfConductDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [open, setOpen] = useState(false)
  const accept = useAcceptCodeOfConduct()
  const accepted = code.acceptedAt !== null
  return (
    <>
      <Button size="sm" variant={accepted ? 'secondary' : 'primary'} onClick={() => setOpen(true)}>
        {t(accepted ? 'svtCompliance.code.view' : 'svtCompliance.code.read')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('svtCompliance.code.dialog', { version: code.version })}
        width={640}
      >
        <DialogBody>
          <p className="text-caption text-secondary">
            {t('svtCompliance.code.published', { date: format.date(code.publishedAt) })}
          </p>
          <div className="max-h-[50vh] overflow-auto text-data whitespace-pre-wrap text-primary">
            {code.text}
          </div>
          {accept.error && (
            <p role="alert" className="text-data text-down">
              {accept.error.message}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button type="button" onClick={() => setOpen(false)}>
            {t('svtCompliance.close')}
          </Button>
          {!accepted && (
            <Button
              variant="primary"
              busy={accept.isPending}
              onClick={() =>
                accept.mutate(code.id, {
                  onSuccess: () => {
                    toast.success(t('svtCompliance.code.acceptedToast'))
                    setOpen(false)
                  },
                })
              }
            >
              {t('svtCompliance.code.accept')}
            </Button>
          )}
        </DialogFooter>
      </Dialog>
    </>
  )
}
