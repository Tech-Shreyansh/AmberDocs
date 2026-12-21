"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { FileText, Sparkles } from "lucide-react";
import { AppDispatch, RootState } from "@/store/store";
import { clearAuthError, loginUser, registerUser } from "@/store/authSlice";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading, error } = useSelector((s: RootState) => s.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      await dispatch(registerUser({ name, email, password }));
    } else {
      await dispatch(loginUser({ email, password }));
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    dispatch(clearAuthError());
    await dispatch(loginUser({ email: demoEmail, password: "demo1234" }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF4E7] px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-[#F2B253]/40 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-[#C85D1A] flex items-center justify-center text-white">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#24170D]">AmberDocs</h1>
            <p className="text-xs text-[#24170D]/60">
              Collaborative rich-text workspace
            </p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-[#24170D] mb-1">
          {isRegister ? "Create your account" : "Welcome back"}
        </h2>
        <p className="text-sm text-[#24170D]/60 mb-6">
          {isRegister
            ? "Sign up to start writing and sharing documents."
            : "Sign in to access your documents and shared files."}
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-[#24170D]/80 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shreyansh Agarwal"
                className="w-full rounded-lg border border-[#24170D]/15 px-3 py-2 text-sm text-[#24170D] focus:outline-none focus:ring-2 focus:ring-[#C85D1A]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#24170D]/80 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#24170D]/15 px-3 py-2 text-sm text-[#24170D] focus:outline-none focus:ring-2 focus:ring-[#C85D1A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#24170D]/80 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-[#24170D]/15 px-3 py-2 text-sm text-[#24170D] focus:outline-none focus:ring-2 focus:ring-[#C85D1A]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#C85D1A] hover:bg-[#b04f13] text-white font-medium py-2.5 text-sm transition disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : isRegister
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              dispatch(clearAuthError());
            }}
            className="text-xs font-medium text-[#C85D1A] hover:underline cursor-pointer"
          >
            {isRegister
              ? "Already have an account? Sign in"
              : "Need an account? Register"}
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-[#24170D]/10">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#24170D]/70 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-[#C85D1A]" />
            <span>Quick Demo Access (password: demo1234)</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin("shreyansh@demo.com")}
              className="rounded-lg border border-[#F2B253] bg-[#FDF4E7] hover:bg-[#F2B253]/25 px-3 py-2 text-xs font-semibold text-[#24170D] transition cursor-pointer"
            >
              Demo: Shreyansh
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin("arihant@demo.com")}
              className="rounded-lg border border-[#F2B253] bg-[#FDF4E7] hover:bg-[#F2B253]/25 px-3 py-2 text-xs font-semibold text-[#24170D] transition cursor-pointer"
            >
              Demo: Arihant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}