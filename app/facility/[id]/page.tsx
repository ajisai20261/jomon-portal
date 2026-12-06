import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { unstable_noStore as noStore } from "next/cache";
import fs from "fs";
import path from "path";
import styles from "./page.module.css";
import newsData from "../../data/news.json";
import SurvivorBanner from "../../components/SurvivorBanner";
import FacilityPager from "./_components/FacilityPager";

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const dynamicParams = true;

interface FacilityJSON {
    id: string;
    name: string;
    [key: string]: unknown;
}

function resolveDataPath(filename: string): string {
    const prodPath = `/root/jomon-portal/app/data/${filename}`;
    if (fs.existsSync(prodPath)) return prodPath;
    return path.join(process.cwd(), 'app', 'data', filename);
}

const DATA_FACILITIES_PATH = resolveDataPath('facilities.json');
const DATA_EVENTS_PATH = resolveDataPath('events.json');

interface EventItem {
    id: string;
    title: string;
    date_start: string;
    date_end: string;
    location_id: string | null;
    facility_name: string;
    prefecture: string;
    region: string;
    url: string;
    category: string;
    description?: string;
}

const ACCESS_RANK_INFO: Record<string, { short: string; desc: string }> = {
    S: { short: "駅チカ", desc: "最寄り駅から徒歩圏内・公共交通で気軽に訪問可能" },
    A: { short: "公共交通良好", desc: "駅徒歩圏内またはバス便が多く公共交通で行きやすい" },
    B: { short: "バス・車併用", desc: "最寄り駅からバス・タクシー、または車での訪問が便利" },
    C: { short: "車推奨", desc: "郊外・山間部のためマイカーやレンタカーでの訪問を推奨" },
};

function loadActiveEvents(): EventItem[] {
    try {
        if (!fs.existsSync(DATA_EVENTS_PATH)) return [];
        const raw = JSON.parse(fs.readFileSync(DATA_EVENTS_PATH, 'utf-8')) as EventItem[];
        const jstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
        const today = jstNow.toISOString().slice(0, 10);
        return raw.filter((e) => (e.date_end || e.date_start) >= today);
    } catch {
        return [];
    }
}

function loadFacilities(): Facility[] {
    console.log('[loadFacilities] Reading from:', DATA_FACILITIES_PATH);
    try {
        const fileContent = fs.readFileSync(DATA_FACILITIES_PATH, 'utf-8');
        const data = JSON.parse(fileContent) as Facility[];
        console.log(`[loadFacilities] Loaded from: ${DATA_FACILITIES_PATH}`);
        console.log(`[loadFacilities] First 50 chars: ${fileContent.substring(0, 50)}`);
        return data;
    } catch (error) {
        console.error('[loadFacilities] Error:', error);
        return [];
    }
}

const REGION_LABELS: Record<string, string> = {
  "Hokkaido": "北海道",
  "Tohoku":   "東北",
  "Kanto":    "関東",
  "Chubu":    "中部",
  "Kinki":    "近畿",
  "ChugokuShikoku": "中国・四国",
  "KyushuOkinawa":  "九州・沖縄",
};

const REGION_COLORS: Record<string, string> = {
  "Hokkaido": "#1A5276",
  "Tohoku":   "#2E6B35",
  "Kanto":    "#1B6FA8",
  "Chubu":    "#7A5C1E",
  "Kinki":    "#6B3A6E",
  "ChugokuShikoku": "#1A7070",
  "KyushuOkinawa":  "#9B2B2B",
};

const REGION_HERO_BG: Record<string, string> = {
  "Hokkaido":       "linear-gradient(135deg, #f3f9fc 0%, #dbe9f4 100%)",
  "Tohoku":         "linear-gradient(135deg, #f4faf3 0%, #dcebd7 100%)",
  "Kanto":          "linear-gradient(135deg, #f3f8fc 0%, #dbe7f2 100%)",
  "Chubu":          "linear-gradient(135deg, #fcf9ef 0%, #efe1c2 100%)",
  "Kinki":          "linear-gradient(135deg, #faf5fb 0%, #e9dbe9 100%)",
  "ChugokuShikoku": "linear-gradient(135deg, #f2fafa 0%, #d6ebeb 100%)",
  "KyushuOkinawa":  "linear-gradient(135deg, #fdf6f3 0%, #f0dad3 100%)",
};

