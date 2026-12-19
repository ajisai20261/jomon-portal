'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SurvivorBanner from '../../components/SurvivorBanner';
import {
  loadStamps,
  STAMPS_EVENT,
  toggleWant,
  type StampState,
} from '@/app/lib/stamps';

export interface JomonEvent {
  id: string;
  title: string;
  date_start: string;
  date_end?: string;
  location_id?: string;
  facility_name: string;
  prefecture: string;
  region: string;
  url: string;
  category: string;
  description: string;
}

const REGION_MAP: Record<string, string> = {
  all: '全国',
  Hokkaido: '北海道',
  Tohoku: '東北',
  Kanto: '関東',
  Chubu: '中部',
  Kinki: '近畿',
  ChugokuShikoku: '中国・四国',
  KyushuOkinawa: '九州・沖縄',
};

const REGION_KEYS = ['all', 'Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kinki', 'ChugokuShikoku', 'KyushuOkinawa'] as const;

const REGION_COLORS: Record<string, string> = {
  all: '#1C150A',
  Hokkaido: '#1A5276',
  Tohoku: '#2E6B35',
  Kanto: '#1B6FA8',
  Chubu: '#7A5C1E',
  Kinki: '#6B3A6E',
  ChugokuShikoku: '#1A7070',
  KyushuOkinawa: '#9B2B2B',
};

type CategoryGroup = 'all' | 'exhibition' | 'experience' | 'lecture' | 'rally';
type TimeFilter = 'all' | 'ongoing' | 'soon';

const CATEGORY_TABS: Array<{ key: CategoryGroup; label: string }> = [
  { key: 'all', label: 'すべて' },
  { key: 'exhibition', label: '🎨 企画展・特別展' },
  { key: 'experience', label: '✍️ 体験・WS' },
  { key: 'lecture', label: '🎓 講演・説明会' },
  { key: 'rally', label: '🎫 ラリー・ツアー' },
];

const CATEGORY_ICONS: Record<string, string> = {
  企画展: '🎨',
  特別展: '🎨',
  体験: '✍️',
  体験イベント: '✍️',
  ワークショップ: '✍️',
  講座: '🎓',
  講演会: '🎓',
  現地説明会: '🧭',
  'ラリー・ツアー': '🎫',
  特別公開: '✨',
  イベント: '📅',
  その他: '📋',
};

function mapCategoryGroup(cat: string): CategoryGroup {
  if (/企画展|特別展|展覧会|特別公開/.test(cat)) return 'exhibition';
  if (/体験|ワークショップ/.test(cat)) return 'experience';
  if (/講演|講座|現地説明会/.test(cat)) return 'lecture';
  if (/ラリー|ツアー/.test(cat)) return 'rally';
  return 'exhibition';
}

