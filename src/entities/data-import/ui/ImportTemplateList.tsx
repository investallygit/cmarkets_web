import { Download } from 'lucide-react'
import { useCallback, useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportType } from '@/shared/api/contracts'
import { saveBlob } from '@/shared/lib/download'
import { Button } from '@/shared/ui/form/Button'
import { QueryView } from '@/shared/ui/QueryView'
import { useImportExamples, useImportTypes } from '../api/queries'
import { IMPORT_STEPS, type ImportStepId } from '../config/importOrder'
import { ImportTemplateItem } from './ImportTemplateItem'

const GENERAL_RULES = ['order', 'file', 'values', 'codes', 'checks', 'publish'] as const

/**
 * The file templates of spec section 11 in the order of the uploads (ROADMAP decisions 121 and
 * 122): the rules of every file, the example set, then each step's files, with their downloads,
 * what they wait for, their columns, checks and rules. A file named in "Upload after" is a link
 * to its place in the list, whose name it puts in bold and focuses. A file CMarket.Api no longer
 * lists is left out.
 */
export function ImportTemplateList() {
  const { t } = useTranslation()
  const types = useImportTypes()
  const rulesId = useId()
  const [highlighted, setHighlighted] = useState<ImportType | null>(null)
  const headings = useRef(new Map<ImportType, HTMLHeadingElement>())
  const goTo = useCallback((type: ImportType) => {
    setHighlighted(type)
    const heading = headings.current.get(type)
    // No smooth scrolling: nothing moves under prefers-reduced-motion.
    heading?.scrollIntoView({ block: 'start' })
    heading?.focus({ preventScroll: true })
  }, [])
  const headingRef = (type: ImportType) => (element: HTMLHeadingElement | null) => {
    if (element) headings.current.set(type, element)
    else headings.current.delete(type)
  }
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
          <ExampleSet />
          {IMPORT_STEPS.map((step) => {
            const files = step.types.flatMap(
              (type) => definitions.find((item) => item.type === type) ?? [],
            )
            return files.length === 0 ? null : (
              <ImportStep key={step.id} id={step.id}>
                {files.map((definition) => (
                  <ImportTemplateItem
                    key={definition.type}
                    definition={definition}
                    highlighted={highlighted === definition.type}
                    onGoTo={goTo}
                    headingRef={headingRef(definition.type)}
                  />
                ))}
              </ImportStep>
            )
          })}
        </div>
      )}
    </QueryView>
  )
}

/** The example set (ROADMAP decision 122): what it is, and the whole of it as a zip. */
function ExampleSet() {
  const { t } = useTranslation()
  const titleId = useId()
  const examples = useImportExamples()
  return (
    <section aria-labelledby={titleId} className="grid gap-1.5 px-2">
      <h3 id={titleId} className="font-sans text-label text-accent-amber">
        {t('importGuide.examples.title')}
      </h3>
      <p className="font-sans text-data text-primary">{t('importGuide.examples.text')}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          icon={Download}
          busy={examples.isPending}
          onClick={() =>
            examples.mutate(undefined, {
              onSuccess: (blob) => saveBlob(blob, 'cmarkets_examples.zip'),
            })
          }
        >
          {t('importGuide.examples.downloadAll')}
        </Button>
        {examples.error && (
          <span role="alert" className="font-sans text-data text-down">
            {examples.error.message}
          </span>
        )}
      </div>
    </section>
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
