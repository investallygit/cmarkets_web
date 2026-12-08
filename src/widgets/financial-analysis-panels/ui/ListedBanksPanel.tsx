import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { median, useListedBanks } from '@/entities/fundamentals'
import type { BankComparisonDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

type Figure = Exclude<keyof BankComparisonDto, 'fiscalYear'>

const COLUMNS: readonly { figure: Figure; key: string }[] = [
  { figure: 'costToIncomePct', key: 'costToIncome' },
  { figure: 'nplRatioPct', key: 'npl' },
  { figure: 'capitalAdequacyPct', key: 'car' },
  { figure: 'roePct', key: 'roe' },
]

/**
 * Screen 37, listed banks comparison: cost / income, NPLs, capital ratio and ROE of the bank, the
 * other BVMAC-listed banks and their CEMAC median, each on its latest year. The mockup's
 * sub-Saharan banks from EODHD wait for its fundamentals in the licence (ROADMAP decision 73).
 * API /analysis/compare?model=bank.
 */
export function ListedBanksPanel({ securityId }: { securityId: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const banks = useListedBanks()
  const year = banks.data?.find((bank) => bank.securityId === securityId)?.bank?.fiscalYear

  const pct = (value: number | null) => (value === null ? '—' : format.number(value, 1))

  return (
    <Panel
      title={t('fa.listedBanks.title')}
      code="RV"
      options={year ? String(year) : undefined}
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView
        query={banks}
        isEmpty={(data) => data.length === 0}
        emptyMessage={t('fa.listedBanks.empty')}
      >
        {(data) => (
          <div className="min-h-0 flex-1">
            <table className="w-full font-mono text-data">
              <thead>
                <tr className="text-title text-secondary">
                  <th scope="col" className="px-3 py-1 text-left font-sans font-normal">
                    {t('fa.listedBanks.bank')}
                  </th>
                  {COLUMNS.map((column) => (
                    <th key={column.key} scope="col" className="px-3 py-1 text-right font-normal">
                      {t(`fa.listedBanks.${column.key}` as 'fa.listedBanks.npl')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((bank) => (
                  <tr
                    key={bank.securityId}
                    aria-current={bank.securityId === securityId ? 'true' : undefined}
                    className={clsx(
                      'border-t border-border/40',
                      bank.securityId === securityId && 'bg-selected',
                    )}
                  >
                    <th
                      scope="row"
                      title={bank.name}
                      className={clsx(
                        'px-3 py-1.5 text-left font-normal',
                        bank.securityId === securityId && 'text-accent-amber',
                      )}
                    >
                      {bank.code}
                    </th>
                    {COLUMNS.map((column) => (
                      <td key={column.key} className="px-3 py-1.5 text-right">
                        {pct(bank.bank?.[column.figure] ?? null)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t border-border/40">
                  <th scope="row" className="px-3 py-1.5 text-left font-sans font-normal">
                    {t('fa.listedBanks.median')}
                  </th>
                  {COLUMNS.map((column) => (
                    <td key={column.key} className="px-3 py-1.5 text-right">
                      {pct(median(data.map((bank) => bank.bank?.[column.figure] ?? null)))}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </QueryView>
      <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
        {t('fa.listedBanks.note')}
      </p>
    </Panel>
  )
}
