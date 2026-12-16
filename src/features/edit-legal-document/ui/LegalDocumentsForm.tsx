import { ExternalLink } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSaveLegalDocument } from '@/entities/legal-document'
import { isApiError } from '@/shared/api'
import {
  LEGAL_DOCUMENT_KINDS,
  LEGAL_HTML_MAX,
  type AdminLegalDocumentDto,
  type LegalDocumentKind,
} from '@/shared/api/contracts'
import { LANGUAGE_NAMES, LANGUAGES, useFormat, useLocale, type Language } from '@/shared/i18n'
import { routes } from '@/shared/routes/paths'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { LeaveGuard } from '@/shared/ui/LeaveGuard'
import { toast } from '@/shared/ui/toast'
import { draftsOf, formatHtml, isChanged, unsupportedElements } from '../lib/html'
import { toVisualHtml } from './legalExtensions'
import { SourceEditor } from './SourceEditor'
import { VisualEditor } from './VisualEditor'

type Mode = 'visual' | 'html'

/**
 * ADMCFG, the terms of use and the privacy policy (ROADMAP step 100, decision 115): each written
 * in French and in English, in the visual editor or as HTML beside its preview. A document is
 * saved with both its languages; the other document's changes stay until saved or cancelled, and
 * leaving the screen with any asks first. The API cleans the HTML: the form then shows it as kept.
 */
