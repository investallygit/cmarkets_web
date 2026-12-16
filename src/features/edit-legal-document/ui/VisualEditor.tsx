import { EditorContent, useEditor } from '@tiptap/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LinkDialog } from '@/shared/ui/rich-text/LinkDialog'
import { legalExtensions } from './legalExtensions'
import { LegalToolbar } from './LegalToolbar'

interface VisualEditorProps {
  /** Read when the editor starts: the form keys it to start again (another language, a save). */
  value: string
  onChange: (html: string) => void
  label: string
  placeholder: string
}

/** A legal document written as on a page: TipTap, its HTML handed to the form at each change. */
export function VisualEditor({ value, onChange, label, placeholder }: VisualEditorProps) {
  const [linking, setLinking] = useState(false)
  // The editor keeps the handler it started with: this one follows the form's.
  const changed = useRef(onChange)
  useEffect(() => {
    changed.current = onChange
  }, [onChange])
  const extensions = useMemo(() => legalExtensions(placeholder), [placeholder])
  const editor = useEditor({
    extensions,
    content: value,
    editorProps: {
      attributes: {
        class: 'publication-text legal-text min-h-full px-3 py-2',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
      },
    },
    onUpdate: ({ editor: current }) => changed.current(current.isEmpty ? '' : current.getHTML()),
  })

  return (
    <>
      {/* The text shows its focus as a field does: TipTap's own outline is off (rich-text.css). */}
      <div className="flex min-h-60 flex-1 flex-col border has-[.ProseMirror:focus-visible]:border-accent-amber has-[.ProseMirror:focus-visible]:ring-1 has-[.ProseMirror:focus-visible]:ring-accent-amber/40">
        <LegalToolbar editor={editor} onLink={() => setLinking(true)} />
        <EditorContent editor={editor} className="min-h-0 flex-1 overflow-auto" />
      </div>
      <LinkDialog
        open={linking}
        onClose={() => setLinking(false)}
        href={String(editor.getAttributes('link').href ?? '')}
        onSave={(href) => {
          const link = editor.chain().focus().extendMarkRange('link')
          if (href) link.setLink({ href }).run()
          else link.unsetLink().run()
        }}
      />
    </>
  )
}
