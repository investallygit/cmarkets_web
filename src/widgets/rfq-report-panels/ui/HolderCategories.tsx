import { useTranslation } from 'react-i18next'
import type { DailyReportHolderDto, RfqClientCategory } from '@/shared/api/contracts'

const RESIDENCES = ['CM', 'GA', 'CG', 'TD', 'CF', 'GQ', 'NR'] as const

type Residence = (typeof RESIDENCES)[number]

const isResidence = (code: string): code is Residence => RESIDENCES.some((known) => known === code)

/**
 * The PDF's "4. By holder category" (spec, screen 24, eighth version: "face amount by client
 * category and residence (Instruction No. 002/CRCT/2023, art. 17)"): what each category and
 * residence of end client bought and sold, in XAF millions; each column adds up to the day's face.
 */
export function HolderCategories({
  holders,
  millions,
}: {
  holders: DailyReportHolderDto[]
  millions: (xaf: number) => string
}) {
  const { t } = useTranslation()
  const category = (value: RfqClientCategory | null) =>
    value ? t(`rfqRules.endClient.categories.${value}`) : t('rfqReports.preview.notStated')
  const residence = (code: string | null) =>
    code === null ? '' : isResidence(code) ? t(`rfqRules.endClient.residences.${code}`) : code
  const total = (pick: (holder: DailyReportHolderDto) => number) =>
    millions(holders.reduce((sum, holder) => sum + pick(holder), 0))

  return (
    <section aria-labelledby="rfq-report-by-holder" className="flex flex-col gap-1">
      <h4
        id="rfq-report-by-holder"
        className="text-title font-semibold tracking-title text-accent-amber uppercase"
      >
        {t('rfqReports.preview.byHolder')}
      </h4>
      {holders.length === 0 ? (
        <p>{t('rfqReports.preview.noTrade')}</p>
      ) : (
        <table className="w-full font-mono tabular-nums">
          <thead className="text-secondary">
            <tr>
              <th scope="col" className="py-1 pr-2 text-left font-sans font-normal">
                {t('rfqReports.preview.holder')}
              </th>
              <th scope="col" className="py-1 pr-2 text-left font-sans font-normal">
                {t('rfqReports.preview.residence')}
              </th>
              <th scope="col" className="py-1 pr-2 text-right font-sans font-normal">
                {t('rfqReports.preview.bought')}
              </th>
              <th scope="col" className="py-1 text-right font-sans font-normal">
                {t('rfqReports.preview.sold')}
              </th>
            </tr>
          </thead>
          <tbody>
            {holders.map((holder) => (
              <tr key={`${holder.category ?? '-'}-${holder.residence ?? '-'}`}>
                <th scope="row" className="py-0.5 pr-2 text-left font-sans font-normal">
                  {category(holder.category)}
                </th>
                <td className="py-0.5 pr-2 font-sans">{residence(holder.residence)}</td>
                <td className="py-0.5 pr-2 text-right">{millions(holder.bought)}</td>
                <td className="py-0.5 text-right">{millions(holder.sold)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t font-semibold">
              <th scope="row" colSpan={2} className="py-1 pr-2 text-left font-sans">
                {t('rfqReports.preview.total')}
              </th>
              <td className="py-1 pr-2 text-right">{total((holder) => holder.bought)}</td>
              <td className="py-1 text-right">{total((holder) => holder.sold)}</td>
            </tr>
          </tfoot>
        </table>
      )}
      {holders.some((holder) => holder.category === null) && (
        <p className="text-secondary">{t('rfqReports.preview.notStatedNote')}</p>
      )}
    </section>
  )
}
