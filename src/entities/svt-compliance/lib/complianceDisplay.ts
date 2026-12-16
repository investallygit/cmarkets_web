import type {
  SvtComplianceDto,
  SvtCriterionDto,
  SvtReportStateDto,
  SvtReportStatus,
} from '@/shared/api/contracts'

/** The criteria whose value is a share in percent, against a minimum. */
const SHARES = new Set(['attendance', 'awardShare', 'resale', 'secondaryShare'])

export const isShare = (criterion: SvtCriterionDto) => SHARES.has(criterion.criterion)

/**
 * A counter's colour token (screen 47's mockup): a minimum met up, missed down; the incidents amber
 * from the first and down at the suspension; the spread up within the reference, down above it.
 */
export function criterionTone(criterion: SvtCriterionDto): string {
  if (criterion.value === null) return 'text-secondary'
  if (criterion.criterion === 'incidents')
    return !criterion.met ? 'text-down' : criterion.value > 0 ? 'text-accent-amber' : 'text-up'
  return criterion.met ? 'text-up' : 'text-down'
}

/** The criteria below their threshold, with a volume or a count still needed: the alert's lines. */
export function alertsOf(compliance: SvtComplianceDto): SvtCriterionDto[] {
  return compliance.criteria.filter(
    (criterion) =>
      !criterion.met && criterion.value !== null && criterion.criterion !== 'incidents',
  )
}

/** The colour token of a report's status: sent up, a correction or an approval to give amber. */
export function reportStatusTone(status: SvtReportStatus): string {
  switch (status) {
    case 'sent':
      return 'text-up'
    case 'resent':
    case 'approving':
      return 'text-accent-amber'
    case 'approved':
      return 'text-info'
    case 'changed':
      return 'text-down'
    default:
      return 'text-secondary'
  }
}

/** Whether the report is late: due and not sent as it is. */
export function isLate(report: SvtReportStateDto, now: Date): boolean {
  return (
    report.status !== 'sent' &&
    report.status !== 'resent' &&
    new Date(report.dueAt).getTime() < now.getTime()
  )
}

/** "2026-W49" → { year: 2026, number: 49 }; "2026-Q4" → { year: 2026, number: 4 }. */
export function periodParts(period: string): { year: number; number: number } {
  const [year, part] = period.split('-')
  return { year: Number(year), number: Number(part?.slice(1)) }
}
