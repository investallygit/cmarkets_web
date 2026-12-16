import { useEditorState, type Editor } from '@tiptap/react'
import { Minus, Redo2, Undo2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ToolButton } from '@/shared/ui/rich-text/ToolButton'

/** B, I, U, H2, H3, lists, quote, table, link, rule, undo and redo; the table's own while in one. */
export function LegalToolbar({ editor, onLink }: { editor: Editor; onLink: () => void }) {
  const { t } = useTranslation()
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      underline: current.isActive('underline'),
      h2: current.isActive('heading', { level: 2 }),
      h3: current.isActive('heading', { level: 3 }),
      list: current.isActive('bulletList'),
      ordered: current.isActive('orderedList'),
      quote: current.isActive('blockquote'),
      table: current.isActive('table'),
      link: current.isActive('link'),
      undo: current.can().undo(),
      redo: current.can().redo(),
    }),
  })
  const chain = () => editor.chain().focus()
  const tool = (
    label: ReactNode,
    title: string,
    run: () => void,
    active?: boolean,
    className?: string,
  ) => (
    <ToolButton
      label={label}
      title={title}
      active={active}
      disabled={false}
      onClick={run}
      className={className}
    />
  )

  return (
    <div
      role="toolbar"
      aria-label={t('richText.toolbar.label')}
      className="flex shrink-0 flex-wrap items-center gap-x-1 border-b bg-panel-header px-1"
    >
      {tool(<b>B</b>, t('richText.toolbar.bold'), () => chain().toggleBold().run(), state.bold)}
      {tool(
        <i>I</i>,
        t('richText.toolbar.italic'),
        () => chain().toggleItalic().run(),
        state.italic,
      )}
      {tool(
        <u>U</u>,
        t('legal.admin.toolbar.underline'),
        () => chain().toggleUnderline().run(),
        state.underline,
      )}
      {tool(
        'H2',
        t('richText.toolbar.heading', { level: 2 }),
        () => chain().toggleHeading({ level: 2 }).run(),
        state.h2,
        'font-semibold',
      )}
      {tool(
        'H3',
        t('richText.toolbar.heading', { level: 3 }),
        () => chain().toggleHeading({ level: 3 }).run(),
        state.h3,
        'font-semibold',
      )}
      {tool(
        `• ${t('richText.toolbar.list')}`,
        t('richText.toolbar.list'),
        () => chain().toggleBulletList().run(),
        state.list,
      )}
      {tool(
        '1.',
        t('legal.admin.toolbar.orderedList'),
        () => chain().toggleOrderedList().run(),
        state.ordered,
      )}
      {tool(
        t('richText.toolbar.quote'),
        t('richText.toolbar.quote'),
        () => chain().toggleBlockquote().run(),
        state.quote,
      )}
      <ToolButton
        label={t('richText.toolbar.table')}
        title={t('richText.toolbar.tableHint')}
        active={state.table}
        disabled={state.table}
        onClick={() => chain().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run()}
      />
      {tool(t('richText.toolbar.link'), t('richText.toolbar.link'), onLink, state.link)}
      {tool(<Minus aria-hidden className="size-4" />, t('legal.admin.toolbar.rule'), () =>
        chain().setHorizontalRule().run(),
      )}
      <span className="flex items-center border-l pl-1">
        <ToolButton
          label={<Undo2 aria-hidden className="size-4" />}
          title={t('legal.admin.toolbar.undo')}
          disabled={!state.undo}
          onClick={() => chain().undo().run()}
        />
        <ToolButton
          label={<Redo2 aria-hidden className="size-4" />}
          title={t('legal.admin.toolbar.redo')}
          disabled={!state.redo}
          onClick={() => chain().redo().run()}
        />
      </span>
      {state.table && (
        <span className="ml-auto flex items-center border-l pl-1 text-secondary">
          {tool('+ ↓', t('richText.toolbar.addRow'), () => chain().addRowAfter().run())}
          {tool('+ →', t('richText.toolbar.addColumn'), () => chain().addColumnAfter().run())}
          {tool('− ↓', t('richText.toolbar.deleteRow'), () => chain().deleteRow().run())}
          {tool('− →', t('richText.toolbar.deleteColumn'), () => chain().deleteColumn().run())}
          {tool('×', t('richText.toolbar.deleteTable'), () => chain().deleteTable().run())}
        </span>
      )}
    </div>
  )
}
