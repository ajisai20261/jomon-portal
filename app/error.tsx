"use client";

import { useEffect } from "react";
import Link from "next/link";

const RELOAD_KEY = "jomon_chunk_reload_at";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const msg = `${error?.name || ""} ${error?.message || ""}`;
    const isChunk =
      msg.includes("ChunkLoadError") ||
      msg.includes("Loading chunk") ||
      msg.includes("Failed to fetch dynamically imported module") ||
      msg.includes("Importing a module script failed");
    if (isChunk) {
      try {
        const now = Date.now();
        const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || "0");
        if (!last || now - last > 15_000) {
          window.sessionStorage.setItem(RELOAD_KEY, String(now));
          window.location.reload();
        }
      } catch {
        // ignore
      }
    }
  }, [error]);

  return (
    <main
      style={{
        maxWidth: 560,
        margin: "48px auto",
        padding: "28px 20px",
        textAlign: "center",
        background: "#fffdf9",
        border: "1px solid #e6dbc8",
        borderRadius: 16,
        color: "#2b1f12",
      }}
    >
      <h1 style={{ fontSize: 20, margin: "0 0 10px" }}>ページの読み込みに一時的なエラーが発生しました</h1>
      <p style={{ fontSize: 14, color: "#6b5d4d", lineHeight: 1.7, margin: "0 0 20px" }}>
        サイト更新直後や通信環境の影響で表示が途切れた可能性があります。下のボタンから再読み込みすると正常に表示されます。
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            padding: "10px 20px",
            borderRadius: 999,
            border: "none",
            background: "#b8401a",
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          🔄 ページを再読み込み
        </button>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            padding: "10px 18px",
            borderRadius: 999,
            border: "1px solid #d5c4a8",
            background: "#fff",
            color: "#4a2f15",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          もう一度試す
        </button>
        <Link
          href="/"
          style={{
            padding: "10px 18px",
            borderRadius: 999,
            border: "1px solid #d5c4a8",
            background: "#fdf3e3",
            color: "#4a2f15",
            fontWeight: 700,
            fontSize: 14,
            textDecoration: "none",
          }}
        >
          トップへ戻る
        </Link>
      </div>
    </main>
  );
}
