"use client";

import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import WordGameApp from "./components/WordGameApp";
import Matka777Landing from "./components/Matka777Landing";

export default function Page() {
  const [mode, setMode] = useState<"app" | "landing">(() => {
    if (typeof window === "undefined") return "landing";
    try {
      // 1. If running inside Capacitor Android/iOS native app -> ALWAYS show app
      const isNative = !!(window as any).Capacitor?.isNativePlatform?.() || 
                       (window as any).Capacitor?.platform === "android" ||
                       (window as any).Capacitor?.platform === "ios";
      if (isNative) return "app";

      // 2. Query param ?app=1 or ?play=1 -> Force show app
      const params = new URLSearchParams(window.location.search);
      if (params.get("app") === "1" || params.get("play") === "1") {
        return "app";
      }

      // Default for web visitors -> Landing page
      return "landing";
    } catch {
      return "landing";
    }
  });

  useEffect(() => {
    // Double check when Capacitor finishes bridge initialization
    if (Capacitor.isNativePlatform()) {
      setMode("app");
    }
  }, []);

  if (mode === "app") {
    return <WordGameApp />;
  }

  return <Matka777Landing onPlayOnline={() => setMode("app")} />;
}
