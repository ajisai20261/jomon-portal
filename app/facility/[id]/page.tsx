import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";
import newsData from "../../data/news.json";
import SurvivorBanner from "../../components/SurvivorBanner";
import FacilityPager from "./_components/FacilityPager";
import StampActionBar from "../../_components/StampActionBar";
import { getPrefByName } from "../../data/prefectures";
import { getFacilityTypeMeta, type FacilityType } from "../../data/facilityTypes";
import { getActiveEventsCached, getFacilityByIdCached } from "../../_lib/serverData";

// ISR（5分キャッシュ＋管理画面保存時は revalidatePath で即時反映）
// force-dynamic を外すことで Link のフル先読み（prefetch）とサーバーキャッシュが効き、遷移が爆速になる
export const revalidate = 300;
export const dynamicParams = true;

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
    B: { short: "電車＋バス・車", desc: "最寄り駅からバス・タクシー、または車での訪問が便利" },
    C: { short: "車推奨", desc: "郊外・山間部のためマイカーやレンタカーでの訪問を推奨" },
};

function loadActiveEvents(): EventItem[] {
    return getActiveEventsCached<EventItem>();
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
    hours?: string;
    closed?: string;
    description: string;
    description_en?: string;
    location_en?: string;
    copy?: string;
    url: string;
    thumbnail: string;
    tags: string[];
    facilityType?: FacilityType;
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
    exhibitFacilities?: Array<{
        id?: string;
        name: string;
        note?: string;
    }>;
}

/** 電車フィールドに「徒歩X分」が含まれ、X≤10 のとき true */
function isWalkableFromStation(train?: string): boolean {
    if (!train) return false;
    const m = train.match(/徒歩[約]*(\d+)分/);
    return m ? parseInt(m[1]) <= 10 : false;
}

const VISIT_NOTICE_RE =
    /立入禁止|立入不可|立入制限|敷地内|配慮|小学校|中学校|高校|幼稚園|病院|墓地|寺院|神社|教会|住宅|団地|喫煙|休館|閉館|見学不可|工事中|要予約|有料|特別公開|柵内/;

