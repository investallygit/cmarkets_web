import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSavePaymentInformation } from '@/entities/platform-settings'
import { isApiError } from '@/shared/api'
import type { MobileMoneyOperator, PaymentInformationDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { Select } from '@/shared/ui/form/Select'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'
import {
  bankErrors,
  bankFormOf,
  MAX_NUMBERS,
  numberErrors,
  numberRowsOf,
  paymentInformationInput,
  type BankForm,
  type NumberRow,
} from '../lib/paymentInformation'
import { Section } from './Section'

const OPERATORS: readonly MobileMoneyOperator[] = ['orange', 'mtn', 'airtel', 'moov', 'other']

/**
 * ADMCFG, the payment information (ROADMAP step 82): what the clients pay to, CMarkets' mobile money
 * numbers (five at most, those CMarkets Payments reads the SMS of) and its bank account for the
 * payments by bank transfer (step 83) and the invoices due, the settings' account shown until one is
 * entered. The checkout shows them with the reference drawn for each payment. Saved together, each
 * change in the audit log.
 */
export function PaymentInformationForm({ information }: { information: PaymentInformationDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const save = useSavePaymentInformation()
  const [rows, setRows] = useState<NumberRow[]>(() => numberRowsOf(information))
  const [bank, setBank] = useState<BankForm | null>(() => bankFormOf(information.bank))
  const [added, setAdded] = useState(0)
  const [submitted, setSubmitted] = useState(false)

  const rowErrors = numberErrors(rows)
  const bankProblems = bankErrors(bank)
  const invalid = rowErrors.some(Boolean) || Object.keys(bankProblems).length > 0
  const saved = JSON.stringify(
    paymentInformationInput(numberRowsOf(information), bankFormOf(information.bank)),
  )
  const changed = JSON.stringify(paymentInformationInput(rows, bank)) !== saved
  const server = isApiError(save.error, 400) ? (save.error.problem.errors ?? {}) : {}
  const operators = OPERATORS.map((value) => ({
    value,
    label: t(`mobileMoney.operators.${value}`),
  }))

  const setRow = (key: string, change: Partial<NumberRow>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)))
  const setBankField = (change: Partial<BankForm>) =>
    setBank((current) => (current ? { ...current, ...change } : current))
  const numberError = (index: number, field: 'number' | 'holderName') => {
    const local = rowErrors[index]
    if (submitted && local && (field === 'holderName') === (local === 'holder'))
      return t(`paymentInformation.errors.${local}`)
    return server[`numbers[${index}].${field}`]?.[0]
  }
  const bankError = (field: keyof BankForm) => {
    if (submitted && bankProblems[field])
      return t(`paymentInformation.errors.${field === 'holderName' ? 'holder' : field}`)
    return server[`bank.${field}`]?.[0]
  }
  const reset = () => {
    save.reset()
    setSubmitted(false)
    setRows(numberRowsOf(information))
    setBank(bankFormOf(information.bank))
  }

  return (
    <form
      noValidate
      className="flex h-full flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (invalid || !changed) return
        save.mutate(paymentInformationInput(rows, bank), {
          onSuccess: () => {
            setSubmitted(false)
            toast.success(t('paymentInformation.saved'))
          },
        })
      }}
    >
      <div className="min-h-0 flex-1 overflow-auto">
        <p className="px-3 pt-3 font-sans text-data text-secondary">
          {t('paymentInformation.intro')}
        </p>
        <Section title={t('paymentInformation.numbers')}>
          <p className="font-sans text-data text-secondary">
            {t('paymentInformation.numbersHint')}
          </p>
          {rows.length === 0 && (
            <p className="font-sans text-data text-secondary">{t('paymentInformation.none')}</p>
          )}
          {rows.map((row, index) => (
            <div
              key={row.key}
              className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)_auto]"
            >
              <Field label={t('paymentInformation.operator')}>
                <Select
                  value={row.operator}
                  options={operators}
                  onChange={(operator) => setRow(row.key, { operator })}
                />
              </Field>
              <Field label={t('paymentInformation.number')} error={numberError(index, 'number')}>
                <TextInput
                  value={row.number}
                  onChange={(number) => setRow(row.key, { number })}
                  inputMode="tel"
                  mono
                />
              </Field>
              <Field
                label={t('paymentInformation.holder')}
                error={numberError(index, 'holderName')}
              >
                <TextInput
                  value={row.holderName}
                  onChange={(holderName) => setRow(row.key, { holderName })}
                />
              </Field>
              <Button
                type="button"
                icon={Trash2}
                className="sm:mt-5"
                aria-label={t('paymentInformation.remove', { number: row.number || index + 1 })}
                onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}
              />
            </div>
          ))}
          <div>
            <Button
              type="button"
              variant="info"
              icon={Plus}
              disabled={rows.length >= MAX_NUMBERS}
              onClick={() => {
                setRows((current) => [
                  ...current,
                  { key: `new-${added}`, operator: 'orange', number: '', holderName: '' },
                ])
                setAdded((count) => count + 1)
              }}
            >
              {t('paymentInformation.add')}
            </Button>
          </div>
        </Section>
        <Section title={t('paymentInformation.bank')}>
          <p className="font-sans text-data text-secondary">{t('paymentInformation.bankHint')}</p>
          {bank ? (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Field label={t('paymentInformation.bankName')} error={bankError('bankName')}>
                  <TextInput
                    value={bank.bankName}
                    onChange={(bankName) => setBankField({ bankName })}
                  />
                </Field>
                <Field label={t('paymentInformation.bankHolder')} error={bankError('holderName')}>
                  <TextInput
                    value={bank.holderName}
                    onChange={(holderName) => setBankField({ holderName })}
                  />
                </Field>
                <Field
                  label={t('paymentInformation.accountNumber')}
                  error={bankError('accountNumber')}
                >
                  <TextInput
                    value={bank.accountNumber}
                    onChange={(accountNumber) => setBankField({ accountNumber })}
                    mono
                  />
                </Field>
                <Field label={t('paymentInformation.bic')} error={bankError('bic')}>
                  <TextInput value={bank.bic} onChange={(bic) => setBankField({ bic })} mono />
                </Field>
              </div>
              <div>
                <Button type="button" icon={Trash2} onClick={() => setBank(null)}>
                  {t('paymentInformation.removeBank')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="font-sans text-data text-secondary">
                {t('paymentInformation.settingsBank', {
                  bank: information.settingsBank.bankName,
                  iban: information.settingsBank.accountNumber,
                })}
              </p>
              <div>
                <Button
                  type="button"
                  variant="info"
                  icon={Plus}
                  onClick={() =>
                    setBank({ bankName: '', holderName: '', accountNumber: '', bic: '' })
                  }
                >
                  {t('paymentInformation.addBank')}
                </Button>
              </div>
            </>
          )}
        </Section>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-2">
        <span className="mr-auto font-sans text-data text-secondary">
          {information.bankUpdatedAt &&
            t('paymentInformation.updated', {
              date: `${format.date(information.bankUpdatedAt)} ${format.time(information.bankUpdatedAt)}`,
            })}
        </span>
        {save.error && !isApiError(save.error, 400) && (
          <span role="alert" className="font-sans text-data text-down">
            {save.error.message}
          </span>
        )}
        <Button type="button" disabled={!changed} onClick={reset}>
          {t('paymentInformation.cancel')}
        </Button>
        <Button type="submit" variant="primary" disabled={!changed} busy={save.isPending}>
          {t('paymentInformation.save')}
        </Button>
      </footer>
    </form>
  )
}
