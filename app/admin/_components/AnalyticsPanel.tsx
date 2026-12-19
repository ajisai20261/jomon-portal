"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

type PageCategory = "all" | "facility" | "pref" | "core";

interface TopPageItem {
  path: string;
  label: string;
  category: "facility" | "pref" | "core" | "other";
  views: number;
  prevViews: number;
  sharePct: number;
}

interface StatsResponse {
  updatedAt: string;
  period: {
    start: string;
    end: string;
    days: number;
    label: string;
    isAll: boolean;
  };
  summary: {
    todayPv: number;
    todayUu: number;
    pv7d: number;
    uu7d: number;
    pv30d: number;
    uu30d: number;
    periodPv: number;
    periodUu: number;
    prevPeriodPv: number;
    prevPeriodUu: number;
    totalPv: number;
  };
  dailySeries: Array<{
    date: string;
    label: string;
    pv: number;
    uu: number;
  }>;
  monthlySeries: Array<{
    month: string;
    label: string;
    pv: number;
    uu: number;
    momPct: number | null;
  }>;
  topPages: TopPageItem[];
  devices: {
    mobile: number;
    desktop: number;
  };
  referrers: {
    google: number;
    x: number;
    yahoo: number;
    direct: number;
    other: number;
  };
  topReferrerDomains: Array<{
    domain: string;
    count: number;
  }>;
  prefRanking: Array<{
    prefecture: string;
    views: number;
  }>;
  zeroView: {
    count: number;
    totalFacilities: number;
    sample: Array<{
      id: string;
      name: string;
      prefecture: string;
    }>;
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

const PRESETS = [
  { key: "1", label: "今日" },
  { key: "7", label: "7日" },
  { key: "14", label: "14日" },
  { key: "30", label: "30日" },
  { key: "90", label: "90日" },
  { key: "all", label: "全期間" },
] as const;

export default function AnalyticsPanel() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [excludeSelf, setExcludeSelf] = useState(true);

  // 期間コントロール（デフォルト30日）
  const [periodMode, setPeriodMode] = useState<"preset" | "customDays" | "range">("preset");
  const [presetKey, setPresetKey] = useState<string>("30");
  const [customDaysInput, setCustomDaysInput] = useState<string>("45");
  const [startDateInput, setStartDateInput] = useState<string>("");
  const [endDateInput, setEndDateInput] = useState<string>("");

  // グラフ切替
  const [chartTab, setChartTab] = useState<"daily" | "monthly">("daily");
  const [chartMetric, setChartMetric] = useState<"pv" | "uu">("pv");

  // ランキング深掘りコントロール
  const [rankCategory, setRankCategory] = useState<PageCategory>("all");
  const [rankLimit, setRankLimit] = useState<number>(15);
  const [rankQuery, setRankQuery] = useState<string>("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("jomon_exclude_tracking");
      if (saved === "0") {
        setExcludeSelf(false);
      } else {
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

  const buildQueryString = useCallback(() => {
    if (periodMode === "range" && startDateInput && endDateInput) {
      return `?start=${encodeURIComponent(startDateInput)}&end=${encodeURIComponent(endDateInput)}`;
    }
    if (periodMode === "customDays") {
      const n = Math.max(1, Math.min(365, parseInt(customDaysInput, 10) || 30));
      return `?days=${n}`;
    }
    return `?days=${presetKey}`;
  }, [periodMode, presetKey, customDaysInput, startDateInput, endDateInput]);

  const fetchStats = useCallback(async (overrideQuery?: string) => {
    setLoading(true);
    setError("");
    try {
      const qs = overrideQuery ?? buildQueryString();
      const res = await fetch(`/api/stats${qs}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || `HTTP ${res.status}`);
      } else {
        setStats(data);
        if (!startDateInput && data.period?.start) setStartDateInput(data.period.start);
        if (!endDateInput && data.period?.end) setEndDateInput(data.period.end);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "統計データの取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }, [buildQueryString, startDateInput, endDateInput]);

  useEffect(() => {
    fetchStats("?days=30");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectPreset = (key: string) => {
    setPeriodMode("preset");
    setPresetKey(key);
    fetchStats(`?days=${key}`);
  };

  const handleApplyCustomDays = () => {
    const n = Math.max(1, Math.min(365, parseInt(customDaysInput, 10) || 30));
    setCustomDaysInput(String(n));
    setPeriodMode("customDays");
    fetchStats(`?days=${n}`);
  };

  const handleApplyDateRange = () => {
    if (!startDateInput || !endDateInput || startDateInput > endDateInput) return;
    setPeriodMode("range");
    fetchStats(`?start=${encodeURIComponent(startDateInput)}&end=${encodeURIComponent(endDateInput)}`);
  };

  const filteredTopPages = useMemo(() => {
    if (!stats) return [];
    const q = rankQuery.trim().toLowerCase();
    return stats.topPages.filter((p) => {
      if (rankCategory !== "all" && p.category !== rankCategory) return false;
      if (q && !p.label.toLowerCase().includes(q) && !p.path.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stats, rankCategory, rankQuery]);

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

  const activeSeries =
    chartTab === "daily"
      ? stats.dailySeries.map((d) => ({
          key: d.date,
          label: d.label,
          val: chartMetric === "pv" ? d.pv : d.uu,
          tooltip: `${d.date}: ${d.pv} PV / ${d.uu} UU`,
          subBadge: null as string | null,
        }))
      : stats.monthlySeries.map((m) => ({
          key: m.month,
          label: m.label,
          val: chartMetric === "pv" ? m.pv : m.uu,
          tooltip: `${m.month}: ${m.pv} PV / ${m.uu} UU${m.momPct !== null ? ` (前月比 ${m.momPct >= 0 ? "+" : ""}${m.momPct}%)` : ""}`,
          subBadge: m.momPct !== null ? `${m.momPct >= 0 ? "+" : ""}${m.momPct}%` : null,
        }));

  const maxChartVal = Math.max(1, ...activeSeries.map((s) => s.val));
  const showAllBarLabels = activeSeries.length <= 20;

  const totalDevices = stats.devices.mobile + stats.devices.desktop;
  const mobilePct = totalDevices > 0 ? Math.round((stats.devices.mobile / totalDevices) * 100) : 0;
  const desktopPct = totalDevices > 0 ? 100 - mobilePct : 0;

  const refEntries = [
    { key: "google", label: "Google 検索", count: stats.referrers.google, color: "#4285F4" },
    { key: "x", label: "X (Twitter)", count: stats.referrers.x, color: "#111827" },
    { key: "yahoo", label: "Yahoo! 検索", count: stats.referrers.yahoo, color: "#E11D48" },
    { key: "direct", label: "直接 / ブックマーク", count: stats.referrers.direct, color: "#10B981" },
    { key: "other", label: "その他サイト", count: stats.referrers.other, color: "#F59E0B" },
  ];
  const totalRef = refEntries.reduce((s, r) => s + r.count, 0);

  const periodPvDiffPct =
    !stats.period.isAll && stats.summary.prevPeriodPv > 0
      ? Math.round(((stats.summary.periodPv - stats.summary.prevPeriodPv) / stats.summary.prevPeriodPv) * 100)
      : null;

  const visibleTopPages = rankLimit >= 999 ? filteredTopPages : filteredTopPages.slice(0, rankLimit);
  const maxPrefViews = Math.max(1, ...(stats.prefRanking.map((p) => p.views)));

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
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
            title="このブラウザからの公開ページ閲覧をPV・UU集計から除外します"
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
            type="button"
            onClick={() => fetchStats()}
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

      {/* 期間指定コントロールバー */}
      <div
        style={{
          ...panelStyle,
          padding: "12px 16px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          background: "#f9fafb",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#4b5563", marginRight: "4px" }}>
            📅 集計期間:
          </span>
          {PRESETS.map((p) => {
            const active = periodMode === "preset" && presetKey === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => handleSelectPreset(p.key)}
                style={{
                  padding: "5px 11px",
                  borderRadius: "999px",
                  border: active ? "1.5px solid #b8401a" : "1px solid #d1d5db",
                  background: active ? "#b8401a" : "#fff",
                  color: active ? "#fff" : "#374151",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px", fontSize: "12px" }}>
          {/* 任意日数指定 */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <input
              type="number"
              min={1}
              max={365}
              value={customDaysInput}
              onChange={(e) => setCustomDaysInput(e.target.value)}
              style={{
                width: "56px",
                padding: "4px 6px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                fontSize: "12px",
                background: "#fff",
                color: "#111827",
              }}
              aria-label="任意の日数"
            />
            <span style={{ color: "#4b5563" }}>日間</span>
            <button
              type="button"
              onClick={handleApplyCustomDays}
              style={smallActionBtn}
            >
              適用
            </button>
          </div>

          <span style={{ color: "#d1d5db" }}>|</span>

          {/* 日付範囲指定 */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }}>
            <input
              type="date"
              value={startDateInput}
              onChange={(e) => setStartDateInput(e.target.value)}
              style={dateInputStyle}
              aria-label="開始日"
            />
            <span style={{ color: "#6b7280" }}>〜</span>
            <input
              type="date"
              value={endDateInput}
              onChange={(e) => setEndDateInput(e.target.value)}
              style={dateInputStyle}
              aria-label="終了日"
            />
            <button
              type="button"
              onClick={handleApplyDateRange}
              style={smallActionBtn}
            >
              範囲表示
            </button>
          </div>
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
        <div style={{ ...cardStyle, borderColor: "#f59e0b", background: "#fffdf7" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={cardLabelStyle}>選択期間（{stats.period.label}）</div>
            {periodPvDiffPct !== null && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 800,
                  padding: "2px 6px",
                  borderRadius: "999px",
                  background: periodPvDiffPct >= 0 ? "#dcfce7" : "#fee2e2",
                  color: periodPvDiffPct >= 0 ? "#166534" : "#991b1b",
                }}
              >
                前期比 {periodPvDiffPct >= 0 ? "+" : ""}
                {periodPvDiffPct}%
              </span>
            )}
          </div>
          <div style={cardValueStyle}>
            {stats.summary.periodPv.toLocaleString()}{" "}
            <span style={cardSubStyle}>PV</span>
          </div>
          <div style={cardFootStyle}>
            UU: {stats.summary.periodUu.toLocaleString()} 人 ／ 累計: {stats.summary.totalPv.toLocaleString()} PV
          </div>
        </div>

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
          <div style={cardFootStyle}>
            UU: {stats.summary.uu7d.toLocaleString()} 人 ／ 過去30日: {stats.summary.pv30d.toLocaleString()} PV
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardLabelStyle}>コンテンツ＆ゲーム稼働状況</div>
          <div style={cardValueStyle}>
            {stats.siteMetrics.facilitiesCount}{" "}
            <span style={cardSubStyle}>施設</span>
          </div>
          <div style={cardFootStyle}>
            開催中イベント: {stats.siteMetrics.activeEventsCount}件 ／ サバイバー登録:{" "}
            {stats.siteMetrics.survivorPlayersCount}人
          </div>
        </div>
      </div>

      {/* 日別 / 月間推移グラフ */}
      <div style={panelStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <h3 style={{ ...panelTitleStyle, margin: 0 }}>
              {chartTab === "daily"
                ? `📈 日別${chartMetric.toUpperCase()}推移（${stats.period.label}）`
                : `🗓 月間${chartMetric.toUpperCase()}推移（全記録期間）`}
            </h3>
            <div style={{ display: "inline-flex", background: "#f3f4f6", borderRadius: "8px", padding: "2px" }}>
              <button
                type="button"
                onClick={() => setChartTab("daily")}
                style={togglePillStyle(chartTab === "daily")}
              >
                日別推移
              </button>
              <button
                type="button"
                onClick={() => setChartTab("monthly")}
                style={togglePillStyle(chartTab === "monthly")}
              >
                月間推移
              </button>
            </div>
          </div>

          <div style={{ display: "inline-flex", background: "#f3f4f6", borderRadius: "8px", padding: "2px" }}>
            <button
              type="button"
              onClick={() => setChartMetric("pv")}
              style={togglePillStyle(chartMetric === "pv")}
            >
              PV
            </button>
            <button
              type="button"
              onClick={() => setChartMetric("uu")}
              style={togglePillStyle(chartMetric === "uu")}
            >
              UU
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: activeSeries.length > 35 ? "2px" : "6px",
            height: "180px",
            padding: "18px 6px 4px",
            borderBottom: "1px solid #e5e7eb",
            overflowX: "auto",
          }}
        >
          {activeSeries.map((item) => {
            const heightPct = Math.max(4, Math.round((item.val / maxChartVal) * 100));
            return (
              <div
                key={item.key}
                title={item.tooltip}
                style={{
                  flex: 1,
                  minWidth: activeSeries.length > 35 ? "8px" : "18px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                {showAllBarLabels && item.val > 0 && (
                  <span style={{ fontSize: "10px", color: "#4b5563", marginBottom: "3px", whiteSpace: "nowrap" }}>
                    {item.val.toLocaleString()}
                  </span>
                )}
                <div
                  style={{
                    width: "100%",
                    maxWidth: chartTab === "monthly" ? "46px" : "32px",
                    height: `${item.val > 0 ? heightPct : 2}%`,
                    background:
                      item.val > 0
                        ? chartMetric === "pv"
                          ? "linear-gradient(180deg, #ea7528 0%, #b8401a 100%)"
                          : "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)"
                        : "#e5e7eb",
                    borderRadius: "4px 4px 0 0",
                    transition: "height 0.25s ease",
                  }}
                />
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            gap: activeSeries.length > 35 ? "2px" : "6px",
            padding: "6px 6px 0",
            overflowX: "auto",
          }}
        >
          {activeSeries.map((item, idx) => {
            const step = activeSeries.length > 40 ? 7 : activeSeries.length > 20 ? 3 : 1;
            const showLabel = idx % step === 0 || idx === activeSeries.length - 1;
            return (
              <div
                key={item.key}
                style={{
                  flex: 1,
                  minWidth: activeSeries.length > 35 ? "8px" : "18px",
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#6b7280",
                  whiteSpace: "nowrap",
                }}
              >
                {showLabel ? item.label : ""}
                {chartTab === "monthly" && item.subBadge && (
                  <div
                    style={{
                      fontSize: "9.5px",
                      fontWeight: 700,
                      color: item.subBadge.startsWith("+") ? "#15803d" : "#b91c1c",
                    }}
                  >
                    {item.subBadge}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* メイン2カラム：左＝人気ページ深掘りランキング、右＝流入元・ドメイン・デバイス・都道府県・0PV・SEO */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* 人気ページランキング（深掘り対応） */}
        <div style={panelStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "10px",
            }}
          >
            <h3 style={{ ...panelTitleStyle, margin: 0 }}>
              🏆 人気ページランキング（{stats.period.label}）
            </h3>
            <span style={{ fontSize: "12px", color: "#6b7280" }}>
              該当 {filteredTopPages.length} ページ
            </span>
          </div>

          {/* カテゴリ絞り込みタブ */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
            {[
              { key: "all", label: "すべて" },
              { key: "facility", label: "🏛 遺跡・施設のみ" },
              { key: "pref", label: "🗾 都道府県" },
              { key: "core", label: "🧭 主要コーナー" },
            ].map((t) => {
              const active = rankCategory === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setRankCategory(t.key as PageCategory)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: "999px",
                    border: active ? "1.5px solid #2563eb" : "1px solid #d1d5db",
                    background: active ? "#eff6ff" : "#fff",
                    color: active ? "#1d4ed8" : "#4b5563",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* 検索＆表示件数 */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="ページ名・県名・URLで絞り込み..."
              value={rankQuery}
              onChange={(e) => setRankQuery(e.target.value)}
              style={{
                flex: 1,
                minWidth: "160px",
                padding: "6px 10px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                fontSize: "12.5px",
                background: "#fff",
                color: "#111827",
              }}
            />
            <select
              value={rankLimit}
              onChange={(e) => setRankLimit(Number(e.target.value))}
              style={{
                padding: "6px 8px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                fontSize: "12px",
                background: "#fff",
                color: "#111827",
              }}
              aria-label="表示件数"
            >
              <option value={15}>TOP 15</option>
              <option value={30}>TOP 30</option>
              <option value={50}>TOP 50</option>
              <option value={100}>TOP 100</option>
              <option value={999}>全件（最大200）</option>
            </select>
          </div>

          {visibleTopPages.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "13px", margin: 0 }}>
              条件に一致するアクセスデータがありません。
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #e5e7eb", color: "#6b7280", textAlign: "left" }}>
                    <th style={{ padding: "6px 4px", width: "32px" }}>#</th>
                    <th style={{ padding: "6px 4px" }}>ページ</th>
                    <th style={{ padding: "6px 4px", textAlign: "right", width: "54px" }}>構成比</th>
                    <th style={{ padding: "6px 4px", textAlign: "right", width: "68px" }}>前期比</th>
                    <th style={{ padding: "6px 4px", textAlign: "right", width: "56px" }}>PV</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTopPages.map((p, idx) => {
                    let trendEl: React.ReactNode = <span style={{ color: "#9ca3af" }}>-</span>;
                    if (!stats.period.isAll) {
                      if (p.prevViews === 0 && p.views > 0) {
                        trendEl = (
                          <span style={{ fontSize: "10.5px", fontWeight: 800, color: "#0369a1", background: "#e0f2fe", padding: "1px 5px", borderRadius: "4px" }}>
                            NEW
                          </span>
                        );
                      } else if (p.prevViews > 0) {
                        const pct = Math.round(((p.views - p.prevViews) / p.prevViews) * 100);
                        trendEl = (
                          <span style={{ fontSize: "11px", fontWeight: 700, color: pct >= 0 ? "#15803d" : "#b91c1c" }}>
                            {pct >= 0 ? `↑+${pct}%` : `↓${pct}%`}
                          </span>
                        );
                      }
                    }
                    return (
                      <tr key={p.path} style={{ borderBottom: "1px solid #f3f4f6" }}>
                        <td style={{ padding: "7px 4px", fontWeight: 700, color: idx < 3 ? "#b8401a" : "#6b7280" }}>
                          {idx + 1}
                        </td>
                        <td style={{ padding: "7px 4px" }}>
                          <a
                            href={p.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#1f2937", textDecoration: "none", fontWeight: 600 }}
                          >
                            {p.label}
                          </a>
                          <div style={{ fontSize: "10.5px", color: "#9ca3af" }}>{p.path}</div>
                        </td>
                        <td style={{ padding: "7px 4px", textAlign: "right", color: "#6b7280" }}>
                          {p.sharePct}%
                        </td>
                        <td style={{ padding: "7px 4px", textAlign: "right", whiteSpace: "nowrap" }}>
                          {trendEl}
                        </td>
                        <td style={{ padding: "7px 4px", textAlign: "right", fontWeight: 800, color: "#111827" }}>
                          {p.views.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 右カラム：流入元・ドメイン詳細・デバイス・都道府県・0PVピックアップ・SEO */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* 流入元内訳 */}
          <div style={panelStyle}>
            <h3 style={panelTitleStyle}>🌐 流入元内訳（{stats.period.label}）</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
              {refEntries.map((r) => {
                const pct = totalRef > 0 ? Math.round((r.count / totalRef) * 100) : 0;
                return (
                  <div key={r.key}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px", marginBottom: "3px" }}>
                      <span style={{ color: "#374151", fontWeight: 600 }}>{r.label}</span>
                      <span style={{ color: "#111827", fontWeight: 700 }}>
                        {r.count.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div style={{ height: "7px", background: "#f3f4f6", borderRadius: "999px", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: r.color, borderRadius: "999px" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 外部流入ドメイン上位 */}
            <div style={{ marginTop: "14px", paddingTop: "12px", borderTop: "1px dashed #e5e7eb" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#4b5563", marginBottom: "6px" }}>
                🔗 外部流入ドメイン詳細（AI検索・note・Bing等）
              </div>
              {stats.topReferrerDomains.length === 0 ? (
                <p style={{ margin: 0, fontSize: "11.5px", color: "#9ca3af" }}>
                  ※ドメイン別記録は本アップデート以降のアクセスから順次蓄積されます。
                </p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {stats.topReferrerDomains.slice(0, 10).map((d) => (
                    <span
                      key={d.domain}
                      style={{
                        fontSize: "11.5px",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        background: "#f3f4f6",
                        color: "#374151",
                        fontWeight: 600,
                      }}
                    >
                      {d.domain} <strong>({d.count})</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* デバイス比率 */}
          <div style={panelStyle}>
            <h3 style={panelTitleStyle}>📱 デバイス比率（{stats.period.label}）</h3>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "8px" }}>
              <span>📱 スマホ: <strong>{mobilePct}%</strong> ({stats.devices.mobile.toLocaleString()})</span>
              <span>💻 PC: <strong>{desktopPct}%</strong> ({stats.devices.desktop.toLocaleString()})</span>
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

          {/* 都道府県別アクセスランキング */}
          <div style={panelStyle}>
            <h3 style={panelTitleStyle}>🗾 都道府県別アクセス TOP 10（{stats.period.label}）</h3>
            {stats.prefRanking.length === 0 ? (
              <p style={{ margin: 0, fontSize: "12.5px", color: "#6b7280" }}>
                期間内の施設・都道府県ページ閲覧データがありません。
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                {stats.prefRanking.slice(0, 10).map((p, idx) => {
                  const pct = Math.max(5, Math.round((p.views / maxPrefViews) * 100));
                  return (
                    <div key={p.prefecture} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12.5px" }}>
                      <span style={{ width: "20px", fontWeight: 700, color: idx < 3 ? "#b8401a" : "#6b7280" }}>
                        {idx + 1}
                      </span>
                      <span style={{ width: "64px", fontWeight: 600, color: "#1f2937" }}>{p.prefecture}</span>
                      <div style={{ flex: 1, height: "8px", background: "#f3f4f6", borderRadius: "999px", overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "#059669", borderRadius: "999px" }} />
                      </div>
                      <span style={{ width: "48px", textAlign: "right", fontWeight: 700, color: "#111827" }}>
                        {p.views} PV
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 期間内 0 PV 施設のピックアップ */}
          <div style={panelStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <h3 style={{ ...panelTitleStyle, margin: 0 }}>💡 期間内 0 PV の施設（PR候補）</h3>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "#b8401a" }}>
                {stats.zeroView.count} / {stats.zeroView.totalFacilities} 施設
              </span>
            </div>
            <p style={{ margin: "0 0 10px", fontSize: "11.5px", color: "#6b7280" }}>
              選択期間中にまだ閲覧がない施設の一部です。X投稿や特集のネタ探しに活用できます。
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {stats.zeroView.sample.slice(0, 12).map((f) => (
                <a
                  key={f.id}
                  href={`/facility/${f.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: "11.5px",
                    padding: "4px 8px",
                    borderRadius: "6px",
                    background: "#fff8ef",
                    border: "1px solid #f3d6b3",
                    color: "#5c3d1e",
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                >
                  {f.name}（{f.prefecture}）
                </a>
              ))}
            </div>
          </div>

          {/* SEO ステータス・クイック確認 */}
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

const togglePillStyle = (active: boolean): React.CSSProperties => ({
  padding: "4px 10px",
  borderRadius: "6px",
  border: "none",
  background: active ? "#fff" : "transparent",
  color: active ? "#111827" : "#6b7280",
  fontSize: "11.5px",
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: active ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
});

const smallActionBtn: React.CSSProperties = {
  padding: "4px 9px",
  borderRadius: "6px",
  border: "1px solid #d1d5db",
  background: "#fff",
  color: "#1f2937",
  fontSize: "11.5px",
  fontWeight: 700,
  cursor: "pointer",
};

const dateInputStyle: React.CSSProperties = {
  padding: "3px 6px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "11.5px",
  background: "#fff",
  color: "#111827",
};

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
