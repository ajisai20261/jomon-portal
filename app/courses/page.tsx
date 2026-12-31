import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import { JOMON_COURSES } from '@/app/data/courses';
import styles from './page.module.css';

interface FacilityBrief {
  id: string;
  name: string;
  region?: string;
  prefecture: string;
  facilityType?: string;
  thumbnail?: string;
  tags?: string[];
  access?: { rank?: string; train?: string };
}

const allFacilities = facilitiesRaw as FacilityBrief[];
const facilitiesMap = new Map<string, FacilityBrief>(
  allFacilities.map((f) => [f.id, f])
);

interface StationSpot {
  facility: FacilityBrief;
  walkMins: number;
  trainText: string;
}

function getStationWalkableSpots(): StationSpot[] {
  const list: StationSpot[] = [];
  for (const f of allFacilities) {
    if (f.facilityType === 'archive') continue;
    if (f.tags?.includes('閉館')) continue;
    if (f.access?.rank === 'C') continue;
    const t = f.access?.train;
    if (!t) continue;
    const m = t.match(/(?:駅|停留場)[^。]{0,24}?徒歩[約]*(\d+)/);
    if (!m) continue;
    if (/バス|タクシー|車|船|PA/.test(m[0])) continue;
    const mins = parseInt(m[1], 10);
    if (mins <= 5) {
      list.push({ facility: f, walkMins: mins, trainText: t });
    }
  }
  return list.sort((a, b) => a.walkMins - b.walkMins || a.facility.id.localeCompare(b.facility.id));
}

