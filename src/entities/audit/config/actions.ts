import { AUDIT_ACTIONS, type AuditAction } from '@/shared/api/contracts'
import type { TranslationKey } from '@/shared/i18n'

/** The actions of the filter, by area. */
export const AUDIT_ACTION_GROUPS: readonly {
  label: TranslationKey
  actions: readonly AuditAction[]
}[] = [
  {
    label: 'audit.groups.accounts',
    actions: [
      'user-create',
      'user-type',
      'user-suspend',
      'user-reactivate',
      'user-reset-mfa',
      'organization-aml-check',
    ],
  },
  { label: 'audit.groups.statuses', actions: ['status-approve', 'status-reject'] },
  {
    label: 'audit.groups.moderation',
    actions: [
      'publication-approve',
      'publication-keep',
      'publication-takedown',
      'report-dismiss',
      'conversation-read',
    ],
  },
  {
    label: 'audit.groups.settings',
    actions: [
      'settings-update',
      'permissions-update',
      'specialty-add',
      'specialty-rename',
      'specialty-remove',
      'payout-paid',
    ],
  },
  {
    label: 'audit.groups.data',
    actions: [
      'import-publish',
      'import-rollback',
      'import-discard',
      'audit-report-upload',
      'statements-publish',
      'statements-return',
      'bank-prudential-save',
      'free-float-save',
      'price-correct',
      'security-describe',
      'commodity-describe',
      'public-offer-save',
      'public-offer-delete',
      'calendar-event-save',
      'calendar-event-delete',
      'payment-incident-save',
      'payment-incident-delete',
    ],
  },
  {
    label: 'audit.groups.content',
    actions: ['news-publish', 'news-edit', 'document-publish', 'document-edit'],
  },
  {
    label: 'audit.groups.payments',
    actions: [
      'news-statement-status',
      'news-statement-request',
      'news-statement-recalculate',
      'news-dispute-resolve',
      'news-anomaly-decide',
      'news-payment-terms',
      'news-payment-settings-update',
    ],
  },
  {
    label: 'audit.groups.mobileMoney',
    actions: [
      'mobile-money-confirm',
      'mobile-money-reject',
      'mobile-money-rule-save',
      'mobile-money-numbers',
      'payment-device-create',
      'payment-device-revoke',
      'payment-bank-save',
      'bank-transfer-confirm',
    ],
  },
  /** Section 17: CMarket's staff reading an organisation's data, named and logged (step 99). */
  { label: 'audit.groups.staffReads', actions: ['agreement-read', 'svt-report-read'] },
  /** ADMCFG's backups of the data and their restores (step 109). */
  {
    label: 'audit.groups.backups',
    actions: [
      'backup-create',
      'backup-download',
      'backup-upload',
      'backup-delete',
      'backup-restore',
    ],
  },
]

export const isAuditAction = (value: unknown): value is AuditAction =>
  AUDIT_ACTIONS.some((action) => action === value)
