import { useTranslation } from 'react-i18next'
import { ORG_STATUSES, useRfqOrgByTrader } from '@/entities/rfq'
import type { RfqMode, RfqOrgCriteria, RfqOrgStatus, RfqSide } from '@/shared/api/contracts'
import { DateInput } from '@/shared/ui/form/DateInput'
import { Field } from '@/shared/ui/form/Field'
import { Select } from '@/shared/ui/form/Select'
import { Switch } from '@/shared/ui/form/Switch'

interface OrgFiltersProps {
  criteria: RfqOrgCriteria & { from: string; to: string }
  onChange: (criteria: RfqOrgCriteria) => void
  /** "My RFQs only", kept with the user's preferences on the server. */
  onMineChange: (mine: boolean) => void
}

/**
 * Screen 22c's filters (spec: "Period, trader, 'My RFQs only' switch (off by default, remembered
 * per user), status, type (specific security or criteria), side"), each applied at once.
 */
export function OrgFilters({ criteria, onChange, onMineChange }: OrgFiltersProps) {
  const { t } = useTranslation()
  const traders = useRfqOrgByTrader({ from: criteria.from, to: criteria.to }).data?.traders ?? []
  const all = { value: '' as const, label: t('rfqOrg.filters.all') }
  const set = (change: Partial<RfqOrgCriteria>) => onChange({ ...criteria, ...change })
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 py-1.5">
      <Field label={t('rfqOrg.filters.period')} inline>
        {/* Each date keeps its width; on a phone the second goes below the first (ROADMAP step 79). */}
        <span className="flex flex-wrap items-center gap-1">
          <DateInput
            aria-label={t('rfqOrg.filters.from')}
            value={criteria.from}
            onChange={(from) => from && set({ from })}
            className="w-28 shrink-0"
          />
          <span aria-hidden className="text-secondary">
            →
          </span>
          <DateInput
            aria-label={t('rfqOrg.filters.to')}
            value={criteria.to}
            onChange={(to) => to && set({ to })}
            className="w-28 shrink-0"
          />
        </span>
      </Field>
      <Field label={t('rfqOrg.filters.trader')} inline>
        <Select
          value={criteria.trader ?? ''}
          onChange={(trader) => set({ trader: trader || undefined })}
          options={[
            all,
            ...traders.map((line) => ({ value: line.trader.id, label: line.trader.name })),
          ]}
          disabled={criteria.mine}
        />
      </Field>
      <Switch
        checked={criteria.mine ?? false}
        onChange={onMineChange}
        label={<span className="text-accent-amber">{t('rfqOrg.filters.mine')}</span>}
      />
      <Field label={t('rfqOrg.filters.status')} inline>
        <Select<RfqOrgStatus | ''>
          value={criteria.status ?? ''}
          onChange={(status) => set({ status: status || undefined })}
          options={[
            all,
            ...ORG_STATUSES.map((status) => ({
              value: status,
              label: t(`rfqOrg.status.${status}`),
            })),
          ]}
        />
      </Field>
      <Field label={t('rfqOrg.filters.type')} inline>
        <Select<RfqMode | ''>
          value={criteria.type ?? ''}
          onChange={(type) => set({ type: type || undefined })}
          options={[
            all,
            { value: 'security', label: t('rfqOrg.types.security') },
            { value: 'criteria', label: t('rfqOrg.types.criteria') },
          ]}
        />
      </Field>
      <Field label={t('rfqOrg.filters.side')} inline>
        <Select<RfqSide | ''>
          value={criteria.side ?? ''}
          onChange={(side) => set({ side: side || undefined })}
          options={[
            all,
            { value: 'buy', label: t('rfqTrading.side.buy') },
            { value: 'sell', label: t('rfqTrading.side.sell') },
          ]}
        />
      </Field>
    </div>
  )
}