export default function EventsClient({ initialEvents }: { initialEvents: JomonEvent[] }) {
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryGroup>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [query, setQuery] = useState<string>('');
  const [stamps, setStamps] = useState<StampState>({ visited: [], want: [], updatedAt: '' });

  useEffect(() => {
    setStamps(loadStamps());
    const onChange = () => setStamps(loadStamps());
    window.addEventListener(STAMPS_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(STAMPS_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const parseLocalDate = (dateStr: string): Date => {
    const m = String(dateStr || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return new Date(dateStr);
  };

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const upcoming: JomonEvent[] = [];
    const past: JomonEvent[] = [];

    initialEvents.forEach((event) => {
      const endDate = parseLocalDate(event.date_end || event.date_start);
      endDate.setHours(23, 59, 59, 999);
      if (endDate < today) past.push(event);
      else upcoming.push(event);
    });

    upcoming.sort((a, b) => parseLocalDate(a.date_start).getTime() - parseLocalDate(b.date_start).getTime());
    past.sort((a, b) => parseLocalDate(b.date_end || b.date_start).getTime() - parseLocalDate(a.date_end || a.date_start).getTime());

    return { upcomingEvents: upcoming, pastEvents: past };
  }, [initialEvents, today]);

  const isOngoing = (ev: JomonEvent): boolean => {
    const s = parseLocalDate(ev.date_start);
    const e = parseLocalDate(ev.date_end || ev.date_start);
    s.setHours(0, 0, 0, 0);
    e.setHours(23, 59, 59, 999);
    return s <= today && today <= e;
  };

  const isStartingSoon = (ev: JomonEvent): boolean => {
    const s = parseLocalDate(ev.date_start);
    s.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((s.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 14;
  };

  const matchesFilters = (ev: JomonEvent, applyTime: boolean): boolean => {
    if (selectedRegion !== 'all' && ev.region !== selectedRegion) return false;
    if (selectedCategory !== 'all' && mapCategoryGroup(ev.category) !== selectedCategory) return false;
    if (applyTime) {
      if (timeFilter === 'ongoing' && !isOngoing(ev)) return false;
      if (timeFilter === 'soon' && isOngoing(ev)) return false;
    }
    const q = query.trim().toLowerCase();
    if (q) {
      const hay = `${ev.title} ${ev.facility_name} ${ev.prefecture} ${ev.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  const filteredUpcoming = useMemo(
    () => upcomingEvents.filter((e) => matchesFilters(e, true)),
    [upcomingEvents, selectedRegion, selectedCategory, timeFilter, query]
  );

  const filteredPast = useMemo(
    () => pastEvents.filter((e) => matchesFilters(e, false)),
    [pastEvents, selectedRegion, selectedCategory, query]
  );

  const ongoingCount = useMemo(
    () => upcomingEvents.filter((e) => isOngoing(e)).length,
    [upcomingEvents]
  );

  const futureCount = upcomingEvents.length - ongoingCount;

  const [highlightedId, setHighlightedId] = useState<string>('');

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#event-')) return;
    const targetId = hash.slice('#event-'.length);
    setHighlightedId(targetId);
    const timer = setTimeout(() => {
      const el = document.getElementById(`event-${targetId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => clearTimeout(timer);
  }, []);

  const EventCard = ({ event, isPast }: { event: JomonEvent; isPast: boolean }) => {
    const regionColor = REGION_COLORS[event.region] || '#666';
    const ongoing = !isPast && isOngoing(event);
    const soon = !isPast && !ongoing && isStartingSoon(event);
    const startDate = parseLocalDate(event.date_start);
    const endDate = event.date_end ? parseLocalDate(event.date_end) : startDate;
    const dow = ['日', '月', '火', '水', '木', '金', '土'];
    const startStr = `${startDate.getFullYear()}/${startDate.getMonth() + 1}/${startDate.getDate()}(${dow[startDate.getDay()]})`;
    const endStr =
      event.date_end && event.date_end !== event.date_start
        ? `${endDate.getMonth() + 1}/${endDate.getDate()}(${dow[endDate.getDay()]})`
        : null;
    const isWant = Boolean(event.location_id && stamps.want.includes(event.location_id));

    const isHighlighted = highlightedId === event.id;

    return (
      <div
        id={`event-${event.id}`}
        style={{
          backgroundColor: isHighlighted ? 'rgba(217, 119, 6, 0.22)' : 'var(--bg-card)',
          border: isHighlighted
            ? '2px solid #f59e0b'
            : ongoing
              ? '1.5px solid rgba(21, 128, 61, 0.45)'
              : '1px solid var(--glass-border)',
          boxShadow: isHighlighted ? '0 0 0 4px rgba(245, 158, 11, 0.24)' : undefined,
          scrollMarginTop: '76px',
          borderRadius: '14px',
          padding: '14px 16px',
          marginBottom: '12px',
          transition: 'transform 0.18s ease, box-shadow 0.18s ease',
          opacity: isPast ? 0.5 : 1,
          filter: isPast ? 'grayscale(0.45)' : 'none',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {ongoing && (
            <span
              style={{
                backgroundColor: '#15803d',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              🟢 開催中
            </span>
          )}
          {soon && (
            <span
              style={{
                backgroundColor: '#b8401a',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              🔥 まもなく開催
            </span>
          )}
          {isPast && (
            <span
              style={{
                backgroundColor: '#888',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              終了
            </span>
          )}
          <span
            style={{
              backgroundColor: '#f5efe4',
              color: '#4a3520',
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {CATEGORY_ICONS[event.category] || '📅'} {event.category}
          </span>
          <span
            style={{
              backgroundColor: regionColor,
              color: '#fff',
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {event.prefecture || REGION_MAP[event.region] || '全国'}
          </span>
        </div>

        <h3
          style={{
            margin: '0 0 6px 0',
            fontSize: '15px',
            fontWeight: 800,
            color: 'var(--text-primary)',
            lineHeight: 1.4,
          }}
        >
          {event.title}
        </h3>

        <p
          style={{
            margin: '0 0 6px 0',
            fontSize: '12.5px',
            fontWeight: 700,
            color: '#7a5c1e',
          }}
        >
          📅 {startStr}
          {endStr && ` 〜 ${endStr}`}
        </p>

        {event.description && event.description !== event.title && (
          <p
            style={{
              margin: '0 0 10px 0',
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
            }}
          >
            {event.description}
          </p>
        )}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {event.location_id ? (
            <>
              <Link
                href={`/facility/${event.location_id}`}
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '5px 10px',
                  backgroundColor: 'var(--accent-forest)',
                  color: '#fff',
                  borderRadius: '8px',
                  textDecoration: 'none',
                }}
              >
                🏛 {event.facility_name} →
              </Link>
              <button
                type="button"
                onClick={() => setStamps(toggleWant(event.location_id!))}
                aria-pressed={isWant}
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '5px 10px',
                  borderRadius: '8px',
                  border: isWant ? '1px solid #d97706' : '1px solid rgba(139, 98, 52, 0.35)',
                  backgroundColor: isWant ? '#d97706' : '#fff',
                  color: isWant ? '#fff' : '#78350f',
                  cursor: 'pointer',
                }}
              >
                {isWant ? '⭐ 行きたい済' : '⭐ 行きたい！'}
              </button>
            </>
          ) : (
            <span
              style={{
                fontSize: '12px',
                padding: '5px 10px',
                backgroundColor: '#eee8dc',
                color: '#5c4932',
                borderRadius: '8px',
                fontWeight: 600,
              }}
            >
              🏛 {event.facility_name}
            </span>
          )}

          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginLeft: 'auto',
              fontSize: '12px',
              fontWeight: 800,
              padding: '5px 12px',
              backgroundColor: 'var(--accent-terracotta)',
              color: '#fff',
              borderRadius: '8px',
              textDecoration: 'none',
            }}
          >
            公式詳細 ↗
          </a>
        </div>
      </div>
    );
  };

  const now = new Date();
  const monthYearStr = `${now.getFullYear()}年${now.getMonth() + 1}月`;

  return (
    <div style={{ padding: '16px', maxWidth: '940px', margin: '0 auto' }}>
      <header style={{ marginBottom: '18px', borderBottom: '1px solid rgba(139,98,52,0.2)', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          <Link
            href="/"
            style={{ color: 'var(--accent-terracotta)', textDecoration: 'none', fontSize: '13.5px', fontWeight: 700 }}
          >
            ← トップへ
          </Link>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link
              href="/map"
              style={{
                fontSize: '12px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '999px',
                background: '#e0f2fe',
                color: '#0c4a6e',
                textDecoration: 'none',
              }}
            >
              🗺 地図で探す
            </Link>
            <Link
              href="/stamps"
              style={{
                fontSize: '12px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '999px',
                background: '#dcfce7',
                color: '#14532d',
                textDecoration: 'none',
              }}
            >
              📒 スタンプ帳（⭐{stamps.want.length}）
            </Link>
          </div>
        </div>

        <h1 style={{ margin: '0 0 6px 0', fontSize: 'clamp(20px, 5vw, 27px)', color: '#1C150A' }}>
          📅 縄文イベント・企画展タイムライン
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
          {monthYearStr} ・ 全国の登録遺跡・埋蔵文化財センター・博物館の公式情報から毎日自動更新
        </p>
      </header>

      {/* 統合フィルタパネル（時系列・カテゴリ・エリア・検索） */}
      <div
        style={{
          background: 'rgba(255, 252, 246, 0.95)',
          border: '1px solid rgba(139, 98, 52, 0.22)',
          borderRadius: '14px',
          padding: '12px',
          marginBottom: '18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {/* 1段目: 時系列タブ（いま開催中 / これから開催） */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(
            [
              { key: 'all', label: `すべて（${upcomingEvents.length}）` },
              { key: 'ongoing', label: `🟢 いま開催中（${ongoingCount}）` },
              { key: 'soon', label: `📅 これから開催（${futureCount}）` },
            ] as const
          ).map((t) => {
            const active = timeFilter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTimeFilter(t.key)}
                style={{
                  padding: '6px 13px',
                  borderRadius: '999px',
                  border: active ? '1.5px solid #b8401a' : '1px solid rgba(139,98,52,0.28)',
                  backgroundColor: active ? '#b8401a' : '#fff',
                  color: active ? '#fff' : '#4a3520',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* 2段目: カテゴリ切替 */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                style={{
                  padding: '5px 11px',
                  borderRadius: '8px',
                  border: active ? '1.5px solid #3d2817' : '1px solid rgba(139,98,52,0.24)',
                  backgroundColor: active ? '#3d2817' : '#fff',
                  color: active ? '#fef3c7' : '#4a3520',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 3段目: エリアセレクト + キーワード */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(130px, 180px) minmax(0, 1fr)', gap: '8px' }}>
          <select
            aria-label="エリアで絞り込む"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            style={{
              height: '36px',
              padding: '0 8px',
              borderRadius: '8px',
              border: '1.5px solid rgba(139,98,52,0.28)',
              background: '#fff',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#2b1f12',
            }}
          >
            {REGION_KEYS.map((r) => (
              <option key={r} value={r}>
                🗾 {REGION_MAP[r]}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="🔍 企画展名・施設名・都道府県で絞り込み..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              height: '36px',
              padding: '0 10px',
              borderRadius: '8px',
              border: '1.5px solid rgba(139,98,52,0.28)',
              background: '#fff',
              fontSize: '12.5px',
              color: '#2b1f12',
            }}
          />
        </div>
      </div>

      {/* 開催中・今後のイベント */}
      {filteredUpcoming.length > 0 ? (
        <div style={{ marginBottom: '28px' }}>
          <h2
            style={{
              margin: '0 0 12px 0',
              fontSize: 'clamp(16px, 4vw, 18px)',
              color: 'var(--accent-terracotta)',
              borderBottom: '2px solid var(--accent-terracotta)',
              paddingBottom: '6px',
            }}
          >
            🔥 該当イベント（{filteredUpcoming.length}件）
          </h2>
          {filteredUpcoming.map((event) => (
            <EventCard key={event.id} event={event} isPast={false} />
          ))}
        </div>
      ) : (
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '2px dashed var(--glass-border)',
            borderRadius: '14px',
            padding: '34px 20px',
            marginBottom: '28px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
          }}
        >
          <p style={{ fontSize: '18px', margin: '0 0 6px 0' }}>🏺</p>
          <p style={{ fontSize: '13.5px', margin: 0 }}>
            選択中の条件に一致する開催中・予定イベントはありません。条件を緩めてご覧ください。
          </p>
        </div>
      )}

      {/* 終了したイベントアーカイブ */}
      {filteredPast.length > 0 && (
        <section aria-label="終了した企画展・イベントアーカイブ" style={{ marginBottom: '30px' }}>
          <h2
            style={{
              margin: '0 0 6px 0',
              fontSize: 'clamp(15px, 3.8vw, 17px)',
              color: '#6b5a48',
              borderBottom: '1px solid #ddd',
              paddingBottom: '6px',
            }}
          >
            📜 終了した企画展・イベントアーカイブ（{filteredPast.length}件）
          </h2>
          <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#7a6a58', lineHeight: 1.5 }}>
            過去1年間に開催された縄文関連の企画展・体験イベントの記録です。巡回展や関連遺跡・博物館探しの参考にしてください。
          </p>
          {filteredPast.map((event) => (
            <EventCard key={event.id} event={event} isPast={true} />
          ))}
        </section>
      )}

      <SurvivorBanner marginTop="32px" marginBottom="20px" />
    </div>
  );
}
