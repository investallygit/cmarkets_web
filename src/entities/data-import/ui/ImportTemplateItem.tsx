import { clsx } from 'clsx'
import { Fragment, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportType, ImportTypeDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { IMPORT_NEEDS, RULED_IMPORT_TYPES, type RuledImportType } from '../config/importOrder'
import { TemplateLinks } from './TemplateLinks'

const isRuled = (type: string): type is RuledImportType =>
  RULED_IMPORT_TYPES.some((ruled) => ruled === type)

interface ImportTemplateItemProps {
  definition: ImportTypeDto
  /** The file a click on "Upload after" went to: its name in bold (ROADMAP decision 122). */
  highlighted: boolean
  /** Goes to a file this one waits for, in the list. */
  onGoTo: (type: ImportType) => void
  /** The file's name, which takes the focus when the list goes to it. */
  headingRef: Ref<HTMLHeadingElement>
}

/**
 * A file of the templates (spec section 11): how often it comes, its template and example
 * downloads, the files to publish before it, each a link to its place in the list, its columns (in
 * this order, optional ones marked), its checks and, for the files the others wait for and the
 * prices, its rules (ROADMAP decisions 121 and 122).
 */
export function ImportTemplateItem({
  definition,
  highlighted,
  onGoTo,
  headingRef,
}: ImportTemplateItemProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const needs = IMPORT_NEEDS[definition.type]
  const threshold =
    definition.changeThreshold &&
    t('dataImport.templates.threshold', {
      value:
        definition.changeThreshold.unit === 'pct'
          ? format.percent(definition.changeThreshold.value, 0, false)
          : t('dataImport.points', { value: format.number(definition.changeThreshold.value, 2) }),
    })
  return (
    <li className="grid gap-1 px-2 py-2">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h4
          ref={headingRef}
          tabIndex={-1}
          className={clsx(
            'scroll-mt-2 font-sans text-label outline-none',
            highlighted ? 'font-bold text-accent-amber' : 'text-primary',
          )}
        >
          {t(`dataImport.types.${definition.type}`)}
        </h4>
        <span className="font-sans text-data text-secondary">
          {t(`dataImport.frequencies.${definition.frequency}`)}
        </span>
        <span className="ml-auto inline-flex flex-wrap items-baseline gap-x-3 font-sans text-data text-secondary">
          <span className="inline-flex items-baseline gap-1.5">
            {t('dataImport.upload.template')} <TemplateLinks type={definition.type} />
          </span>
          <span className="inline-flex items-baseline gap-1.5">
            {t('importGuide.examples.label')}{' '}
            <TemplateLinks type={definition.type} kind="example" />
          </span>
        </span>
      </div>
      {needs && needs.length > 0 && (
        <p className="font-sans text-data text-warning">
          {t('importGuide.afterLabel')}{' '}
          {needs.map((choices, group) => (
            <Fragment key={choices.join()}>
              {group > 0 && '; '}
              {choices.map((choice, index) => (
                <Fragment key={choice}>
                  {index > 0 && (index === choices.length - 1 ? ` ${t('importGuide.or')} ` : ', ')}
                  <button
                    type="button"
                    className="underline underline-offset-2 hover:text-accent-amber"
                    onClick={() => onGoTo(choice)}
                  >
                    {t(`dataImport.types.${choice}`)}
                  </button>
                </Fragment>
              ))}
            </Fragment>
          ))}
        </p>
      )}
      <p className="font-mono text-data break-words text-secondary">
        {definition.columns
          .map((column) =>
            column.required
              ? column.name
              : `${column.name} (${t('dataImport.templates.optional')})`,
          )
          .join(' ; ')}
      </p>
      <p className="font-sans text-data text-secondary">
        {[...definition.checks.map((check) => t(`dataImport.checkNames.${check}`)), threshold]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {isRuled(definition.type) && (
        <p className="font-sans text-data text-primary">
          {t(`importGuide.rules.${definition.type}`)}
        </p>
      )}
    </li>
  )
}
