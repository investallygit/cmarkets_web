import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportType } from '@/shared/api/contracts'

type ColumnHelp = Partial<Record<string, Partial<Record<string, string>>>>

/**
 * What a column of a file means, in the user's language (ROADMAP decision 123): the file's own
 * wording ("type" of the Securities file: equity), else the wording the files share ("date",
 * "country"); null for a column without one.
 */
export function useColumnHelp() {
  const { t } = useTranslation()
  return useCallback(
    (type: ImportType, column: string): string | null => {
      const help = t('importColumns', { returnObjects: true }) as ColumnHelp
      return help[type]?.[column] ?? help.default?.[column] ?? null
    },
    [t],
  )
}
