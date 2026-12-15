import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUpdateRfqLimits } from '@/entities/organization'
import { isApiError } from '@/shared/api'
import type { RfqLimitsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { toast } from '@/shared/ui/toast'
import {
  inputOf,
  type LimitRow,
  limitError,
  ORGANIZATION,
  rowsChanged,
  rowsOf,
} from '../lib/limitsForm'

/**
 * RFQ LIM's limits (eighth version, ROADMAP decision 103): the Middle Office sets the organisation's
 * limits per request and per day, and each trader's, with what today's requests used of them; the
 * whole list saved at once, an empty field no limit.
 */
export function RfqLimitsForm({ limits }: { limits: RfqLimitsDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const save = useUpdateRfqLimits()
  const [rows, setRows] = useState<LimitRow[]>(() => rowsOf(limits))
  const [submitted, setSubmitted] = useState(false)
  const changed = rowsChanged(limits, rows)
  const errors = new Map(rows.map((row) => [row.key, limitError(row)]))
  const server = isApiError(save.error, 400) ? save.error.problem : null

  const setRow = (key: string, change: Partial<LimitRow>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)))
  const reset = () => {
    save.reset()
    setSubmitted(false)
    setRows(rowsOf(limits))
  }
  const named = [
    {
      key: ORGANIZATION,
      name: t('deskRoles.limits.organization'),
      usedToday: limits.organization.usedToday,
    },
    ...limits.traders.map((trader) => ({
      key: trader.traderId,
      name: trader.name,
      usedToday: trader.usedToday,
    })),
  ]

  return (
    <form
      noValidate
      className="flex h-full flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (!changed || [...errors.values()].some(Boolean)) return
        save.mutate(inputOf(rows), {
          onSuccess: (saved) => {
            setSubmitted(false)
            setRows(rowsOf(saved))
            toast.success(t('deskRoles.limits.saved'))
          },
        })
      }}
    >
      <div className="min-h-0 flex-1 overflow-auto p-3">
        <p className="mb-2 font-sans text-data text-secondary">{t('deskRoles.limits.intro')}</p>
        <table className="w-full font-sans text-data">
          <thead className="text-left text-label text-secondary">
            <tr>
              <th className="py-1 pr-2 font-normal">{t('deskRoles.limits.trader')}</th>
              <th className="py-1 pr-2 font-normal">{t('deskRoles.limits.perRequest')}</th>
              <th className="py-1 pr-2 font-normal">{t('deskRoles.limits.perDay')}</th>
              <th className="py-1 text-right font-normal">{t('deskRoles.limits.usedToday')}</th>
            </tr>
          </thead>
          <tbody>
            {named.map(({ key, name, usedToday }) => {
              const row = rows.find((candidate) => candidate.key === key)
              if (!row) return null
              const error = submitted ? errors.get(key) : null
              return (
                <tr key={key} className="border-t align-top">
                  <td className="py-1 pr-2 text-primary">
                    {name}
                    {error && (
                      <p role="alert" className="text-down">
                        {t(`deskRoles.limits.errors.${error}`)}
                      </p>
                    )}
                  </td>
                  <td className="py-1 pr-2">
                    <NumberInput
                      value={row.perRequest}
                      onChange={(perRequest) => setRow(key, { perRequest })}
                      decimals={0}
                      invalid={Boolean(error)}
                      aria-label={`${t('deskRoles.limits.perRequest')} · ${name}`}
                    />
                  </td>
                  <td className="py-1 pr-2">
                    <NumberInput
                      value={row.perDay}
                      onChange={(perDay) => setRow(key, { perDay })}
                      decimals={0}
                      invalid={Boolean(error)}
                      aria-label={`${t('deskRoles.limits.perDay')} · ${name}`}
                    />
                  </td>
                  <td className="py-1 text-right font-mono tabular-nums">
                    {format.number(usedToday, 0)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {limits.traders.length === 0 && (
          <p className="mt-2 font-sans text-data text-secondary">
            {t('deskRoles.limits.noTraders')}
          </p>
        )}
      </div>
      <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-2">
        <span className="mr-auto font-sans text-data text-secondary">
          {limits.updatedAt &&
            t('deskRoles.limits.updated', {
              date: `${format.date(limits.updatedAt)} ${format.time(limits.updatedAt)}`,
              name: limits.updatedBy ?? '',
            })}
        </span>
        {save.error && (
          <span role="alert" className="font-sans text-data text-down">
            {server ? Object.values(server.errors ?? {})[0]?.[0] : save.error.message}
          </span>
        )}
        <Button type="button" disabled={!changed} onClick={reset}>
          {t('deskRoles.limits.cancel')}
        </Button>
        <Button type="submit" variant="primary" disabled={!changed} busy={save.isPending}>
          {t('deskRoles.limits.save')}
        </Button>
      </footer>
    </form>
  )
}