function parseHoursDisplay(
    rawHours?: string,
    rawClosed?: string,
    facilityType?: FacilityType
): {
    basicHours: string;
    shortClosed?: string;
    visitNotice?: string;
    detailsLines: string[];
} {
    const h = (rawHours || "").trim();
    const c = (rawClosed || "").trim();
    const detailsLines: string[] = [];

    if (!h && !c) {
        return { basicHours: "要公式確認", detailsLines };
    }

    let basicHours = h || "要公式確認";
    let visitNotice: string | undefined;

    if (facilityType === "marker" && h === "常時見学可") {
        basicHours = "見学自由（常時）";
    } else if (h.startsWith("【") && h.includes("】")) {
        // 例: 【休館中：2026年1月26日〜...】
        const closeIdx = h.indexOf("】");
        const head = h.slice(1, closeIdx);
        const rest = h.slice(closeIdx + 1).trim();
        basicHours = head.length > 18 ? `${head.slice(0, 18)}…` : head;
        visitNotice = rest ? `${head} ${rest}` : head;
    } else {
        // 括弧内の補足や「／」区切りを分離して整理
        const parenMatch = h.match(/^([^（(]+)（([^）]+)）(.*)$/);
        const slashParts = h.split(/\s*[／/]\s*/).filter(Boolean);

        if (parenMatch) {
            const head = parenMatch[1].trim();
            const inside = parenMatch[2].trim();
            const tail = parenMatch[3].replace(/^[／/\s]+/, "").trim();
            basicHours = head;

            const extraParts = [inside, tail].filter(Boolean);
            const noticeParts = extraParts.filter((p) => VISIT_NOTICE_RE.test(p));
            const nonNoticeParts = extraParts.filter((p) => !VISIT_NOTICE_RE.test(p));

            if (noticeParts.length > 0) {
                visitNotice = noticeParts.join("／");
            }
            if (nonNoticeParts.length > 0) {
                detailsLines.push(`時間詳細：${h}`);
            }
        } else if (slashParts.length >= 2) {
            const first = slashParts[0];
            const rest = slashParts.slice(1);
            // 最初の要素から代表時間帯を抽出（例: 4-10月 9:00-17:00 -> 9:00-17:00）
            const timeMatch = first.match(/\d{1,2}:\d{2}\s*[〜~\-]\s*\d{1,2}:\d{2}/);
            basicHours = timeMatch ? timeMatch[0] : (first.length > 20 ? `${first.slice(0, 20)}…` : first);

            const noticeParts = rest.filter((p) => VISIT_NOTICE_RE.test(p));
            if (noticeParts.length > 0) {
                visitNotice = noticeParts.join("／");
            }
            detailsLines.push(`時間詳細：${h}`);
        } else if (h.length > 22) {
            const timeMatch = h.match(/\d{1,2}:\d{2}\s*[〜~\-]\s*\d{1,2}:\d{2}/);
            if (timeMatch) {
                basicHours = timeMatch[0];
                if (VISIT_NOTICE_RE.test(h)) {
                    visitNotice = h;
                } else {
                    detailsLines.push(`時間詳細：${h}`);
                }
            } else if (VISIT_NOTICE_RE.test(h)) {
                basicHours = /見学不可|休館|閉館/.test(h) ? "見学不可・休館" : "見学時注意あり";
                visitNotice = h;
            }
        } else if (VISIT_NOTICE_RE.test(h) && !/^(常時見学可|日中見学可|公道側から見学可|見学自由)$/.test(h)) {
            if (/見学不可|休館|閉館|要予約/.test(h)) {
                visitNotice = h;
            }
        }
    }

    let shortClosed: string | undefined;
    if (c) {
        if (c.length <= 16 && !VISIT_NOTICE_RE.test(c)) {
            shortClosed = c;
        } else {
            if (VISIT_NOTICE_RE.test(c) && !visitNotice) {
                visitNotice = c;
            }
            detailsLines.push(`休館・休業：${c}`);
        }
    }

    return { basicHours, shortClosed, visitNotice, detailsLines };
}

const JOMON_ERA_MATCHERS: Array<{ id: string; label: string; re: RegExp }> = [
    { id: "era-incipient", label: "縄文時代草創期", re: /草創期/ },
    { id: "era-earliest", label: "縄文時代早期", re: /早期/ },
    { id: "era-early", label: "縄文時代前期", re: /前期|前・中期/ },
    { id: "era-middle", label: "縄文時代中期", re: /中期|前・中期|中・後期|中後期/ },
    { id: "era-late", label: "縄文時代後期", re: /後期|中・後期|中後期|後・晩期|後晩期/ },
    { id: "era-final", label: "縄文時代晩期", re: /晩期|後・晩期|後晩期/ },
];

function detectJomonEraLinks(text: string): Array<{ id: string; label: string }> {
    if (!text) return [];
    const matched = JOMON_ERA_MATCHERS.filter((m) => m.re.test(text)).map(({ id, label }) => ({ id, label }));
    return matched.slice(0, 3);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { facility } = getFacilityByIdCached<Facility>(id);
    if (!facility) return { title: '施設が見つかりません' };

    const isArchive = facility.facilityType === 'archive';
    const descBase = facility.description ? (facility.description as string).replace(/\s+/g, ' ').trim() : '';
    const shortDesc = descBase.length > 78 ? `${descBase.substring(0, 78)}…` : descBase;
    const accessSnippet = isArchive
        ? (facility.access?.info ? `${facility.access.info.substring(0, 48)}。` : '現地非公開（出土品は収蔵博物館等で展示）。')
        : facility.access?.train
            ? `アクセス：${facility.access.train.substring(0, 32)}。`
            : facility.access?.car
                ? `車アクセス：${facility.access.car.substring(0, 32)}。`
                : '';
    const metaDesc = isArchive
        ? `${facility.prefecture}「${facility.name}」（現地非公開・遺跡アーカイブ）の解説・出土品の収蔵館情報。${shortDesc}${accessSnippet ? ` ${accessSnippet}` : ''}`
        : `${facility.prefecture}「${facility.name}」の見どころ・アクセス・開催中イベント情報。${shortDesc}${accessSnippet ? ` ${accessSnippet}` : ''}周辺の縄文遺跡もあわせてチェックできます。`;
    const fullTitle = isArchive
        ? `【${facility.prefecture}】${facility.name}の解説・出土品収蔵館（遺跡アーカイブ）｜JOMON PORTAL`
        : `【${facility.prefecture}】${facility.name}の見どころ・アクセス・イベント情報｜JOMON PORTAL`;
    const ogImageUrl = `https://www.jomon-portal.jp/api/og/facility/${facility.id}`;
    return {
        title: { absolute: fullTitle },
        description: metaDesc,
        keywords: [facility.name, facility.prefecture, ...facility.tags, '縄文', '遺跡', '博物館', '縄文時代', 'アクセス', 'イベント', 'JOMON PORTAL'],
        alternates: {
            canonical: `https://www.jomon-portal.jp/facility/${facility.id}`,
        },
        openGraph: {
            title: fullTitle,
            description: metaDesc,
            url: `https://www.jomon-portal.jp/facility/${facility.id}`,
            siteName: 'JOMON PORTAL',
            images: [{ url: ogImageUrl, width: 1200, height: 630, alt: facility.name }],
            locale: 'ja_JP',
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description: metaDesc,
            images: [ogImageUrl],
        },
    };
}

export default async function FacilityPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { facilities: facilitiesData, facility, index: facilityIndex } = getFacilityByIdCached<Facility>(id);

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
    // 展示先施設（史跡現地・アーカイブ・史跡公園の場合、最優先で関連施設の先頭に配置）
    const exhibitNoteById = new Map<string, string>();
    const exhibitLinkedFacilities: Facility[] = [];
    if (
        (facility.facilityType === "marker" || facility.facilityType === "archive" || facility.facilityType === "park") &&
        facility.exhibitFacilities?.length
    ) {
        const seenExhibit = new Set<string>();
        for (const ex of facility.exhibitFacilities) {
            if (!ex.id || ex.id === facility.id || seenExhibit.has(ex.id)) continue;
            const found = facilitiesData.find((f) => f.id === ex.id) as Facility | undefined;
            if (found) {
                seenExhibit.add(found.id);
                exhibitLinkedFacilities.push(found);
                exhibitNoteById.set(found.id, ex.note || "出土品の展示先");
            }
        }
    }

    const exhibitIdSet = new Set(exhibitLinkedFacilities.map((f) => f.id));
    const nearbyCandidates = facility.lat != null && facility.lng != null
        ? facilitiesData
            .filter(f => f.id !== facility.id && f.facilityType !== "archive" && !exhibitIdSet.has(f.id) && f.lat != null && f.lng != null)
            .sort((a, b) =>
                haversine(facility.lat!, facility.lng!, a.lat!, a.lng!) -
                haversine(facility.lat!, facility.lng!, b.lat!, b.lng!)
            )
        : [];
    const relatedFacilities = [...exhibitLinkedFacilities, ...nearbyCandidates].slice(0, 4);

    const BASE_URL = "https://www.jomon-portal.jp";
    const regionLabel = REGION_LABELS[facility.region] ?? facility.region;
    const prefInfo = getPrefByName(facility.prefecture);
    const prefHref = prefInfo ? `/pref/${prefInfo.slug}` : `/?pref=${encodeURIComponent(facility.prefecture)}`;
    const prefFullUrl = `${BASE_URL}${prefHref}`;

    const isArchive = facility.facilityType === "archive";
    const isMuseum =
        facility.facilityType === "museum" ||
        facility.facilityType === "maibun" ||
        facility.tags.some(t => ["博物館", "資料館"].includes(t));
    const schemaType = isMuseum ? "Museum" : "LandmarksOrHistoricalBuildings";
    const isFreeEntry = facility.tags.includes("入館無料");

    const eventJsonLd = directEvents.slice(0, 4).map((ev) => ({
        "@context": "https://schema.org",
        "@type": "Event",
        "name": ev.title,
        "startDate": ev.date_start,
        "endDate": ev.date_end || ev.date_start,
        "url": ev.url || `${BASE_URL}/facility/${facility.id}`,
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "location": {
            "@type": "Place",
            "name": facility.name,
            "address": {
                "@type": "PostalAddress",
                "addressRegion": facility.prefecture,
                "streetAddress": facility.address,
                "addressCountry": "JP",
            },
        },
        ...(ev.description ? { "description": ev.description } : {}),
    }));

    const jsonLd = [
        {
            "@context": "https://schema.org",
            "@type": isArchive ? schemaType : [schemaType, "TouristAttraction"],
            "name": facility.name,
            "description": facility.description,
            "url": `${BASE_URL}/facility/${facility.id}`,
            ...(facility.url ? { "sameAs": facility.url } : {}),
            "publicAccess": !isArchive,
            ...(isFreeEntry ? { "isAccessibleForFree": true } : {}),
            "image": facility.thumbnail ? `${BASE_URL}${facility.thumbnail}` : undefined,
            "address": {
                "@type": "PostalAddress",
                "addressRegion": facility.prefecture,
                "streetAddress": facility.address,
                "addressCountry": "JP"
            },
            "geo": facility.lat && facility.lng ? {
                "@type": "GeoCoordinates",
                "latitude": facility.lat,
                "longitude": facility.lng,
            } : undefined,
            ...(isArchive ? {} : { "touristType": "縄文時代の歴史・文化に関心がある方" }),
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "ホーム", "item": BASE_URL },
                { "@type": "ListItem", "position": 2, "name": `${regionLabel}の縄文遺跡`, "item": `${BASE_URL}/?region=${facility.region}` },
                { "@type": "ListItem", "position": 3, "name": `${facility.prefecture}の縄文遺跡`, "item": prefFullUrl },
                { "@type": "ListItem", "position": 4, "name": facility.name, "item": `${BASE_URL}/facility/${facility.id}` },
            ],
        },
        ...eventJsonLd,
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
                        <Link href={prefHref} className={styles.breadcrumbLink}>
                            {facility.prefecture}
                        </Link>
                    </li>
                    <li className={styles.breadcrumbItem} aria-current="page">
                        <span className={styles.breadcrumbCurrent}>{facility.name}</span>
                    </li>
                </ol>
            </nav>

            <article className={styles.article}>
                {/* Header Section */}
                <header className={styles.header}>
                    <div className={styles.titleRow}>
                        <h1 className={styles.title}>{facility.name}</h1>
                    </div>
                </header>

                {/* 休館中・閉館アーカイブ注意バナー */}
                {facility.tags.includes("閉館") ? (
                    <aside
                        aria-label="閉館アーカイブのお知らせ"
                        style={{
                            margin: "0 0 18px",
                            padding: "13px 16px",
                            borderRadius: "12px",
                            backgroundColor: "#f1f5f9",
                            border: "1px solid #cbd5e1",
                            borderLeft: "4px solid #334155",
                            color: "#1e293b",
                            fontSize: "13.5px",
                            lineHeight: 1.65,
                        }}
                    >
                        <strong style={{ display: "block", marginBottom: "2px", fontSize: "14px" }}>
                            🏛 閉館済み施設（アーカイブ記録）
                        </strong>
                        この施設は閉館していますが、かつて縄文文化を伝えていた貴重な拠点の記録として掲載しています。
                        {facility.closed ? `（${facility.closed}）` : ""}
                    </aside>
                ) : facility.tags.includes("休館中") ? (
                    <aside
                        aria-label="休館中のお知らせ"
                        style={{
                            margin: "0 0 18px",
                            padding: "13px 16px",
                            borderRadius: "12px",
                            backgroundColor: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderLeft: "4px solid #b91c1c",
                            color: "#7f1d1d",
                            fontSize: "13.5px",
                            lineHeight: 1.65,
                        }}
                    >
                        <strong style={{ display: "block", marginBottom: "2px", fontSize: "14px" }}>
                            ⚠️ 現在休館中のお知らせ
                        </strong>
                        現在、改修工事・整備等のため休館中です。最新の再開予定は公式サイトをご確認ください。
                        {facility.closed ? `（${facility.closed}）` : ""}
                    </aside>
                ) : facility.facilityType === "archive" ? (
                    <aside
                        aria-label="遺跡アーカイブ（現地非公開）のお知らせ"
                        style={{
                            margin: "0 0 18px",
                            padding: "13px 16px",
                            borderRadius: "12px",
                            backgroundColor: "#f8fafc",
                            border: "1px solid #cbd5e1",
                            borderLeft: "4px solid #475569",
                            color: "#334155",
                            fontSize: "13.5px",
                            lineHeight: 1.65,
                        }}
                    >
                        <strong style={{ display: "block", marginBottom: "2px", fontSize: "14px" }}>
                            📜 遺跡アーカイブ（現地見学不可・収蔵館にて展示）
                        </strong>
                        この遺跡は宅地化・湖底・保存等のため現地見学はできません。近隣へのご配慮のため現地訪問はお控えいただき、出土品・関連資料は下記の収蔵館・博物館等でご覧ください。
                        {exhibitLinkedFacilities.length > 0 && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px", alignItems: "center" }}>
                                <span style={{ fontWeight: 700, fontSize: "13px", color: "#1e293b" }}>🏛 出土品の見学・収蔵先：</span>
                                {exhibitLinkedFacilities.map((exFac) => (
                                    <Link
                                        key={exFac.id}
                                        href={`/facility/${exFac.id}`}
                                        style={{
                                            display: "inline-block",
                                            padding: "4px 11px",
                                            borderRadius: "999px",
                                            backgroundColor: "#ffffff",
                                            border: "1px solid #94a3b8",
                                            color: "#0f172a",
                                            fontWeight: 700,
                                            fontSize: "12.5px",
                                            textDecoration: "none",
                                        }}
                                    >
                                        {exFac.name} →
                                    </Link>
                                ))}
                            </div>
                        )}
                    </aside>
                ) : null}

                {/* Thumbnail / Zukan Hero Section */}
                {(() => {
                    const ftMeta = getFacilityTypeMeta(facility.facilityType);
                    return (
                <div
                    className={styles.heroShowcase}
                    style={{
                        background:
                            REGION_HERO_BG[facility.region] ??
                            "linear-gradient(135deg, #fcf8f0 0%, #eadec8 100%)",
                    }}
                >
                    {/* カード左上：地方・都道府県リボン */}
                    {prefInfo ? (
                        <Link
                            href={`/pref/${prefInfo.slug}`}
                            className={styles.heroRegionCorner}
                            style={{ backgroundColor: REGION_COLORS[facility.region] ?? '#666' }}
                            title={`${facility.prefecture}の縄文遺跡一覧を見る`}
                        >
                            {regionLabel}・{facility.prefecture}
                        </Link>
                    ) : (
                        <span
                            className={styles.heroRegionCorner}
                            style={{ backgroundColor: REGION_COLORS[facility.region] ?? '#666' }}
                        >
                            {regionLabel}・{facility.prefecture}
                        </span>
                    )}

                    {/* カード右上：施設種別リボン */}
                    <span
                        className={styles.heroTypeCorner}
                        style={{
                            backgroundColor: ftMeta.bg,
                            color: ftMeta.color,
                            borderColor: ftMeta.border,
                        }}
                        title={ftMeta.description}
                    >
                        {ftMeta.label}
                    </span>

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
                        <p className={styles.heroCatchCopy}>
                            {facility.copy || `${facility.prefecture}の縄文文化を伝える史跡・施設`}
                        </p>
                        <div className={styles.heroInfoCard}>
                            {(() => {
                                const TAG_PRIORITY = [
                                    "世界遺産", "国宝", "重要文化財", "指定文化財",
                                    "土偶", "環状列石", "貝塚", "火焔型土器", "土器", "石器",
                                    "漆器", "丸木舟", "黒曜石", "翡翠", "洞窟", "竪穴住居",
                                    "集落", "旧石器", "入館無料",
                                ];
                                const filtered = facility.tags.filter((t) => t !== "博物館");
                                const baseTags = filtered.length > 0 ? filtered : facility.tags;
                                const heroTags = [...baseTags]
                                    .sort((a, b) => {
                                        const ia = TAG_PRIORITY.indexOf(a);
                                        const ib = TAG_PRIORITY.indexOf(b);
                                        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
                                    })
                                    .slice(0, 2);
                                return (heroTags.length > 0 || facility.access?.rank) ? (
                                    <div className={styles.heroInfoRow}>
                                        {heroTags.map((tag) => (
                                            <span key={tag} className={styles.heroTagPill}>{tag}</span>
                                        ))}
                                        {facility.facilityType !== "archive" && facility.access?.rank && (
                                            <span className={styles.heroRankChip}>
                                                <span className={styles.heroAccessLabel}>アクセス</span>
                                                <span>
                                                    {facility.access.rank}
                                                    {ACCESS_RANK_INFO[facility.access.rank]
                                                        ? `（${ACCESS_RANK_INFO[facility.access.rank].short}）`
                                                        : ""}
                                                </span>
                                            </span>
                                        )}
                                    </div>
                                ) : null;
                            })()}

                            <div className={styles.heroAddressRow}>
                                <span className={styles.heroAddressMain}>{facility.address}</span>
                            </div>
                            {(facility.hours || facility.closed) && (() => {
                                const parsed = parseHoursDisplay(facility.hours, facility.closed, facility.facilityType);
                                return (
                                    <div className={styles.heroHoursRow}>
                                        <div className={styles.heroHoursTop}>
                                            <div className={styles.heroHoursMain}>
                                                <span>🕒 {parsed.basicHours}</span>
                                                {parsed.shortClosed && (
                                                    <>
                                                        <span className={styles.heroHoursSep}>/</span>
                                                        <span>
                                                            <span className={styles.heroClosedLabel}>休</span> {parsed.shortClosed}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            {facility.closed && (
                                                <span className={styles.heroHoursNote}>※祝休・臨時休館は公式要確認</span>
                                            )}
                                        </div>
                                        {facility.facilityType === "marker" && (
                                            <p className={styles.heroMarkerNote}>
                                                ℹ️ 現地は史跡・案内板等のみ
                                                {exhibitLinkedFacilities.length === 0 ? "（展示館や復元住居はありません）" : ""}
                                            </p>
                                        )}
                                        {(facility.facilityType === "marker" || facility.facilityType === "park") && exhibitLinkedFacilities.length > 0 && (
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexWrap: "wrap",
                                                    gap: "6px",
                                                    marginTop: "6px",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <span style={{ fontWeight: 700, fontSize: "12.5px", color: "#334155" }}>
                                                    🏛 出土品の見学・収蔵先：
                                                </span>
                                                {exhibitLinkedFacilities.map((exFac) => (
                                                    <Link
                                                        key={exFac.id}
                                                        href={`/facility/${exFac.id}`}
                                                        style={{
                                                            display: "inline-block",
                                                            padding: "3px 10px",
                                                            borderRadius: "999px",
                                                            backgroundColor: "#ffffff",
                                                            border: "1px solid #94a3b8",
                                                            color: "#0f172a",
                                                            fontWeight: 700,
                                                            fontSize: "12px",
                                                            textDecoration: "none",
                                                        }}
                                                    >
                                                        {exFac.name} →
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                        {parsed.visitNotice && (
                                            <div className={styles.heroVisitNotice}>
                                                <span className={styles.heroVisitNoticeIcon} aria-hidden="true">⚠️</span>
                                                <span>{parsed.visitNotice}</span>
                                            </div>
                                        )}
                                        {parsed.detailsLines.length > 0 && (
                                            <details className={styles.heroHoursDetails}>
                                                <summary className={styles.heroHoursSummary}>
                                                    季節・曜日・休館日の詳細を見る
                                                </summary>
                                                <div className={styles.heroHoursDetailsBody}>
                                                    {parsed.detailsLines.map((line, i) => (
                                                        <p key={i}>{line}</p>
                                                    ))}
                                                </div>
                                            </details>
                                        )}
                                    </div>
                                );
                            })()}
                            {(() => {
                                const hasMapBtn = facility.facilityType !== "archive" && Boolean(facility.address || (facility.lat && facility.lng));
                                const mapHref = hasMapBtn
                                    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                        facility.address ? `${facility.name} ${facility.address}` : `${facility.lat},${facility.lng}`
                                    )}`
                                    : undefined;
                                if (!hasMapBtn && !facility.url) return null;
                                return (
                                    <div className={hasMapBtn && facility.url ? styles.heroActionRow : styles.heroActionRowSingle}>
                                        {mapHref && (
                                            <a
                                                href={mapHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.heroActionBtnMap}
                                            >
                                                🗺️ Googleマップ ↗
                                            </a>
                                        )}
                                        {facility.url && (
                                            <a
                                                href={facility.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.heroActionBtnOfficial}
                                            >
                                                🌐 公式サイト ↗
                                            </a>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
                    );
                })()}

                {/* スマホ向け：左右スワイプ切替の明示ガイド */}
                <FacilityPager
                    prev={{ id: prevFacility.id, name: prevFacility.name, prefecture: prevFacility.prefecture }}
                    next={{ id: nextFacility.id, name: nextFacility.name, prefecture: nextFacility.prefecture }}
                    currentId={facility.id}
                    currentIndex={facilityIndex + 1}
                    total={totalFacilities}
                    variant="mobileHint"
                />

                {/* Main Content */}
                <div className={hasSidebarContent ? styles.contentGrid : styles.contentGridSingle}>
                    <section className={styles.mainInfo}>
                        <h2 className={styles.sectionTitle}>見どころ</h2>
                        <p className={styles.description}>{facility.description}</p>

                        {(() => {
                            const eraLinks = detectJomonEraLinks(`${facility.copy || ""} ${facility.description || ""}`).slice(0, 2);
                            return (
                                <div className={styles.historyLinkBar}>
                                    {eraLinks.length > 0 ? (
                                        eraLinks.map((era) => (
                                            <Link
                                                key={era.id}
                                                href={`/history#${era.id}`}
                                                className={styles.historyLinkPill}
                                            >
                                                📚 時代背景を知る（{era.label}） →
                                            </Link>
                                        ))
                                    ) : (
                                        <Link href="/history" className={styles.historyLinkPill}>
                                            📚 時代背景を知る →
                                        </Link>
                                    )}
                                </div>
                            );
                        })()}

                        <div className={styles.desktopStampWrap}>
                            <StampActionBar
                                facilityId={facility.id}
                                totalFacilities={facilitiesData.length}
                                isArchive={isArchive}
                                exhibitHref={exhibitLinkedFacilities[0] ? `/facility/${exhibitLinkedFacilities[0].id}` : undefined}
                                exhibitName={exhibitLinkedFacilities[0]?.name}
                            />
                        </div>

                        {facility.access ? (
                            <div className={styles.accessSection}>
                                <details className={styles.accessDetails}>
                                    <summary className={styles.accessSummary}>
                                        <span>
                                            {isArchive
                                                ? "🏛️ アクセス・収蔵先情報を見る"
                                                : "🚃 アクセス情報・駐車マナーを見る"}
                                        </span>
                                        <span className={styles.accessChevron} aria-hidden="true">▾</span>
                                    </summary>
                                    <div className={styles.accessBox}>
                                        {facility.access.train || facility.access.bus || facility.access.car ? (
                                            <div className={styles.accessSections}>
                                                {(facility.access.train || facility.access.bus) && (
                                                    <div className={styles.accessRow}>
                                                        <span className={styles.accessModeLabel}>🚌 公共交通機関</span>
                                                        <p className={styles.accessInfoText}>
                                                            {facility.access.train
                                                                ? isWalkableFromStation(facility.access.train) || !facility.access.bus
                                                                    ? facility.access.train
                                                                    : `${facility.access.train}。${facility.access.bus}`
                                                                : facility.access.bus}
                                                        </p>
                                                    </div>
                                                )}
                                                {facility.access.car && (
                                                    <div className={styles.accessRow}>
                                                        <span className={styles.accessModeLabel}>🚗 車</span>
                                                        <p className={styles.accessInfoText}>{facility.access.car}</p>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div>
                                                <p className={styles.accessInfoText}>{facility.access.info || "現在、詳細なアクセス情報を準備中です。"}</p>
                                                {isArchive && exhibitLinkedFacilities.length > 0 && (
                                                    <div className={styles.accessExhibitLinks}>
                                                        {exhibitLinkedFacilities.map((exFac) => (
                                                            <Link
                                                                key={exFac.id}
                                                                href={`/facility/${exFac.id}`}
                                                                className={styles.accessExhibitPill}
                                                            >
                                                                🏛️ {exFac.name}を見る →
                                                            </Link>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {!isArchive && (
                                            <p
                                                style={{
                                                    margin: "10px 0 0",
                                                    paddingTop: "8px",
                                                    borderTop: "1px dashed rgba(139, 98, 52, 0.22)",
                                                    fontSize: "0.78rem",
                                                    lineHeight: 1.55,
                                                    color: "#6b533b",
                                                }}
                                            >
                                                {facility.facilityType === "marker"
                                                    ? "🅿️ 見学マナー：お車でお越しの際は必ず所定の駐車場（または近隣の有料駐車場）に停めてください。史跡現地は専用駐車場がない場合も多く、路上駐車や私有地への無断駐車は特にご注意ください。"
                                                    : "🅿️ 見学マナー：お車でお越しの際は必ず所定の駐車場をご利用ください（路上駐車・近隣への無断駐車はご遠慮ください）。"}
                                            </p>
                                        )}
                                    </div>
                                </details>
                            </div>
                        ) : null}

                        {/* 関連遺跡セクション（アクセス情報直下・展示先を最優先＋距離順） */}
                        {relatedFacilities.length > 0 && (
                            <section className={styles.relatedSection}>
                                <h2 className={styles.relatedTitle}>
                                    {exhibitLinkedFacilities.length > 0
                                        ? "出土品の展示先・近くの縄文遺跡・展示施設"
                                        : "近くの縄文遺跡・展示施設"}
                                </h2>
                                <div className={hasSidebarContent ? styles.relatedGridInMain : styles.relatedGrid}>
                                    {relatedFacilities.map(rel => {
                                        const isExhibit = exhibitIdSet.has(rel.id);
                                        const distKm =
                                            facility.lat != null &&
                                            facility.lng != null &&
                                            rel.lat != null &&
                                            rel.lng != null
                                                ? haversine(facility.lat, facility.lng, rel.lat, rel.lng)
                                                : null;
                                        const regShort = (REGION_LABELS[rel.region] ?? "").replace(/・/g, "");
                                        const prefShort = rel.prefecture.replace(/[都府県]$/, "");
                                        const areaLabel =
                                            regShort === prefShort || !regShort ? rel.prefecture : `${regShort}・${prefShort}`;
                                        const ftMeta = getFacilityTypeMeta(rel.facilityType);
                                        return (
                                            <Link key={rel.id} href={`/facility/${rel.id}`} className={styles.relatedCard}>
                                                <div className={styles.relatedImageWrapper}>
                                                    <span
                                                        className={styles.relatedRegionCorner}
                                                        style={{ backgroundColor: REGION_COLORS[rel.region] ?? "#666" }}
                                                    >
                                                        {distKm !== null ? `${areaLabel} ${distKm.toFixed(1)}km` : areaLabel}
                                                    </span>
                                                    <span
                                                        className={styles.relatedTypeBadge}
                                                        style={{
                                                            backgroundColor: ftMeta.bg,
                                                            color: ftMeta.color,
                                                            borderColor: ftMeta.border,
                                                        }}
                                                    >
                                                        {ftMeta.icon} {ftMeta.shortLabel}
                                                    </span>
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
                                                        {isExhibit && (
                                                            <span className={styles.relatedExhibitBadge}>展示先</span>
                                                        )}
                                                        {rel.tags.slice(0, isExhibit ? 1 : 2).map(tag => (
                                                            <span key={tag} className={styles.relatedTag}>{tag}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </section>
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
                                                <a href={ev.url} target="_blank" rel="noopener noreferrer" className={styles.newsLinkRow}>
                                                    <span className={styles.newsLinkText}>{ev.title}</span>
                                                    <span className={styles.newsLinkArrow} aria-hidden="true">↗</span>
                                                </a>
                                                {!isDirectEventMatch && ev.facility_name && (
                                                    ev.location_id ? (
                                                        <Link href={`/facility/${ev.location_id}`} className={styles.eventFacilityLink}>
                                                            📍 {ev.facility_name} →
                                                        </Link>
                                                    ) : (
                                                        <span className={styles.eventFacilityMeta}>📍 {ev.facility_name}</span>
                                                    )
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

            {/* 関連ガイド・都道府県一覧への文脈リンク */}
            <nav aria-label="関連ガイド" className={styles.guideNav}>
                {prefInfo && (
                    <Link href={`/pref/${prefInfo.slug}`} className={styles.guidePill}>
                        🗾 {facility.prefecture}の縄文遺跡をすべて見る →
                    </Link>
                )}
                {(facility.tags.includes("土偶") || facility.tags.includes("国宝")) && (
                    <Link href="/dogu" className={styles.guidePill}>
                        🏺 国宝・重要文化財の土偶図鑑を見る →
                    </Link>
                )}
            </nav>
            {/* 前後の遺跡ナビ（下部配置・PCフローティング矢印・スワイプ対応） */}
            <div className={styles.pagerBottomWrap}>
                <FacilityPager
                    prev={{ id: prevFacility.id, name: prevFacility.name, prefecture: prevFacility.prefecture }}
                    next={{ id: nextFacility.id, name: nextFacility.name, prefecture: nextFacility.prefecture }}
                    currentId={facility.id}
                    currentIndex={facilityIndex + 1}
                    total={totalFacilities}
                />
            </div>

            {/* 縄文サバイバー宣伝バナー */}
            <SurvivorBanner marginTop="24px" marginBottom="16px" />

            {/* 検索・AIクローラー向け基本情報まとめ（ページ最下部に控えめ配置） */}
            <aside className={styles.aiSummaryNote} aria-label="基本情報まとめ">
                <strong>{facility.name}</strong>は、{facility.prefecture}（{regionLabel}エリア）にある縄文時代の
                {facility.tags.length > 0 ? facility.tags.join("・") : "史跡・関連"}スポットです。
                所在地は{facility.address}
                {facility.lat != null && facility.lng != null
                    ? `（座標：N ${facility.lat.toFixed(4)}° / E ${facility.lng.toFixed(4)}°）`
                    : ""}
                {facility.access?.train ? `で、主なアクセスは${facility.access.train}` : ""}。
            </aside>

            {/* スマホ親指ゾーン固定クイックバー */}
            <div className={styles.mobileStickyWrap}>
                <StampActionBar
                    facilityId={facility.id}
                    totalFacilities={facilitiesData.length}
                    isArchive={isArchive}
                    exhibitHref={exhibitLinkedFacilities[0] ? `/facility/${exhibitLinkedFacilities[0].id}` : undefined}
                    exhibitName={exhibitLinkedFacilities[0]?.name}
                    mapUrl={
                        !isArchive && (facility.address || (facility.lat && facility.lng))
                            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                facility.address ? `${facility.name} ${facility.address}` : `${facility.lat},${facility.lng}`
                            )}`
                            : undefined
                    }
                    variant="sticky"
                />
            </div>
        </main>
    );
}

// ISR disabled to prevent excessive Vercel Function executions
// export const revalidate = 3600;
