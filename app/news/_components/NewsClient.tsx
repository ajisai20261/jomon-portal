'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import styles from '../page.module.css';

export type NewsCategory = '発掘・新発見' | '研究・分析' | '文化財・指定' | 'トピック';

export interface JomonNewsItem {
  id: string;
  title: string;
  summary?: string;
  url: string;
  source_name: string;
  published_at: string;
  category: NewsCategory;
  prefecture?: string;
  region?: string;
  facility_id?: string;
  facility_name?: string;
}

const CATEGORIES: Array<{ key: 'ALL' | NewsCategory; label: string; icon: string }> = [
  { key: 'ALL', label: 'すべて', icon: '🗞️' },
  { key: '発掘・新発見', label: '発掘・新発見', icon: '⛏️' },
  { key: '研究・分析', label: '研究・分析', icon: '🔬' },
  { key: '文化財・指定', label: '文化財・指定', icon: '🏛️' },
  { key: 'トピック', label: 'トピック', icon: '📰' },
];

const REGION_OPTIONS = [
  { value: 'ALL', label: '全国すべて' },
  { value: 'Hokkaido', label: '北海道' },
  { value: 'Tohoku', label: '東北' },
  { value: 'Kanto', label: '関東' },
  { value: 'Chubu', label: '中部' },
  { value: 'Kinki', label: '近畿' },
  { value: 'ChugokuShikoku', label: '中国・四国' },
  { value: 'KyushuOkinawa', label: '九州・沖縄' },
];

