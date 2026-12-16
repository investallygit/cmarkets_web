import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isLate,
  useApproveSvtReport,
  useSendSvtReport,
  useSvtReportFile,
} from '@/entities/svt-compliance'
import type { SvtReportKind, SvtReportStateDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { useNow } from '@/shared/lib/useNow'
import { Button } from '@/shared/ui/form/Button'
import { toast } from '@/shared/ui/toast'

interface SvtReportActionsProps {
  kind: SvtReportKind
  period: string
  state: string
  report: SvtReportStateDto
  /** Buttons before the report's own, such as the import of the off-platform trades. */
  before?: ReactNode
}

/**
 * A report's actions (spec, screen 47: "Approve (two people), Send, Download XLSX"; ROADMAP decision
 * 109): the reader approves the figures as they are, once; two different users approved, one of
 * them sends them to the State's Treasury and the central bank; the Excel file as the figures are.
 * Below, who approved, when it is due or was sent, and the error of a refused action.
 */
export function SvtReportActions({ kind, period, state, report, before }: SvtReportActionsProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const now = useNow(60_000)
  const approve = useApproveSvtReport()
  const send = useSendSvtReport()
  const file = useSvtReportFile()
  const input = { kind, period, state }
  const error = approve.error ?? send.error ?? file.error
  const sent = report.status === 'sent' || report.status === 'resent'
  const when = (iso: string) => `${format.date(iso)} ${format.time(iso)}`
  // A quarter is due within its tenth day: the day before the API's midnight, without a time.
  const due = kind === 'weekly' ? when(report.dueAt) : format.date(Date.parse(report.dueAt) - 1)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        {before}
        <Button
          size="sm"
          variant="success"
          disabled={!report.mayApprove}
          busy={approve.isPending}
          onClick={() =>
            approve.mutate(input, {
              onSuccess: (next) =>
                toast.success(
                  t(
                    next.maySend
                      ? 'svtCompliance.actions.readyToast'
                      : 'svtCompliance.actions.approvedToast',
                  ),
                ),
            })
          }
        >
          {report.mayApprove || sent
            ? t('svtCompliance.actions.approve', {
                count: report.approvals,
                needed: report.approvalsNeeded,
              })
            : t('svtCompliance.actions.approved')}
        </Button>
        <Button
          size="sm"
          disabled={!report.maySend}
          busy={send.isPending}
          onClick={() =>
            send.mutate(input, {
              onSuccess: () =>
                toast.success(
                  t('svtCompliance.actions.sentToast', {
                    recipients: report.recipients.join(', '),
                  }),
                ),
            })
          }
        >
          {t('svtCompliance.actions.send')}
        </Button>
        <Button
          size="sm"
          variant="info"
          busy={file.isPending}
          onClick={() =>
            file.mutate(input, {
              onSuccess: (blob) => saveBlob(blob, `CMarkets_SVT_${state}_${period}.xlsx`),
            })
          }
        >
          {t('svtCompliance.actions.download')}
        </Button>
      </div>
      <p className="flex flex-wrap gap-x-3 font-mono text-caption text-secondary">
        {report.approvedBy.length > 0 && (
          <span>
            {t('svtCompliance.actions.approvedBy', {
              names: report.approvedBy.map((approval) => approval.name).join(', '),
            })}
          </span>
        )}
        {sent && report.sentAt ? (
          <span className="text-up">
            {t('svtCompliance.actions.sentAt', { date: when(report.sentAt) })}
          </span>
        ) : isLate(report, new Date(now)) ? (
          <span className="text-down">{t('svtCompliance.actions.late', { date: due })}</span>
        ) : (
          <span>{t('svtCompliance.actions.due', { date: due })}</span>
        )}
      </p>
      {error && (
        <p role="alert" className="text-data text-down">
          {error.message}
        </p>
      )}
    </div>
  )
}
