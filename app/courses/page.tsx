import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import { JOMON_COURSES } from '@/app/data/courses';
import styles from './page.module.css';

interface FacilityBrief {
  id: string;
  name: string;
  prefecture: string;
  thumbnail?: string;
  access?: { rank?: string };
}

const facilitiesMap = new Map<string, FacilityBrief>(
  (facilitiesRaw as FacilityBrief[]).map((f) => [f.id, f])
);

const SITE_URL = 'https://www.jomon-portal.jp';
const PAGE_TITLE = '縄文遺跡めぐりモデルコース特集（日帰り・1泊2日・車なしOK）｜JOMON PORTAL';
const PAGE_DESC =
  '青森・世界遺産1泊2日、八ヶ岳・国宝土偶めぐり、東京・千葉の車なし電車日帰り、函館・中空土偶、南九州・縄文草創期など、滞在目安や移動手段までわかる実践的な縄文旅モデルコース特集。';

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESC,
  keywords: [
    '縄文遺跡 モデルコース',
    '青森 縄文 観光',
    '八ヶ岳 土偶 めぐり',
    '東京 縄文遺跡 電車',
    '函館 縄文 モデルコース',
    '鹿児島 上野原縄文の森',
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
  },
};

export default function CoursesPage() {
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
