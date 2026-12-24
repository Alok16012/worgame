"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Lock, MessageCircle, Smartphone, User } from "lucide-react";
import { loginUser, registerUser, resetUserPassword } from "../../lib/engine";
import { brandName, isQuizMode } from "../../lib/brand";
import { useStore } from "../../lib/store";
import { Logo } from "../Logo";
import { IconField, whatsappLink } from "../ui";

export function Splash({ onDone, quiz }: { onDone: () => void; quiz?: boolean }) {
  const { state, reloadFromCloud } = useStore();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    reloadFromCloud().catch(() => {});
    const t = window.setTimeout(() => {
      onDoneRef.current();
    }, 500);
    return () => window.clearTimeout(t);
  }, []);

  const activeQuiz = quiz !== undefined ? quiz : isQuizMode(state);

  return (
    <div className="min-h-dvh grid place-items-center page-blue">
      <div className="pop"><Logo size={52} boxed quiz={activeQuiz} /></div>
    </div>
  );
}

export function Auth({ onSignedIn, toast }: { onSignedIn: (uid: number) => void; toast: (m: string, tone?: "ok" | "bad") => void }) {
  const { state, attempt, reloadFromCloud } = useStore();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleRegisterSubmit = async () => {
    const cleanName = name.trim();
    const clean = mobile.replace(/\D/g, "");
    if (!cleanName) return toast("Please enter your full name", "bad");
    if (!/^[6-9]\d{9}$/.test(clean)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (password.length < 4) return toast("Password must be at least 4 characters", "bad");

    setIsSending(true);
    try {
      const fresh = await reloadFromCloud();
      const currentUsers = fresh?.users || state.users;

      if (currentUsers.some((u) => String(u.mobile || "").replace(/\D/g, "").slice(-10) === clean)) {
        setIsSending(false);
        return toast("Mobile number already registered. Please login.", "bad");
      }

      const r = attempt((d) => registerUser(d, cleanName, clean, password));
      setIsSending(false);
      if (!r.ok) return toast(r.error, "bad");
      toast(`Registration successful! Welcome to ${brandName(state)}.`, "ok");
      onSignedIn(r.value);
    } catch (e: any) {
      setIsSending(false);
      toast(e?.message || "Registration failed. Please check internet connection.", "bad");
    }
  };

  const handleForgotSubmit = async () => {
    const clean = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(clean)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (newPassword.length < 4) return toast("New password must be at least 4 characters", "bad");

    setIsSending(true);
    try {
      const fresh = await reloadFromCloud();
      const currentUsers = fresh?.users || state.users;
      if (!currentUsers.some((u) => u.mobile === clean)) {
        setIsSending(false);
        return toast("Mobile number not registered in system", "bad");
      }

      const r = attempt((d) => resetUserPassword(d, clean, newPassword));
      setIsSending(false);
      if (!r.ok) return toast(r.error, "bad");
      toast("Password reset successfully! Please login with your new password.", "ok");
      setMode("login");
      setPassword("");
      setNewPassword("");
    } catch (e: any) {
      setIsSending(false);
      toast(e?.message || "Password reset failed. Please check internet connection.", "bad");
    }
  };

  const handleLoginSubmit = async () => {
    const clean = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(clean)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (!password) return toast("Please enter your password", "bad");

    // Fast path: if user is already in synced local state and credentials match, sign in immediately
    const localUser = state.users.find((x) => String(x.mobile || "").replace(/\D/g, "").slice(-10) === clean);
    if (localUser && localUser.password === password) {
      if (localUser.status !== "active") {
        return toast("Your account is blocked. Contact admin.", "bad");
      }
      const r = attempt((d) => loginUser(d, clean, password));
      if (r.ok) {
        reloadFromCloud().catch(() => {});
        return onSignedIn(r.value);
      }
    }

    setIsSending(true);
    try {
      const fresh = await reloadFromCloud();
      const currentUsers = fresh?.users || state.users;
      const u = currentUsers.find((x) => String(x.mobile || "").replace(/\D/g, "").slice(-10) === clean);
      if (!u) {
        setIsSending(false);
        return toast("Mobile number is not registered", "bad");
      }
      if (u.password !== password) {
        setIsSending(false);
        return toast("Password is incorrect", "bad");
      }
      if (u.status !== "active") {
        setIsSending(false);
        return toast("Your account is blocked. Contact admin.", "bad");
      }

      const r = attempt((d) => loginUser(d, clean, password));
      setIsSending(false);
      if (!r.ok) return toast(r.error, "bad");
      onSignedIn(r.value);
    } catch (e: any) {
      setIsSending(false);
      toast(e?.message || "Login failed. Please check internet connection.", "bad");
    }
  };

  return (
    <div className="min-h-dvh px-6 pb-8 flex flex-col page-blue" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 24px)" }}>
      {/* Top Header */}
      <div className="flex items-center justify-between">
        {mode === "forgot" ? (
          <button
            onClick={() => setMode("login")}
            className="text-white/80 hover:text-white flex items-center gap-1 text-sm font-medium"
          >
            <ArrowLeft size={18} /> Back
          </button>
        ) : (
          <div />
        )}
      </div>

      {/* Brand Logo */}
      <div className="flex justify-center mt-2 mb-6">
        <Logo size={42} boxed quiz={isQuizMode(state)} />
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold text-center text-white">
        {mode === "login"
          ? "Login To Your Account"
          : mode === "register"
          ? "Create A New Account"
          : "Reset Your Password"}
      </h1>

      <form
        className="space-y-4 mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (mode === "login") handleLoginSubmit();
          else if (mode === "register") handleRegisterSubmit();
          else handleForgotSubmit();
        }}
      >
        {mode === "register" && (
          <IconField
            icon={<User size={18} />}
            placeholder="Enter Your Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}

        <IconField
          icon={<Smartphone size={18} />}
          placeholder="Enter Your Mobile Number"
          inputMode="numeric"
          maxLength={10}
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
        />

        {mode === "forgot" ? (
          <IconField
            icon={<Lock size={18} />}
            placeholder="Enter New Password (min 4 chars)"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        ) : (
          <IconField
            icon={<Lock size={18} />}
            placeholder="Enter Your Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}

        {mode === "login" && (
          <div className="flex justify-end pr-1">
            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setPassword("");
              }}
              className="text-xs text-[#f5c542] hover:underline"
            >
              Forgot Password?
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isSending}
          className="gbtn w-full py-3.5 rounded-xl text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isSending
            ? "PLEASE WAIT..."
            : mode === "login"
            ? "LOGIN"
            : mode === "register"
            ? "REGISTER"
            : "RESET PASSWORD"}
        </button>
      </form>

      {/* Footer Switching Links */}
      <div className="text-center text-white/80 mt-5 text-sm">
        {mode === "login" ? (
          <>
            Don&apos;t have an account?{" "}
            <button
              type="button"
              className="text-[#f5c542] font-semibold hover:underline"
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </>
        ) : mode === "register" ? (
          <>
            Already have an account?{" "}
            <button
              type="button"
              className="text-[#f5c542] font-semibold hover:underline"
              onClick={() => setMode("login")}
            >
              Login
            </button>
          </>
        ) : (
          <button
            type="button"
            className="text-[#f5c542] font-semibold hover:underline"
            onClick={() => setMode("login")}
          >
            Back to Login
          </button>
        )}
      </div>

      {/* Admin WhatsApp Button */}
      {!state.settings.bettingDisabled && (
        <a
          href={whatsappLink(state.settings.contact.whatsapp)}
          target="_blank"
          rel="noreferrer"
          className="mx-auto mt-7 flex items-center gap-2 bg-white rounded-full px-7 py-3 shadow-md font-bold text-[#13306f] hover:bg-slate-50 transition-colors"
        >
          <MessageCircle size={20} className="text-emerald-500" /> CONTACT ADMIN
        </a>
      )}
    </div>
  );
}
