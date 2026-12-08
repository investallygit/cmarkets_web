import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBankPrudential, useSaveBankPrudential } from '@/entities/fundamentals'
import { useSecurities } from '@/entities/security'
import type { BankPrudentialDto, StatementPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'
import { TextInput } from '@/shared/ui/form/TextInput'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'
import { FISCAL_YEARS } from '../lib/entryDraft'

const PERIODS: readonly StatementPeriod[] = ['annual', 'halfYear']
/** The Bank sector's code: the listed banks are the issuers with prudential ratios. */
const BANK_SECTOR = 'BANK'

type Figures = Pick<
  BankPrudentialDto,
  | 'capitalAdequacyPct'
  | 'oneMonthLiquidityPct'
  | 'regulatoryCapital'
  | 'riskWeightedAssets'
  | 'nonPerformingLoans'
>

const EMPTY: Figures = {
  capitalAdequacyPct: null,
  oneMonthLiquidityPct: null,
  regulatoryCapital: null,
  riskWeightedAssets: null,
  nonPerformingLoans: null,
}

const FIELDS: readonly { key: keyof Figures; decimals: number; percent: boolean }[] = [
  { key: 'capitalAdequacyPct', decimals: 2, percent: true },
  { key: 'oneMonthLiquidityPct', decimals: 1, percent: true },
  { key: 'regulatoryCapital', decimals: 0, percent: false },
  { key: 'riskWeightedAssets', decimals: 0, percent: false },
  { key: 'nonPerformingLoans', decimals: 0, percent: false },
]

/**
 * BANK_PRUDENTIAL (screen 37; ROADMAP decision 73): a listed bank's capital adequacy and one-month
 * liquidity ratios, regulatory capital, risk-weighted assets and non-performing loans, as it
 * published them, with their source; entered again for the same year and period, they replace the
 * figures (AUDT keeps each change). The disclosures entered below. API /data/financials/prudential.
 */
export function BankPrudentialPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const banks = useSecurities({ type: 'equity', sector: BANK_SECTOR })
  const entered = useBankPrudential()
  const save = useSaveBankPrudential()
  const [securityId, setSecurityId] = useState('')
  const [fiscalYear, setFiscalYear] = useState<number>(new Date().getFullYear() - 1)
  const [period, setPeriod] = useState<StatementPeriod>('annual')
  const [figures, setFigures] = useState<Figures>(EMPTY)
  const [source, setSource] = useState('')
  const ready = securityId !== '' && Object.values(figures).some((value) => value !== null)

  const submit = () => {
    if (!ready) return
    save.mutate(
      { securityId, fiscalYear, period, ...figures, source: source.trim() || null },
      {
        onSuccess: (row) => {
          toast.success(
            t('finEntry.prudential.saved', { code: row.securityCode, year: row.fiscalYear }),
          )
          setFigures(EMPTY)
          setSource('')
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }
  const pick = (row: BankPrudentialDto) => {
    setSecurityId(row.securityId)
    setFiscalYear(row.fiscalYear)
    setPeriod(row.period)
    setFigures({
      capitalAdequacyPct: row.capitalAdequacyPct,
      oneMonthLiquidityPct: row.oneMonthLiquidityPct,
      regulatoryCapital: row.regulatoryCapital,
      riskWeightedAssets: row.riskWeightedAssets,
      nonPerformingLoans: row.nonPerformingLoans,
    })
    setSource(row.source ?? '')
  }
  const pct = (value: number | null) => (value === null ? '—' : format.percent(value, 1, false))

  return (
    <Panel title={t('finEntry.prudential.title')} code="IMP" bodyClassName="min-h-0 overflow-auto">
      <p className="px-3 pt-2 font-sans text-title text-secondary">
        {t('finEntry.prudential.intro')}
      </p>
      <form
        className="grid grid-cols-3 gap-2 border-b p-3"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <Field label={t('finEntry.prudential.security')}>
          <Select
            value={securityId}
            onChange={setSecurityId}
            options={[
              { value: '', label: '—' },
              ...(banks.data ?? []).map((bank) => ({
                value: bank.id,
                label: `${bank.code} · ${bank.name}`,
              })),
            ]}
          />
        </Field>
        <Field label={t('finEntry.prudential.fiscalYear')}>
          <Select
            value={String(fiscalYear)}
            onChange={(value) => setFiscalYear(Number(value))}
            options={FISCAL_YEARS.map((year) => ({ value: String(year), label: String(year) }))}
          />
        </Field>
        <Field label={t('finEntry.prudential.period')}>
          <Select
            value={period}
            onChange={setPeriod}
            options={PERIODS.map((value) => ({ value, label: t(`fa.periods.${value}`) }))}
          />
        </Field>
        {FIELDS.map((field) => (
          <Field key={field.key} label={t(`finEntry.prudential.${field.key}`, { currency: 'XAF' })}>
            <NumberInput
              value={figures[field.key]}
              onChange={(value) => setFigures((current) => ({ ...current, [field.key]: value }))}
              decimals={field.decimals}
              suffix={field.percent ? '%' : undefined}
            />
          </Field>
        ))}
        <Field label={t('finEntry.prudential.source')}>
          <TextInput
            value={source}
            onChange={setSource}
            maxLength={200}
            placeholder={t('finEntry.prudential.sourcePlaceholder')}
          />
        </Field>
        <div className="col-span-3">
          <Button type="submit" variant="primary" disabled={!ready} busy={save.isPending}>
            {t('finEntry.prudential.save')}
          </Button>
        </div>
      </form>
      <h3 className="px-3 pt-2 font-sans text-title font-semibold uppercase text-secondary">
        {t('finEntry.prudential.list')}
      </h3>
      <div className="px-3 pb-2">
        <QueryView
          query={entered}
          isEmpty={(data) => data.length === 0}
          emptyMessage={t('finEntry.prudential.none')}
        >
          {(data) => (
            <ul className="font-sans text-data">
              {data.map((row) => (
                <li key={row.id} className="border-b border-border/40">
                  <button
                    type="button"
                    onClick={() => pick(row)}
                    className="w-full truncate py-1 text-left hover:bg-row-alt"
                  >
                    <span className="font-mono text-accent-amber">{row.securityCode}</span>{' '}
                    {row.period === 'halfYear'
                      ? t('fa.half', { year: row.fiscalYear })
                      : row.fiscalYear}{' '}
                    · {pct(row.capitalAdequacyPct)} · {pct(row.oneMonthLiquidityPct)}
                    {row.enteredBy ? ` · ${row.enteredBy}` : ''}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </QueryView>
      </div>
    </Panel>
  )
}