interface Facility {
    id: string;
    name: string;
    name_en?: string;
    region: string;
    prefecture: string;
    address: string;
    address_en?: string;
    description: string;
    description_en?: string;
    location_en?: string;
    copy?: string;
    url: string;
    thumbnail: string;
    tags: string[];
    lat?: number;
    lng?: number;
    twitter?: string;
    access_public?: string;
    access_public_en?: string;
    access_car?: string;
    access_car_en?: string;
    access?: {
        info?: string;
        advice?: string;
        train?: string;
        bus?: string;
        car?: string;
        rank: "S" | "A" | "B" | "C";
    };
}

/** 電車フィールドに「徒歩X分」が含まれ、X≤10 のとき true */
function isWalkableFromStation(train?: string): boolean {
    if (!train) return false;
    const m = train.match(/徒歩[約]*(\d+)分/);
    return m ? parseInt(m[1]) <= 10 : false;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
    // Next.js に「このページは動的である」と強制認識させる
    headers();
    noStore();
    const _dynamicBuster = Date.now();
    const _requestId = Math.random().toString(36).substring(2);

    const { id } = await params;
    const facilitiesData = loadFacilities();
    const facility = facilitiesData.find((f) => f.id === id) as Facility | undefined;
    if (!facility) return { title: '施設が見つかりません' };

    const descBase = facility.description ? (facility.description as string).substring(0, 120) : '';
    const metaDesc = `${descBase}（${facility.prefecture}）`;
    return {
        title: `${facility.name}の見どころ・アクセス情報｜JOMON PORTAL`,
        description: metaDesc,
        keywords: [facility.name, facility.prefecture, ...facility.tags, '縄文', '遺跡', '博物館', '縄文時代', 'JOMON PORTAL'],
        alternates: {
            canonical: `https://www.jomon-portal.jp/facility/${facility.id}`,
        },
        openGraph: {
            title: `${facility.name}の見どころ・アクセス情報｜JOMON PORTAL`,
            description: metaDesc,
            url: `https://www.jomon-portal.jp/facility/${facility.id}`,
            siteName: 'JOMON PORTAL',
            images: facility.thumbnail ? [{ url: `https://www.jomon-portal.jp${facility.thumbnail}`, alt: facility.name }] : [],
            locale: 'ja_JP',
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${facility.name}の見どころ・アクセス情報｜JOMON PORTAL`,
            description: metaDesc,
        },
    };
}

export default async function FacilityPage({ params }: { params: Promise<{ id: string }> }) {
    // Next.js に「このページは動的である」と強制認識させる
    headers();
    noStore();
    const _dynamicBuster = Date.now();
    const _requestId = Math.random().toString(36).substring(2);
    const { id } = await params;
    const facilitiesData = loadFacilities();
    const facilityIndex = facilitiesData.findIndex((f) => f.id === id);
    const facility = facilityIndex >= 0 ? (facilitiesData[facilityIndex] as Facility) : undefined;

    if (!facility) {
        notFound();
    }

    const totalFacilities = facilitiesData.length;
    const prevFacility = facilitiesData[(facilityIndex - 1 + totalFacilities) % totalFacilities];
    const nextFacility = facilitiesData[(facilityIndex + 1) % totalFacilities];

    const facilityNews = newsData.filter((news) => news.facilityId === id);
    const activeEvents = loadActiveEvents();
    const directEvents = activeEvents.filter((e) => e.location_id === facility.id);
    const prefEvents = directEvents.length > 0
        ? directEvents.slice(0, 4)
        : activeEvents.filter((e) => e.prefecture === facility.prefecture).slice(0, 3);
    const isDirectEventMatch = directEvents.length > 0;
    const hasSidebarContent = facilityNews.length > 0 || prefEvents.length > 0 || Boolean(facility.twitter);

    // 近くの関連施設（自分を除いて距離順3件）
    const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };
    const relatedFacilities = facility.lat != null && facility.lng != null
        ? facilitiesData
            .filter(f => f.id !== facility.id && f.lat != null && f.lng != null)
            .sort((a, b) =>
                haversine(facility.lat!, facility.lng!, a.lat!, a.lng!) -
                haversine(facility.lat!, facility.lng!, b.lat!, b.lng!)
            )
            .slice(0, 3)
        : [];

    const BASE_URL = "https://www.jomon-portal.jp";
    const regionLabel = REGION_LABELS[facility.region] ?? facility.region;

    const schemaType = facility.tags.some(t => ["博物館", "資料館"].includes(t))
        ? "Museum"
        : "LandmarksOrHistoricalBuildings";

    const jsonLd = [
        {
            "@context": "https://schema.org",
            "@type": [schemaType, "TouristAttraction"],
            "name": facility.name,
            "description": facility.description,
            "url": facility.url || `${BASE_URL}/facility/${facility.id}/`,
            "image": facility.thumbnail ? `${BASE_URL}${facility.thumbnail}` : undefined,
            "address": {
                "@type": "PostalAddress",
                "addressLocality": facility.prefecture,
                "streetAddress": facility.address,
                "addressCountry": "JP"
            },
            "geo": facility.lat && facility.lng ? {
                "@type": "GeoCoordinates",
                "latitude": facility.lat,
                "longitude": facility.lng,
            } : undefined,
            "touristType": "縄文時代の歴史・文化に関心がある方",
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "ホーム", "item": BASE_URL },
                { "@type": "ListItem", "position": 2, "name": `${regionLabel}の縄文遺跡`, "item": `${BASE_URL}/?region=${facility.region}` },
                { "@type": "ListItem", "position": 3, "name": facility.prefecture, "item": `${BASE_URL}/?pref=${encodeURIComponent(facility.prefecture)}` },
                { "@type": "ListItem", "position": 4, "name": facility.name, "item": `${BASE_URL}/facility/${facility.id}/` },
            ],
        },
    ];

    return (
        <main className={styles.container}>
            {/* 構造化データの埋め込み */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {/* パンくずリスト */}
            <nav aria-label="パンくずリスト" className={styles.breadcrumb}>
                <ol className={styles.breadcrumbList}>
                    <li className={styles.breadcrumbItem}>
                        <Link href="/" className={styles.breadcrumbLink}>ホーム</Link>
                    </li>
                    <li className={styles.breadcrumbItem}>
                        <Link href={`/?region=${facility.region}`} className={styles.breadcrumbLink}>
                            {regionLabel}
                        </Link>
                    </li>
                    <li className={styles.breadcrumbItem}>
                        <Link href={`/?pref=${encodeURIComponent(facility.prefecture)}`} className={styles.breadcrumbLink}>
                            {facility.prefecture}
                        </Link>
                    </li>
                    <li className={styles.breadcrumbItem} aria-current="page">
                        <span className={styles.breadcrumbCurrent}>{facility.name}</span>
                    </li>
                </ol>
            </nav>

            {/* 前後の遺跡ナビ（スワイプ・矢印キー・クリック対応） */}
            <FacilityPager
                prev={{ id: prevFacility.id, name: prevFacility.name, prefecture: prevFacility.prefecture }}
                next={{ id: nextFacility.id, name: nextFacility.name, prefecture: nextFacility.prefecture }}
                currentId={facility.id}
                total={totalFacilities}
            />

            <article className={styles.article}>
                {/* Header Section */}
                <header className={styles.header}>
                    <h1 className={styles.title}>{facility.name}</h1>
                    <div className={styles.regionMeta}>
                        <span
                            className={styles.regionTag}
                            style={{ backgroundColor: REGION_COLORS[facility.region] ?? '#666' }}
                        >
                            {REGION_LABELS[facility.region]}
                        </span>
                        <span className={styles.prefLabel}>{facility.prefecture}</span>
                        {facility.tags.map(tag => (
                            <span key={tag} className={styles.tag}>{tag}</span>
                        ))}
                    </div>
                    <p className={styles.location}>📍 {facility.address}</p>
                </header>

                {/* Thumbnail / Zukan Hero Section */}
                <div
                    className={styles.heroShowcase}
                    style={{
                        background:
                            REGION_HERO_BG[facility.region] ??
                            "linear-gradient(135deg, #fcf8f0 0%, #eadec8 100%)",
                    }}
                >
                    <div className={styles.iconStage}>
                        <span
                            className={styles.stageWatermark}
                            aria-hidden="true"
                            style={{ color: REGION_COLORS[facility.region] ?? "#7A5C1E" }}
                        >
                            {regionLabel}
                        </span>
                        <div
                            className={styles.stageRing}
                            style={{ borderColor: `${REGION_COLORS[facility.region] ?? "#8b6234"}38` }}
                        />
                        <div className={styles.stageShadow} aria-hidden="true" />
                        <div className={styles.stageImageBox}>
                            <Image
                                src={facility.thumbnail || '/images/survivor-icons/landmark_village.png'}
                                alt={`${facility.name} の遺跡アイコン`}
                                fill
                                className={styles.image}
                                priority
                            />
                        </div>
                    </div>

                    <div className={styles.heroSummary}>
                        <div className={styles.heroBadgeRow}>
                            <span className={styles.heroIndexBadge}>図鑑 No.{facility.id}</span>
                            <span
                                className={styles.heroRegionBadge}
                                style={{ color: REGION_COLORS[facility.region] ?? "#7A5C1E" }}
                            >
                                {regionLabel}エリア
                            </span>
                        </div>
                        <p className={styles.heroCatchCopy}>
                            {facility.copy || `${facility.prefecture}の縄文文化を伝える史跡・施設`}
                        </p>
                        <div className={styles.quickFacts}>
                            <div className={styles.factChip}>
                                <span className={styles.factLabel}>📍 エリア</span>
                                <span className={styles.factValue}>{facility.prefecture}</span>
                            </div>
                            {facility.lat != null && facility.lng != null && (
                                <div className={styles.factChip}>
                                    <span className={styles.factLabel}>🧭 座標</span>
                                    <span className={styles.factValue}>
                                        N {facility.lat.toFixed(4)}° / E {facility.lng.toFixed(4)}°
                                    </span>
                                </div>
                            )}
                            {facility.access?.rank && (
                                <div className={styles.factChip}>
                                    <span className={styles.factLabel}>🚃 アクセス目安</span>
                                    <span className={styles.factValue}>
                                        ランク {facility.access.rank}
                                        {ACCESS_RANK_INFO[facility.access.rank]
                                            ? `（${ACCESS_RANK_INFO[facility.access.rank].short}）`
                                            : ""}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className={styles.actionButtons}>
                    {facility.url ? (
                        <a
                            href={facility.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.actionBtn}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <line x1="10" y1="14" x2="21" y2="3"></line>
                            </svg>
                            公式サイト
                        </a>
                    ) : (
                        <span className={styles.actionBtnDisabled}>公式サイト（準備中）</span>
                    )}
                    {(facility.address || (facility.lat && facility.lng)) ? (
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                facility.address ? `${facility.name} ${facility.address}` : `${facility.lat},${facility.lng}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.actionBtn} ${styles.actionBtnMap}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                <circle cx="12" cy="10" r="3"></circle>
                            </svg>
                            地図アプリで開く
                        </a>
                    ) : null}
                </div>

                {/* Main Content */}
                <div className={hasSidebarContent ? styles.contentGrid : styles.contentGridSingle}>
                    <section className={styles.mainInfo}>
                        <h2 className={styles.sectionTitle}>施設概要</h2>
                        <p
                            style={{
                                margin: "0 0 14px",
                                padding: "12px 14px",
                                borderRadius: "10px",
                                background: "rgba(252, 248, 240, 0.9)",
                                borderLeft: `3.5px solid ${REGION_COLORS[facility.region] ?? "#b8401a"}`,
                                fontSize: "0.92rem",
                                lineHeight: 1.7,
                                color: "#3d2817",
                            }}
                        >
                            <strong>{facility.name}</strong>は、{facility.prefecture}（{regionLabel}エリア）にある縄文時代の
                            {facility.tags.length > 0 ? facility.tags.join("・") : "史跡・関連"}スポットです。
                            所在地は{facility.address}
                            {facility.access?.train ? `で、主なアクセスは${facility.access.train}` : ""}。
                        </p>
                        <p className={styles.description}>{facility.description}</p>

                        {facility.access ? (
                            <div className={styles.accessSection}>
                                <h2 className={styles.sectionTitle}>アクセス情報</h2>
                                <div className={styles.accessBox}>
                                    {facility.access.train ? (
                                        <div className={styles.accessSections}>
                                            <div className={styles.accessRow}>
                                                <span className={styles.accessModeLabel}>🚌 公共交通機関</span>
                                                <p className={styles.accessInfoText}>
                                                    {isWalkableFromStation(facility.access.train) || !facility.access.bus
                                                        ? facility.access.train
                                                        : `${facility.access.train}。${facility.access.bus}`}
                                                </p>
                                            </div>
                                            {facility.access.car && (
                                                <div className={styles.accessRow}>
                                                    <span className={styles.accessModeLabel}>🚗 車</span>
                                                    <p className={styles.accessInfoText}>{facility.access.car}</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <p className={styles.accessInfoText}>{facility.access.info}</p>
                                    )}
                                    {facility.access.rank && (
                                        <div className={styles.rankLegend}>
                                            <span className={styles.rankLegendTitle}>アクセス目安ランク凡例：</span>
                                            {(["S", "A", "B", "C"] as const).map((r) => (
                                                <span
                                                    key={r}
                                                    className={`${styles.rankLegendItem} ${facility.access?.rank === r ? styles.rankLegendItemActive : ""}`}
                                                    title={ACCESS_RANK_INFO[r].desc}
                                                >
                                                    <strong>{r}</strong> {ACCESS_RANK_INFO[r].short}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className={styles.accessSection}>
                                <h2 className={styles.sectionTitle}>アクセス情報</h2>
                                <p className={styles.fallbackText}>現在、詳細なアクセス情報を準備中です。</p>
                            </div>
                        )}

                    </section>

                    {hasSidebarContent && (
                        <aside className={styles.sidebar}>
                            {prefEvents.length > 0 && (
                                <div className={styles.widget}>
                                    <h3 className={styles.widgetTitle}>
                                        {isDirectEventMatch ? "開催中・予定のイベント" : `${facility.prefecture}の縄文イベント`}
                                    </h3>
                                    <ul className={styles.newsList}>
                                        {prefEvents.map((ev) => (
                                            <li key={ev.id} className={styles.newsItem}>
                                                <span className={styles.newsDate}>
                                                    {ev.date_start}
                                                    {ev.date_end && ev.date_end !== ev.date_start ? ` 〜 ${ev.date_end}` : ""}
                                                    {ev.category ? `｜${ev.category}` : ""}
                                                </span>
                                                <a href={ev.url} target="_blank" rel="noopener noreferrer" className={styles.newsLink}>
                                                    {ev.title}
                                                </a>
                                                {!isDirectEventMatch && ev.facility_name && (
                                                    <span className={styles.eventFacilityMeta}>📍 {ev.facility_name}</span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                    <Link href="/events" className={styles.widgetMoreLink}>
                                        全国の縄文イベント一覧を見る →
                                    </Link>
                                </div>
                            )}

                            {facilityNews.length > 0 && (
                                <div className={styles.widget}>
                                    <h3 className={styles.widgetTitle}>最新トピック</h3>
                                    <ul className={styles.newsList}>
                                        {facilityNews.map((item, idx) => (
                                            <li key={idx} className={styles.newsItem}>
                                                <span className={styles.newsDate}>{item.date}</span>
                                                <a href={item.link} target="_blank" rel="noopener noreferrer" className={styles.newsLink}>
                                                    {item.title}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {facility.twitter && (
                                <div className={styles.widget}>
                                    <h3 className={styles.widgetTitle}>公式X（Twitter）</h3>
                                    <div className={styles.twitterWrapper}>
                                        <a className="twitter-timeline" data-height="400" href={facility.twitter}>Tweets by {facility.name}</a>
                                        <script async src="https://platform.twitter.com/widgets.js" charSet="utf-8"></script>
                                    </div>
                                </div>
                            )}
                        </aside>
                    )}
                </div>
            </article>

            {/* 関連遺跡セクション */}
            {relatedFacilities.length > 0 && (
                <section className={styles.relatedSection}>
                    <h2 className={styles.relatedTitle}>近くの縄文遺跡</h2>
                    <div className={styles.relatedGrid}>
                        {relatedFacilities.map(rel => (
                            <Link key={rel.id} href={`/facility/${rel.id}`} className={styles.relatedCard}>
                                <div className={styles.relatedImageWrapper}>
                                    <Image
                                        src={rel.thumbnail || ''}
                                        alt={rel.name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 320px"
                                        className={styles.relatedImage}
                                    />
                                </div>
                                <div className={styles.relatedCardBody}>
                                    <p className={styles.relatedName}>{rel.name}</p>
                                    <div className={styles.relatedMeta}>
                                        <span className={styles.relatedPref}>{rel.prefecture}</span>
                                        {rel.tags.slice(0, 2).map(tag => (
                                            <span key={tag} className={styles.relatedTag}>{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
            {/* 縄文サバイバー宣伝バナー */}
            <SurvivorBanner marginTop="28px" marginBottom="12px" />
        </main>
    );
}

// ISR disabled to prevent excessive Vercel Function executions
// export const revalidate = 3600;
