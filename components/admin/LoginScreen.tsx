"use client";

import { useState, useTransition } from "react";
import { loginAdmin } from "@/app/actions/auth";
import { TextPatternBackground } from "./TextPatternBackground";

export function LoginScreen() {
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    setMessage("");
    startTransition(async () => {
      const result = await loginAdmin(formData);
      if (result.ok) {
        window.location.assign("/zigizega");
        return;
      }

      setMessage(result.message || "Login gagal.");
    });
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-black">
      <div className="absolute inset-0 bg-white/80" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/[0.04] blur-3xl" aria-hidden="true" />

      {/* Typography Pattern Background */}
      <TextPatternBackground />

      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-10">
        {/* Loading Logo placed safely above the box in the flex flow */}
        <div className="mb-8 pointer-events-none">
          <img src="/assets/images/local/loading.webp" alt="Loading Logo" className="w-64 md:w-80 opacity-80" />
        </div>

        <div className="relative w-full max-w-[17rem]">
          <div className="relative z-10">
            <h1 className="font-[Arial,sans-serif] text-2xl font-bold tracking-normal text-black mb-6 text-center">
              Admin / Test Login
            </h1>

            <form action={onSubmit} className="mt-4 space-y-5 font-[Arial,sans-serif]">
              <div className="relative">
                <input
                  name="username"
                  type="text"
                  placeholder="Username (akun pentest)"
                  autoComplete="username"
                  className="h-12 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-sm text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal placeholder:font-[Arial,sans-serif]"
                />
              </div>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="h-12 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-sm text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal placeholder:font-[Arial,sans-serif]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-black/50 hover:text-black transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                  )}
                </button>
              </div>

              <p className="text-center text-xs text-black/55">
                Admin: password saja. Akun pentest: username dan password.
              </p>

              {message && (
                <p className="rounded-xl border border-black/10 bg-white/70 px-4 py-3 text-sm font-bold text-black shadow-inner">
                  {message}
                </p>
              )}

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={pending}
                  className="h-12 px-5 font-[Arial,sans-serif] text-base font-bold text-black bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                >
                  {pending ? "Checking" : "Enter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
