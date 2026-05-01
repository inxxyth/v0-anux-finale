"use client"

import { useCallback, useEffect, useRef } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type SelectionPayload = { text: string; x: number; y: number }

type Props = {
  content: string
  onChange: (html: string) => void
  onSelectionText: (payload: SelectionPayload | null) => void
  placeholder?: string
  className?: string
}

export function NoteEditorRich({ content, onChange, onSelectionText, placeholder, className }: Props) {
  const lastContent = useRef(content)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: placeholder || "Start writing…",
      }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none min-h-[200px] focus:outline-none px-1 py-2 [&_h1]:text-2xl [&_h1]:font-black [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_pre]:border-2 [&_pre]:border-foreground [&_pre]:bg-secondary [&_pre]:p-2 [&_pre]:font-mono [&_pre]:text-sm",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML()
      if (html !== lastContent.current) {
        lastContent.current = html
        onChange(html)
      }
    },
    onSelectionUpdate: ({ editor: ed }) => {
      const { from, to } = ed.state.selection
      if (from === to) {
        onSelectionText(null)
        return
      }
      const text = ed.state.doc.textBetween(from, to, " ")
      if (!text.trim()) {
        onSelectionText(null)
        return
      }
      try {
        const start = ed.view.coordsAtPos(from)
        const end = ed.view.coordsAtPos(to)
        const y = Math.min(start.top, end.top)
        const x = (start.left + end.left) / 2
        onSelectionText({ text, x, y })
      } catch {
        onSelectionText(null)
      }
    },
  })

  useEffect(() => {
    if (!editor) return
    if (content !== editor.getHTML() && content !== lastContent.current) {
      editor.commands.setContent(content, { emitUpdate: false })
      lastContent.current = content
    }
  }, [content, editor])

  const run = useCallback(
    (fn: () => boolean) => {
      fn()
      editor?.commands.focus()
    },
    [editor],
  )

  if (!editor) {
    return <div className="text-sm font-medium text-muted-foreground">Loading editor…</div>
  }

  return (
    <div className={cn("relative", className)}>
      <div className="mb-2 flex flex-wrap gap-1 border-b-2 border-foreground pb-2">
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("bold") ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleBold().run())}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("italic") ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleItalic().run())}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("heading", { level: 1 }) ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleHeading({ level: 1 }).run())}
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("heading", { level: 2 }) ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleHeading({ level: 2 }).run())}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("heading", { level: 3 }) ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleHeading({ level: 3 }).run())}
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("bulletList") ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleBulletList().run())}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("orderedList") ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleOrderedList().run())}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("codeBlock") ? "default" : "outline"}
          className="h-8 border-2 border-foreground px-2 shadow-[2px_2px_0_0_#000000]"
          onClick={() => run(() => editor.chain().focus().toggleCodeBlock().run())}
        >
          <Code className="h-4 w-4" />
        </Button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
