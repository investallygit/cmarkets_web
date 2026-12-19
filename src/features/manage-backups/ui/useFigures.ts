import { useTranslation } from 'react-i18next'
import { readDuration } from '@/entities/backup'
import { useFormat } from '@/shared/i18n'

/** The figures of the backups as the Admin reads them: sizes, durations, rows and files. */
export function useFigures() {
  const { t } = useTranslation()
  const format = useFormat()
  return {
    size: format.fileSize,
    count: (value: number) => format.number(value, 0),
    /** "about 2 minutes". */
    duration: (seconds: number) => {
      const read = readDuration(seconds)
      return t(`backups.duration.${read.unit}`, {
        count: read.count,
        value: format.number(read.count, read.unit === 'hours' ? 1 : 0),
      })
    },
    /** "2,031 rows in 4 tables", or "128 files" for the stored files. */
    content: (tables: number, rows: number, files: number) =>
      tables === 0
        ? t('backups.estimate.files', { count: files, value: format.number(files, 0) })
        : t('backups.estimate.rows', {
            count: rows,
            value: format.number(rows, 0),
            tables: format.number(tables, 0),
          }),
  }
}