function formatDateShort(dateStr: string): string {
  const parts = String(dateStr || '').split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[0]}.${Number(parts[1])}.${Number(parts[2])}`;
}

function getCategoryClass(category: NewsCategory): string {
  switch (category) {
    case '発掘・新発見':
      return styles.catExcavation;
    case '研究・分析':
      return styles.catResearch;
    case '文化財・指定':
      return styles.catHeritage;
    default:
      return styles.catTopic;
  }
}

export default function NewsClient({ news }: { news: JomonNewsItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | NewsCategory>('ALL');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [keyword, setKeyword] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(30);
  const [highlightedId, setHighlightedId] = useState<string>('');

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#news-')) return;
    const targetId = hash.slice('#news-'.length);
    setHighlightedId(targetId);
    const idx = news.findIndex((n) => n.id === targetId);
    if (idx >= 30) {
      setVisibleCount(idx + 10);
    }
    const timer = setTimeout(() => {
      const el = document.getElementById(`news-${targetId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
    return () => clearTimeout(timer);
  }, [news]);

  const latestDate = news[0]?.published_at || '';

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { ALL: news.length };
    for (const item of news) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [news]);

  // 1面トップ記事（発掘・研究・文化財から最新3件をピックアップ）
  const topHeadlines = useMemo(() => {
    const priority = news.filter((n) => n.category !== 'トピック');
    return (priority.length >= 3 ? priority : news).slice(0, 3);
  }, [news]);

  const isDefaultView = selectedCategory === 'ALL' && selectedRegion === 'ALL' && !keyword.trim();

  const headlineIdSet = useMemo(() => new Set(topHeadlines.map((h) => h.id)), [topHeadlines]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return news.filter((item) => {
      // デフォルト表示時は「今日の注目ヘッドライン」掲載済みの記事を一覧から重複除外
      if (isDefaultView && headlineIdSet.has(item.id)) return false;
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (selectedRegion !== 'ALL' && item.region !== selectedRegion) return false;
      if (q) {
        const hay = `${item.title} ${item.summary || ''} ${item.source_name} ${item.prefecture || ''} ${item.facility_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [news, selectedCategory, selectedRegion, keyword, isDefaultView, headlineIdSet]);

  const displayed = filtered.slice(0, visibleCount);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="パンくずリスト">
          <Link href="/">ホーム</Link>
          <span>›</span>
          <span>縄文ニュース速報</span>
        </nav>

        <header className={styles.masthead}>
          <div className={styles.mastheadMeta}>
            <span className={styles.editionBadge}>JOMON TIMES · 毎朝自動更新</span>
            {latestDate && <span className={styles.updatedAt}>最新記事: {formatDateShort(latestDate)}</span>}
          </div>
          <h1 className={styles.title}>縄文ニュース速報</h1>
          <p className={styles.subtitle}>
            全国の発掘調査・新発見・最新研究・文化財指定などの報道ニュースを自動収集。ここを見るだけで縄文の「今」がわかります。
          </p>
        </header>

        {/* 1面トップピックアップ（デフォルト表示時のみ） */}
        {isDefaultView && topHeadlines.length > 0 && (
          <section className={styles.topSection} aria-label="注目の最新ニュース">
            <h2 className={styles.sectionHeading}>🔥 今日の注目ヘッドライン</h2>
            <div className={styles.topGrid}>
              {topHeadlines.map((item) => (
                <article key={item.id} className={styles.topCard}>
                  <div className={styles.cardHeader}>
                    <span className={`${styles.catBadge} ${getCategoryClass(item.category)}`}>{item.category}</span>
                    <time className={styles.dateText} dateTime={item.published_at}>
                      {formatDateShort(item.published_at)}
                    </time>
                  </div>
                  <h3 className={styles.topCardTitle}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.title}
                    </a>
                  </h3>
                  <div className={styles.cardFooter}>
                    <span className={styles.sourceName}>{item.source_name}</span>
                    {item.prefecture && <span className={styles.prefTag}>📍 {item.prefecture}</span>}
                  </div>
                  {item.facility_id && item.facility_name && (
                    <Link href={`/facility/${item.facility_id}`} className={styles.facilityLink}>
                      🏕 関連施設: {item.facility_name} →
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* フィルタバー */}
        <section className={styles.filterPanel} aria-label="ニュース絞り込み">
          <div className={styles.categoryTabs} role="tablist">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.key}
                className={`${styles.catTab} ${selectedCategory === cat.key ? styles.catTabActive : ''}`}
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setVisibleCount(30);
                }}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className={styles.tabCount}>{categoryCounts[cat.key] || 0}</span>
              </button>
            ))}
          </div>

          <div className={styles.subFilters}>
            <select
              className={styles.regionSelect}
              aria-label="地域で絞り込む"
              value={selectedRegion}
              onChange={(e) => {
                setSelectedRegion(e.target.value);
                setVisibleCount(30);
              }}
            >
              {REGION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <input
              type="search"
              className={styles.searchInput}
              placeholder="キーワード検索（例: 土偶、黒曜石、貝塚、青森…）"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setVisibleCount(30);
              }}
            />
          </div>
        </section>

        {/* 新聞見出し風ニュースリスト */}
        <section className={styles.feedSection} aria-label="ニュース一覧">
          <div className={styles.feedHeader}>
            <h2 className={styles.sectionHeading}>
              📰 新着ニュース一覧 <span className={styles.resultCount}>（{filtered.length}件）</span>
            </h2>
            {(selectedCategory !== 'ALL' || selectedRegion !== 'ALL' || keyword) && (
              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSelectedRegion('ALL');
                  setKeyword('');
                  setVisibleCount(30);
                }}
              >
                条件をリセット
              </button>
            )}
          </div>

          {displayed.length === 0 ? (
            <div className={styles.emptyBox}>
              <p>条件に一致する縄文ニュースが見つかりませんでした。</p>
            </div>
          ) : (
            <ul className={styles.newsList}>
              {displayed.map((item) => (
                <li
                  key={item.id}
                  id={`news-${item.id}`}
                  className={`${styles.newsRow} ${highlightedId === item.id ? styles.newsRowHighlighted : ''}`}
                >
                  <div className={styles.rowMeta}>
                    <time className={styles.dateText} dateTime={item.published_at}>
                      {formatDateShort(item.published_at)}
                    </time>
                    <span className={`${styles.catBadge} ${getCategoryClass(item.category)}`}>{item.category}</span>
                    <span className={styles.sourceName}>{item.source_name}</span>
                    {item.prefecture && <span className={styles.prefTag}>{item.prefecture}</span>}
                  </div>
                  <h3 className={styles.rowTitle}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.title}
                      <span className={styles.extIcon} aria-hidden="true">↗</span>
                    </a>
                  </h3>
                  {item.summary && !/<a\b|https?:\/\//i.test(item.summary) && (
                    <p className={styles.rowSummary}>{item.summary}</p>
                  )}
                  {item.facility_id && item.facility_name && (
                    <div className={styles.rowFacilityWrap}>
                      <Link href={`/facility/${item.facility_id}`} className={styles.facilityPill}>
                        📍 {item.facility_name} の詳細を見る →
                      </Link>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {visibleCount < filtered.length && (
            <div className={styles.moreWrap}>
              <button
                type="button"
                className={styles.moreBtn}
                onClick={() => setVisibleCount((c) => c + 30)}
              >
                さらにニュースを読み込む（残り {filtered.length - visibleCount} 件）
              </button>
            </div>
          )}
        </section>

        {/* 関連導線 */}
        <section className={styles.relatedNav} aria-label="関連コンテンツ">
          <Link href="/events" className={styles.relatedCard}>
            <span className={styles.relatedIcon}>📅</span>
            <div>
              <strong>縄文イベント・企画展情報</strong>
              <p>今週末に行ける企画展・体験イベントを探す</p>
            </div>
          </Link>
          <Link href="/map" className={styles.relatedCard}>
            <span className={styles.relatedIcon}>🗾</span>
            <div>
              <strong>全国縄文遺跡マップ</strong>
              <p>ニュースに出た遺跡や博物館の場所を地図で確認</p>
            </div>
          </Link>
          <Link href="/dogu" className={styles.relatedCard}>
            <span className={styles.relatedIcon}>🏺</span>
            <div>
              <strong>国宝・重文の土偶図鑑</strong>
              <p>全国の有名な土偶と出会える施設をチェック</p>
            </div>
          </Link>
        </section>
      </div>
    </main>
  );
}
