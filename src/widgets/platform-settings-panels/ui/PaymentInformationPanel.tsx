import { useTranslation } from 'react-i18next'
import { usePaymentInformation } from '@/entities/platform-settings'
import { PaymentInformationForm } from '@/features/edit-platform-settings'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * ADMCFG, the payment information (ROADMAP step 82): CMarkets' mobile money numbers and bank
 * account, which the clients pay to with the reference of their payment.
 */
export function PaymentInformationPanel() {
  const { t } = useTranslation()
  const information = usePaymentInformation()
  return (
    <Panel title={t('panels.paymentInformation')} code="CFG">
      <QueryView query={information}>
        {(data) => (
          <PaymentInformationForm
            key={`${data.bankUpdatedAt ?? ''}${data.numbers.map((number) => number.number).join()}`}
            information={data}
          />
        )}
      </QueryView>
    </Panel>
  )
}
