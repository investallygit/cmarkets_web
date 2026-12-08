import { useTranslation } from 'react-i18next'
import {
  BACKTEST_CURRENCIES,
  BACKTEST_REBALANCINGS,
  defaultTestFrom,
  holdingKey,
} from '@/entities/backtest'
import type { BacktestUniverseItemDto } from '@/shared/api/contracts'
import { Checkbox } from '@/shared/ui/form/Checkbox'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'
import type { BacktestFormState } from '../model/backtestForm'
import { MonthField } from './MonthField'

/**
 * The rules of BT's settings (screen 39): the period, the rebalancing, the calculation currency
 * (XAF by default), the transaction costs, the dividends reinvested, the benchmark, the risk-free
 * rate and the training and test split.
 */
export function RulesFields({
  form,
  universe,
  lastTo,
  onChange,
}: {
  form: BacktestFormState
  universe: readonly BacktestUniverseItemDto[]
  lastTo: string
  onChange: (changes: Partial<BacktestFormState>) => void
}) {
  const { t } = useTranslation()
  const lastYear = Number(lastTo.slice(0, 4))
  const period = (from: string, to: string) =>
    onChange({ from, to, testFrom: form.split ? defaultTestFrom(from, to) : form.testFrom })
  const benchmarkKey = holdingKey(form.benchmark)

  return (
    <div className="flex flex-col gap-1.5 font-sans text-data">
      <Field label={t('bt.rules.from')} inline group>
        <MonthField
          label={t('bt.rules.from')}
          value={form.from}
          lastYear={lastYear}
          onChange={(from) => period(from, form.to)}
        />
      </Field>
      <Field label={t('bt.rules.to')} inline group>
        <MonthField
          label={t('bt.rules.to')}
          value={form.to}
          lastYear={lastYear}
          onChange={(to) => period(form.from, to)}
        />
      </Field>
      <Field label={t('bt.rules.rebalancing')} inline>
        <Select
          value={form.rebalancing}
          options={BACKTEST_REBALANCINGS.map((value) => ({
            value,
            label: t(`bt.rebalancing.${value}`),
          }))}
          onChange={(rebalancing) => onChange({ rebalancing })}
          className="w-36"
        />
      </Field>
      <Field label={t('bt.rules.currency')} inline>
        <Select
          value={form.currency}
          options={BACKTEST_CURRENCIES.map((value) => ({ value, label: value }))}
          onChange={(currency) => onChange({ currency })}
          className="w-36"
        />
      </Field>
      <Field label={t('bt.rules.costs')} inline>
        <NumberInput
          value={form.costPct}
          onChange={(costPct) => onChange({ costPct })}
          decimals={2}
          suffix="%"
          className="w-36"
        />
      </Field>
      <Field label={t('bt.rules.dividends')} inline>
        <Checkbox
          checked={form.dividendsReinvested}
          onChange={(dividendsReinvested) => onChange({ dividendsReinvested })}
          label={t('bt.rules.reinvested')}
        />
      </Field>
      <Field label={t('bt.rules.benchmark')} inline>
        <Select
          value={benchmarkKey}
          options={universe.map((item) => ({
            value: holdingKey(item),
            label: t('bt.rules.benchmarkOption', { code: item.code }),
          }))}
          onChange={(key) => {
            const item = universe.find((candidate) => holdingKey(candidate) === key)
            if (item) onChange({ benchmark: { kind: item.kind, id: item.id } })
          }}
          className="w-36"
        />
      </Field>
      <Field label={t('bt.rules.riskFree')} inline>
        <NumberInput
          value={form.riskFreePct}
          onChange={(riskFreePct) => onChange({ riskFreePct })}
          decimals={2}
          suffix="%"
          className="w-36"
        />
      </Field>
      <Checkbox
        checked={form.split}
        onChange={(split) =>
          onChange({
            split,
            testFrom: split
              ? (form.testFrom ?? defaultTestFrom(form.from, form.to))
              : form.testFrom,
          })
        }
        label={t('bt.rules.split')}
      />
      {form.split && (
        <>
          <Field label={t('bt.rules.testFrom')} inline group>
            <MonthField
              label={t('bt.rules.testFrom')}
              value={form.testFrom ?? form.to}
              lastYear={lastYear}
              onChange={(testFrom) => onChange({ testFrom })}
            />
          </Field>
          {form.testFrom && (
            <p className="pl-6 text-title text-secondary">
              {t('bt.rules.splitHint', {
                training: `${form.from.slice(0, 4)}–${String(Number(form.testFrom.slice(0, 4)) - (form.testFrom.endsWith('-01') ? 1 : 0))}`,
                test: `${form.testFrom.slice(0, 4)}–${form.to.slice(0, 4)}`,
              })}
            </p>
          )}
        </>
      )}
    </div>
  )
}
