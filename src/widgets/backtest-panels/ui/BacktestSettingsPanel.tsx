import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BACKTEST_STRATEGIES,
  backtestIssues,
  earliestFrom,
  importAllocation,
  useBacktests,
  useBacktestUniverse,
  useDeleteBacktest,
  useRunBacktest,
} from '@/entities/backtest'
import { useOptimizer, useOptScenario, useOptScenarios } from '@/entities/optimizer'
import { usePositions } from '@/entities/portfolio'
import type {
  BacktestDto,
  BacktestHoldingInputDto,
  BacktestUniverseDto,
} from '@/shared/api/contracts'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Button } from '@/shared/ui/form/Button'
import { Select } from '@/shared/ui/form/Select'
import { Panel } from '@/shared/ui/Panel'
import { PanelSelect } from '@/shared/ui/PanelSelect'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'
import { formOf, newForm, runOf, type BacktestFormState } from '../model/backtestForm'
import { HoldingsEditor } from './HoldingsEditor'
import { RulesFields } from './RulesFields'

/** The OPT result on screen, not saved: OPT RES opens BT with it. */
export const CURRENT_OPT_RESULT = 'current'

/**
 * BT's test settings (screen 39): the strategy, the universe and target weights (an optimised
 * allocation imported from OPT, or a portfolio's lines from PORT), the rules, and "Run backtest",
 * which queues the run (POST /backtests). The header picks one of the user's backtests to read
 * again, or a new one, and deletes the one shown.
 */
export function BacktestSettingsPanel({
  backtest,
  portfolioId,
  scenarioId,
  onOpen,
}: {
  backtest: BacktestDto | null
  /** PORT's "Backtest": its lines. */
  portfolioId: string | null
  /** OPT RES's "Backtest": a saved scenario's allocation, or the result on screen. */
  scenarioId: string | null
  onOpen: (id: string | null) => void
}) {
  const { t } = useTranslation()
  const universe = useBacktestUniverse()
  const list = useBacktests().data
  const remove = useDeleteBacktest()
  const [deleting, setDeleting] = useState(false)
  const current = list?.items.length ?? 0

  const options = (
    <>
      <PanelSelect
        value={backtest?.id ?? ''}
        aria-label={t('bt.settings.saved')}
        options={[
          { value: '', label: t('bt.settings.new') },
          ...(list?.items ?? []).map((item, index) => ({
            value: item.id,
            label: t('bt.settings.scenario', { number: current - index }),
          })),
        ]}
        onChange={(id) => onOpen(id || null)}
      />
      {backtest && (
        <button
          type="button"
          aria-label={t('bt.settings.delete')}
          onClick={() => setDeleting(true)}
          className="grid place-items-center hover:text-down"
        >
          <Trash2 aria-hidden className="size-3.5" />
        </button>
      )}
    </>
  )

  return (
    <Panel
      title={t('bt.settings.title')}
      code="BT"
      options={options}
      bodyClassName="flex min-h-0 flex-col"
    >
      <QueryView query={universe}>
        {(data) => (
          <Seeded
            key={backtest?.id ?? `new:${portfolioId ?? ''}:${scenarioId ?? ''}`}
            backtest={backtest}
            universe={data}
            portfolioId={portfolioId}
            scenarioId={scenarioId}
            limit={list?.limit ?? null}
            count={current}
            onOpen={onOpen}
          />
        )}
      </QueryView>
      {deleting && backtest && (
        <ConfirmDialog
          open
          onClose={() => setDeleting(false)}
          title={t('bt.settings.deleteTitle')}
          message={t('bt.settings.deleteMessage', { name: backtest.name })}
          confirmLabel={t('bt.settings.delete')}
          tone="danger"
          busy={remove.isPending}
          onConfirm={() =>
            remove.mutate(backtest.id, {
              onSuccess: () => {
                setDeleting(false)
                onOpen(null)
              },
              onError: (error) => toast.error(error.message),
            })
          }
        />
      )}
    </Panel>
  )
}

/** The holdings an import brings, once its source is read; null while it loads. */
function useImported(
  universe: BacktestUniverseDto,
  portfolioId: string | null,
  scenarioId: string | null,
): { holdings: BacktestHoldingInputDto[]; skipped: string[] } | null | undefined {
  const positions = usePositions(portfolioId ?? undefined)
  const saved = useOptScenario(scenarioId && scenarioId !== CURRENT_OPT_RESULT ? scenarioId : null)
  const onScreen = useOptimizer((state) => state.result)
  if (portfolioId)
    return positions.data
      ? importAllocation(
          positions.data.items.map(({ securityId, code, weightPct }) => ({
            securityId,
            code,
            weightPct,
          })),
          universe.items,
        )
      : positions.isError
        ? undefined
        : null
  if (scenarioId) {
    const result = scenarioId === CURRENT_OPT_RESULT ? onScreen : saved.data?.result
    if (result) return importAllocation(result.lines, universe.items)
    return scenarioId === CURRENT_OPT_RESULT || saved.isError ? undefined : null
  }
  return undefined
}

