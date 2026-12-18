import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { QueryView } from '@/shared/ui/QueryView'
import { useImportTypes } from '../api/queries'
import { IMPORT_STEPS, type ImportStepId } from '../config/importOrder'
import { ImportTemplateItem } from './ImportTemplateItem'

const GENERAL_RULES = ['order', 'file', 'values', 'codes', 'checks', 'publish'] as const

/**
 * The file templates of spec section 11 in the order of the uploads (ROADMAP decision 121): the
 * rules of every file, then each step's files, with their downloads, what they wait for, their
 * columns, checks and rules. A file CMarket.Api no longer lists is left out.
 */
export function ImportTemplateList() {
  const { t } = useTranslation()
  const types = useImportTypes()
  const rulesId = useId()
  return (
    <QueryView query={types}>
      {(definitions) => (
        <div className="grid gap-3 py-2">
          <section aria-labelledby={rulesId} className="grid gap-1 px-2">
            <h3 id={rulesId} className="font-sans text-label text-accent-amber">
              {t('importGuide.rulesTitle')}
            </h3>
            <ul className="grid list-disc gap-1 pl-4 font-sans text-data text-primary">
              {GENERAL_RULES.map((rule) => (
                <li key={rule}>{t(`importGuide.general.${rule}`)}</li>
              ))}
            </ul>
          </section>
          {IMPORT_STEPS.map((step) => {
            const files = step.types.flatMap(
              (type) => definitions.find((item) => item.type === type) ?? [],
            )
            return files.length === 0 ? null : (
              <ImportStep key={step.id} id={step.id}>
                {files.map((definition) => (
                  <ImportTemplateItem key={definition.type} definition={definition} />
                ))}
              </ImportStep>
            )
          })}
        </div>
      )}
    </QueryView>
  )
}

function ImportStep({ id, children }: { id: ImportStepId; children: ReactNode }) {
  const { t } = useTranslation()
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="grid gap-1">
      <div className="grid gap-0.5 border-y bg-panel-header px-2 py-1.5">
        <h3 id={titleId} className="font-sans text-label text-accent-amber">
          {t(`importGuide.steps.${id}.title`)}
        </h3>
        <p className="font-sans text-data text-secondary">{t(`importGuide.steps.${id}.text`)}</p>
      </div>
      <ul className="divide-y">{children}</ul>
    </section>
  )
}
