import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePublishCodeOfConduct, useUpdateSvtState } from '@/entities/svt-compliance'
import { isApiError } from '@/shared/api'
import type { SvtComplianceSettingsDto, SvtStateCriteriaDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Textarea } from '@/shared/ui/form/Textarea'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'
import { Section } from './Section'

const VERSION_MAX = 32
const TEXT_MAX = 20_000

type Criteria = Omit<SvtStateCriteriaDto, 'state' | 'updatedAt'>

const CRITERIA = ['attendancePct', 'awardSharePct', 'resalePct', 'secondarySharePct'] as const

/**
 * ADMCFG, the SVTs' compliance (spec, screen 47: "Thresholds are Admin settings, per State"; ROADMAP
 * step 97, decision 109): each CEMAC State's minimums, the incidents that suspend and the addresses
 * its SVTs' reports go to, saved a State at a time; the SVT Association's code of conduct, a new
 * version of which each SVT accepts again. Each change in the audit log.
 */
export function SvtComplianceSettingsForm({ settings }: { settings: SvtComplianceSettingsDto }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col">
      <Section title={t('svtCompliance.admin.criteria')}>
        <p className="text-caption text-secondary">{t('svtCompliance.admin.criteriaIntro')}</p>
        <div className="flex flex-col gap-3">
          {settings.states.map((state) => (
            <StateRow key={`${state.state}-${state.updatedAt ?? ''}`} criteria={state} />
          ))}
        </div>
      </Section>
      <CodeSection settings={settings} key={settings.code?.id ?? 'none'} />
    </div>
  )
}

function StateRow({ criteria }: { criteria: SvtStateCriteriaDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const save = useUpdateSvtState()
  const initial: Criteria = {
    attendancePct: criteria.attendancePct,
    awardSharePct: criteria.awardSharePct,
    resalePct: criteria.resalePct,
    secondarySharePct: criteria.secondarySharePct,
    suspensionIncidents: criteria.suspensionIncidents,
    treasuryEmail: criteria.treasuryEmail,
    centralBankEmail: criteria.centralBankEmail,
  }
  const [values, setValues] = useState(initial)
  const errors = isApiError(save.error, 400) ? (save.error.problem.errors ?? {}) : {}
  const changed = JSON.stringify(values) !== JSON.stringify(initial)
  const set = (change: Partial<Criteria>) => setValues((current) => ({ ...current, ...change }))
  const name = format.country(criteria.state)
  return (
    <form
      noValidate
      aria-label={name}
      className="grid grid-cols-2 gap-2 border-t border-border pt-2 sm:grid-cols-4 xl:grid-cols-8"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate(
          {
            state: criteria.state,
            input: {
              ...values,
              treasuryEmail: values.treasuryEmail?.trim() || null,
              centralBankEmail: values.centralBankEmail?.trim() || null,
            },
          },
          { onSuccess: () => toast.success(t('svtCompliance.admin.savedToast', { state: name })) },
        )
      }}
    >
      <p className="col-span-full font-mono text-data text-primary">
        {name} <span className="text-secondary">{criteria.state}</span>
      </p>
      {CRITERIA.map((key) => (
        <Field key={key} label={t(`svtCompliance.admin.${key}`)} error={errors[key]?.[0]}>
          <NumberInput
            value={values[key]}
            onChange={(value) => set({ [key]: value ?? 0 })}
            decimals={2}
            suffix="%"
          />
        </Field>
      ))}
      <Field
        label={t('svtCompliance.admin.suspensionIncidents')}
        error={errors.suspensionIncidents?.[0]}
      >
        <NumberInput
          value={values.suspensionIncidents}
          onChange={(value) => set({ suspensionIncidents: value ?? 0 })}
          decimals={0}
        />
      </Field>
      <Field
        label={t('svtCompliance.admin.treasuryEmail')}
        error={errors.treasuryEmail?.[0]}
        className="sm:col-span-2"
      >
        <TextInput
          type="email"
          value={values.treasuryEmail ?? ''}
          onChange={(treasuryEmail) => set({ treasuryEmail })}
        />
      </Field>
      <Field
        label={t('svtCompliance.admin.centralBankEmail')}
        error={errors.centralBankEmail?.[0]}
        className="sm:col-span-2"
      >
        <TextInput
          type="email"
          value={values.centralBankEmail ?? ''}
          onChange={(centralBankEmail) => set({ centralBankEmail })}
        />
      </Field>
      <div className="col-span-full flex justify-end">
        <Button type="submit" size="sm" variant="primary" disabled={!changed} busy={save.isPending}>
          {t('svtCompliance.admin.save', { state: criteria.state })}
        </Button>
      </div>
    </form>
  )
}

function CodeSection({ settings }: { settings: SvtComplianceSettingsDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const publish = usePublishCodeOfConduct()
  const [version, setVersion] = useState('')
  const [text, setText] = useState(settings.code?.text ?? '')
  const errors = isApiError(publish.error, 400) ? (publish.error.problem.errors ?? {}) : {}
  return (
    <Section title={t('svtCompliance.admin.code')}>
      <p className="text-data text-secondary">
        {settings.code
          ? t('svtCompliance.admin.codeCurrent', {
              version: settings.code.version,
              date: format.date(settings.code.publishedAt),
              accepted: settings.accepted,
              svts: settings.svts,
            })
          : t('svtCompliance.code.none')}
      </p>
      <form
        noValidate
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          publish.mutate(
            { version: version.trim(), text: text.trim() },
            {
              onSuccess: () => {
                setVersion('')
                toast.success(t('svtCompliance.admin.publishedToast'))
              },
            },
          )
        }}
      >
        <Field label={t('svtCompliance.admin.version')} error={errors.version?.[0]}>
          <TextInput value={version} onChange={setVersion} maxLength={VERSION_MAX} />
        </Field>
        <Field label={t('svtCompliance.admin.text')} error={errors.text?.[0]}>
          <Textarea value={text} onChange={setText} maxLength={TEXT_MAX} rows={6} />
        </Field>
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            variant="primary"
            disabled={version.trim() === '' || text.trim() === ''}
            busy={publish.isPending}
          >
            {t('svtCompliance.admin.publish')}
          </Button>
        </div>
      </form>
    </Section>
  )
}
