import { useTranslation } from 'react-i18next'
import {
  confirmationTone,
  crctTone,
  partiesOf,
  stageTone,
  useInstructionFile,
  usePostTradeAgreement,
} from '@/entities/post-trade'
import { formatQuote, useDescribeEndClient } from '@/entities/rfq'
import { BackOfficeActions } from '@/features/confirm-post-trade'
import { SettlementButton } from '@/features/key-settlement-status'
import type { CrctPartyDto, PostTradeDetailsDto, PostTradePartyDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelEmpty } from '@/shared/ui/StatusViews'

/**
 * Screen 46's "CRCT matching instruction" (spec: "Fields of article 17-2 of the CRCT General Rules
 * ...; status of the four confirmations; Confirm (back office) and Reject with reason buttons;
 * instruction as PDF and XLSX") with the CRCT's status keyed in. Before both back offices confirm,
 * the fields read as the instruction will; each party reads its own end client only.
 */
export function PostTradeDetailPanel({ id }: { id: string | null }) {
  const { t } = useTranslation()
  const details = usePostTradeAgreement(id)
  return (
    <Panel title={t('panels.rfqPostTradeInstruction')} code="RFQ PTM">
      {id === null ? (
        <PanelEmpty message={t('rfqPostTrade.detail.pick')} />
      ) : (
        <QueryView query={details}>{(data) => <Details details={data} />}</QueryView>
      )}
    </Panel>
  )
}

