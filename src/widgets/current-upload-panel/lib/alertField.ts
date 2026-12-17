import { isChangeField, type ChangeField } from '@/entities/data-import'
import type { ImportRowDto } from '@/shared/api/contracts'

/** The values an alert asks the Data admin to check, named in its sentence. */
export type AlertField = ChangeField | 'volume' | 'sector'

/**
 * The value an alert of the row is about: a change, the volume of a quiet session, a sector the
 * Securities file adds (ROADMAP decision 117); null for another column, whose sentence names the
 * row. A new sector read "check the volume" before (ROADMAP step 103).
 */
export function alertField(row: ImportRowDto): AlertField | null {
  const column = row.issues.find((issue) => issue.severity === 'alert')?.column ?? ''
  return isChangeField(column) || column === 'volume' || column === 'sector' ? column : null
}
