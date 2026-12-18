import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportType } from '@/shared/api/contracts'
import { IMPORT_NEEDS } from '../config/importOrder'

/**
 * "Upload after: Index list; Securities or Bond list": the files a type waits for, in the user's
 * language; null for a file that needs none (ROADMAP decision 121).
 */
export function useImportNeeds() {
  const { t } = useTranslation()
  return useCallback(
    (type: ImportType): string | null => {
      const needs = IMPORT_NEEDS[type]
      if (!needs?.length) return null
      const files = needs.map((choices) => {
        const names = choices.map((choice) => t(`dataImport.types.${choice}`))
        return names.length < 2
          ? names.join('')
          : `${names.slice(0, -1).join(', ')} ${t('importGuide.or')} ${names.at(-1)}`
      })
      return t('importGuide.after', { files: files.join('; ') })
    },
    [t],
  )
}
