"use client";

import { useEffect } from "react";

const RELOAD_KEY = "jomon_chunk_reload_at";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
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
  }, [error]);

  return (
    <html lang="ja">
      <body style={{ fontFamily: "sans-serif", background: "#f8f4ec", color: "#2b1f12", padding: "40px 16px" }}>
        <div
          style={{
            maxWidth: 520,
            margin: "0 auto",
            padding: "28px 20px",
            textAlign: "center",
            background: "#fff",
            border: "1px solid #e6dbc8",
            borderRadius: 16,
          }}
        >
          <h1 style={{ fontSize: 19, margin: "0 0 10px" }}>ページの読み込みに失敗しました</h1>
          <p style={{ fontSize: 14, color: "#6b5d4d", lineHeight: 1.7, margin: "0 0 18px" }}>
            サイト更新や通信の影響で画面を表示できませんでした。再読み込みをお試しください。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "10px 22px",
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
        </div>
      </body>
    </html>
  );
}
