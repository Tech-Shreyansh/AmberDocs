"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Underline } from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import { FontFamily } from "@tiptap/extension-font-family";
import TurndownService from "turndown";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Printer,
  Share2,
} from "lucide-react";

import { FontSize } from "@/lib/tiptapFontSize";
import { AppDispatch, RootState } from "@/store/store";
import { DocItem, setSaveStatus, updateDoc } from "@/store/docsSlice";
import EditorToolbar from "./EditorToolbar";
import ShareModal from "./ShareModal";

export default function DocEditor({ doc }: { doc: DocItem }) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { saveStatus } = useSelector((s: RootState) => s.docs);

  const canEdit = doc.role === "owner" || doc.role === "editor";
  const isOwner = doc.role === "owner";

  const [title, setTitle] = useState(doc.title);
  const [wordCount, setWordCount] = useState(0);
  const [showShare, setShowShare] = useState(false);
  const [showExport, setShowExport] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleRef = useRef(doc.title);

  const countWords = (text: string) =>
    text.trim() ? text.trim().split(/\s+/).length : 0;

  const scheduleSave = (nextTitle: string, nextContent: string) => {
    if (!canEdit) return;
    dispatch(setSaveStatus("saving"));
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      dispatch(updateDoc({ id: doc.id, title: nextTitle, content: nextContent }));
    }, 1200);
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      FontFamily,
      FontSize,
    ],
    content: doc.content || "",
    editable: canEdit,
    immediatelyRender: false,
    onCreate: ({ editor }) => {
      setWordCount(countWords(editor.getText()));
    },
    onUpdate: ({ editor }) => {
      setWordCount(countWords(editor.getText()));
      scheduleSave(titleRef.current, editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose max-w-none min-h-[60vh] focus:outline-none outline-none",
      },
    },    
  });

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    titleRef.current = val;
    if (editor) {
      scheduleSave(val || "Untitled Document", editor.getHTML());
    }
  };

  const handleExportMarkdown = () => {
    if (!editor) return;
    const turndown = new TurndownService({ headingStyle: "atx" });
    const md = turndown.turndown(editor.getHTML());
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "document").replace(/[^a-z0-9-_]/gi, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExport(false);
  };

  const handleExportPDF = () => {
    setShowExport(false);
    setTimeout(() => window.print(), 100);
  };

  return (
    <div className="min-h-screen bg-[#FDF4E7] text-[#24170D] flex flex-col">
      {/* Editor Header */}
      <header className="no-print sticky top-0 z-20 h-16 bg-white border-b border-[#F2B253]/30 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            onClick={() => router.push("/dashboard")}
            className="p-2 rounded-lg hover:bg-[#FDF4E7] text-[#24170D]/70 hover:text-[#24170D] transition cursor-pointer"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <input
            type="text"
            value={title}
            disabled={!canEdit}
            onChange={(e) => handleTitleChange(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            maxLength={255}
            placeholder="Untitled Document"
            className="text-base sm:text-lg font-bold text-[#24170D] bg-transparent border border-transparent hover:border-[#24170D]/15 focus:border-[#C85D1A] focus:outline-none rounded-md px-2 py-1 truncate max-w-xs sm:max-w-md disabled:hover:border-transparent"
          />

          {/* Status Badge */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#24170D]/60 ml-2">
            {!canEdit ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#24170D]/10 px-2.5 py-0.5 font-medium text-[#24170D]">
                <Eye className="h-3.5 w-3.5" /> View only
              </span>
            ) : saveStatus === "saving" ? (
              <span className="inline-flex items-center gap-1 text-[#C85D1A]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
              </span>
            ) : saveStatus === "error" ? (
              <span className="text-red-600 font-medium">Save failed</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Saved
              </span>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 relative">
          <span className="hidden sm:inline text-xs text-[#24170D]/50 mr-1">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>

          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExport((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-[#24170D]/15 bg-white hover:bg-[#FDF4E7] px-3 py-1.5 text-xs font-medium transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            {showExport && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white shadow-lg border border-[#F2B253]/40 py-1 z-30">
                <button
                  onClick={handleExportMarkdown}
                  className="w-full text-left px-3 py-2 text-xs font-medium hover:bg-[#FDF4E7] flex items-center gap-2 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#C85D1A]" />
                  Markdown (.md)
                </button>
                <button
                  onClick={handleExportPDF}
                  className="w-full text-left px-3 py-2 text-xs font-medium hover:bg-[#FDF4E7] flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-[#C85D1A]" />
                  Print / Save PDF
                </button>
              </div>
            )}
          </div>

          {isOwner && (
            <button
              onClick={() => setShowShare(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#C85D1A] hover:bg-[#b04f13] text-white px-3.5 py-1.5 text-xs font-medium transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          )}
        </div>
      </header>

      {/* Formatting Toolbar (hidden for Viewers) */}
      {canEdit && <EditorToolbar editor={editor} />}

      {/* Document Page Canvas */}
      <main className="flex-1 px-4 py-8">
        <div className="print-page max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-[#24170D]/10 px-8 sm:px-14 py-10 min-h-[75vh]">
          <EditorContent editor={editor} />
        </div>
      </main>

      {showShare && <ShareModal doc={doc} onClose={() => setShowShare(false)} />}
    </div>
  );
}