"use client";

import { useState, useEffect, useCallback } from "react";
import { JOMON_COURSES, type JomonCourse } from "@/app/data/courses";
import { DOGU_ENTRIES, type DoguEntry } from "@/app/data/dogu";

interface EventItem {
  id: string;
  title: string;
  description?: string;
  date_start: string;
  date_end?: string;
  facility_name?: string;
  prefecture?: string;
  url?: string;
  category?: string;
  priorityTier?: 1 | 2 | 3;
}

interface FacilityItem {
  id: string;
  name: string;
  prefecture: string;
  copy?: string;
  description?: string;
  facilityType?: string;
  tags?: string[];
}

function formatShortDate(iso?: string): string {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso || "";
  return `${Number(m[2])}/${Number(m[3])}`;
}

function toHashtag(raw?: string): string {
  const base = String(raw || "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  const source = base || String(raw || "").trim();
  const cleaned = source.replace(/[\s　・／/&＆〜～\-－―「」『』【】（）()!！?？、。,.：:｜|]/g, "");
  if (!cleaned || cleaned === "縄文") return "";
  return ` #${cleaned}`;
}

function buildEventPostText(ev: EventItem): string {
  const prefBadge = ev.prefecture ? `【${ev.prefecture}】` : "";
  const dateRange =
    ev.date_end && ev.date_end !== ev.date_start
      ? `${formatShortDate(ev.date_start)}〜${formatShortDate(ev.date_end)}`
      : formatShortDate(ev.date_start);
  const title = (ev.title || "").trim().slice(0, 48);
  const facility = (ev.facility_name || "").trim().slice(0, 32);
  const facilityTag = toHashtag(ev.facility_name);

  return [
    `🏺 縄文イベント情報${prefBadge}`,
    "",
    title,
    `📅 ${dateRange}`,
    facility ? `🏛 ${facility}` : "",
    "",
    "詳細・全国の縄文イベントはこちら👇",
    ev.id
      ? `https://www.jomon-portal.jp/events?e=${ev.id}#event-${ev.id}`
      : "https://www.jomon-portal.jp/events",
    `#縄文${facilityTag}`,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n")
    .trim();
}

function buildFacilityPostText(f: FacilityItem): string {
  const nameTag = toHashtag(f.name);
  return [
    `🏺 今日の縄文ピックアップ【${f.prefecture}】`,
    "",
    f.name,
    f.copy ? `✨ ${f.copy}` : "",
    "",
    "見どころ・アクセスはこちら👇",
    `https://www.jomon-portal.jp/facility/${f.id}`,
    `#縄文${nameTag}`,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n")
    .trim();
}

interface CoursePostPreset {
  key: string;
  label: string;
  text: string;
}

function buildCoursePostPresets(): CoursePostPreset[] {
  const specialPresets: CoursePostPreset[] = [
    {
      key: "special-new-year-2027",
      label: "🎍 2027お正月特集：初縄文に行ける場所（三が日開館＆元日散歩OK）",
      text: [
        "🎍 初詣の次は、初縄文！",
        "",
        "2027年お正月・三が日に開館する全国の縄文博物館（東博・九博・三内丸山など）と、元日から散策自由の整備済み史跡公園（看板のみ除外）をまとめました🏺",
        "",
        "全国28スポットの詳細はこちら👇",
        "https://www.jomon-portal.jp/special/new-year",
        "#初縄文 #縄文 #縄文遺跡 #お正月お出かけ",
      ].join("\n"),
    },
  ];

  const coursePresets: CoursePostPreset[] = [
    ...specialPresets,
    ...JOMON_COURSES.map((c: JomonCourse, idx: number) => ({
    key: `course-${c.slug}`,
    label: `0${idx + 1} [${c.areaBadge.split("｜")[0]}] ${c.title}`,
    text: [
      `🚃 週末おすすめ縄文モデルコース【${c.areaBadge}】`,
      "",
      c.title,
      `⏱ ${c.duration}／${c.transportLabel}`,
      "",
      "滞在目安・回り方のコツはこちら👇",
      `https://www.jomon-portal.jp/courses#${c.slug}`,
      "#縄文 #縄文遺跡 #モデルコース #週末お出かけ",
    ].join("\n"),
    })),
  ];

  coursePresets.push({
    key: "course-ekichika",
    label: "🚃 番外編：車なしOK！首都圏＆全国『駅チカ』縄文スポット特集",
    text: [
      "🚃 車なしOK！全国『駅チカ』縄文スポット特集",
      "",
      "最寄り駅から徒歩15分以内でふらっと行ける全国の縄文遺跡・博物館をまとめました！",
      "首都圏（多摩センター・王子・大森・加曽利など）から全国の世界遺産まで網羅👇",
      "https://www.jomon-portal.jp/courses#ekichika",
      "#縄文 #縄文遺跡 #駅チカ #週末お出かけ",
    ].join("\n"),
  });

  return coursePresets;
}

interface FeaturePostPreset {
  key: string;
  label: string;
  icon?: string;
  text: string;
}

function buildFeaturePostPresets(facilityCount: number): FeaturePostPreset[] {
  const baseFeatures: FeaturePostPreset[] = [
    {
      key: "feat-new-year-2027",
      label: "🎍 2027お正月特集：初縄文に行ける場所（三が日開館＆元日散歩OK）",
      icon: "/images/special/newyear-2027-ogp.jpg",
      text: [
        "🎍 初詣の次は、初縄文！",
        "",
        "2027年お正月・三が日に開館する全国の縄文博物館（東博・九博・三内丸山など）と、元日から散策自由の整備済み史跡公園（看板のみ除外）をまとめました🏺",
        "",
        "全国28スポットの詳細はこちら👇",
        "https://www.jomon-portal.jp/special/new-year",
        "#初縄文 #縄文 #縄文遺跡 #お正月お出かけ",
      ].join("\n"),
    },
    {
      key: "feat-dogu-hub",
      label: "🏺 国宝5体完全収録！「土偶に会う」アイコン図鑑",
      icon: "/images/survivor-icons/unique_jomon_venus_v2.png",
      text: [
        "🏺 気になる土偶から遺跡を探せる「土偶に会う」図鑑！",
        "",
        `国宝土偶5体（縄文のビーナス・仮面の女神・合掌土偶・中空土偶・縄文の女神）をはじめ全${DOGU_ENTRIES.length}種を収録。`,
        "「実物展示／レプリカ」の区別もひと目でわかります👇",
        "https://www.jomon-portal.jp/dogu",
        "#縄文 #土偶 #国宝 #博物館巡り",
      ].join("\n"),
    },
    {
      key: "feat-map",
      label: `🗺 全国${facilityCount}遺跡を俯瞰「日本列島 縄文遺跡マップ」`,
      text: [
        `🗺 全国${facilityCount}カ所の縄文遺跡・博物館を日本地図で一望！`,
        "",
        "世界遺産・国宝はゴールド枠で目立ち、現在地から近くの遺跡やGoogleマップ経路案内もワンタップ👇",
        "https://www.jomon-portal.jp/map",
        "#縄文 #縄文遺跡 #遺跡巡り #日本地図",
      ].join("\n"),
    },
    {
      key: "feat-stamps",
      label: "📒 登録不要「私の縄文スタンプ帳」",
      text: [
        `📒 会員登録不要・完全無料の「私の縄文スタンプ帳」`,
        "",
        `全国${facilityCount}遺跡の「行った！」「行きたい！」を記録して、7地方別の制覇率＆8段階の縄文ランク称号を集めよう！`,
        "https://www.jomon-portal.jp/stamps",
        "#縄文 #縄文遺跡 #スタンプ帳 #博物館巡り",
      ].join("\n"),
    },
    {
      key: "feat-history",
      label: "📚 縄文時代「6時期 × 地域差」総合解説ハブ",
      text: [
        "📚 1万年以上続いた縄文時代を「6時期 × 地域差」で立体解説！",
        "",
        "草創期〜晩期の変遷や、東日本vs西日本・北と南の独自ルートがひと目でわかる列島ヒートマップ付き👇",
        "https://www.jomon-portal.jp/history",
        "#縄文 #縄文時代 #考古学 #日本史",
      ].join("\n"),
    },
    {
      key: "feat-survivor",
      label: "🎮 無料ブラウザゲーム『縄文サバイバー』",
      text: [
        "🎮 1,000秒で日本列島1万年を生き延びろ！無料ブラウザゲーム『縄文サバイバー』",
        "",
        "縄文海進や鬼界アカホヤ大噴火を乗り越え、全国100以上の実在ムラを巡るサバイバルRPG。スマホ向けのやさしい「観光」モードも搭載👇",
        "https://www.jomon-portal.jp/survivor",
        "#縄文 #縄文サバイバー #ブラウザゲーム #インディーゲーム",
      ].join("\n"),
    },
    {
      key: "feat-pref",
      label: "🗾 47都道府県別 縄文遺跡・博物館まとめ",
      text: [
        `🗾 あなたの地元の縄文遺跡はいくつ？47都道府県別まとめ`,
        "",
        `全国${facilityCount}カ所の縄文遺跡・考古博物館を都道府県ごとに探せます。週末のお出かけ先探しにどうぞ👇`,
        "https://www.jomon-portal.jp/pref",
        "#縄文 #縄文遺跡 #博物館 #週末お出かけ",
      ].join("\n"),
    },
    {
      key: "feat-guide",
      label: "🧭 はじめての縄文Q&A＆初心者おすすめスポット6選",
      text: [
        "🧭 「土偶と埴輪の違いは？」「なぜ土偶は壊れているの？」",
        "",
        "縄文がはじめての方でも楽しめる入門Q&A＆子連れ・初心者におすすめの体験スポット6選をまとめました👇",
        "https://www.jomon-portal.jp/guide#beginner-qa",
        "#縄文 #土偶 #縄文時代 #自由研究",
      ].join("\n"),
    },
  ];

  const doguPresets: FeaturePostPreset[] = DOGU_ENTRIES.map((d: DoguEntry) => ({
    key: `dogu-${d.id}`,
    label: `🏺 土偶図鑑：${d.isNationalTreasure ? "【国宝】" : ""}${d.name}（${d.regionLabel}）`,
    icon: d.icon,
    text: [
      `🏺 今日の土偶ピックアップ｜${d.isNationalTreasure ? "【国宝】" : ""}${d.name}`,
      "",
      `✨ ${d.tagline}`,
      `🕰 ${d.era}／📍 ${d.regionLabel}`,
      "",
      "実物や関連展示に出会える遺跡・博物館はこちら👇",
      "https://www.jomon-portal.jp/dogu",
      `#縄文 #土偶 ${d.isNationalTreasure ? "#国宝 " : ""}#${d.name.replace(/[（）()・\s]/g, "")}`,
    ].join("\n"),
  }));

  return [...baseFeatures, ...doguPresets];
}

export default function XPostPanel({ facilities }: { facilities: FacilityItem[] }) {
  const coursePresets = buildCoursePostPresets();
  const featurePresets = buildFeaturePostPresets(facilities.length);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [zeroPvIds, setZeroPvIds] = useState<Set<string> | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEventIdx, setSelectedEventIdx] = useState(0);
  const [selectedFacilityIdx, setSelectedFacilityIdx] = useState(0);
  const [selectedCourseIdx, setSelectedCourseIdx] = useState(0);
  const [selectedFeatureIdx, setSelectedFeatureIdx] = useState(0);
  const [customEventText, setCustomEventText] = useState("");
  const [customFacilityText, setCustomFacilityText] = useState("");
  const [customCourseText, setCustomCourseText] = useState(coursePresets[0]?.text || "");
  const [customFeatureText, setCustomFeatureText] = useState(featurePresets[0]?.text || "");
  const [copiedKey, setCopiedKey] = useState<string>("");

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const data = await res.json();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().slice(0, 10);

      const closedRe = /募集終了|募集は締め切|締め切りました|締切済み|受付終了|申込終了|申し込み終了|定員に達|満員|開催終了|終了しました/;
      const exhibitOrNoReserveRe = /企画展|特別展|特別陳列|テーマ展|ミニ展示|展覧会|展示|予約不要|申込不要/;
      const needsReserveRe = /要申込|要予約|事前申込|定員|募集|ワークショップ|講座/;

      const activeList: EventItem[] = Array.isArray(data)
        ? data.filter((e: EventItem) => (e.date_end || e.date_start || "") >= todayStr)
        : [];

      const openList = activeList.filter((e) => {
        const text = `${e.title || ""} ${e.description || ""}`;
        return !closedRe.test(text);
      });
      const pool = openList.length > 0 ? openList : activeList;

      const shuffle = <T,>(arr: T[]): T[] => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };

      const tier1: EventItem[] = [];
      const tier2: EventItem[] = [];
      const tier3: EventItem[] = [];

      for (const e of pool) {
        const isOngoing = (e.date_start || "") <= todayStr;
        const text = `${e.title || ""} ${e.description || ""}`;
        const isExhibitOrWalkIn = exhibitOrNoReserveRe.test(text) && !needsReserveRe.test(e.title || "");
        if (isOngoing && isExhibitOrWalkIn) {
          tier1.push({ ...e, priorityTier: 1 });
        } else if (isOngoing || isExhibitOrWalkIn) {
          tier2.push({ ...e, priorityTier: 2 });
        } else {
          tier3.push({ ...e, priorityTier: 3 });
        }
      }

      const list = [...shuffle(tier1), ...shuffle(tier2), ...shuffle(tier3)];
      setEvents(list);
      if (list.length > 0) {
        setSelectedEventIdx(0);
        setCustomEventText(buildEventPostText(list[0]));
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

  // 過去30日間 0 PV の施設IDリストを取得（1クリック投稿の自動選出用）
  useEffect(() => {
    let active = true;
    fetch("/api/stats?days=30", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const ids = Array.isArray(data?.zeroView?.ids) ? (data.zeroView.ids as string[]) : [];
        setZeroPvIds(new Set(ids));
      })
      .catch(() => {
        if (active) setZeroPvIds(new Set());
      });
    return () => {
      active = false;
    };
  }, []);

  // 30日 0 PV かつ 看板のみ(marker)・アーカイブ(archive)・休館中・閉館を除外した候補インデックス配列
  const candidateFacilityIndices = (() => {
    if (facilities.length === 0) return [] as number[];
    const nonMarker = facilities
      .map((f, idx) => ({ f, idx }))
      .filter(
        ({ f }) =>
          f.facilityType !== "marker" &&
          f.facilityType !== "archive" &&
          !f.tags?.includes("休館中") &&
          !f.tags?.includes("閉館")
      );
    if (zeroPvIds && zeroPvIds.size > 0) {
      const zeroNonMarker = nonMarker.filter(({ f }) => zeroPvIds.has(f.id));
      if (zeroNonMarker.length > 0) return zeroNonMarker.map((x) => x.idx);
    }
    return nonMarker.length > 0 ? nonMarker.map((x) => x.idx) : facilities.map((_, i) => i);
  })();

  const [didInitZeroPvPick, setDidInitZeroPvPick] = useState(false);

  useEffect(() => {
    if (facilities.length === 0 || zeroPvIds === null || didInitZeroPvPick) return;
    const pool = candidateFacilityIndices;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSelectedFacilityIdx(pick);
    setCustomFacilityText(buildFacilityPostText(facilities[pick]));
    setDidInitZeroPvPick(true);
  }, [facilities, zeroPvIds, didInitZeroPvPick, candidateFacilityIndices]);

  const handleSelectEvent = (idx: number) => {
    setSelectedEventIdx(idx);
    if (events[idx]) setCustomEventText(buildEventPostText(events[idx]));
  };

  const handleShuffleEvent = () => {
    if (events.length === 0) return;
    // 最優先枠（開催中の企画展・展示等）が2件以上あればそこから優先シャッフル
    const tier1Count = events.filter((e) => e.priorityTier === 1).length;
    const maxRange = tier1Count >= 2 ? tier1Count : events.length;
    let next = Math.floor(Math.random() * maxRange);
    if (maxRange > 1 && next === selectedEventIdx) {
      next = (next + 1) % maxRange;
    }
    handleSelectEvent(next);
  };

  const handleShuffleFacility = () => {
    const pool = candidateFacilityIndices;
    if (pool.length === 0) return;
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && next === selectedFacilityIdx) {
      const curPos = pool.indexOf(selectedFacilityIdx);
      next = pool[(curPos + 1) % pool.length];
    }
    setSelectedFacilityIdx(next);
    setCustomFacilityText(buildFacilityPostText(facilities[next]));
  };

  const handleShuffleCourse = () => {
    if (coursePresets.length === 0) return;
    const next = Math.floor(Math.random() * coursePresets.length);
    setSelectedCourseIdx(next);
    setCustomCourseText(coursePresets[next].text);
  };

  const handleShuffleFeature = () => {
    if (featurePresets.length === 0) return;
    const next = Math.floor(Math.random() * featurePresets.length);
    setSelectedFeatureIdx(next);
    setCustomFeatureText(featurePresets[next].text);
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
            <h3 style={titleStyle}>
              🏺 今日のピックアップ遺跡（30日0PV・看板・アーカイブ除外: {candidateFacilityIndices.length}件）
            </h3>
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

              {facilities[selectedFacilityIdx] && (
                <div style={ogPreviewBoxStyle}>
                  <img
                    src={`/api/og/facility/${facilities[selectedFacilityIdx].id}`}
                    alt={`${facilities[selectedFacilityIdx].name} X投稿カードプレビュー`}
                    style={ogPreviewImgStyle}
                  />
                  <div style={ogPreviewCaptionStyle}>
                    𝕏 カードプレビュー（1200×630・地方カラー壁紙＋アイコン）
                  </div>
                </div>
              )}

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

        {/* カード3: モデルコース＆駅チカ特集投稿 */}
        <div style={boxStyle}>
          <div style={headerRowStyle}>
            <h3 style={titleStyle}>🚃 モデルコース・駅チカ特集（{coursePresets.length}本）</h3>
            <button type="button" onClick={handleShuffleCourse} style={subBtnStyle}>
              🎲 ランダム選出
            </button>
          </div>

          <select
            value={selectedCourseIdx}
            onChange={(e) => {
              const idx = Number(e.target.value);
              setSelectedCourseIdx(idx);
              if (coursePresets[idx]) setCustomCourseText(coursePresets[idx].text);
            }}
            style={selectStyle}
          >
            {coursePresets.map((c, i) => (
              <option key={c.key} value={i}>
                {c.label}
              </option>
            ))}
          </select>

          <textarea
            value={customCourseText}
            onChange={(e) => setCustomCourseText(e.target.value)}
            rows={9}
            style={textareaStyle}
          />

          <div style={actionRowStyle}>
            <button
              type="button"
              onClick={() => openXIntent(customCourseText)}
              style={xBtnStyle}
            >
              𝕏 で投稿する →
            </button>
            <button
              type="button"
              onClick={() => handleCopy(customCourseText, "course")}
              style={copyBtnStyle}
            >
              {copiedKey === "course" ? "✅ コピー済み" : "📋 文面コピー"}
            </button>
          </div>
        </div>

        {/* カード4: 土偶図鑑・サイト機能・ゲーム紹介投稿 */}
        <div style={boxStyle}>
          <div style={headerRowStyle}>
            <h3 style={titleStyle}>✨ 土偶図鑑・機能・ゲーム紹介（{featurePresets.length}種）</h3>
            <button type="button" onClick={handleShuffleFeature} style={subBtnStyle}>
              🎲 ランダム選出
            </button>
          </div>

          <select
            value={selectedFeatureIdx}
            onChange={(e) => {
              const idx = Number(e.target.value);
              setSelectedFeatureIdx(idx);
              if (featurePresets[idx]) setCustomFeatureText(featurePresets[idx].text);
            }}
            style={selectStyle}
          >
            {featurePresets.map((feat, i) => (
              <option key={feat.key} value={i}>
                {feat.label}
              </option>
            ))}
          </select>

          {featurePresets[selectedFeatureIdx]?.icon && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "8px 12px",
                borderRadius: "10px",
                background: "radial-gradient(circle at 20% 50%, #fcf9f0 0%, #f1e4ca 100%)",
                border: "1px solid #e5d5b5",
              }}
            >
              <img
                src={featurePresets[selectedFeatureIdx].icon}
                alt=""
                style={{ width: "52px", height: "52px", objectFit: "contain" }}
              />
              <span style={{ fontSize: "12px", color: "#5c4326", lineHeight: 1.45 }}>
                画像を添付してポストしたいときは、この土偶アイコンを右クリック保存して使えます！
              </span>
            </div>
          )}

          <textarea
            value={customFeatureText}
            onChange={(e) => setCustomFeatureText(e.target.value)}
            rows={9}
            style={textareaStyle}
          />

          <div style={actionRowStyle}>
            <button
              type="button"
              onClick={() => openXIntent(customFeatureText)}
              style={xBtnStyle}
            >
              𝕏 で投稿する →
            </button>
            <button
              type="button"
              onClick={() => handleCopy(customFeatureText, "feature")}
              style={copyBtnStyle}
            >
              {copiedKey === "feature" ? "✅ コピー済み" : "📋 文面コピー"}
            </button>
          </div>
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

const ogPreviewBoxStyle: React.CSSProperties = {
  borderRadius: "10px",
  overflow: "hidden",
  border: "1px solid #e5e7eb",
  background: "#f9fafb",
};

const ogPreviewImgStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  aspectRatio: "1200 / 630",
  objectFit: "cover",
};

const ogPreviewCaptionStyle: React.CSSProperties = {
  padding: "6px 10px",
  fontSize: "11.5px",
  color: "#6b7280",
  borderTop: "1px solid #e5e7eb",
  background: "#fff",
};
