"use client";

import Link from "next/link";
import { Capacitor } from "@capacitor/core";

export const supportEmail = "support@triviaverse.app";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const isNative = typeof window !== "undefined" && Capacitor.isNativePlatform();
  const privacyHref = isNative ? "/privacy-policy.html" : "/privacy-policy";
  const deleteHref = isNative ? "/delete-account.html" : "/delete-account";

  return (
    <main className="min-h-screen bg-[#0b1d4f] px-5 py-10 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl bg-white p-6 text-slate-800 sm:p-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:leading-7 [&_a]:underline [&_li]:mb-2">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) window.history.back();
              else window.location.href = isNative ? "/index.html" : "/";
            }}
            className="text-sm font-semibold text-[#13306f] hover:underline"
          >
            ← Back
          </button>
          <Link href="/" className="font-bold text-[#13306f] no-underline">
            Milan 777
          </Link>
        </div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-sm text-slate-500">Updated 19 December 2026</p>
        {children}
        <nav className="flex flex-wrap gap-5 border-t pt-5 text-sm">
          <a href={privacyHref}>Privacy policy</a>
          <a href={deleteHref}>Delete account and data</a>
        </nav>
      </article>
    </main>
  );
}
