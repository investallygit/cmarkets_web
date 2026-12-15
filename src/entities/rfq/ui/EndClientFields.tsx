import { useTranslation } from 'react-i18next'
import type { RfqAccount, RfqClientCategory } from '@/shared/api/contracts'
import { Field } from '@/shared/ui/form/Field'
import { Select } from '@/shared/ui/form/Select'
import { ACCOUNTS, CLIENT_CATEGORIES, RESIDENCES, type EndClientEntry } from '../lib/endClient'

interface EndClientFieldsProps {
  value: EndClientEntry
  onChange: (change: Partial<EndClientEntry>) => void
  /** Each field's error: the form's ("required") or the server's. */
  errors?: Partial<Record<keyof EndClientEntry, string | undefined>>
  disabled?: boolean
  /** The three fields side by side, as under the board's answer form. */
  row?: boolean
}

/**
 * The end client a request or an answer states (screen 22, eighth version; ROADMAP decision 100):
 * own account or a client's, the client's category and residence, each to choose. The BEAC
 * reporting (screen 24) and the SVT reports (screen 47) read them; the counterparty never does.
 */
export function EndClientFields({ value, onChange, errors, disabled, row }: EndClientFieldsProps) {
  const { t } = useTranslation()
  const none = { value: '' as const, label: t('rfqRules.endClient.choose') }
  return (
    <fieldset
      className={
        row
          ? 'grid grid-cols-1 gap-2 border px-2 pb-2 sm:grid-cols-3'
          : 'flex flex-col gap-2 border px-2 pb-2'
      }
    >
      <legend className="px-1 font-sans text-label text-secondary uppercase">
        {t('rfqRules.endClient.title')}
      </legend>
      <Field label={t('rfqRules.endClient.account')} error={errors?.account}>
        <Select<RfqAccount | ''>
          value={value.account}
          disabled={disabled}
          onChange={(account) => onChange({ account })}
          options={[
            none,
            ...ACCOUNTS.map((account) => ({
              value: account,
              label: t(`rfqRules.endClient.accounts.${account}`),
            })),
          ]}
        />
      </Field>
      <Field label={t('rfqRules.endClient.category')} error={errors?.clientCategory}>
        <Select<RfqClientCategory | ''>
          value={value.clientCategory}
          disabled={disabled}
          onChange={(clientCategory) => onChange({ clientCategory })}
          options={[
            none,
            ...CLIENT_CATEGORIES.map((category) => ({
              value: category,
              label: t(`rfqRules.endClient.categories.${category}`),
            })),
          ]}
        />
      </Field>
      <Field
        label={t('rfqRules.endClient.residence')}
        error={errors?.clientResidence}
        hint={t('rfqRules.endClient.note')}
      >
        <Select
          value={value.clientResidence}
          disabled={disabled}
          onChange={(clientResidence) => onChange({ clientResidence })}
          options={[
            none,
            ...RESIDENCES.map((residence) => ({
              value: residence,
              label: t(`rfqRules.endClient.residences.${residence}`),
            })),
          ]}
        />
      </Field>
    </fieldset>
  )
}