function Details({ details }: { details: PostTradeDetailsDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const { agreement, settlement, instruction } = details
  const { own, other } = partiesOf(details)
  const file = useInstructionFile()
  const download = (kind: 'pdf' | 'xlsx') =>
    file.mutate(
      { id: agreement.id, format: kind },
      {
        onSuccess: (blob) =>
          saveBlob(blob, `${agreement.number}-instruction-v${instruction?.version ?? 1}.${kind}`),
      },
    )
  return (
    <div className="flex h-full flex-col gap-3 overflow-auto p-2 font-sans text-data">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-mono text-primary">{agreement.number}</span>
          <span className={stageTone(agreement.stage)}>
            {t(`rfqPostTrade.stages.${agreement.stage}`)}
          </span>
          {agreement.status === 'concluded' && agreement.instructionVersion === null && (
            <span className={agreement.overdue ? 'text-down' : 'text-secondary'}>
              {t('rfqPostTrade.detail.deadline', { time: format.time(agreement.deadline) })}
              {agreement.overdue && ` (${t('rfqPostTrade.detail.overdue')})`}
            </span>
          )}
        </div>
        <BackOfficeActions details={details} />
      </div>
      {agreement.nonResident && (
        <p className="border-l-2 border-warning pl-2 text-warning">
          {t('rfqPostTrade.nonResident.check')}
        </p>
      )}

      <section aria-label={t('rfqPostTrade.detail.confirmations')} className="flex flex-col gap-1">
        <h3 className="text-title text-secondary uppercase">
          {t('rfqPostTrade.detail.confirmations')}
        </h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <PartyCard party={own} mine />
          <PartyCard party={other} />
        </div>
      </section>

      <section aria-label={t('rfqPostTrade.settlement.title')} className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title text-secondary uppercase">
            {t('rfqPostTrade.settlement.title')}
          </h3>
          <SettlementButton details={details} />
        </div>
        {settlement === null ? (
          <p className="text-secondary">{t('rfqPostTrade.instruction.pending')}</p>
        ) : (
          <p>
            {settlement.status === null ? (
              <span className="text-accent-amber">{t('rfqPostTrade.settlement.none')}</span>
            ) : (
              <span className={crctTone(settlement.status)}>
                {t('rfqPostTrade.settlement.last', {
                  status: t(`rfqPostTrade.crct.${settlement.status}`),
                  time: settlement.at
                    ? `${format.date(settlement.at)} ${format.time(settlement.at)}`
                    : '',
                  user: settlement.by ?? '',
                })}
              </span>
            )}
            {settlement.note && <span className="text-secondary"> — {settlement.note}</span>}
            {settlement.failedParty && (
              <span className="block text-down">
                {t('rfqPostTrade.settlement.failedBy', {
                  party: t(`rfqPostTrade.settlement.${settlement.failedParty}`),
                })}
              </span>
            )}
          </p>
        )}
      </section>

      <section aria-label={t('rfqPostTrade.detail.fields')} className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-title text-secondary uppercase">{t('rfqPostTrade.detail.fields')}</h3>
          {instruction && (
            <div className="flex gap-2">
              <Button size="sm" variant="info" onClick={() => download('pdf')}>
                {t('rfqPostTrade.instruction.pdf')}
              </Button>
              <Button size="sm" variant="info" onClick={() => download('xlsx')}>
                {t('rfqPostTrade.instruction.xlsx')}
              </Button>
            </div>
          )}
        </div>
        {instruction ? (
          <p className="text-secondary">
            {t('rfqPostTrade.instruction.issued', {
              version: instruction.version,
              time: `${format.date(instruction.issuedAt)} ${format.time(instruction.issuedAt)}`,
              user: instruction.issuedBy,
            })}
            <span className="block font-mono text-caption break-all">
              {t('rfqPostTrade.instruction.fingerprint', { hash: instruction.sha256 })}
            </span>
          </p>
        ) : (
          <p className="text-secondary">{t('rfqPostTrade.detail.preview')}</p>
        )}
        <Fields details={details} />
      </section>
    </div>
  )
}

/** A party's front confirmation, by dealing, and its back office's, with its decisions. */
function PartyCard({ party, mine = false }: { party: PostTradePartyDto; mine?: boolean }) {
  const { t } = useTranslation()
  const format = useFormat()
  const time = (at: string) => `${format.date(at)} ${format.time(at)}`
  return (
    <div
      className={`flex flex-col gap-0.5 border px-2 py-1.5 ${mine ? 'border-accent-amber/60' : ''}`}
    >
      <p className="text-primary">
        {t(`rfqPostTrade.fields.${party.party}`)} · {party.organization}
      </p>
      <p className="text-up">
        {t('rfqPostTrade.detail.front', { time: time(party.frontConfirmedAt) })}
      </p>
      <p>
        {t('rfqPostTrade.detail.backOffice')}:{' '}
        <span className={confirmationTone(party.backOffice)}>
          {t(`rfqPostTrade.confirmation.${party.backOffice}`)}
        </span>
        {party.required > 1 && (
          <span className="text-secondary">
            {' '}
            (
            {t('rfqPostTrade.confirmation.signatures', {
              count: party.signatures,
              required: party.required,
            })}
            )
          </span>
        )}
      </p>
      {party.decisions.map((decision) => (
        <p key={`${decision.user}-${decision.at}`} className="text-caption text-secondary">
          {t(`rfqPostTrade.detail.decision.${decision.decision}`, {
            user: decision.user,
            time: time(decision.at),
            reason: decision.reason ?? '',
          })}
        </p>
      ))}
    </div>
  )
}

/** The fields of article 17-2, as the instruction writes them. */
function Fields({ details }: { details: PostTradeDetailsDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const describe = useDescribeEndClient()
  const fields = details.fields
  const amount = (value: number) => `${format.number(value, 0)} XAF`
  const party = (side: CrctPartyDto) =>
    [side.organization, side.trader && `(${side.trader})`].filter(Boolean).join(' ')
  const rows: (readonly [string, string])[] = [
    [t('rfqPostTrade.fields.transactionType'), t('rfqPostTrade.fields.outright')],
    [
      t('rfqPostTrade.fields.security'),
      `${fields.security} · ${fields.instrument} · ${format.isoDate(fields.maturityDate)}`,
    ],
    [t('rfqPostTrade.fields.ciu'), fields.ciu ?? '—'],
    [t('rfqPostTrade.fields.isin'), fields.isin ?? '—'],
    [t('rfqPostTrade.fields.nominal'), amount(fields.nominalValue)],
    [t('rfqPostTrade.fields.numberOfSecurities'), format.number(fields.numberOfSecurities, 0)],
    [t('rfqPostTrade.fields.face'), amount(fields.faceAmount)],
    [t('rfqPostTrade.fields.cleanPrice'), formatQuote(fields.cleanPrice, locale)],
    [t('rfqPostTrade.fields.accrued'), formatQuote(fields.accruedInterest, locale)],
    [t('rfqPostTrade.fields.dirtyPrice'), formatQuote(fields.dirtyPrice, locale)],
    [t('rfqPostTrade.fields.rate'), `${formatQuote(fields.ratePct, locale)} %`],
    [t('rfqPostTrade.fields.amount'), `${format.number(fields.amount, 2)} XAF`],
    [t('rfqPostTrade.fields.tradeDate'), format.isoDate(fields.tradeDate)],
    [t('rfqPostTrade.fields.settlementDate'), format.isoDate(fields.settlementDate)],
    ...(['buyer', 'seller'] as const).flatMap((side) => {
      const value = fields[side]
      const label = t(`rfqPostTrade.fields.${side}`)
      return [
        [label, party(value)],
        [`${label} · ${t('rfqPostTrade.fields.crctMember')}`, value.crctMember || '—'],
        [
          `${label} · ${t('rfqPostTrade.fields.endClient')}`,
          value.endClient ? describe(value.endClient) : '—',
        ],
        [`${label} · ${t('rfqPostTrade.fields.signatories')}`, value.signatories.join(', ') || '—'],
      ] as const
    }),
  ]
  return (
    <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 gap-y-0.5">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-secondary">{label}</dt>
          <dd className="text-primary tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
