import { useTranslation } from 'react-i18next'
import type { RfqEndClientDto } from '@/shared/api/contracts'
import { isResidence } from './endClient'

/** "Third party (client) · Insurer · CEMAC resident · Cameroon": an end client in one line. */
export function useDescribeEndClient() {
  const { t } = useTranslation()
  return (client: RfqEndClientDto) =>
    t('rfqRules.endClient.summary', {
      account: t(`rfqRules.endClient.accounts.${client.account}`),
      category: t(`rfqRules.endClient.categories.${client.category}`),
      residence: isResidence(client.residence)
        ? t(`rfqRules.endClient.residences.${client.residence}`)
        : client.residence,
    })
}