export function LegalDocumentsForm({ documents }: { documents: AdminLegalDocumentDto[] }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const save = useSaveLegalDocument()
  const hintId = useId()
  const [kind, setKind] = useState<LegalDocumentKind>('terms')
  const [language, setLanguage] = useState<Language>(locale)
  const [mode, setMode] = useState<Mode>('visual')
  const [drafts, setDrafts] = useState(() => draftsOf(documents))
  // Starts the visual editor again from the draft: another text, a save, a cancel.
  const [revision, setRevision] = useState(0)
  const [dropping, setDropping] = useState<string[] | null>(null)

  const saved = documents.find((document) => document.kind === kind)
  const value = drafts[kind][language]
  const unsupported = useMemo(() => unsupportedElements(value), [value])
  // A text the visual editor would cut opens as HTML, until the Admin agrees to cut it.
  const shownMode: Mode = mode === 'visual' && unsupported.length > 0 ? 'html' : mode
  const dirty = LEGAL_DOCUMENT_KINDS.some((each) => isChanged(drafts, documents, each))
  const changed = isChanged(drafts, documents, kind)
  const tooLong = LANGUAGES.find((code) => drafts[kind][code].trim().length > LEGAL_HTML_MAX)
  const errors = isApiError(save.error, 400) ? (save.error.problem.errors ?? {}) : {}
  const documentName = t(`legal.${kind}`)

  const setValue = (html: string) =>
    setDrafts((current) => ({ ...current, [kind]: { ...current[kind], [language]: html } }))

  /** Shows a text in a mode; the HTML view writes it a block a line. */
  const show = (next: { kind?: LegalDocumentKind; language?: Language; mode?: Mode }) => {
    const nextKind = next.kind ?? kind
    const nextLanguage = next.language ?? language
    const nextMode = next.mode ?? mode
    if (nextMode === 'html')
      setDrafts((current) => ({
        ...current,
        [nextKind]: {
          ...current[nextKind],
          [nextLanguage]: formatHtml(current[nextKind][nextLanguage]),
        },
      }))
    setKind(nextKind)
    setLanguage(nextLanguage)
    setMode(nextMode)
    setRevision((count) => count + 1)
    save.reset()
  }

  const chooseMode = (next: Mode) => {
    if (next === 'visual' && unsupported.length > 0) setDropping(unsupported)
    else show({ mode: next })
  }

  const reset = () => {
    if (!saved) return
    setDrafts((current) => ({
      ...current,
      [kind]: {
        fr: shownMode === 'html' ? formatHtml(saved.fr) : saved.fr,
        en: shownMode === 'html' ? formatHtml(saved.en) : saved.en,
      },
    }))
    setRevision((count) => count + 1)
    save.reset()
  }

  const marker = (each: LegalDocumentKind, code?: Language) =>
    isChanged(drafts, documents, each, code)
      ? ` · ${t('legal.admin.changed')}`
      : code && !drafts[each][code].trim()
        ? ` · ${t('legal.admin.empty')}`
        : ''

  return (
    <form
      noValidate
      aria-label={t('panels.legalDocuments')}
      className="flex h-full flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (!changed || tooLong) return
        save.mutate(
          { kind, input: { fr: drafts[kind].fr.trim(), en: drafts[kind].en.trim() } },
          {
            onSuccess: (document) => {
              // What the API kept, cleaned: the form starts again from it.
              const shown = (html: string) => (shownMode === 'html' ? formatHtml(html) : html)
              setDrafts((current) => ({
                ...current,
                [document.kind]: { fr: shown(document.fr), en: shown(document.en) },
              }))
              setRevision((count) => count + 1)
              toast.success(t('legal.admin.saved', { document: documentName }))
            },
          },
        )
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3">
        <p className="font-sans text-data text-secondary">
          {t('legal.admin.intro', { terms: routes.terms, privacy: routes.privacy })}
        </p>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <Field group label={t('legal.admin.document')}>
            <SegmentedControl
              value={kind}
              options={LEGAL_DOCUMENT_KINDS.map((each) => ({
                value: each,
                label: `${t(`legal.${each}`)}${marker(each)}`,
              }))}
              onChange={(next) => show({ kind: next })}
            />
          </Field>
          <Field group label={t('legal.admin.language')}>
            <SegmentedControl
              value={language}
              options={LANGUAGES.map((code) => ({
                value: code,
                label: `${LANGUAGE_NAMES[code]}${marker(kind, code)}`,
              }))}
              onChange={(next) => show({ language: next })}
            />
          </Field>
          <Field group label={t('legal.admin.mode')}>
            <SegmentedControl
              value={shownMode}
              options={[
                { value: 'visual' as const, label: t('legal.admin.visual') },
                { value: 'html' as const, label: t('legal.admin.html') },
              ]}
              onChange={chooseMode}
            />
          </Field>
          <a
            href={routes[kind]}
            target="_blank"
            rel="noopener"
            className="ml-auto flex h-7 items-center gap-1 font-sans text-data text-info underline-offset-2 hover:underline"
          >
            {t('legal.admin.open')}
            <ExternalLink aria-hidden className="size-3.5" />
            <span className="sr-only"> {t('legal.newTab')}</span>
          </a>
        </div>
        {shownMode === 'visual' ? (
          <VisualEditor
            key={`${kind}-${language}-${revision}`}
            value={value}
            onChange={setValue}
            label={t('legal.admin.editor', {
              document: documentName,
              language: LANGUAGE_NAMES[language],
            })}
            placeholder={t('legal.admin.placeholder')}
          />
        ) : (
          <>
            <p id={hintId} className="font-sans text-data text-secondary">
              {t('legal.admin.htmlHint')}
            </p>
            <SourceEditor
              value={value}
              onChange={setValue}
              label={t('legal.admin.source', {
                document: documentName,
                language: LANGUAGE_NAMES[language],
              })}
              lang={language}
              describedBy={hintId}
            />
          </>
        )}
        {(tooLong || errors.fr || errors.en) && (
          <p role="alert" className="font-sans text-data text-down">
            {tooLong
              ? t('legal.admin.tooLong', {
                  language: LANGUAGE_NAMES[tooLong],
                  max: format.number(LEGAL_HTML_MAX, 0),
                  count: format.number(drafts[kind][tooLong].trim().length, 0),
                })
              : (errors.fr ?? errors.en)?.[0]}
          </p>
        )}
      </div>

      <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-2">
        <span className="mr-auto font-sans text-data text-secondary">
          {saved?.updatedAt
            ? t('legal.admin.updated', {
                date: `${format.date(saved.updatedAt)} ${format.time(saved.updatedAt)}`,
                name: saved.updatedBy ?? '',
              })
            : t('legal.admin.never')}
        </span>
        {save.error && !isApiError(save.error, 400) && (
          <span role="alert" className="font-sans text-data text-down">
            {save.error.message}
          </span>
        )}
        <Button type="button" disabled={!changed} onClick={reset}>
          {t('legal.admin.cancel')}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!changed || Boolean(tooLong)}
          busy={save.isPending}
        >
          {t('legal.admin.save')}
        </Button>
      </footer>
      <LeaveGuard dirty={dirty} />
      <ConfirmDialog
        open={dropping !== null}
        onClose={() => setDropping(null)}
        title={t('legal.admin.unsupported.title')}
        message={t('legal.admin.unsupported.message', { tags: (dropping ?? []).join(', ') })}
        confirmLabel={t('legal.admin.unsupported.confirm')}
        tone="danger"
        onConfirm={() => {
          setValue(toVisualHtml(value))
          setDropping(null)
          setMode('visual')
          setRevision((count) => count + 1)
        }}
      />
    </form>
  )
}
