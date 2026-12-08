import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { formatFigure } from '@/entities/fundamentals'
import type {
  FinancialStatement,
  StatementCheckResultDto,
  StatementEntryDto,
  TemplateLineCode,
  TemplateLineDto,
} from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'
import { TextInput } from '@/shared/ui/form/TextInput'
import type { DraftAdjustment, DraftLine, DraftLines } from '../lib/entryDraft'

const STATEMENTS: readonly FinancialStatement[] = ['income', 'balance', 'cashflow']

interface LineGridProps {
  template: TemplateLineDto[]
  lines: DraftLines
  figures: StatementEntryDto['figures']
  currency: string
  editable: boolean
  onChange: (code: TemplateLineCode, line: DraftLine) => void
}

/** The template's lines by statement: those entered as inputs, those worked out as the server last did. */
export function LineGrid({
  template,
  lines,
  figures,
  currency,
  editable,
  onChange,
}: LineGridProps) {
  const { t } = useTranslation()
  const format = useFormat()
  return (
    <>
      {/* A bank's template has no cash flow statement: only the statements it has. */}
      {STATEMENTS.filter((statement) => template.some((line) => line.statement === statement)).map(
        (statement) => (
          <table key={statement} className="mb-3 w-full font-sans text-data">
            <caption className="py-1 text-left font-semibold uppercase text-accent-amber">
              {t(`fa.tabs.${statement}`)}
            </caption>
            <thead className="text-secondary">
              <tr>
                <th scope="col" className="text-left font-normal">
                  {t('fa.lineItem')}
                </th>
                <th scope="col" className="w-32 text-right font-normal">
                  {t('finEntry.entry.value')}
                </th>
                <th scope="col" className="w-16 text-right font-normal">
                  {t('finEntry.entry.page')}
                </th>
                <th scope="col" className="w-32 text-right font-normal">
                  {t('finEntry.entry.priorYear')}
                </th>
              </tr>
            </thead>
            <tbody>
              {template
                .filter((line) => line.statement === statement)
                .map((line) => {
                  const name = t(`fa.lines.${line.code}`, { currency })
                  const draft = lines[line.code] ?? { value: null, page: null, prior: null }
                  if (line.computed || !editable) {
                    const value = line.computed ? (figures[line.code] ?? null) : draft.value
                    return (
                      <tr
                        key={line.code}
                        className={clsx(
                          'border-b border-border/40',
                          line.emphasis && 'text-accent-amber',
                        )}
                      >
                        <th scope="row" className="py-1 text-left font-normal">
                          {name}
                          {line.computed && (
                            <span className="ml-1 text-secondary">
                              ({t('finEntry.entry.computed')})
                            </span>
                          )}
                        </th>
                        <td className="text-right font-mono">
                          {formatFigure(value, line.unit, format)}
                        </td>
                        <td className="text-right font-mono text-secondary">
                          {line.computed ? '' : (draft.page ?? '—')}
                        </td>
                        <td className="text-right font-mono text-secondary">
                          {line.computed ? '' : formatFigure(draft.prior, line.unit, format)}
                        </td>
                      </tr>
                    )
                  }
                  return (
                    <tr key={line.code} className="border-b border-border/40">
                      <th scope="row" className="py-1 text-left font-normal">
                        {name}
                      </th>
                      <td>
                        <NumberInput
                          aria-label={`${name}: ${t('finEntry.entry.value')}`}
                          value={draft.value}
                          decimals={line.unit === 'amount' || line.unit === 'count' ? 0 : 2}
                          onChange={(value) => onChange(line.code, { ...draft, value })}
                        />
                      </td>
                      <td>
                        <NumberInput
                          aria-label={`${name}: ${t('finEntry.entry.page')}`}
                          value={draft.page}
                          decimals={0}
                          onChange={(page) => onChange(line.code, { ...draft, page })}
                        />
                      </td>
                      <td>
                        <NumberInput
                          aria-label={`${name}: ${t('finEntry.entry.priorYear')}`}
                          value={draft.prior}
                          decimals={line.unit === 'amount' || line.unit === 'count' ? 0 : 2}
                          onChange={(prior) => onChange(line.code, { ...draft, prior })}
                        />
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        ),
      )}
    </>
  )
}

interface AdjustmentsEditorProps {
  adjustments: DraftAdjustment[]
  lineCodes: TemplateLineCode[]
  currency: string
  editable: boolean
  onChange: (adjustments: DraftAdjustment[]) => void
}

/** The CMarket adjustments ◆: a line entered, the amount added to it, the explanation. */
export function AdjustmentsEditor({
  adjustments,
  lineCodes,
  currency,
  editable,
  onChange,
}: AdjustmentsEditorProps) {
  const { t } = useTranslation()
  const format = useFormat()
  if (!editable && adjustments.length === 0) return null
  const change = (index: number, patch: Partial<DraftAdjustment>) =>
    onChange(
      adjustments.map((adjustment, at) =>
        at === index ? { ...adjustment, ...patch } : adjustment,
      ),
    )
  return (
    <section aria-label={t('finEntry.entry.adjustments')} className="mb-3 font-sans text-data">
      <h4 className="py-1 font-semibold uppercase text-accent-amber">
        {t('finEntry.entry.adjustments')}
      </h4>
      {adjustments.map((adjustment, index) =>
        editable ? (
          <div
            key={index}
            className="mb-1 grid grid-cols-[minmax(8rem,1fr)_8rem_minmax(10rem,2fr)_auto] items-center gap-2"
          >
            <Select
              aria-label={t('finEntry.entry.line')}
              value={adjustment.lineItem}
              onChange={(lineItem) => change(index, { lineItem })}
              options={lineCodes.map((code) => ({
                value: code,
                label: t(`fa.lines.${code}`, { currency }),
              }))}
            />
            <NumberInput
              aria-label={t('finEntry.entry.amount')}
              value={adjustment.amount}
              decimals={0}
              onChange={(amount) => change(index, { amount })}
            />
            <TextInput
              aria-label={t('finEntry.entry.explanation')}
              value={adjustment.explanation}
              maxLength={400}
              onChange={(explanation) => change(index, { explanation })}
            />
            <Button size="sm" onClick={() => onChange(adjustments.filter((_, at) => at !== index))}>
              {t('finEntry.entry.remove')}
            </Button>
          </div>
        ) : (
          <p key={index}>
            ◆ {t(`fa.lines.${adjustment.lineItem}`, { currency })}:{' '}
            {format.signed(adjustment.amount ?? 0, 0)} — {adjustment.explanation}
          </p>
        ),
      )}
      {editable && lineCodes.length > 0 && (
        <Button
          size="sm"
          onClick={() =>
            onChange([...adjustments, { lineItem: lineCodes[0], amount: null, explanation: '' }])
          }
        >
          {t('finEntry.entry.addAdjustment')}
        </Button>
      )}
    </section>
  )
}

/** The three checks and the comparatives flagged, as the server worked them out at the last save. */
export function ChecksList({
  checks,
  currency,
}: {
  checks: StatementCheckResultDto
  currency: string
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const number = (value: number | null) => (value === null ? '—' : format.number(value, 0))
  return (
    <section aria-label={t('finEntry.checks.title')} className="font-sans text-data">
      <h4 className="py-1 font-semibold uppercase text-accent-amber">
        {t('finEntry.checks.title')}
      </h4>
      <ul>
        {checks.checks.map((check) => (
          <li
            key={check.kind}
            className="flex justify-between gap-2 border-b border-border/40 py-1"
          >
            <span>{t(`finEntry.checks.${check.kind}`)}</span>
            <span
              className={clsx(
                check.outcome === 'passed' && 'text-up',
                check.outcome === 'failed' && 'text-down',
                check.outcome === 'notApplicable' && 'text-secondary',
              )}
            >
              {check.outcome === 'failed'
                ? t('finEntry.checks.failed', {
                    left: number(check.left),
                    right: number(check.right),
                  })
                : t(`finEntry.checks.${check.outcome}`)}
            </span>
          </li>
        ))}
      </ul>
      {checks.gaps.length > 0 && (
        <>
          <p className="pt-2 text-warning">{t('finEntry.checks.gaps')}</p>
          <ul>
            {checks.gaps.map((gap) => (
              <li key={gap.lineItem} className="text-warning">
                {t('finEntry.checks.gap', {
                  line: t(`fa.lines.${gap.lineItem}`, { currency }),
                  restated: number(gap.restated),
                  published: number(gap.published),
                  gap: format.percent(gap.gapPct, 1),
                })}
              </li>
            ))}
          </ul>
        </>
      )}
      {!checks.passed && <p className="pt-1 text-down">{t('finEntry.checks.blocked')}</p>}
    </section>
  )
}
