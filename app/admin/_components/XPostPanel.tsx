"use client";

import { useState, useEffect, useCallback } from "react";

interface EventItem {
  id: string;
  title: string;
  date_start: string;
  date_end?: string;
  facility_name?: string;
  prefecture?: string;
  url?: string;
  category?: string;
}

interface FacilityItem {
  id: string;
  name: string;
  prefecture: string;
  copy?: string;
  description?: string;
}

function formatShortDate(iso?: string): string {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso || "";
  return `${Number(m[2])}/${Number(m[3])}`;
}

function buildEventPostText(ev: EventItem): string {
  const prefTag = ev.prefecture ? ` #${ev.prefecture.replace(/[都府県]$/, "")}` : "";
  const prefBadge = ev.prefecture ? `【${ev.prefecture}】` : "";
  const dateRange =
    ev.date_end && ev.date_end !== ev.date_start
      ? `${formatShortDate(ev.date_start)}〜${formatShortDate(ev.date_end)}`
      : formatShortDate(ev.date_start);
  const title = (ev.title || "").trim().slice(0, 48);
  const facility = (ev.facility_name || "").trim().slice(0, 32);

  return [
    `🏺 縄文イベント情報${prefBadge}`,
    "",
    title,
    `📅 ${dateRange}`,
    facility ? `🏛 ${facility}` : "",
    "",
    "全国の縄文イベント一覧👇",
    "https://www.jomon-portal.jp/events",
    `#縄文 #縄文イベント${prefTag}`,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n")
    .trim();
}

function buildFacilityPostText(f: FacilityItem): string {
  const prefTag = f.prefecture ? ` #${f.prefecture.replace(/[都府県]$/, "")}` : "";
  return [
    `🏺 今日の縄文ピックアップ【${f.prefecture}】`,
    "",
    f.name,
    f.copy ? `✨ ${f.copy}` : "",
    "",
    "見どころ・アクセスはこちら👇",
    `https://www.jomon-portal.jp/facility/${f.id}`,
    `#縄文 #縄文遺跡${prefTag}`,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n")
    .trim();
}

export default function XPostPanel({ facilities }: { facilities: FacilityItem[] }) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEventIdx, setSelectedEventIdx] = useState(0);
  const [selectedFacilityIdx, setSelectedFacilityIdx] = useState(0);
  const [customEventText, setCustomEventText] = useState("");
  const [customFacilityText, setCustomFacilityText] = useState("");
  const [copiedKey, setCopiedKey] = useState<string>("");

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const data = await res.json();
      const todayStr = new Date().toISOString().slice(0, 10);
      const list: EventItem[] = Array.isArray(data)
        ? data.filter((e: EventItem) => (e.date_end || e.date_start || "") >= todayStr)
        : [];
      setEvents(list);
      if (list.length > 0) {
        const randIdx = Math.floor(Math.random() * list.length);
        setSelectedEventIdx(randIdx);
        setCustomEventText(buildEventPostText(list[randIdx]));
      }
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (facilities.length > 0 && !customFacilityText) {
      const randIdx = Math.floor(Math.random() * facilities.length);
      setSelectedFacilityIdx(randIdx);
      setCustomFacilityText(buildFacilityPostText(facilities[randIdx]));
    }
  }, [facilities, customFacilityText]);

  const handleSelectEvent = (idx: number) => {
    setSelectedEventIdx(idx);
    if (events[idx]) setCustomEventText(buildEventPostText(events[idx]));
  };

  const handleShuffleEvent = () => {
    if (events.length === 0) return;
    const next = Math.floor(Math.random() * events.length);
    handleSelectEvent(next);
  };

  const handleShuffleFacility = () => {
    if (facilities.length === 0) return;
    const next = Math.floor(Math.random() * facilities.length);
    setSelectedFacilityIdx(next);
    setCustomFacilityText(buildFacilityPostText(facilities[next]));
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 2000);
    } catch {
      // ignore
    }
  };

  const openXIntent = (text: string) => {
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: "20px", color: "#1f2937" }}>
          𝕏 公式アカウント投稿アシスタント（完全無料・1クリック）
        </h2>
        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6b7280" }}>
          自動収集された最新イベントや全国{facilities.length}カ所の遺跡から投稿文を自動生成します。「𝕏 で投稿する」を押すと文面入力済みの投稿画面が開きます。
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "20px",
        }}
      >
        {/* カード1: 縄文イベント投稿 */}
        <div style={boxStyle}>
          <div style={headerRowStyle}>
            <h3 style={titleStyle}>📅 縄文イベント投稿（開催中 {events.length}件）</h3>
            <button type="button" onClick={handleShuffleEvent} style={subBtnStyle}>
              🎲 ランダム選出
            </button>
          </div>

          {loading ? (
            <p style={{ fontSize: "13px", color: "#6b7280" }}>読み込み中...</p>
          ) : events.length === 0 ? (
            <p style={{ fontSize: "13px", color: "#6b7280" }}>開催中のイベントがありません。</p>
          ) : (
            <>
              <select
                value={selectedEventIdx}
                onChange={(e) => handleSelectEvent(Number(e.target.value))}
                style={selectStyle}
              >
                {events.map((ev, i) => (
                  <option key={ev.id} value={i}>
                    [{ev.prefecture || "全国"}] {ev.title} ({formatShortDate(ev.date_start)})
                  </option>
                ))}
              </select>

              <textarea
                value={customEventText}
                onChange={(e) => setCustomEventText(e.target.value)}
                rows={9}
                style={textareaStyle}
              />

              <div style={actionRowStyle}>
                <button
                  type="button"
                  onClick={() => openXIntent(customEventText)}
                  style={xBtnStyle}
                >
                  𝕏 で投稿する →
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(customEventText, "event")}
                  style={copyBtnStyle}
                >
                  {copiedKey === "event" ? "✅ コピー済み" : "📋 文面コピー"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* カード2: 今日のピックアップ遺跡投稿 */}
        <div style={boxStyle}>
          <div style={headerRowStyle}>
            <h3 style={titleStyle}>🏺 今日のピックアップ遺跡（全{facilities.length}件）</h3>
            <button type="button" onClick={handleShuffleFacility} style={subBtnStyle}>
              🎲 別の遺跡にする
            </button>
          </div>

          {facilities.length > 0 && (
            <>
              <select
                value={selectedFacilityIdx}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setSelectedFacilityIdx(idx);
                  if (facilities[idx]) setCustomFacilityText(buildFacilityPostText(facilities[idx]));
                }}
                style={selectStyle}
              >
                {facilities.map((f, i) => (
                  <option key={f.id} value={i}>
                    No.{f.id} [{f.prefecture}] {f.name}
                  </option>
                ))}
              </select>

              <textarea
                value={customFacilityText}
                onChange={(e) => setCustomFacilityText(e.target.value)}
                rows={9}
                style={textareaStyle}
              />

              <div style={actionRowStyle}>
                <button
                  type="button"
                  onClick={() => openXIntent(customFacilityText)}
                  style={xBtnStyle}
                >
                  𝕏 で投稿する →
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(customFacilityText, "facility")}
                  style={copyBtnStyle}
                >
                  {copiedKey === "facility" ? "✅ コピー済み" : "📋 文面コピー"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

const boxStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "18px",
  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const headerRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "8px",
  flexWrap: "wrap",
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "15px",
  fontWeight: 700,
  color: "#111827",
};

const selectStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  fontSize: "13px",
  background: "#f9fafb",
};

const textareaStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  fontSize: "13px",
  lineHeight: 1.6,
  fontFamily: "inherit",
  resize: "vertical",
  boxSizing: "border-box",
};

const actionRowStyle: React.CSSProperties = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
};

const xBtnStyle: React.CSSProperties = {
  flex: 1,
  minWidth: "150px",
  padding: "10px 16px",
  backgroundColor: "#111827",
  color: "#fff",
  border: "none",
  borderRadius: "999px",
  fontWeight: 700,
  fontSize: "13.5px",
  cursor: "pointer",
};

const copyBtnStyle: React.CSSProperties = {
  padding: "10px 14px",
  backgroundColor: "#f3f4f6",
  color: "#374151",
  border: "1px solid #d1d5db",
  borderRadius: "999px",
  fontWeight: 600,
  fontSize: "13px",
  cursor: "pointer",
};

const subBtnStyle: React.CSSProperties = {
  padding: "6px 10px",
  backgroundColor: "#fef3c7",
  color: "#92400e",
  border: "1px solid #fcd34d",
  borderRadius: "6px",
  fontWeight: 700,
  fontSize: "12px",
  cursor: "pointer",
};
