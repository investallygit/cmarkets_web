import type { PaymentIncidentDto, PaymentIncidentNature } from '@/shared/api/contracts'

/** The tone of an incident: unpaid is the worst, pro rata a loss, late a delay. */
export const NATURE_TONE: Record<PaymentIncidentNature, 'text-down' | 'text-warning'> = {
  unpaid: 'text-down',
  proRata: 'text-down',
  late: 'text-warning',
}

/** How many incidents of each nature a list holds, in the order late, pro rata, unpaid. */
export function natureCounts(
  incidents: readonly Pick<PaymentIncidentDto, 'nature'>[],
): Record<PaymentIncidentNature, number> {
  const counts: Record<PaymentIncidentNature, number> = { late: 0, proRata: 0, unpaid: 0 }
  for (const incident of incidents) counts[incident.nature] += 1
  return counts
}
