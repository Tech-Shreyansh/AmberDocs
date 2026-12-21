"use client";

import { Editor } from "@tiptap/react";
import {
    Bold,
    Heading1,
    Heading2,
    Heading3,
    Italic,
    List,
    ListOrdered,
    Redo,
    Underline as UnderlineIcon,
    Undo,
} from "lucide-react";
import { useEffect, useState } from "react";

const FONTS = [
    { label: "Inter", value: "Inter, sans-serif" },
    { label: "Georgia", value: "Georgia, serif" },
    { label: "Courier New", value: "'Courier New', monospace" },
    { label: "Arial", value: "Arial, sans-serif" },
    { label: "Times New Roman", value: "'Times New Roman', serif" },
];

const SIZES = ["12px", "14px", "16px", "18px", "24px", "32px"];

export default function EditorToolbar({ editor }: { editor: Editor | null }) {

    const [, setTick] = useState(0);

    useEffect(() => {
        if (!editor) return;
        const handleTransaction = () => setTick((t) => t + 1);
        editor.on("transaction", handleTransaction);
        return () => {
            editor.off("transaction", handleTransaction);
        };
    }, [editor]);

    if (!editor) return null;

    const btnClass = (active: boolean) =>
        `p-1.5 rounded-md transition cursor-pointer ${active
            ? "bg-[#C85D1A] text-white"
            : "text-[#24170D]/80 hover:bg-[#FDF4E7] hover:text-[#24170D]"
        }`;

    const currentFont = editor.getAttributes("textStyle").fontFamily || "";
    const currentSize = editor.getAttributes("textStyle").fontSize || "16px";

    return (
        <div className="no-print sticky top-16 z-10 bg-white/95 backdrop-blur border-b border-[#F2B253]/30 px-4 py-2">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-1.5">
                {/* Font Family */}
                <select
                    value={currentFont}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (!val) editor.chain().focus().unsetFontFamily().run();
                        else editor.chain().focus().setFontFamily(val).run();
                    }}
                    className="rounded-md border border-[#24170D]/15 bg-[#FDF4E7]/60 px-2 py-1 text-xs font-medium text-[#24170D] focus:outline-none focus:ring-1 focus:ring-[#C85D1A]"
                    title="Font family"
                >
                    <option value="">Default Font</option>
                    {FONTS.map((f) => (
                        <option key={f.label} value={f.value}>
                            {f.label}
                        </option>
                    ))}
                </select>

                {/* Font Size */}
                <select
                    value={currentSize}
                    onChange={(e) =>
                        editor.chain().focus().setFontSize(e.target.value).run()
                    }
                    className="rounded-md border border-[#24170D]/15 bg-[#FDF4E7]/60 px-2 py-1 text-xs font-medium text-[#24170D] focus:outline-none focus:ring-1 focus:ring-[#C85D1A]"
                    title="Font size"
                >
                    {SIZES.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>

                <div className="h-5 w-px bg-[#24170D]/15 mx-1" />

                {/* Text Formatting */}
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={btnClass(editor.isActive("bold"))}
                    title="Bold"
                >
                    <Bold className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={btnClass(editor.isActive("italic"))}
                    title="Italic"
                >
                    <Italic className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={btnClass(editor.isActive("underline"))}
                    title="Underline"
                >
                    <UnderlineIcon className="h-4 w-4" />
                </button>

                <div className="h-5 w-px bg-[#24170D]/15 mx-1" />

                {/* Headings */}
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={btnClass(editor.isActive("heading", { level: 1 }))}
                    title="Heading 1"
                >
                    <Heading1 className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={btnClass(editor.isActive("heading", { level: 2 }))}
                    title="Heading 2"
                >
                    <Heading2 className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    className={btnClass(editor.isActive("heading", { level: 3 }))}
                    title="Heading 3"
                >
                    <Heading3 className="h-4 w-4" />
                </button>

                <div className="h-5 w-px bg-[#24170D]/15 mx-1" />

                {/* Lists */}
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={btnClass(editor.isActive("bulletList"))}
                    title="Bullet list"
                >
                    <List className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={btnClass(editor.isActive("orderedList"))}
                    title="Numbered list"
                >
                    <ListOrdered className="h-4 w-4" />
                </button>

                <div className="h-5 w-px bg-[#24170D]/15 mx-1" />

                {/* Undo / Redo */}
                <button
                    type="button"
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo()}
                    className="p-1.5 rounded-md text-[#24170D]/70 hover:bg-[#FDF4E7] disabled:opacity-30 cursor-pointer"
                    title="Undo"
                >
                    <Undo className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo()}
                    className="p-1.5 rounded-md text-[#24170D]/70 hover:bg-[#FDF4E7] disabled:opacity-30 cursor-pointer"
                    title="Redo"
                >
                    <Redo className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}