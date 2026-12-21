"use client";

import { Suspense, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { clearActiveDoc, fetchDocDetail } from "@/store/docsSlice";
import DocEditor from "@/components/DocEditor";

function DocumentPageContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { user, initialized } = useSelector((s: RootState) => s.auth);
  const { activeDoc, loading, error } = useSelector((s: RootState) => s.docs);

  useEffect(() => {
    if (initialized && !user) {
      router.replace("/login");
      return;
    }
    if (user && id) {
      dispatch(fetchDocDetail(id));
    }
    return () => {
      dispatch(clearActiveDoc());
    };
  }, [user, initialized, id, router, dispatch]);

  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF4E7] text-[#24170D]/70 text-sm">
        Opening document...
      </div>
    );
  }

  if (error || !activeDoc) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF4E7] text-[#24170D] px-4 text-center">
        <p className="text-lg font-semibold mb-2">
          {error || "Document not found."}
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="mt-2 rounded-lg bg-[#C85D1A] text-white px-4 py-2 text-sm font-medium cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return <DocEditor key={activeDoc.id} doc={activeDoc} />;
}

export default function DocumentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FDF4E7] text-[#24170D]/70 text-sm">
          Opening document...
        </div>
      }
    >
      <DocumentPageContent />
    </Suspense>
  );
}