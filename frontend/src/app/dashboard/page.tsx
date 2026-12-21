"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  FileText,
  LogOut,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { AppDispatch, RootState } from "@/store/store";
import { logoutUser } from "@/store/authSlice";
import {
  createDoc,
  deleteDoc,
  fetchDocs,
  uploadDoc,
} from "@/store/docsSlice";

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { user, initialized } = useSelector((s: RootState) => s.auth);
  const { owned, shared, loading, error } = useSelector((s: RootState) => s.docs);

  const [tab, setTab] = useState<"owned" | "shared">("owned");
  const [search, setSearch] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialized && !user) {
      router.replace("/login");
    } else if (user) {
      dispatch(fetchDocs());
    }
  }, [user, initialized, router, dispatch]);

  const handleCreate = async () => {
    const res = await dispatch(createDoc("Untitled Document"));
    if (createDoc.fulfilled.match(res)) {
      router.push(`/docs/${res.payload.id}`);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    const res = await dispatch(uploadDoc(file));
    setUploading(false);
    e.target.value = "";
    if (uploadDoc.fulfilled.match(res)) {
      router.push(`/docs/${res.payload.id}`);
    } else {
      setUploadError((res.payload as string) || "Upload failed.");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    if (!confirm(`Delete "${title}" permanently?`)) return;
    await dispatch(deleteDoc(id));
  };

  const handleLogout = async () => {
    if (!confirm("Are you sure you want to log out?")) return;
    await dispatch(logoutUser());
    router.replace("/login");
  };


  const activeList = (tab === "owned" ? owned : shared).filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase())
  );

  if (!initialized || !user) return null;

  return (
    <div className="min-h-screen bg-[#FDF4E7] text-[#24170D]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-[#F2B253]/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#C85D1A] flex items-center justify-center text-white">
              <FileText className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">AmberDocs</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-[#24170D]/60">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-[#24170D]/15 px-3 py-1.5 text-xs font-medium hover:bg-[#FDF4E7] transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Your Workspace</h1>
            <p className="text-sm text-[#24170D]/60">
              Create, import, edit, and share documents seamlessly.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 rounded-lg border border-[#C85D1A] bg-white hover:bg-[#FDF4E7] text-[#C85D1A] px-4 py-2 text-sm font-medium transition disabled:opacity-50 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Importing..." : "Import File"}
            </button>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 rounded-lg bg-[#C85D1A] hover:bg-[#b04f13] text-white px-4 py-2 text-sm font-medium transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Document
            </button>
          </div>
        </div>

        {(error || uploadError) && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            {uploadError || error}
          </div>
        )}

        {/* Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="inline-flex rounded-xl bg-white p-1 border border-[#F2B253]/40 w-fit">
            <button
              onClick={() => setTab("owned")}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${tab === "owned"
                ? "bg-[#C85D1A] text-white"
                : "text-[#24170D]/70 hover:text-[#24170D]"
                }`}
            >
              Owned by me ({owned.length})
            </button>
            <button
              onClick={() => setTab("shared")}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${tab === "shared"
                ? "bg-[#C85D1A] text-white"
                : "text-[#24170D]/70 hover:text-[#24170D]"
                }`}
            >
              <Users className="h-3.5 w-3.5" />
              Shared with me ({shared.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#24170D]/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="w-full rounded-lg bg-white border border-[#24170D]/15 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C85D1A]"
            />
          </div>
        </div>

        {/* Document Grid */}
        {loading && activeList.length === 0 ? (
          <div className="text-center py-16 text-sm text-[#24170D]/60">
            Loading documents...
          </div>
        ) : activeList.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-[#F2B253] py-16 text-center px-4">
            <FileText className="h-10 w-10 mx-auto text-[#F2B253] mb-3" />
            <p className="font-semibold text-[#24170D]">
              {tab === "owned"
                ? "No documents yet"
                : "No documents shared with you yet"}
            </p>
            <p className="text-sm text-[#24170D]/60 mt-1">
              {tab === "owned"
                ? "Create a new document or import a .txt, .md, or .docx file."
                : "Documents shared by teammates will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeList.map((doc) => (
              <div
                key={doc.id}
                onClick={() => router.push(`/docs/${doc.id}`)}
                className="group bg-white rounded-xl border border-[#24170D]/10 hover:border-[#C85D1A] p-5 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${doc.role === "owner"
                        ? "bg-[#FDF4E7] text-[#C85D1A] border border-[#F2B253]/60"
                        : doc.role === "editor"
                          ? "bg-[#F2B253]/30 text-[#24170D]"
                          : "bg-[#24170D]/10 text-[#24170D]/80"
                        }`}
                    >
                      {doc.role}
                    </span>

                    {doc.role === "owner" && (
                      <button
                        onClick={(e) => handleDelete(e, doc.id, doc.title)}
                        title="Delete document"
                        className="opacity-0 group-hover:opacity-100 text-[#24170D]/40 hover:text-red-600 transition p-1 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3
                    title={doc.title}
                    className="font-semibold text-base text-[#24170D] line-clamp-2 group-hover:text-[#C85D1A] transition"
                  >
                    {doc.title}
                  </h3>

                </div>

                <div className="mt-4 pt-3 border-t border-[#24170D]/10 flex items-center justify-between text-xs text-[#24170D]/60">
                  {tab === "shared" ? (
                    <>
                      <span className="truncate">By {doc.owner.name}</span>
                      <span>{new Date(doc.updated_at).toLocaleDateString()}</span>
                    </>
                  ) : (
                    <span>Updated {new Date(doc.updated_at).toLocaleDateString()}</span>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}