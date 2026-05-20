'use client'

import { useCallback, useEffect } from 'react'
import { EditorContent, useEditor, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  Link as LinkIcon,
  LinkBreak,
  ListBullets,
  ListNumbers,
  Quotes,
  TextAlignCenter,
  TextAlignJustify,
  TextAlignLeft,
  TextAlignRight,
  TextB,
  TextHFive,
  TextHFour,
} from '@phosphor-icons/react'
import styles from '@/styles/components/admin/RichTextEditor.module.css'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Tulis konten artikel di sini…',
  disabled,
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        // Italic dilarang global → matikan extension italic
        italic: false,
        // Heading h1 diambil oleh halaman publik → batasi level 2 & 3
        heading: { levels: [2, 3] },
        // Code block tidak dipakai untuk konten klinik
        codeBlock: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      TextAlign.configure({
        types: ['paragraph', 'heading'],
        alignments: ['left', 'center', 'right', 'justify'],
        defaultAlignment: 'left',
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: styles.editorContent,
        'data-placeholder': placeholder,
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      // Tiptap mengembalikan "<p></p>" untuk konten kosong → normalisasi
      onChange(html === '<p></p>' ? '' : html)
    },
  })

  useEffect(() => {
    if (!editor) return
    // Sinkronkan saat parent reset nilai (mis. setelah submit)
    const current = editor.getHTML()
    const incoming = value || '<p></p>'
    if (current !== incoming) {
      editor.commands.setContent(incoming, { emitUpdate: false })
    }
  }, [value, editor])

  useEffect(() => {
    if (!editor) return
    editor.setEditable(!disabled)
  }, [disabled, editor])

  if (!editor) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.skeleton} aria-hidden />
      </div>
    )
  }

  return (
    <div className={styles.wrapper} data-disabled={disabled ? 'true' : undefined}>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} className={styles.editorScroll} />
    </div>
  )
}

interface ToolbarProps {
  editor: Editor
}

function Toolbar({ editor }: ToolbarProps) {
  const setLink = useCallback(() => {
    const prev = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('URL link (kosongkan untuk hapus link):', prev ?? 'https://')
    if (url === null) return // batal
    if (url === '') {
      editor.chain().focus().unsetLink().run()
      return
    }
    try {
      const parsed = new URL(url)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        window.alert('Hanya http/https URL yang diizinkan.')
        return
      }
    } catch {
      window.alert('URL tidak valid.')
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Format teks">
      <ToolbarButton
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Tebal (Ctrl/Cmd+B)"
      >
        <TextB weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('heading', { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        title="Heading 2"
      >
        <TextHFour weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('heading', { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        title="Heading 3"
      >
        <TextHFive weight="regular" />
      </ToolbarButton>

      <span className={styles.divider} aria-hidden />

      <ToolbarButton
        active={editor.isActive({ textAlign: 'left' })}
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        title="Rata kiri"
      >
        <TextAlignLeft weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive({ textAlign: 'center' })}
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        title="Rata tengah"
      >
        <TextAlignCenter weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive({ textAlign: 'right' })}
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        title="Rata kanan"
      >
        <TextAlignRight weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive({ textAlign: 'justify' })}
        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
        title="Rata kiri-kanan (justify)"
      >
        <TextAlignJustify weight="regular" />
      </ToolbarButton>

      <span className={styles.divider} aria-hidden />

      <ToolbarButton
        active={editor.isActive('bulletList')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title="Daftar bullet"
      >
        <ListBullets weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('orderedList')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title="Daftar bernomor"
      >
        <ListNumbers weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('blockquote')}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        title="Kutipan"
      >
        <Quotes weight="regular" />
      </ToolbarButton>

      <span className={styles.divider} aria-hidden />

      <ToolbarButton
        active={editor.isActive('link')}
        onClick={setLink}
        title="Tambah/edit link"
      >
        <LinkIcon weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        disabled={!editor.isActive('link')}
        onClick={() => editor.chain().focus().unsetLink().run()}
        title="Hapus link"
      >
        <LinkBreak weight="regular" />
      </ToolbarButton>

      <span className={styles.divider} aria-hidden />

      <ToolbarButton
        disabled={!editor.can().undo()}
        onClick={() => editor.chain().focus().undo().run()}
        title="Undo"
      >
        <ArrowUUpLeft weight="regular" />
      </ToolbarButton>
      <ToolbarButton
        disabled={!editor.can().redo()}
        onClick={() => editor.chain().focus().redo().run()}
        title="Redo"
      >
        <ArrowUUpRight weight="regular" />
      </ToolbarButton>
    </div>
  )
}

interface ToolbarButtonProps {
  active?: boolean
  disabled?: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}

function ToolbarButton({ active, disabled, onClick, title, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={`${styles.tbBtn} ${active ? styles.tbBtnActive : ''}`}
    >
      {children}
    </button>
  )
}
