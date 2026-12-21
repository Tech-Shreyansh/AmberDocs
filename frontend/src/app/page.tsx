"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

export default function HomePage() {
  const router = useRouter();
  const { user, initialized } = useSelector((s: RootState) => s.auth);

  useEffect(() => {
    if (!initialized) return;
    router.replace(user ? "/dashboard" : "/login");
  }, [user, initialized, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF4E7] text-[#24170D]">
      <span className="text-sm font-medium tracking-wide opacity-70">
        Loading AmberDocs...
      </span>
    </div>
  );
}