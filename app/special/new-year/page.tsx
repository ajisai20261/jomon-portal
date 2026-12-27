import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import styles from './page.module.css';

interface FacilityLite {
  id: string;
  name: string;
  prefecture: string;
  copy?: string;
  thumbnail?: string;
  hours?: string;
  closed?: string;
  tags?: string[];
}

const facilitiesList = facilitiesRaw as FacilityLite[];
const TOTAL_SITES = facilitiesList.length;
const FACILITY_BY_ID = new Map(facilitiesList.map((f) => [String(f.id), f]));

const PAGE_URL = 'https://www.jomon-portal.jp/special/new-year';
const OGP_IMAGE = '/images/special/newyear-2027-ogp.jpg?v=202701';
const PAGE_TITLE = '【2027お正月特集】初縄文に行ける場所｜初詣×縄文神社・三が日開館の博物館・元日から歩ける史跡公園 | JOMON PORTAL';
const PAGE_DESCRIPTION =
  `初詣の次は、初縄文！全国${TOTAL_SITES}施設から、初詣と同時に巡れる「神社境内の縄文遺跡（縄文神社）」、2027年三が日（1月1日〜3日）に開館する縄文博物館、元日から散策自由の史跡公園を厳選紹介します。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/special/new-year',
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: 'article',
    siteName: 'JOMON PORTAL（縄文ポータル）',
    locale: 'ja_JP',
    images: [
      {
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: '2027お正月・三が日特集 初縄文に行ける場所｜JOMON PORTAL',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    creator: '@Jomon_Portal',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OGP_IMAGE],
  },
};

interface SpotPick {
  id: string;
  badge: string;
  badgeTone: 'jan1' | 'jan2' | 'jan3' | 'park';
  note: string;
}

const INDOOR_SPOTS: SpotPick[] = [
  // 東京都（先頭）
  {
    id: '170',
    badge: '元日 12:00〜開館',
    badgeTone: 'jan1',
    note: '上野公園・寛永寺への初詣とあわせて楽しみたい毎年恒例「博物館に初もうで」！1月1日12:00〜、1月2日〜通常9:30開館。火焔型土器や遮光器土偶など国宝・重文の縄文名品に新年のご挨拶ができます。',
  },
  {
    id: '1191',
    badge: '1月2日・3日 12:00〜開館',
    badgeTone: 'jan2',
    note: '年末年始の特別開館として1月2日・3日は12:00〜17:00に開館！葛飾区の縄文土器・石器などの考古展示とプラネタリウムを暖かい館内で楽しめます。',
  },
  // 東北
  {
    id: '001',
    badge: '1月2日(土)から開館',
    badgeTone: 'jan2',
    note: '世界遺産「北海道・北東北の縄文遺跡群」の代表拠点！12/30〜1/1は休館ですが、1月2日9:00から開館。雪化粧の大型掘立柱建物は冬ならではの絶景です。',
  },
  {
    id: '566',
    badge: '元日(1/1)から無休',
    badgeTone: 'jan1',
    note: '龍泉洞に隣接する世界初の自然洞穴科学館。年末年始も休まず開館しており、洞穴内から出土した縄文土器・石器を幻想的な空間で体感できます。',
  },
  {
    id: '115',
    badge: '1月2日(土)から開館',
    badgeTone: 'jan2',
    note: '元日のみ休館し、1月2日から通常開館するいわき市考古資料館。寺脇貝塚の骨角器や縄文土器など、太平洋岸の豊かな縄文文化を無料で楽しめます。',
  },
  // 中部
  {
    id: '484',
    badge: '三が日 開館予定',
    badgeTone: 'jan1',
    note: '黒曜石の聖地・星ヶ塔遺跡のガイダンス拠点。冬期は水曜定休ですが、2027年の三が日（金・土・日）は開館日。諏訪大社への初詣とセットもおすすめ！',
  },
  // 中四国
  {
    id: '820',
    badge: '1月3日(日)から開館',
    badgeTone: 'jan3',
    note: '12/29〜1/2の休館を経て1月3日から開館。仁淀川流域・横倉山の自然と先史考古を学べる高知の山あいの博物館です。',
  },
  // 九州
  {
    id: '172',
    badge: '元日(1/1)から開館',
    badgeTone: 'jan1',
    note: '太宰府天満宮の初詣とあわせて訪れたい九州の拠点。1月1日から9:30〜17:00で開館し、九州の縄文〜アジア交流史をゆったり鑑賞できます。',
  },
];

const SHRINE_SPOTS: SpotPick[] = [
  // 東京都（先頭）
  {
    id: '1198',
    badge: '初詣×復元住居・駅徒歩5分',
    badgeTone: 'jan1',
    note: '初詣でも大人気の代々木八幡宮の境内に縄文時代中期の復元竪穴住居が建つ、まさに「初詣×初縄文」の決定版！参拝とあわせて気軽に訪ねられます。',
  },
  {
    id: '1183',
    badge: '初詣×都指定貝塚・駅徒歩2分',
    badgeTone: 'park',
    note: '虎ノ門の鎮守・西久保八幡神社の裏手斜面に残る都指定史跡。縄文海進期の暖海性の貝殻が見つかった都会の「縄文神社」です。',
  },
  {
    id: '1192',
    badge: '初詣×参道脇貝塚・駅徒歩3分',
    badgeTone: 'park',
    note: '大崎駅から徒歩3分、居木神社の表参道脇に伝わる約5,000〜6,000年前の縄文前期貝塚。初詣の石段を登る前に太古の海辺を偲べます。',
  },
  {
    id: '1209',
    badge: '初詣×祭祀遺跡',
    badgeTone: 'park',
    note: '「東京のへそ」大宮八幡宮の周辺に広がり、土偶や石棒などの祭祀具が出土した聖地。善福寺川を望む高台で初詣と縄文めぐりを楽しめます。',
  },
  {
    id: '1256',
    badge: '初詣×復元住居・駅徒歩5分',
    badgeTone: 'park',
    note: '京王線・北野駅から徒歩5分。北野天満社の社殿裏手に縄文時代の敷石住居跡が移設保存されており、参拝とセットで見学できます。',
  },
  // 神奈川県
  {
    id: '1043',
    badge: '初詣×鎮守の森の貝塚',
    badgeTone: 'park',
    note: '「関東随一大霊験所」師岡熊野神社の鎮守の森に眠る横浜市指定史跡。古鶴見湾岸を望む高台の地形とともに縄文の貝塚を体感できます。',
  },
  {
    id: '1099',
    badge: '初詣×環状列石',
    badgeTone: 'jan1',
    note: '相模国三之宮・比々多神社の境内に縄文の環状列石（ストーンサークル）と住居跡を復元。神奈川の初詣と縄文めぐりを一度に叶えられます。',
  },
  {
    id: '1046',
    badge: '初詣×港北の貝塚',
    badgeTone: 'park',
    note: '都筑中央公園内の杉山神社裏手に残る縄文海進期の貝塚。初詣とあわせて緑豊かな里山公園を散策できます。',
  },
  // 富山県・和歌山県
  {
    id: '072',
    badge: '初詣×洞窟遺跡',
    badgeTone: 'park',
    note: '日本初の洞窟遺跡として知られる氷見市の大境洞窟住居跡。白山神社に隣接しており、初詣と初縄文を同時に叶えられます。',
  },
  {
    id: '1021',
    badge: '世界遺産・年中無休',
    badgeTone: 'jan1',
    note: '世界遺産・熊野速玉大社の境内に建つ熊野神宝館。年中無休で拝観でき、熊野信仰の聖地から出土した縄文の記憶に触れられます。',
  },
];

const PARK_GROUPS: Array<{ id: string; shortLabel: string; title: string; subtitle: string; spots: SpotPick[] }> = [
  {
    id: 'parks-kanto',
    shortLabel: '🌲 関東の史跡公園',
    title: '関東エリアの史跡公園（東京・神奈川・埼玉・千葉）',
    subtitle: '都心からもアクセス抜群！初詣とあわせて巡れる神社境内遺跡や復元住居の丘で初散歩',
    spots: [
      // 東京都
      {
        id: '1199',
        badge: '元日から散策自由・駅徒歩4分',
        badgeTone: 'park',
        note: '池尻大橋駅から徒歩4分の都心オアシス。復元竪穴住居と湧水が整備されており、新年の気軽な初縄文散歩にぴったりです。',
      },
      {
        id: '118',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '吉祥寺・井の頭公園一帯に広がる湧水地の縄文遺跡群。井の頭弁財天への初詣とあわせて縄文の湧水地形を巡れます。',
      },
      {
        id: '158',
        badge: '公園は元日から散策自由',
        badgeTone: 'park',
        note: '西東京市の国史跡・下野谷遺跡公園。環状集落の復元住居広場が整備されており、駅チカで気軽に初縄文できます。',
      },
      {
        id: '1262',
        badge: '元日から散策自由・駅徒歩5分',
        badgeTone: 'park',
        note: '多摩境駅から徒歩5分、「駅から最も近い縄文のストーンサークル」。都指定史跡の環状積石遺構を元日から気軽に体感できます。',
      },
      {
        id: '1258',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '縄文時代中期の大集落跡を整備した八王子の国史跡公園。冬晴れの多摩丘陵で広々とした縄文ムラのスケールを歩けます。',
      },
      // 神奈川県
      {
        id: '036',
        badge: '公園は元日から散策自由',
        badgeTone: 'park',
        note: '勝坂式土器を生んだ相模原の国史跡公園。復元竪穴住居と敷石住居跡が見どころです（※管理棟は年末年始休館）。',
      },
      // 埼玉県
      {
        id: '035',
        badge: '公園は元日から散策自由',
        badgeTone: 'park',
        note: '5棟の復元竪穴住居が並ぶ人気の史跡公園。冬晴れの富士見台地で縄文ムラのスケールを体感できます（※資料館は年末年始休館）。',
      },
      {
        id: '044',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '縄文海進期の標式遺跡「黒浜貝塚」を整備した公園。貝層剥ぎ取り展示の屋外案内などを見学しながら初歩きができます。',
      },
      // 千葉県
      {
        id: '003',
        badge: '公園は元日から散策自由',
        badgeTone: 'park',
        note: '日本最大級の貝塚公園。博物館は年末年始休館ですが、広大な公園エリアと復元住居の散策は元日から自由に楽しめます。',
      },
      {
        id: '028',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '市川市の緑豊かな姥山貝塚公園。縄文ムラの地形や案内板を巡りながら静かなお正月散歩を楽しめます。',
      },
      {
        id: '029',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '日本最大級の馬蹄形貝塚・曽谷貝塚。広々とした史跡広場で5,000年前の大集落の広がりを実感できます。',
      },
    ],
  },
  {
    id: 'parks-chubu-kinki',
    shortLabel: '⛰ 中部・近畿の史跡公園',
    title: '中部・近畿エリアの史跡公園（新潟・富山・長野・京都・兵庫）',
    subtitle: '八ヶ岳の縄文公園から明石海峡を望む復元住居まで',
    spots: [
      {
        id: '127',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '佐渡島・小木の台地に広がる国史跡。復元住居や発掘遺構の展示広場を散策できます（※冬季は積雪状況を確認）。',
      },
      {
        id: '125',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '大型住居跡が復元整備された富山県朝日町の国史跡公園。日本海側の縄文ムラの規模を現地で体感できます。',
      },
      {
        id: '151',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '国宝「仮面の女神」が出土した茅野市の中ッ原遺跡（縄文公園）。冬晴れの八ヶ岳を望む復元住居は圧巻です（※防寒・積雪注意）。',
      },
      {
        id: '770',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '京丹後市の海岸砂丘に復元された縄文住居。日本海を望む夕日ヶ浦エリアの旅の途中に立ち寄れます。',
      },
      {
        id: '132',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '神戸市垂水区の丘に復元竪穴住居が建つ史跡公園。明石海峡大橋を望む開放的なロケーションで初散歩にぴったりです。',
      },
    ],
  },
  {
    id: 'parks-west',
    shortLabel: '🌊 中四国・九州・沖縄',
    title: '中四国・九州・沖縄エリアの史跡公園（高知・長崎・熊本・沖縄）',
    subtitle: '比較的温暖な西日本・南国で巨石群や洞窟・復元ムラを巡る！',
    spots: [
      {
        id: '822',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '足摺半島の山上に高さ6〜7mの巨石群が林立する圧巻のスポット！縄文早期〜弥生の遺物が出土し、初日の出＆パワースポット巡りにも大人気です。',
      },
      {
        id: '067',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '世界最古級の豆粒文土器が出土した佐世保市の国指定史跡。整備された洞窟現地で1万年以上前の縄文草創期に思いを馳せられます。',
      },
      {
        id: '836',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '29体の縄文人骨が出土した佐世保市の砂岩洞穴遺跡。泉福寺洞窟とあわせて巡る「佐世保・初縄文洞窟めぐり」もおすすめです。',
      },
      {
        id: '080',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '九州を代表する阿高式土器の標式遺跡。熊本市南区の整備された史跡広場で有明海縄文文化の足跡を辿れます。',
      },
      {
        id: '863',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '海中道路の先・伊計島に蘇る沖縄貝塚時代中期の国指定史跡！石囲いの復元竪穴住居ムラを暖かい南国のお正月に無料散策できます。',
      },
    ],
  },
];

function SpotCard({ pick }: { pick: SpotPick }) {
  const facility = FACILITY_BY_ID.get(pick.id);
  if (!facility) return null;

  const badgeClass =
    pick.badgeTone === 'jan1'
      ? styles.badgeJan1
      : pick.badgeTone === 'jan2'
        ? styles.badgeJan2
        : pick.badgeTone === 'jan3'
          ? styles.badgeJan3
          : styles.badgePark;

  return (
    <article className={styles.spotCard}>
      <div className={styles.spotTop}>
        <div className={styles.spotIconWrap}>
          <img
            src={facility.thumbnail || '/images/survivor-icons/generic_fukabachi_b.png'}
            alt={facility.name}
            width={64}
            height={64}
            className={styles.spotIcon}
            loading="lazy"
          />
        </div>
        <div className={styles.spotHead}>
          <div className={styles.spotBadges}>
            <span className={`${styles.openBadge} ${badgeClass}`}>{pick.badge}</span>
            <span className={styles.prefBadge}>{facility.prefecture}</span>
          </div>
          <h3 className={styles.spotName}>
            <Link href={`/facility/${facility.id}`}>{facility.name}</Link>
          </h3>
        </div>
      </div>
      <p className={styles.spotNote}>{pick.note}</p>
      <div className={styles.spotFooter}>
        <Link href={`/facility/${facility.id}`} className={styles.detailLink}>
          施設詳細・アクセスを見る →
        </Link>
      </div>
    </article>
  );
}

export default function NewYearSpecialPage() {
  const indoorCount = INDOOR_SPOTS.length;
  const shrineCount = SHRINE_SPOTS.length;
  const shareText = encodeURIComponent(
    '🎍 初詣の次は、初縄文！\n\n2027年お正月・初詣とあわせて巡れる「神社境内の縄文遺跡（縄文神社）」、三が日開館の博物館、元日から散策できる史跡公園をまとめました🏺⛩\n\n👇 特集ページはこちら\n'
  );
  const shareUrl = encodeURIComponent(PAGE_URL);
  const shareHashtags = encodeURIComponent('初縄文,縄文,JOMONPORTAL');
  const xIntentHref = `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}&hashtags=${shareHashtags}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    image: `https://www.jomon-portal.jp${OGP_IMAGE}`,
    mainEntityOfPage: PAGE_URL,
    author: {
      '@type': 'Organization',
      name: 'JOMON PORTAL（縄文ポータル）',
    },
    publisher: {
      '@type': 'Organization',
      name: 'JOMON PORTAL（縄文ポータル）',
    },
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        <span>›</span>
        <span>2027 お正月特集「初縄文に行ける場所」</span>
      </nav>

      {/* ヒーロー */}
      <header
        className={styles.hero}
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(252, 246, 232, 0.96) 0%, rgba(252, 246, 232, 0.90) 48%, rgba(252, 246, 232, 0.18) 100%), url('/images/special/newyear-2027-bg.jpg')`,
        }}
      >
        <div className={styles.heroInner}>
          <span className={styles.heroPill}>🎍 2027 お正月・三が日特集</span>
          <p className={styles.heroKicker}>初詣の次は、縄文へ。</p>
          <h1 className={styles.heroTitle}>初縄文に行ける場所</h1>
          <p className={styles.heroLead}>
            全国{TOTAL_SITES}カ所の縄文スポットから、初詣と同時に巡れる「神社境内の縄文遺跡（縄文神社）」、三が日（1月1日〜3日）に開館する博物館、元日から無料で歩ける史跡公園を厳選しました。
          </p>
          <div className={styles.heroActions}>
            <a href="#shrines" className={styles.jumpBtnPrimary}>
              ⛩ 初詣×縄文神社（{shrineCount}選）
            </a>
            <a href="#indoor" className={styles.jumpBtnSecondary}>
              🏛 三が日開館の博物館（{indoorCount}選）
            </a>
            {PARK_GROUPS.map((group) => (
              <a key={group.id} href={`#${group.id}`} className={styles.jumpBtnSecondary}>
                {group.shortLabel}（{group.spots.length}選）
              </a>
            ))}
          </div>
        </div>
      </header>

      {/* 注意書き */}
      <aside className={styles.noticeBox} aria-label="お出かけ前のご注意">
        <strong>📌 お出かけ前のご確認：</strong>
        年末年始は積雪・荒天や特別スケジュールにより、開館時間短縮や臨時休館となる場合があります。訪問前に各施設詳細ページ内の公式サイトリンクから最新情報をご確認ください。
      </aside>

      {/* セクション1：初詣×縄文神社（神社境内の縄文スポット） */}
      <section id="shrines" className={styles.section} style={{ scrollMarginTop: '84px' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>JOMON SHRINES</span>
          <h2 className={styles.sectionTitle}>⛩ 初詣×初縄文！神社境内に眠る縄文スポット（縄文神社）</h2>
          <p className={styles.sectionDesc}>
            日当たりが良く湧水や海を望む高台――縄文時代からの「一等地」は、数千年の時を経てそのまま鎮守の森や祈りの聖地（神社）になっていることが少なくありません。初詣の参拝とあわせて、1万年前の人々の祈りに触れられるスポットを厳選しました（※参拝者への配慮を忘れずに）。
          </p>
        </div>

        <div className={styles.cardGrid}>
          {SHRINE_SPOTS.map((pick) => (
            <SpotCard key={pick.id} pick={pick} />
          ))}
        </div>
      </section>

      {/* セクション2：三が日開館の博物館・展示館 */}
      <section id="indoor" className={styles.section} style={{ scrollMarginTop: '84px' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>INDOOR SPOTS</span>
          <h2 className={styles.sectionTitle}>🏛 三が日（1/1〜1/3）から開館する博物館・展示館</h2>
          <p className={styles.sectionDesc}>
            元日からの「博物館に初もうで」や、1月2日・3日開館の世界遺産・地域資料館をピックアップしました。暖かい館内で新年の縄文はじめを楽しめます。
          </p>
        </div>

        <div className={styles.cardGrid}>
          {INDOOR_SPOTS.map((pick) => (
            <SpotCard key={pick.id} pick={pick} />
          ))}
        </div>
      </section>

      {/* セクション2：元日から散策できる史跡公園 */}
      <section id="parks" className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>OUTDOOR PARKS</span>
          <h2 className={styles.sectionTitle}>🌲 元日から散策自由！復元住居・貝塚・巨石群の史跡公園</h2>
          <p className={styles.sectionDesc}>
            展示館がお休みの元日でも、復元竪穴住居や広大な貝塚、巨石群が整備された屋外史跡公園なら入場無料・散策自由。初詣や初日の出とあわせた「初縄文散歩」におすすめです。
          </p>
        </div>

        {PARK_GROUPS.map((group) => (
          <div key={group.id} id={group.id} className={styles.areaBlock} style={{ scrollMarginTop: '84px' }}>
            <h3 className={styles.areaTitle}>{group.title}</h3>
            <p className={styles.areaSub}>{group.subtitle}</p>
            <div className={styles.cardGrid}>
              {group.spots.map((pick) => (
                <SpotCard key={pick.id} pick={pick} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* シェア＆導線 */}
      <footer className={styles.footerCta}>
        <p className={styles.footerLead}>今年の「初縄文」はどこへ行きますか？</p>
        <div className={styles.footerBtns}>
          <a
            href={xIntentHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.xShareBtn}
          >
            𝕏 この特集をXでシェアする
          </a>
          <Link href="/" className={styles.backHomeBtn}>
            全国{TOTAL_SITES}施設から探す →
          </Link>
        </div>
      </footer>
    </div>
  );
}
