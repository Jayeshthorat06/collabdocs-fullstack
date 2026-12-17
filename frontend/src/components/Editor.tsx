import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { Bold, Italic, Underline as UnderlineIcon, Heading1, Heading2, List, ListOrdered, Quote } from "lucide-react";

const tools = [
  { label: "Bold", icon: Bold, action: (e: any) => e.chain().focus().toggleBold().run(), active: (e: any) => e.isActive("bold") },
  { label: "Italic", icon: Italic, action: (e: any) => e.chain().focus().toggleItalic().run(), active: (e: any) => e.isActive("italic") },
  { label: "Underline", icon: UnderlineIcon, action: (e: any) => e.chain().focus().toggleUnderline().run(), active: (e: any) => e.isActive("underline") },
  { label: "Heading 1", icon: Heading1, action: (e: any) => e.chain().focus().toggleHeading({ level: 1 }).run(), active: (e: any) => e.isActive("heading", { level: 1 }) },
  { label: "Heading 2", icon: Heading2, action: (e: any) => e.chain().focus().toggleHeading({ level: 2 }).run(), active: (e: any) => e.isActive("heading", { level: 2 }) },
  { label: "Bulleted list", icon: List, action: (e: any) => e.chain().focus().toggleBulletList().run(), active: (e: any) => e.isActive("bulletList") },
  { label: "Numbered list", icon: ListOrdered, action: (e: any) => e.chain().focus().toggleOrderedList().run(), active: (e: any) => e.isActive("orderedList") },
  { label: "Quote", icon: Quote, action: (e: any) => e.chain().focus().toggleBlockquote().run(), active: (e: any) => e.isActive("blockquote") }
];

export default function Editor({ content, editable, onChange }: { content: any; editable: boolean; onChange: (json: any) => void }) {
  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: content || { type: "doc", content: [{ type: "paragraph" }] },
    editable,
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
    editorProps: { attributes: { class: "tiptap", spellcheck: "true" } }
  });
  useEffect(() => { editor?.setEditable(editable); }, [editor, editable]);
  useEffect(() => {
    if (editor && content && JSON.stringify(editor.getJSON()) !== JSON.stringify(content)) {
      // Only apply server content when the editor instance is initialized/reloaded by its parent.
      editor.commands.setContent(content);
    }
  }, [editor]); // intentionally initialize once per document mount
  if (!editor) return <div className="editor-loading">Loading editor…</div>;
  return <div className={`editor-shell ${!editable ? "read-only" : ""}`}>
    <div className="toolbar">
      {tools.map(({ label, icon: Icon, action, active }) => (
        <button key={label} type="button" title={label} aria-label={label}
          className={`tool-button ${active(editor) ? "active" : ""}`} disabled={!editable}
          onClick={() => action(editor)}><Icon size={17} /></button>
      ))}
    </div>
    <EditorContent editor={editor} />
  </div>;
}
