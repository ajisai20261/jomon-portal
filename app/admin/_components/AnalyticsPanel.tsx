"use client";

import { useState, useEffect, useCallback } from "react";

interface StatsResponse {
  updatedAt: string;
  summary: {
    todayPv: number;
    todayUu: number;
    pv7d: number;
    uu7d: number;
    pv30d: number;
    uu30d: number;
    totalPv: number;
  };
  daily14: Array<{
    date: string;
    label: string;
    pv: number;
    uu: number;
  }>;
  topPages: Array<{
    path: string;
    label: string;
    views: number;
  }>;
  devices30d: {
    mobile: number;
    desktop: number;
  };
  referrers30d: {
    google: number;
    x: number;
    yahoo: number;
    direct: number;
    other: number;
  };
  siteMetrics: {
    facilitiesCount: number;
    activeEventsCount: number;
    totalEventsCount: number;
    survivorPlayersCount: number;
    survivorTopScore: number;
  };
  error?: string;
}

export default function AnalyticsPanel() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [excludeSelf, setExcludeSelf] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("jomon_exclude_tracking");
      if (saved === "0") {
        setExcludeSelf(false);
      } else {
        // 管理画面を開いたブラウザは自動で集計から除外する
        window.localStorage.setItem("jomon_exclude_tracking", "1");
        setExcludeSelf(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleExcludeSelf = () => {
    const next = !excludeSelf;
    setExcludeSelf(next);
    try {
      window.localStorage.setItem("jomon_exclude_tracking", next ? "1" : "0");
    } catch {
      // ignore storage errors
    }
  };

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || `HTTP ${res.status}`);
      } else {
        setStats(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "統計データの取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading && !stats) {
    return (
      <div style={{ padding: "32px", textAlign: "center", color: "#666" }}>
        📊 アナリティクスデータを読み込み中...
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          padding: "16px",
          background: "#fff5f5",
          border: "1px solid #feb2b2",
          borderRadius: "8px",
          color: "#c53030",
        }}
      >
        エラー: {error}
      </div>
    );
  }

  if (!stats) return null;

  const maxDailyPv = Math.max(1, ...stats.daily14.map((d) => d.pv));
  const totalDevices = stats.devices30d.mobile + stats.devices30d.desktop;
  const mobilePct = totalDevices > 0 ? Math.round((stats.devices30d.mobile / totalDevices) * 100) : 0;
  const desktopPct = totalDevices > 0 ? 100 - mobilePct : 0;

  const refEntries = [
    { key: "google", label: "Google 検索", count: stats.referrers30d.google, color: "#4285F4" },
    { key: "x", label: "X (Twitter)", count: stats.referrers30d.x, color: "#111827" },
    { key: "yahoo", label: "Yahoo! 検索", count: stats.referrers30d.yahoo, color: "#E11D48" },
    { key: "direct", label: "直接 / ブックマーク", count: stats.referrers30d.direct, color: "#10B981" },
    { key: "other", label: "その他サイト", count: stats.referrers30d.other, color: "#F59E0B" },
  ];
  const totalRef = refEntries.reduce((s, r) => s + r.count, 0);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* 上部バー */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "20px", color: "#1f2937" }}>
            📊 アクセス解析・サイト統計（自社トラッキング）
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6b7280" }}>
            ボット・管理画面アクセス除外済み／最終更新:{" "}
            {stats.updatedAt ? new Date(stats.updatedAt).toLocaleString("ja-JP") : "-"}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={toggleExcludeSelf}
            title="このブラウザからの公開ページ閲覧をPV・UU集計から除外します（PC・スマホそれぞれ管理画面を開くと自動ON）"
            style={{
              padding: "8px 12px",
              backgroundColor: excludeSelf ? "#059669" : "#f3f4f6",
              color: excludeSelf ? "#fff" : "#374151",
              border: excludeSelf ? "1px solid #047857" : "1px solid #d1d5db",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "12.5px",
              fontWeight: 700,
            }}
          >
            {excludeSelf ? "🙈 自分のアクセスを除外中" : "👁 自分のアクセスも集計中"}
          </button>
          <button
            onClick={fetchStats}
            disabled={loading}
            style={{
              padding: "8px 14px",
              backgroundColor: loading ? "#9ca3af" : "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            {loading ? "更新中..." : "🔄 最新データを取得"}
          </button>
        </div>
      </div>

      {/* KPI カード 4枚 */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "14px",
        }}
      >
        <div style={cardStyle}>
          <div style={cardLabelStyle}>本日のPV / 訪問者(UU)</div>
          <div style={cardValueStyle}>
            {stats.summary.todayPv.toLocaleString()}{" "}
            <span style={cardSubStyle}>PV</span>
          </div>
          <div style={cardFootStyle}>ユニーク訪問者: {stats.summary.todayUu.toLocaleString()} 人</div>
        </div>

        <div style={cardStyle}>
          <div style={cardLabelStyle}>過去7日間 PV / UU</div>
          <div style={cardValueStyle}>
            {stats.summary.pv7d.toLocaleString()}{" "}
            <span style={cardSubStyle}>PV</span>
          </div>
          <div style={cardFootStyle}>ユニーク訪問者: {stats.summary.uu7d.toLocaleString()} 人</div>
        </div>

        <div style={cardStyle}>
          <div style={cardLabelStyle}>過去30日間 PV / UU</div>
          <div style={cardValueStyle}>
            {stats.summary.pv30d.toLocaleString()}{" "}
            <span style={cardSubStyle}>PV</span>
          </div>
          <div style={cardFootStyle}>
            UU: {stats.summary.uu30d.toLocaleString()} 人 ／ 累計: {stats.summary.totalPv.toLocaleString()} PV
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardLabelStyle}>コンテンツ＆ゲーム稼働状況</div>
          <div style={cardValueStyle}>
            {stats.siteMetrics.facilitiesCount}{" "}
            <span style={cardSubStyle}>遺跡</span>
          </div>
          <div style={cardFootStyle}>
            開催中イベント: {stats.siteMetrics.activeEventsCount}件 ／ サバイバー登録:{" "}
            {stats.siteMetrics.survivorPlayersCount}人
          </div>
        </div>
      </div>

      {/* 過去14日間の日別PVグラフ */}
      <div style={panelStyle}>
        <h3 style={panelTitleStyle}>📈 過去14日間の日別PV推移</h3>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "6px",
            height: "170px",
            padding: "16px 8px 4px",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          {stats.daily14.map((d) => {
            const heightPct = Math.max(4, Math.round((d.pv / maxDailyPv) * 100));
            return (
              <div
                key={d.date}
                title={`${d.date}: ${d.pv} PV / ${d.uu} UU`}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                <span style={{ fontSize: "10px", color: "#4b5563", marginBottom: "4px" }}>
                  {d.pv > 0 ? d.pv : ""}
                </span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: "36px",
                    height: `${d.pv > 0 ? heightPct : 2}%`,
                    background:
                      d.pv > 0
                        ? "linear-gradient(180deg, #ea7528 0%, #b8401a 100%)"
                        : "#e5e7eb",
                    borderRadius: "4px 4px 0 0",
                    transition: "height 0.3s ease",
                  }}
                />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: "6px", padding: "6px 8px 0" }}>
          {stats.daily14.map((d) => (
            <div
              key={d.date}
              style={{
                flex: 1,
                textAlign: "center",
                fontSize: "10px",
                color: "#6b7280",
              }}
            >
              {d.label}
            </div>
          ))}
        </div>
      </div>

      {/* 下段 2カラム：人気ページTOP15 ＆ 流入元・デバイス・SEOチェック */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "20px",
        }}
      >
        {/* 人気ページランキング */}
        <div style={panelStyle}>
          <h3 style={panelTitleStyle}>🏆 人気ページランキング（過去30日間）</h3>
          {stats.topPages.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "13px", margin: 0 }}>
              まだアクセスデータがありません。公開ページが閲覧されると自動で集計されます。
            </p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #e5e7eb", color: "#6b7280", textAlign: "left" }}>
                  <th style={{ padding: "6px 4px", width: "36px" }}>#</th>
                  <th style={{ padding: "6px 4px" }}>ページ</th>
                  <th style={{ padding: "6px 4px", textAlign: "right", width: "70px" }}>PV</th>
                </tr>
              </thead>
              <tbody>
                {stats.topPages.map((p, idx) => (
                  <tr key={p.path} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "8px 4px", fontWeight: 700, color: idx < 3 ? "#b8401a" : "#6b7280" }}>
                      {idx + 1}
                    </td>
                    <td style={{ padding: "8px 4px" }}>
                      <a
                        href={p.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#1f2937", textDecoration: "none", fontWeight: 600 }}
                      >
                        {p.label}
                      </a>
                      <div style={{ fontSize: "11px", color: "#9ca3af" }}>{p.path}</div>
                    </td>
                    <td style={{ padding: "8px 4px", textAlign: "right", fontWeight: 700 }}>
                      {p.views.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 右カラム：流入元・デバイス・SEOチェック */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={panelStyle}>
            <h3 style={panelTitleStyle}>🌐 流入元内訳（過去30日間）</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {refEntries.map((r) => {
                const pct = totalRef > 0 ? Math.round((r.count / totalRef) * 100) : 0;
                return (
                  <div key={r.key}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "12.5px",
                        marginBottom: "4px",
                      }}
                    >
                      <span style={{ fontWeight: 600, color: "#374151" }}>{r.label}</span>
                      <span style={{ color: "#6b7280" }}>
                        {r.count.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: "8px",
                        background: "#f3f4f6",
                        borderRadius: "999px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: r.color,
                          borderRadius: "999px",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={panelStyle}>
            <h3 style={panelTitleStyle}>📱 デバイス比率（過去30日間）</h3>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "8px" }}>
              <span>📱 スマホ: <strong>{mobilePct}%</strong> ({stats.devices30d.mobile})</span>
              <span>💻 PC: <strong>{desktopPct}%</strong> ({stats.devices30d.desktop})</span>
            </div>
            <div
              style={{
                display: "flex",
                height: "12px",
                borderRadius: "999px",
                overflow: "hidden",
                background: "#e5e7eb",
              }}
            >
              <div style={{ width: `${mobilePct}%`, background: "#ea7528" }} />
              <div style={{ width: `${desktopPct}%`, background: "#2563eb" }} />
            </div>
          </div>

          <div style={panelStyle}>
            <h3 style={panelTitleStyle}>🔍 SEO ステータス・クイック確認</h3>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", lineHeight: 1.8, color: "#374151" }}>
              <li>
                <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb" }}>
                  sitemap.xml
                </a>{" "}
                （本番ドメイン `www.jomon-portal.jp`・全{stats.siteMetrics.facilitiesCount}施設＋主要ページ出力）
              </li>
              <li>
                <a href="/robots.txt" target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb" }}>
                  robots.txt
                </a>{" "}
                （`/admin`・`/api/` 除外済み）
              </li>
              <li>構造化データ（JSON-LD）: WebSite / Museum・TouristAttraction / BreadcrumbList / Event 実装済み</li>
              <li>OGP・Twitter Card・Canonical URL: 全ページ対応済み</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  padding: "16px 18px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
};

const cardLabelStyle: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#6b7280",
  marginBottom: "6px",
};

const cardValueStyle: React.CSSProperties = {
  fontSize: "26px",
  fontWeight: 800,
  color: "#111827",
  lineHeight: 1.2,
};

const cardSubStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#6b7280",
};

const cardFootStyle: React.CSSProperties = {
  marginTop: "6px",
  fontSize: "12px",
  color: "#4b5563",
};

const panelStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  padding: "18px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
};

const panelTitleStyle: React.CSSProperties = {
  margin: "0 0 14px",
  fontSize: "15px",
  fontWeight: 700,
  color: "#1f2937",
};
