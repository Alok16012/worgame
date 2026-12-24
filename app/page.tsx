"use client";

import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import WordGameApp from "./components/WordGameApp";
import Matka777Landing from "./components/Matka777Landing";

export default function Page() {
  const [mode, setMode] = useState<"pending" | "app" | "landing">("pending");

  useEffect(() => {
    try {
      const isNative =
        Capacitor.isNativePlatform() ||
        !!(window as any).Capacitor?.isNativePlatform?.() ||
        (window as any).Capacitor?.platform === "android" ||
        (window as any).Capacitor?.platform === "ios" ||
        (window.location.hostname === "localhost" && !window.location.port);

      if (isNative) {
        setMode("app");
        return;
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get("app") === "1" || params.get("play") === "1") {
        setMode("app");
        return;
      }

      setMode("landing");
    } catch {
      setMode("landing");
    }
  }, []);

  if (mode === "pending") {
    return <div className="min-h-dvh bg-[#021236]" />;
  }

  if (mode === "app") {
    return <WordGameApp />;
  }

  return <Matka777Landing onPlayOnline={() => setMode("app")} />;
}
