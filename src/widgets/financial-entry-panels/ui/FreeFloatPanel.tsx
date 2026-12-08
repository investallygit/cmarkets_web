import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFreeFloats, useSaveFreeFloat } from '@/entities/fundamentals'
import type { FreeFloatDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

/**
 * The shares' free float (screen 38's turnover; ROADMAP decision 74): the securities master does
 * not give it, so the Data admin enters it here, a BVMAC share's in percent of its capital, as the
 * issuer publishes it; emptied, it is cleared (LIQ then shows "—"). AUDT keeps each change. API
 * /data/financials/free-float.
 */
export function FreeFloatPanel() {
  const { t } = useTranslation()
  const shares = useFreeFloats()
  return (
    <Panel title={t('finEntry.freeFloat.title')} code="LIQ">
      <p className="px-3 pt-2 font-sans text-data text-secondary">
        {t('finEntry.freeFloat.intro')}
      </p>
      <QueryView
        query={shares}
        isEmpty={(data) => data.length === 0}
        emptyMessage={t('finEntry.freeFloat.none')}
      >
        {(data) => (
          <table className="mt-1 w-full font-mono text-data">
            <thead>
              <tr className="text-title text-secondary">
                <th scope="col" className="px-3 py-1 text-left font-sans font-normal">
                  {t('finEntry.freeFloat.code')}
                </th>
                <th scope="col" className="px-3 py-1 text-right font-sans font-normal">
                  {t('finEntry.freeFloat.shares')}
                </th>
                <th scope="col" className="px-3 py-1 text-right font-sans font-normal">
                  {t('finEntry.freeFloat.pct')}
                </th>
                <th scope="col" className="px-3 py-1">
                  <span className="sr-only">{t('finEntry.freeFloat.save')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((share) => (
                <FreeFloatRow key={share.securityId} share={share} />
              ))}
            </tbody>
          </table>
        )}
      </QueryView>
    </Panel>
  )
}

function FreeFloatRow({ share }: { share: FreeFloatDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const save = useSaveFreeFloat()
  const [value, setValue] = useState<number | null>(share.freeFloatPct)
  const invalid = value !== null && (value < 0 || value > 100)
  const changed = value !== share.freeFloatPct

  const submit = () =>
    save.mutate(
      { securityId: share.securityId, freeFloatPct: value },
      {
        onSuccess: (row) =>
          toast.success(
            t(
              row.freeFloatPct === null ? 'finEntry.freeFloat.cleared' : 'finEntry.freeFloat.saved',
              {
                code: row.code,
              },
            ),
          ),
        onError: (error) => toast.error(error.message),
      },
    )

  return (
    <tr className="border-t border-border/40">
      <th
        scope="row"
        title={share.name}
        className="px-3 py-1 text-left font-normal text-accent-amber"
      >
        {share.code}
      </th>
      <td className="px-3 py-1 text-right">
        {share.sharesOutstanding === null ? '—' : format.number(share.sharesOutstanding, 0)}
      </td>
      <td className="px-3 py-1 text-right">
        <NumberInput
          value={value}
          onChange={setValue}
          decimals={1}
          suffix="%"
          invalid={invalid}
          aria-label={t('finEntry.freeFloat.pct') + ' ' + share.code}
          title={invalid ? t('finEntry.freeFloat.invalid') : undefined}
          className="ml-auto w-28"
        />
      </td>
      <td className="px-3 py-1 text-right">
        <Button
          size="sm"
          disabled={!changed || invalid || save.isPending}
          aria-label={t('finEntry.freeFloat.saveLabel', { code: share.code })}
          onClick={submit}
        >
          {t('finEntry.freeFloat.save')}
        </Button>
      </td>
    </tr>
  )
}
