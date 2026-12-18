import { useTranslation } from 'react-i18next'
import type { ImportTypeDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { RULED_IMPORT_TYPES, type RuledImportType } from '../config/importOrder'
import { useImportNeeds } from '../lib/useImportNeeds'
import { TemplateLinks } from './TemplateLinks'

const isRuled = (type: string): type is RuledImportType =>
  RULED_IMPORT_TYPES.some((ruled) => ruled === type)

/**
 * A file of the templates (spec section 11): how often it comes, its downloads, the files to
 * publish before it, its columns (in this order, optional ones marked), its checks and, for the
 * files the others wait for and the prices, its rules (ROADMAP decision 121).
 */
export function ImportTemplateItem({ definition }: { definition: ImportTypeDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const needs = useImportNeeds()(definition.type)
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
        <h4 className="font-sans text-label text-primary">
          {t(`dataImport.types.${definition.type}`)}
        </h4>
        <span className="font-sans text-data text-secondary">
          {t(`dataImport.frequencies.${definition.frequency}`)}
        </span>
        <span className="ml-auto">
          <TemplateLinks type={definition.type} />
        </span>
      </div>
      {needs && <p className="font-sans text-data text-warning">{needs}</p>}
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
