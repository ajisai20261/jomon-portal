"use client";

import { useEffect } from "react";

const RELOAD_KEY = "jomon_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15_000;

function tryOneTimeReload() {
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || "0");
    if (last && now - last < RELOAD_COOLDOWN_MS) return;
    window.sessionStorage.setItem(RELOAD_KEY, String(now));
    window.location.reload();
  } catch {
    // sessionStorage unavailable
  }
}

function isChunkErrorText(msg: string): boolean {
  return (
    msg.includes("ChunkLoadError") ||
    msg.includes("Loading chunk") ||
    msg.includes("Loading CSS chunk") ||
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed")
  );
}

export default function ChunkRecovery() {
  useEffect(() => {
    const onError = (event: Event) => {
      // <script> / <link> の _next/static チャンク読み込み失敗をキャプチャ
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "SCRIPT" || target.tagName === "LINK")) {
        const src = (target as HTMLScriptElement).src || (target as HTMLLinkElement).href || "";
        if (src.includes("/_next/static/")) {
          tryOneTimeReload();
          return;
        }
      }
      const errEvent = event as ErrorEvent;
      const msg = `${errEvent?.message || ""} ${errEvent?.error?.name || ""} ${errEvent?.error?.message || ""}`;
      if (isChunkErrorText(msg)) {
        tryOneTimeReload();
      }
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg =
        typeof reason === "string"
          ? reason
          : `${reason?.name || ""} ${reason?.message || ""}`;
      if (isChunkErrorText(msg)) {
        tryOneTimeReload();
      }
    };

    window.addEventListener("error", onError, true);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError, true);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
