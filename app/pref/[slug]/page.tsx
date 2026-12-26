import type { Metadata } from 'next';
import Link from 'next/link';
import PrefBrowseContextLink from './_components/PrefBrowseContextLink';
import { notFound } from 'next/navigation';
import facilitiesRaw from '@/app/data/facilities.json';
import eventsRaw from '@/app/data/events.json';
import { getPrefBySlug, PREFECTURES } from '@/app/data/prefectures';
import styles from '../page.module.css';

interface FacilityItem {
  id: string;
  name: string;
  prefecture: string;
  region: string;
  facilityType?: string;
  address?: string;
  description?: string;
  thumbnail?: string;
  tags?: string[];
  access?: { rank?: string };
}

interface EventItem {
  id: string;
  title: string;
  date_start: string;
  date_end?: string;
  prefecture: string;
  facility_name: string;
  url: string;
}

const BASE_URL = 'https://www.jomon-portal.jp';

export function generateStaticParams() {
  return PREFECTURES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pref = getPrefBySlug(slug);
  if (!pref) return { title: '都道府県が見つかりません' };

  const facilities = (facilitiesRaw as FacilityItem[]).filter((f) => f.prefecture === pref.name);
  const sampleNames = facilities
    .slice(0, 3)
    .map((f) => f.name)
    .join('・');

  const title = `【${pref.name}】縄文遺跡・博物館一覧（${facilities.length}カ所）｜アクセス・見どころ | JOMON PORTAL`;
  const description = `${pref.name}（${pref.regionLabel}エリア）にある実在の縄文遺跡・博物館（${sampleNames}など全${facilities.length}施設）の見どころ・公式サイト・アクセス情報をまとめて紹介。`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/pref/${pref.slug}` },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/pref/${pref.slug}`,
      type: 'website',
      siteName: 'JOMON PORTAL（縄文ポータル）',
      locale: 'ja_JP',
      images: [
        {
          url: `/images/ogp_jomon_portal.jpg?v=${facilities.length}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@Jomon_Portal',
      creator: '@Jomon_Portal',
      title,
      description,
      images: [`/images/ogp_jomon_portal.jpg?v=${facilities.length}`],
    },
  };
}

export default async function PrefecturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pref = getPrefBySlug(slug);
  if (!pref) notFound();

  const allFacilities = facilitiesRaw as FacilityItem[];
  const facilities = allFacilities.filter((f) => f.prefecture === pref.name);

  const countByPref: Record<string, number> = {};
  allFacilities.forEach((f) => {
    countByPref[f.prefecture] = (countByPref[f.prefecture] || 0) + 1;
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const prefEvents = (eventsRaw as EventItem[])
    .filter((ev) => ev.prefecture === pref.name && (ev.date_end || ev.date_start) >= todayStr)
    .sort((a, b) => a.date_start.localeCompare(b.date_start))
    .slice(0, 6);

  const neighborPrefs = PREFECTURES.filter(
    (p) => p.region === pref.region && p.slug !== pref.slug
  );

  const worldHeritageCount = facilities.filter((f) => (f.tags || []).includes('世界遺産')).length;
  const nationalTreasureCount = facilities.filter((f) => (f.tags || []).includes('国宝')).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${BASE_URL}/pref/${pref.slug}#collection`,
        name: `${pref.name}の縄文遺跡・博物館一覧`,
        url: `${BASE_URL}/pref/${pref.slug}`,
        inLanguage: 'ja',
      },
      {
        '@type': 'ItemList',
        name: `${pref.name}の縄文遺跡・博物館`,
        itemListElement: facilities.map((f, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: f.name,
          url: `${BASE_URL}/facility/${f.id}`,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ホーム', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '都道府県から探す', item: `${BASE_URL}/pref` },
          { '@type': 'ListItem', position: 3, name: pref.name, item: `${BASE_URL}/pref/${pref.slug}` },
        ],
      },
    ],
  };

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <Link href="/pref">都道府県から探す</Link>
        {' / '}
        <span>{pref.name}</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.heroMetaRow}>
          <span className={styles.heroBadge}>🗾 {pref.regionLabel}エリア</span>
          <span className={styles.heroBadge}>🏛 全{facilities.length}施設</span>
          {worldHeritageCount > 0 && (
            <span className={styles.heroBadge}>🌍 世界遺産 {worldHeritageCount}件</span>
          )}
          {nationalTreasureCount > 0 && (
            <span className={styles.heroBadge}>👑 国宝関連 {nationalTreasureCount}件</span>
          )}
        </div>
        <h1 className={styles.h1}>{pref.name}の縄文遺跡・博物館まとめ（{facilities.length}選）</h1>
        <p className={styles.lead}>
          {pref.name}にある実在の縄文遺跡・博物館・資料館を一覧で紹介しています。各施設ページでは公式サイトへのリンク、電車・車でのアクセスランク、周辺の縄文スポットも確認できます。
        </p>
        <div className={styles.heroActions}>
          <Link href="/map" className={styles.ctaGhost}>
            🗺 日本地図で見る
          </Link>
          <Link href="/stamps" className={styles.ctaGhost}>
            📒 スタンプ帳で記録
          </Link>
          <Link href="/dogu" className={styles.ctaGhost}>
            🏺 土偶に会う
          </Link>
        </div>
      </header>

      {/* その都道府県の開催中・予定イベント */}
      {prefEvents.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.h2}>📅 {pref.name}で開催中・予定の縄文イベント</h2>
          <ul className={styles.eventList}>
            {prefEvents.map((ev) => (
              <li key={ev.id} className={styles.eventItem}>
                <div>
                  <span className={styles.eventDate}>
                    {ev.date_start}
                    {ev.date_end && ev.date_end !== ev.date_start ? `〜${ev.date_end}` : ''}
                  </span>
                  <a
                    href={ev.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.eventTitle}
                  >
                    {ev.title} ↗
                  </a>
                </div>
                <span style={{ fontSize: '12px', color: '#78614a', fontWeight: 700 }}>
                  🏛 {ev.facility_name}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 施設一覧（見学可能スポットをメイン表示、現地非公開アーカイブは折りたたみ） */}
      {(() => {
        const visitableFacilities = facilities.filter((f) => f.facilityType !== 'archive');
        const archiveFacilities = facilities.filter((f) => f.facilityType === 'archive');
        const prefNavItems = visitableFacilities.map((f) => ({
          id: f.id,
          name: f.name,
          prefecture: f.prefecture || pref.name,
        }));
        return (
          <>
            <section className={styles.section}>
              <h2 className={styles.h2}>
                🏛 {pref.name}の縄文遺跡・博物館（{visitableFacilities.length}件）
              </h2>
              <div className={styles.facilityGrid}>
                {visitableFacilities.map((fac) => (
                  <PrefBrowseContextLink
                    key={fac.id}
                    href={`/facility/${fac.id}`}
                    className={styles.facilityCard}
                    label={pref.name}
                    items={prefNavItems}
                  >
                    <div className={styles.thumbWrap}>
                      <img
                        src={fac.thumbnail || '/images/survivor-icons/landmark_village.png'}
                        alt={fac.name}
                        className={styles.thumbImg}
                        loading="lazy"
                      />
                      {fac.access?.rank && (
                        <span className={styles.rankPill}>アクセス {fac.access.rank}</span>
                      )}
                    </div>
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{fac.name}</h3>
                      {fac.tags && fac.tags.length > 0 && (
                        <div className={styles.tagList}>
                          {fac.tags.map((t) => (
                            <span key={t} className={styles.tag}>
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                      {fac.description && <p className={styles.cardDesc}>{fac.description}</p>}
                      {fac.address && <p className={styles.cardAddr}>{fac.address}</p>}
                      <span className={styles.cardMore}>詳細・アクセス・公式サイトを見る →</span>
                    </div>
                  </PrefBrowseContextLink>
                ))}
              </div>
            </section>

            {archiveFacilities.length > 0 && (
              <section className={styles.section}>
                <details
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '14px',
                    padding: '14px 18px',
                  }}
                >
                  <summary
                    style={{
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '15px',
                      color: '#334155',
                      listStyle: 'none',
                    }}
                  >
                    📜 {pref.name}の遺跡アーカイブ（現地非公開・収蔵館案内：{archiveFacilities.length}件） ▾
                  </summary>
                  <p style={{ margin: '10px 0 14px', fontSize: '13px', color: '#475569', lineHeight: 1.6 }}>
                    宅地化・保存等のため現地見学はできませんが、出土品が博物館・資料館等で公開されている重要な遺跡の記録です（クリックで収蔵館・解説ページへ）。
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {archiveFacilities.map((fac) => (
                      <Link
                        key={fac.id}
                        href={`/facility/${fac.id}`}
                        style={{
                          display: 'inline-block',
                          padding: '6px 12px',
                          borderRadius: '999px',
                          background: '#ffffff',
                          border: '1px solid #cbd5e1',
                          color: '#334155',
                          fontSize: '13px',
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        📜 {fac.name}
                      </Link>
                    ))}
                  </div>
                </details>
              </section>
            )}
          </>
        );
      })()}

      {/* 同じ地方の近隣都道府県 */}
      {neighborPrefs.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.h2}>🗾 {pref.regionLabel}エリアのほかの都道府県</h2>
          <div className={styles.prefGrid}>
            {neighborPrefs.map((np) => (
              <Link key={np.slug} href={`/pref/${np.slug}`} className={styles.prefChip}>
                <span>{np.name}</span>
                <span className={styles.prefCount}>{countByPref[np.name] || 0}件</span>
              </Link>
            ))}
          </div>
          <p style={{ margin: '14px 0 0', fontSize: '13px' }}>
            <Link href="/pref" style={{ color: '#b8401a', fontWeight: 700, textDecoration: 'none' }}>
              → 全47都道府県の縄文遺跡一覧を見る
            </Link>
          </p>
        </section>
      )}
    </main>
  );
}
