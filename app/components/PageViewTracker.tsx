"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string>("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let excluded = false;
    try {
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        const ex = url.searchParams.get("exclude_me");
        if (ex === "1") {
          window.localStorage.setItem("jomon_exclude_tracking", "1");
          url.searchParams.delete("exclude_me");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
          setToast("🚫 この端末のアクセス計測（GA4・独自解析）を除外しました");
        } else if (ex === "0") {
          window.localStorage.removeItem("jomon_exclude_tracking");
          url.searchParams.delete("exclude_me");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
          setToast("✅ この端末のアクセス計測を再開しました");
        }
        excluded = window.localStorage.getItem("jomon_exclude_tracking") === "1";
      }
    } catch {
      // ignore storage errors
    }

    if (excluded) return;
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const payload = JSON.stringify({
      path: pathname,
      referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/track", blob);
      } else {
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // トラッキング失敗でもUIに影響させない
    }
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: "18px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        background: "#1c1917",
        color: "#fafaf9",
        padding: "10px 16px",
        borderRadius: "999px",
        fontSize: "12.5px",
        fontWeight: 700,
        boxShadow: "0 6px 20px rgba(0,0,0,0.28)",
        whiteSpace: "nowrap",
        maxWidth: "92vw",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {toast}
    </div>
  );
}
