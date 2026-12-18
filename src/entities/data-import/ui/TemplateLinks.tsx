import { useTranslation } from 'react-i18next'
import { useImportExample, useImportTemplate } from '../api/queries'
import type { ImportType } from '@/shared/api/contracts'
import { saveBlob } from '@/shared/lib/download'

const FORMATS = ['csv', 'xlsx'] as const

interface TemplateLinksProps {
  type: ImportType
  /**
   * The empty template with its example line (GET /data/import-types/{type}/template), or the file
   * of the example set (.../example, ROADMAP decision 122).
   */
  kind?: 'template' | 'example'
}

/** "CSV · Excel": the template, or the example file, of a file type. */
export function TemplateLinks({ type, kind = 'template' }: TemplateLinksProps) {
  const { t } = useTranslation()
  const template = useImportTemplate()
  const example = useImportExample()
  const download = kind === 'example' ? example : template
  const typeName = t(`dataImport.types.${type}`)
  return (
    <span className="inline-flex items-center gap-1.5 font-sans text-data">
      {FORMATS.map((format, index) => (
        <span key={format} className="inline-flex items-center gap-1.5">
          {index > 0 && <span className="text-secondary">·</span>}
          <button
            type="button"
            className="text-info hover:underline disabled:opacity-50"
            disabled={download.isPending}
            aria-label={t(
              kind === 'example'
                ? 'importGuide.examples.downloadType'
                : 'dataImport.templates.downloadType',
              { type: typeName, format: t(`dataImport.templates.${format}`) },
            )}
            onClick={() =>
              download.mutate(
                { type, format },
                {
                  onSuccess: (blob) =>
                    saveBlob(blob, `cmarkets_${kind}_${type.replaceAll('-', '_')}.${format}`),
                },
              )
            }
          >
            {t(`dataImport.templates.${format}`)}
          </button>
        </span>
      ))}
      {download.error && (
        <span role="alert" className="text-down">
          {download.error.message}
        </span>
      )}
    </span>
  )
}
