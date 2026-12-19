"use client";

import { useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export function DeleteAccountForm() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, "");
    if (!cleanName) return setError("Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return setError("Please enter a valid 10-digit mobile number.");
    }

    setLoading(true);
    try {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

      if (isSupabaseConfigured()) {
        const { data, error: fetchErr } = await supabase
          .from("wordgame_state")
          .select("state")
          .eq("id", "current")
          .single();

        if (!fetchErr && data?.state) {
          const st = data.state as any;
          const users: any[] = Array.isArray(st.users) ? st.users : [];
          const match = users.find(
            (u) => String(u.mobile || "").replace(/\D/g, "").slice(-10) === cleanMobile
          );
          const ideas: any[] = Array.isArray(st.ideas) ? st.ideas : [];
          ideas.push({
            id: Date.now(),
            userId: match?.id || 0,
            userName: cleanName,
            userMobile: cleanMobile,
            category: "Account Deletion Request",
            note: reason.trim() || "User requested permanent account and data deletion.",
            date,
            time,
          });
          st.ideas = ideas;

          const { error: saveErr } = await supabase.from("wordgame_state").upsert(
            { id: "current", state: st, updated_at: new Date().toISOString() },
            { onConflict: "id" }
          );
          if (saveErr) throw saveErr;
        }
      }

      setSubmitted(true);
      setName("");
      setMobile("");
      setReason("");
    } catch (err: any) {
      setError(err?.message || "Could not submit request. Please try again or email support.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 space-y-2">
        <div className="font-bold text-base">Account Deletion Request Submitted</div>
        <p className="text-sm">
          We have received your request. Our support team will verify your details and permanently
          delete your Milan 777 account and associated data within 7 business days.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 text-xs font-semibold underline text-emerald-800"
        >
          Submit another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name *</label>
        <input
          type="text"
          required
          placeholder="Enter your registered name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#13306f]"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Registered Mobile Number *
        </label>
        <input
          type="tel"
          required
          maxLength={10}
          inputMode="numeric"
          placeholder="10-digit mobile number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#13306f]"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Reason / Feedback (Optional)
        </label>
        <textarea
          rows={3}
          placeholder="Why do you want to delete your account? (Optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#13306f]"
        />
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#13306f] px-5 py-3 text-sm font-bold text-white hover:bg-[#1a3f8f] disabled:opacity-60 transition"
      >
        {loading ? "Submitting Request..." : "Submit Account Deletion Request"}
      </button>
    </form>
  );
}