const SITE_URL = 'https://www.jomon-portal.jp';
const PAGE_TITLE = '縄文遺跡めぐりモデルコース＆駅チカ特集（日帰り・1泊2日・車なしOK）｜JOMON PORTAL';
const PAGE_DESC =
  '青森・世界遺産1泊2日、八ヶ岳・国宝土偶めぐり、千葉・市川〜加曽利貝塚の車なし日帰り、函館・中空土偶、南九州・縄文草創期の5大モデルコースと、全国の最寄り駅から徒歩5分以内で行ける「超駅チカ縄文スポット」を地域別に紹介。';

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESC,
  keywords: [
    '縄文遺跡 モデルコース',
    '駅チカ 縄文遺跡',
    '車なし 縄文遺跡',
    '青森 縄文 観光',
    '八ヶ岳 土偶 めぐり',
    '東京 縄文遺跡 電車',
    '函館 縄文 モデルコース',
    'JOMON PORTAL',
  ],
  alternates: {
    canonical: '/courses',
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: `${SITE_URL}/courses`,
    type: 'article',
    siteName: 'JOMON PORTAL（縄文ポータル）',
    locale: 'ja_JP',
    images: [{ url: '/images/ogp_jomon_portal.jpg', width: 1200, height: 630, alt: PAGE_TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    creator: '@Jomon_Portal',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    images: ['/images/ogp_jomon_portal.jpg'],
  },
};

const REGION_ORDER: { key: string; label: string; icon: string }[] = [
  { key: 'Hokkaido', label: '北海道', icon: '❄️' },
  { key: 'Tohoku', label: '東北', icon: '🏔' },
  { key: 'Kanto', label: '関東', icon: '🏙' },
  { key: 'Chubu', label: '中部', icon: '⛰' },
  { key: 'Kinki', label: '近畿', icon: '⛩' },
  { key: 'ChugokuShikoku', label: '中国・四国', icon: '🌊' },
  { key: 'KyushuOkinawa', label: '九州・沖縄', icon: '🌋' },
];

export default function CoursesPage() {
  const stationSpots = getStationWalkableSpots();

  const stationGroups = REGION_ORDER.map((r) => ({
    key: r.key,
    label: r.label,
    icon: r.icon,
    title: `${r.icon} ${r.label}の駅チカ縄文スポット`,
    items: stationSpots.filter((s) => s.facility.region === r.key),
  })).filter((g) => g.items.length > 0);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: '縄文モデルコース特集', item: `${SITE_URL}/courses` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: '全国の縄文遺跡めぐりモデルコース',
      numberOfItems: JOMON_COURSES.length,
      itemListElement: JOMON_COURSES.map((course, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: course.title,
        url: `${SITE_URL}/courses#${course.slug}`,
      })),
    },
  ];

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <span>縄文モデルコース特集</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.heroBadge}>🚃 週末のお出かけ・旅行計画に</span>
        <h1 className={styles.h1}>縄文遺跡めぐり モデルコース特集</h1>
        <p className={styles.lead}>
          「どの遺跡と博物館をセットで回ると効率がいい？」「車なし（電車・バス）でも行ける？」――そんな旅の疑問に応える、滞在目安・移動時間・回り方付きの実用モデルコースを全国5エリアで厳選しました。
        </p>
      </header>

      <nav className={styles.jumpNav} aria-label="モデルコース一覧">
        {JOMON_COURSES.map((course, idx) => (
          <a key={course.slug} href={`#${course.slug}`} className={styles.jumpChip}>
            <span>0{idx + 1}</span>
            <span>{course.areaBadge.split('｜')[0]}</span>
          </a>
        ))}
        <a href="#ekichika" className={styles.jumpChipAccent}>
          🚃 駅チカ特集（{stationSpots.length}件）
        </a>
      </nav>

      <div className={styles.courseList}>
        {JOMON_COURSES.map((course, idx) => (
          <section key={course.slug} id={course.slug} className={styles.courseCard}>
            <div className={styles.courseMetaRow}>
              <span className={styles.areaBadge}>
                COURSE 0{idx + 1}｜{course.areaBadge}
              </span>
              <span className={styles.durationBadge}>⏱ {course.duration}</span>
              <span className={styles.transportBadge}>{course.transportLabel}</span>
            </div>

            <h2 className={styles.courseTitle}>{course.title}</h2>
            <p className={styles.courseSubtitle}>{course.subtitle}</p>
            <p className={styles.courseSummary}>{course.summary}</p>

            <div className={styles.timeline}>
              {course.stops.map((stop, sIdx) => {
                const fac = facilitiesMap.get(stop.facilityId);
                return (
                  <div key={`${course.slug}-${stop.facilityId}`} className={styles.stopWrapper}>
                    <Link href={`/facility/${stop.facilityId}`} className={styles.stopCard}>
                      <div className={styles.stopThumbBox}>
                        <Image
                          src={fac?.thumbnail || '/images/survivor-icons/landmark_village.png'}
                          alt={fac?.name || '縄文遺跡'}
                          fill
                          sizes="80px"
                          className={styles.stopThumb}
                        />
                      </div>
                      <div>
                        <div className={styles.stopTopMeta}>
                          <span className={styles.stopTime}>
                            STEP {sIdx + 1}｜{stop.timeSlot}
                          </span>
                          <span className={styles.stopStay}>⏱ {stop.stayDuration}</span>
                          {fac?.prefecture && (
                            <span className={styles.stopStay}>📍 {fac.prefecture}</span>
                          )}
                        </div>
                        <h3 className={styles.stopName}>
                          {fac?.name || `施設 No.${stop.facilityId}`} →
                        </h3>
                        <p className={styles.stopHighlight}>{stop.highlight}</p>
                      </div>
                    </Link>
                    {stop.moveNote && (
                      <div className={styles.moveArrow}>↓ 移動目安：{stop.moveNote}</div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className={styles.tipBox}>
              <strong>🧭 回り方のコツ：</strong>
              {course.transitTip}
            </div>
          </section>
        ))}
      </div>

      {/* 車なしOK！全国「駅チカ」縄文スポット特集 */}
      <section id="ekichika" className={styles.stationSection}>
        <div className={styles.stationHeader}>
          <h2 className={styles.stationH2}>
            🚃 車なしOK！全国「駅チカ」縄文スポット特集（徒歩5分以内・全{stationSpots.length}件）
          </h2>
          <p className={styles.stationLead}>
            「車がないけれど週末にふらっと縄文遺跡へ行ってみたい！」という方向けに、最寄り駅・停留場から<strong>徒歩5分以内</strong>で歩いて行ける見学可能な縄文遺跡・博物館を地域別に厳選してまとめました。
          </p>
          <nav className={styles.regionNav} aria-label="地域別ジャンプ">
            {stationGroups.map((group) => (
              <a
                key={group.key}
                href={`#ekichika-${group.key}`}
                className={styles.regionChip}
              >
                <span>{group.icon}</span>
                <span>{group.label}</span>
                <span className={styles.regionCount}>({group.items.length})</span>
              </a>
            ))}
          </nav>
        </div>

        {stationGroups.map((group) => (
          <div
            key={group.key}
            id={`ekichika-${group.key}`}
            className={styles.stationGroup}
          >
            <h3 className={styles.stationGroupTitle}>
              {group.title}（{group.items.length}件）
            </h3>
            <div className={styles.stationGrid}>
              {group.items.map(({ facility, walkMins, trainText }) => (
                <Link
                  key={facility.id}
                  href={`/facility/${facility.id}`}
                  className={styles.stationCard}
                >
                  <div className={styles.stationThumbBox}>
                    <Image
                      src={facility.thumbnail || '/images/survivor-icons/landmark_village.png'}
                      alt={facility.name}
                      fill
                      sizes="64px"
                      className={styles.stopThumb}
                    />
                  </div>
                  <div>
                    <div className={styles.stationMetaRow}>
                      <span className={styles.stationMinsBadge}>駅徒歩{walkMins}分〜</span>
                      <span className={styles.stationPref}>{facility.prefecture}</span>
                    </div>
                    <p className={styles.stationName}>{facility.name}</p>
                    <p className={styles.stationAccess}>{trainText}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.bottomCta}>
        <div>
          <strong style={{ fontSize: '1rem', display: 'block', marginBottom: '4px' }}>
            自分だけの縄文旅ルートを作ろう！
          </strong>
          <span style={{ fontSize: '0.86rem', opacity: 0.92 }}>
            日本地図で周辺の遺跡を追加したり、スタンプ帳で「⭐ 行きたい！」を保存できます。
          </span>
        </div>
        <div className={styles.bottomBtns}>
          <Link href="/map" className={styles.ctaBtn}>
            🗺 日本地図で探す
          </Link>
          <Link href="/stamps" className={styles.ctaBtnGhost}>
            📒 スタンプ帳を見る
          </Link>
          <Link href="/events" className={styles.ctaBtnGhost}>
            📅 開催中イベント確認
          </Link>
        </div>
      </section>
    </main>
  );
}
