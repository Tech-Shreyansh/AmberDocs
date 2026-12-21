"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { Trash2, UserPlus, X } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { DocItem, revokeShare, shareDoc } from "@/store/docsSlice";

interface ShareModalProps {
  doc: DocItem;
  onClose: () => void;
}

export default function ShareModal({ doc, onClose }: ShareModalProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "ok"; msg: string } | null>(null);

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    const res = await dispatch(shareDoc({ id: doc.id, email, role }));
    setSubmitting(false);
    if (shareDoc.fulfilled.match(res)) {
      setEmail("");
      setFeedback({ type: "ok", msg: `Shared with ${res.payload.user.email} as ${role}.` });
    } else {
      setFeedback({ type: "error", msg: (res.payload as string) || "Could not share document." });
    }
  };

  const handleRevoke = async (shareId: number, userEmail: string) => {
    if (!confirm(`Revoke access for ${userEmail}?`)) return;
    setFeedback(null);
    const res = await dispatch(revokeShare({ docId: doc.id, shareId }));
    if (revokeShare.fulfilled.match(res)) {
      setFeedback({ type: "ok", msg: `Revoked access for ${userEmail}.` });
    } else {
      setFeedback({
        type: "error",
        msg: (res.payload as string) || "Could not revoke access.",
      });
    }
  };


  return (
    <div className="no-print fixed inset-0 z-50 bg-[#24170D]/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#F2B253]/40 p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2
            title={doc.title}
            className="text-lg font-bold text-[#24170D] truncate min-w-0"
          >
            Share &ldquo;{doc.title}&rdquo;
          </h2>
          <button
            onClick={onClose}
            className="shrink-0 p-1 rounded-lg hover:bg-[#FDF4E7] text-[#24170D]/60 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleShare} className="space-y-3 mb-5">
          <div className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="arihant@demo.com"
              className="flex-1 rounded-lg border border-[#24170D]/15 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C85D1A]"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "editor" | "viewer")}
              className="rounded-lg border border-[#24170D]/15 bg-[#FDF4E7]/60 px-2.5 py-2 text-sm font-medium text-[#24170D]"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#C85D1A] hover:bg-[#b04f13] text-white py-2 text-sm font-medium transition disabled:opacity-50 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? "Sharing..." : "Add / Update Access"}
          </button>
        </form>

        {feedback && (
          <div
            className={`mb-4 rounded-lg px-3 py-2 text-xs font-medium ${feedback.type === "error"
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
          >
            {feedback.msg}
          </div>
        )}

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#24170D]/50 mb-2">
            People with access
          </h3>
          {!doc.shares || doc.shares.length === 0 ? (
            <p className="text-sm text-[#24170D]/60 py-2">
              No shares have been done yet.
            </p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto">
              {doc.shares.map((sh) => (
                <li
                  key={sh.id}
                  className="flex items-center justify-between rounded-lg bg-[#FDF4E7]/70 px-3 py-2 border border-[#F2B253]/30"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#24170D] truncate">
                      {sh.user.name}
                    </p>
                    <p className="text-xs text-[#24170D]/60 truncate">
                      {sh.user.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F2B253]/35 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#24170D]">
                      {sh.role}
                    </span>
                    <button
                      onClick={() => handleRevoke(sh.id, sh.user.email)}
                      title="Revoke access"
                      className="text-[#24170D]/40 hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}