/** The form, once its seed is known: the backtest shown, an import, or the mockup's settings. */
function Seeded({
  backtest,
  universe,
  portfolioId,
  scenarioId,
  ...rest
}: {
  backtest: BacktestDto | null
  universe: BacktestUniverseDto
  portfolioId: string | null
  scenarioId: string | null
  limit: number | null
  count: number
  onOpen: (id: string | null) => void
}) {
  const { t } = useTranslation()
  const imported = useImported(
    universe,
    backtest ? null : portfolioId,
    backtest ? null : scenarioId,
  )
  if (imported === null)
    return (
      <p className="px-3 py-2 font-sans text-data text-secondary">{t('bt.settings.importing')}</p>
    )
  const seed = backtest
    ? formOf(backtest)
    : imported && imported.holdings.length > 0
      ? newForm(universe, imported.holdings)
      : newForm(universe)
  return (
    <SettingsForm seed={seed} universe={universe} skipped={imported?.skipped ?? []} {...rest} />
  )
}

function SettingsForm({
  seed,
  universe,
  skipped,
  limit,
  count,
  onOpen,
}: {
  seed: BacktestFormState
  universe: BacktestUniverseDto
  skipped: string[]
  limit: number | null
  count: number
  onOpen: (id: string | null) => void
}) {
  const { t } = useTranslation()
  const [form, setForm] = useState(seed)
  const run = useRunBacktest()
  const scenarios = useOptScenarios().data ?? []
  const change = (changes: Partial<BacktestFormState>) =>
    setForm((state) => ({ ...state, ...changes }))
  const earliest = earliestFrom(universe.items, [...form.holdings, form.benchmark])
  const issues = backtestIssues(
    {
      holdings: form.holdings,
      from: form.from,
      to: form.to,
      costPct: form.costPct ?? Number.NaN,
      riskFreePct: form.riskFreePct ?? Number.NaN,
      testFrom: form.split ? form.testFrom : null,
    },
    earliest,
    universe.lastTo,
  )
  const full = limit !== null && count >= limit
  // "Import an optimised allocation": a saved scenario's lines replace the holdings once read.
  const [importId, setImportId] = useState<string | null>(null)
  const [left, setLeft] = useState(skipped)
  const picked = useOptScenario(importId)
  if (importId && picked.data) {
    const { holdings, skipped: leftOut } = importAllocation(
      picked.data.result.lines,
      universe.items,
    )
    setImportId(null)
    setLeft(leftOut)
    if (holdings.length > 0) setForm((state) => ({ ...state, holdings }))
  }

  return (
    <div className="flex flex-col gap-3 px-3 py-2">
      <fieldset className="flex flex-col gap-1 font-sans text-data">
        <legend className="mb-1 text-secondary">{t('bt.settings.strategy')}</legend>
        {BACKTEST_STRATEGIES.map((strategy) => (
          <label key={strategy} className="flex min-h-6 cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="bt-strategy"
              value={strategy}
              checked={form.strategy === strategy}
              onChange={() => change({ strategy })}
              className="accent-accent-amber"
            />
            <span className={form.strategy === strategy ? 'text-accent-amber' : 'text-primary'}>
              {t(`bt.strategies.${strategy}`)}
            </span>
          </label>
        ))}
      </fieldset>

      <section aria-labelledby="bt-universe">
        <h3
          id="bt-universe"
          className="font-sans text-title font-semibold tracking-title text-accent-amber uppercase"
        >
          {t('bt.holdings.title')}
        </h3>
        <HoldingsEditor
          holdings={form.holdings}
          universe={universe.items}
          onChange={(holdings) => change({ holdings })}
        />
        {scenarios.length > 0 && (
          <Select
            aria-label={t('bt.holdings.import')}
            value=""
            options={[
              { value: '', label: t('bt.holdings.import'), disabled: true },
              ...scenarios.map((scenario) => ({ value: scenario.id, label: scenario.name })),
            ]}
            onChange={(id) => id && setImportId(id)}
            className="w-full"
          />
        )}
        {left.length > 0 && (
          <p className="pt-1 font-sans text-title text-warning">
            {t('bt.holdings.skipped', { codes: left.join(', ') })}
          </p>
        )}
      </section>

      <section aria-labelledby="bt-rules">
        <h3
          id="bt-rules"
          className="pb-1 font-sans text-title font-semibold tracking-title text-accent-amber uppercase"
        >
          {t('bt.rules.title')}
        </h3>
        <RulesFields
          form={form}
          universe={universe.items}
          lastTo={universe.lastTo}
          onChange={change}
        />
      </section>

      {issues.length > 0 && (
        // The alert around the list: on the list itself, the role would take its items' list away.
        <div role="alert">
          <ul className="font-sans text-data text-down">
            {issues.map((issue) => (
              <li key={issue}>
                {t(`bt.issues.${issue}`, { from: earliest ?? '', to: universe.lastTo })}
              </li>
            ))}
          </ul>
        </div>
      )}
      {full && (
        <p role="alert" className="font-sans text-data text-warning">
          {t('bt.settings.full', { count: limit ?? 0 })}
        </p>
      )}
      <Button
        variant="primary"
        size="lg"
        busy={run.isPending}
        disabled={issues.length > 0 || full}
        onClick={() =>
          run.mutate(runOf(form), {
            onSuccess: (queued) => onOpen(queued.id),
            onError: (error) => toast.error(error.message),
          })
        }
        className="w-full uppercase"
      >
        {t('bt.settings.run')}
      </Button>
    </div>
  )
}
