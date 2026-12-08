import { FileDown } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuditReports, useStatementEntryActions } from '@/entities/fundamentals'
import { useSecurities } from '@/entities/security'
import type { AuditOpinion } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { Button } from '@/shared/ui/form/Button'
import { DateInput } from '@/shared/ui/form/DateInput'
import { Field } from '@/shared/ui/form/Field'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { Select } from '@/shared/ui/form/Select'
import { TextInput } from '@/shared/ui/form/TextInput'
import { Panel } from '@/shared/ui/Panel'
import { FISCAL_YEARS } from '../lib/entryDraft'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

const OPINIONS: readonly AuditOpinion[] = ['unqualified', 'qualified', 'adverse', 'disclaimer']

/**
 * AUDITED_REPORT (screen 36, entry step 1): the audited annual report as a PDF with the issuer, the
 * fiscal year, the publication date, the statutory auditor and the opinion; the reports uploaded,
 * each PDF a click away. API /data/financials/reports.
 */
export function AuditReportsPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const equities = useSecurities({ type: 'equity' })
  const reports = useAuditReports(null)
  const { uploadReport, reportFile } = useStatementEntryActions()
  const [securityId, setSecurityId] = useState('')
  const [fiscalYear, setFiscalYear] = useState<number | null>(new Date().getFullYear() - 1)
  const [publishedOn, setPublishedOn] = useState<string | null>(null)
  const [auditor, setAuditor] = useState('')
  const [opinion, setOpinion] = useState<AuditOpinion>('unqualified')
  const [file, setFile] = useState<File | null>(null)
  const ready = securityId && fiscalYear && publishedOn && auditor.trim() && file

  const upload = () => {
    if (!ready) return
    uploadReport.mutate(
      { securityId, fiscalYear, publishedOn, auditor: auditor.trim(), opinion, file },
      {
        onSuccess: (report) => {
          toast.success(
            t('finEntry.report.done', { code: report.securityCode, year: report.fiscalYear }),
          )
          setFile(null)
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Panel title={t('finEntry.report.title')} code="IMP" bodyClassName="min-h-0 overflow-auto">
      <form
        className="grid grid-cols-2 gap-2 border-b p-3"
        onSubmit={(event) => {
          event.preventDefault()
          upload()
        }}
      >
        <Field label={t('finEntry.report.security')}>
          <Select
            value={securityId}
            onChange={setSecurityId}
            options={[
              { value: '', label: '—' },
              ...(equities.data ?? []).map((equity) => ({
                value: equity.id,
                label: `${equity.code} · ${equity.name}`,
              })),
            ]}
          />
        </Field>
        <Field label={t('finEntry.report.fiscalYear')}>
          <Select
            value={String(fiscalYear ?? '')}
            onChange={(value) => setFiscalYear(Number(value))}
            options={FISCAL_YEARS.map((year) => ({ value: String(year), label: String(year) }))}
          />
        </Field>
        <Field label={t('finEntry.report.publishedOn')}>
          <DateInput value={publishedOn} onChange={setPublishedOn} />
        </Field>
        <Field label={t('finEntry.report.opinion')}>
          <Select
            value={opinion}
            onChange={setOpinion}
            options={OPINIONS.map((value) => ({ value, label: t(`fa.opinions.${value}`) }))}
          />
        </Field>
        <Field label={t('finEntry.report.auditor')} className="col-span-2">
          <TextInput value={auditor} onChange={setAuditor} maxLength={200} />
        </Field>
        <Field label={t('finEntry.report.file')} className="col-span-2">
          <FileDrop
            file={file}
            onChange={setFile}
            accept="application/pdf,.pdf"
            maxSize={30 * 1024 * 1024}
          />
        </Field>
        <div className="col-span-2">
          <Button type="submit" variant="primary" disabled={!ready} busy={uploadReport.isPending}>
            {t('finEntry.report.submit')}
          </Button>
        </div>
      </form>
      <h3 className="px-3 pt-2 font-sans text-title font-semibold uppercase text-secondary">
        {t('finEntry.report.list')}
      </h3>
      <div className="px-3 pb-2">
        <QueryView
          query={reports}
          isEmpty={(data) => data.length === 0}
          emptyMessage={t('finEntry.report.none')}
        >
          {(data) => (
            <ul className="font-sans text-data">
              {data.map((report) => (
                <li
                  key={report.id}
                  className="flex items-center justify-between gap-2 border-b border-border/40 py-1"
                >
                  <span className="min-w-0 truncate">
                    <span className="font-mono text-accent-amber">{report.securityCode}</span>{' '}
                    {report.fiscalYear} · {report.auditor} · {t(`fa.opinions.${report.opinion}`)} ·{' '}
                    {format.isoDate(report.publishedOn)}
                  </span>
                  <button
                    type="button"
                    aria-label={t('finEntry.report.open', {
                      code: report.securityCode,
                      year: report.fiscalYear,
                    })}
                    className="shrink-0 p-1 text-info hover:text-primary"
                    onClick={() =>
                      reportFile.mutate(
                        { id: report.id, securityId: report.securityId },
                        {
                          onSuccess: (blob) => saveBlob(blob, report.fileName),
                          onError: (error) => toast.error(error.message),
                        },
                      )
                    }
                  >
                    <FileDown aria-hidden className="size-4" />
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
