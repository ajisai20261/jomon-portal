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
const PAGE_TITLE = '【2027初縄文スポット特集】縄文遺跡のある寺社・初詣と巡る博物館＆元日散策の史跡公園 | JOMON PORTAL';
const PAGE_DESCRIPTION =
  `初詣の次は、初縄文！全国${TOTAL_SITES}施設から、寛永寺×東博・太宰府天満宮×九博などの初詣名所ミュージアム、境内や参道に縄文遺跡が残る神社・お寺、元日から散策自由の史跡公園をエリア別に厳選紹介します。`;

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
        alt: '2027初縄文スポット特集 縄文遺跡のある寺社＆初詣と巡る博物館｜JOMON PORTAL',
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

interface SpotGroup {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  spots: SpotPick[];
}

// ── メイン特集①：初詣名所 × 縄文ミュージアム（三が日開館） ──
const HATSUMODE_MUSEUM_SPOTS: SpotPick[] = [
  {
    id: '170',
    badge: '寛永寺・上野公園 × 元日12時〜開館',
    badgeTone: 'jan1',
    note: '寛永寺・上野東照宮・清水観音堂への初詣とあわせて楽しみたい毎年恒例「博物館に初もうで」！1月1日12:00〜、1月2日〜通常9:30開館。火焔型土器や遮光器土偶など国宝・重文の縄文名品に新年のご挨拶ができます。',
  },
  {
    id: '172',
    badge: '太宰府天満宮 × 元日から開館',
    badgeTone: 'jan1',
    note: '太宰府天満宮の参道から虹のトンネルで直結！1月1日から9:30〜17:00で開館し、九州の縄文〜アジア交流史をゆったり鑑賞できる西日本屈指の初詣×初縄文スポットです。',
  },
  {
    id: '1021',
    badge: '熊野速玉大社境内 × 年中無休',
    badgeTone: 'jan1',
    note: '世界遺産・熊野速玉大社の境内に建つ熊野神宝館。年中無休で拝観でき、熊野信仰の聖地から出土した縄文の記憶と国宝神宝を一度に味わえます。',
  },
  {
    id: '484',
    badge: '諏訪大社下社 × 三が日開館予定',
    badgeTone: 'jan1',
    note: '諏訪大社下社（春宮・秋宮）の初詣とセットで巡りたい黒曜石の聖地・星ヶ塔遺跡のガイダンス拠点。2027年の三が日（金・土・日）は開館日です。',
  },
];

// ── メイン特集②：縄文遺跡のある寺社（エリア別） ──
const SHRINE_TEMPLE_GROUPS: SpotGroup[] = [
  {
    id: 'shrine-tokyo',
    shortLabel: '⛩ 東京の寺社',
    title: '東京都の縄文遺跡がある神社・お寺（8選）',
    subtitle: '都心の人気初詣スポットから谷中の古刹まで、駅チカで巡れる東京の寺社×縄文',
    spots: [
      {
        id: '1198',
        badge: '代々木八幡宮 × 復元住居・駅5分',
        badgeTone: 'jan1',
        note: '初詣でも大人気の代々木八幡宮の境内に縄文時代中期の復元竪穴住居が建つ、まさに「初詣×初縄文」の決定版！参拝とあわせて気軽に訪ねられます。',
      },
      {
        id: '1183',
        badge: '西久保八幡神社 × 都指定貝塚・駅2分',
        badgeTone: 'park',
        note: '虎ノ門の鎮守・西久保八幡神社の裏手斜面に残る都指定史跡。縄文海進期の暖海性の貝殻が見つかった、都会の真ん中の貴重な遺跡です。',
      },
      {
        id: '1192',
        badge: '居木神社 × 参道脇貝塚・駅3分',
        badgeTone: 'park',
        note: '大崎駅から徒歩3分、居木神社の表参道脇に伝わる約5,000〜6,000年前の縄文前期貝塚。初詣の石段を登る前に太古の海辺を偲べます。',
      },
      {
        id: '1209',
        badge: '大宮八幡宮 × 祭祀遺跡',
        badgeTone: 'park',
        note: '「東京のへそ」大宮八幡宮の周辺に広がり、土偶や石棒などの祭祀具が出土した聖地。善福寺川を望む高台で初詣と縄文めぐりを楽しめます。',
      },
      {
        id: '1256',
        badge: '北野天満社 × 敷石住居・駅5分',
        badgeTone: 'park',
        note: '京王線・北野駅から徒歩5分。北野天満社の社殿裏手に縄文時代の敷石住居跡が移設保存されており、参拝とセットで見学できます。',
      },
      {
        id: '1512',
        badge: '領玄寺 × 谷中の古刹貝塚',
        badgeTone: 'park',
        note: '谷中の日蓮宗古刹・領玄寺の境内入口付近に案内板が立つ縄文中期貝塚。根津谷の入江を見下ろす寺町散策とあわせて訪ねられます（※墓地内立入不可）。',
      },
      {
        id: '1513',
        badge: '延命院 × 夕やけだんだん下・駅5分',
        badgeTone: 'park',
        note: '日暮里駅から徒歩5分、明治期に延命院の崖下で発見された著名な貝塚。谷中銀座・夕やけだんだん下に教育委員会の説明板が立っています。',
      },
      {
        id: '1514',
        badge: '七社神社 × 西ヶ原の台地集落',
        badgeTone: 'park',
        note: '飛鳥山・旧古河庭園近くの七社神社境内から広がる台地集落・貝塚。国史跡・中里貝塚と連動した縄文人の暮らしを境内の由緒案内板でたどれます。',
      },
    ],
  },
  {
    id: 'shrine-kanagawa',
    shortLabel: '⛩ 神奈川の寺社',
    title: '神奈川県の縄文遺跡がある神社・お寺（3選）',
    subtitle: '相模国三之宮の環状列石や鎮守の森に残る貝塚を参拝とセットで',
    spots: [
      {
        id: '1099',
        badge: '比々多神社 × 環状列石',
        badgeTone: 'jan1',
        note: '相模国三之宮・比々多神社の境内に縄文の環状列石（ストーンサークル）と住居跡を復元。神奈川の初詣と縄文めぐりを一度に叶えられます。',
      },
      {
        id: '1043',
        badge: '師岡熊野神社 × 鎮守の森の貝塚',
        badgeTone: 'park',
        note: '「関東随一大霊験所」師岡熊野神社の鎮守の森に眠る横浜市指定史跡。古鶴見湾岸を望む高台の地形とともに縄文の貝塚を体感できます。',
      },
      {
        id: '1046',
        badge: '杉山神社 × 港北の貝塚',
        badgeTone: 'park',
        note: '都筑中央公園内の杉山神社裏手に残る縄文海進期の貝塚。初詣とあわせて緑豊かな里山公園を散策できます。',
      },
    ],
  },
  {
    id: 'shrine-saitama',
    shortLabel: '⛩ 埼玉の寺社',
    title: '埼玉県の縄文遺跡がある神社・お寺（4選）',
    subtitle: '関東最古級の大社から秩父札所の岩陰・氷川の杜まで',
    spots: [
      {
        id: '1293',
        badge: '鷲宮神社 × 関東最古級の大社',
        badgeTone: 'jan1',
        note: '初詣参拝客で賑わう関東最古級の大社・鷲宮神社の境内に眠る縄文時代前期の住居跡。古社の歴史のさらに奥にある縄文の記憶に触れられます。',
      },
      {
        id: '1351',
        badge: '秩父札所28番 橋立堂 × 岩陰遺跡',
        badgeTone: 'park',
        note: '武甲山麓・秩父札所28番の橋立堂境内に開口する鍾乳洞・岩陰遺跡。秩父最古級の縄文土器が出土した迫力の地形を参拝とあわせて見学できます。',
      },
      {
        id: '1538',
        badge: '舘氷川神社 × 前期貝塚',
        badgeTone: 'park',
        note: '志木市の舘氷川神社や中世・柏の城跡に隣接して残る市指定史跡の縄文前期貝塚。氷川の杜と台地上の重層的な歴史をたどれます。',
      },
      {
        id: '1315',
        badge: '小室観音 × 7千年前の主淡貝塚',
        badgeTone: 'park',
        note: '伊奈町の古刹・小室観音（小貝戸観音堂）の境内に残る約7,000年前の貝塚。元荒川流域の古環境を静かな境内で感じられます。',
      },
    ],
  },
  {
    id: 'shrine-chiba',
    shortLabel: '⛩ 千葉の寺社',
    title: '千葉県の縄文遺跡がある神社・お寺（4選）',
    subtitle: '安房国一之宮の海蝕洞から房総の古刹・延喜式内社まで',
    spots: [
      {
        id: '1490',
        badge: '安房神社 × 県指定・海蝕洞窟',
        badgeTone: 'jan1',
        note: '安房国一之宮・安房神社の境内から発見された海蝕洞窟遺跡（県指定史跡）。初詣の名社で、南房総の海辺に暮らした古代人の痕跡を案内板で学べます。',
      },
      {
        id: '1488',
        badge: '總持院 × 海蝕洞穴遺跡',
        badgeTone: 'park',
        note: '館山市沼の古刹・總持院の裏山に開口する海蝕洞穴遺跡。縄文時代の利用痕跡から古墳時代の舟葬墓まで重層する南房総の聖地です。',
      },
      {
        id: '1419',
        badge: '明治神社 × 早期〜晩期の貝塚',
        badgeTone: 'park',
        note: '松戸市の明治神社境内に広がる縄文早期から晩期までの長期集落・貝塚。初詣の参拝とあわせて標柱・台地地形を見学できます。',
      },
      {
        id: '1499',
        badge: '橘樹神社 × 延喜式内社・駅10分',
        badgeTone: 'park',
        note: '茂原市の延喜式内社・橘樹神社の境内で中学生が加曽利E式土器を発見した遺跡。JR本納駅から徒歩10分で初詣と初縄文が叶います。',
      },
    ],
  },
  {
    id: 'shrine-nationwide',
    shortLabel: '⛩ 全国の寺社',
    title: '全国の縄文遺跡がある神社・お寺（3選）',
    subtitle: '大谷観音の岩窟、日本初の洞窟遺跡、東北のお伊勢様まで',
    spots: [
      {
        id: '116',
        badge: '大谷寺（大谷観音） × 岩窟遺跡',
        badgeTone: 'jan1',
        note: '宇都宮市・大谷観音の巨大な大谷石岩窟に眠る縄文時代草創期〜早期の洞穴遺跡。磨崖仏への初詣とともに最古級の縄文人の暮らしを体感できます。',
      },
      {
        id: '072',
        badge: '白山神社 × 日本初の洞窟遺跡',
        badgeTone: 'park',
        note: '日本初の洞窟遺跡として知られる富山県氷見市の大境洞窟住居跡。白山神社に隣接しており、初詣と初縄文を同時に叶えられます。',
      },
      {
        id: '1028',
        badge: '熊野大社 × 境内の考古館',
        badgeTone: 'park',
        note: '「東北のお伊勢様」山形県南陽市・熊野大社の境内に建つ考古館。初詣とあわせて置賜地域の縄文遺物にふれられます（※開館日程は公式確認推奨）。',
      },
    ],
  },
];

// ── 特集②：その他・三が日開館の博物館 ──
const OTHER_INDOOR_SPOTS: SpotPick[] = [
  {
    id: '1191',
    badge: '1月2日・3日 12:00〜開館',
    badgeTone: 'jan2',
    note: '年末年始の特別開館として1月2日・3日は12:00〜17:00に開館！葛飾区の縄文土器・石器などの考古展示とプラネタリウムを暖かい館内で楽しめます。',
  },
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
  {
    id: '820',
    badge: '1月3日(日)から開館',
    badgeTone: 'jan3',
    note: '12/29〜1/2の休館を経て1月3日から開館。仁淀川流域・横倉山の自然と先史考古を学べる高知の山あいの博物館です。',
  },
];

// ── 特集③：元日から散策自由の史跡公園 ──
const PARK_GROUPS: SpotGroup[] = [
  {
    id: 'parks-kanto',
    shortLabel: '🌲 関東の史跡公園',
    title: '関東エリアの史跡公園（東京・神奈川・埼玉・千葉）',
    subtitle: '都心からもアクセス抜群！復元住居の丘や巨大貝塚公園で初散歩',
    spots: [
      {
        id: '1199',
        badge: '元日から散策自由・駅徒歩4分',
        badgeTone: 'park',
        note: '池尻大橋駅から徒歩4分の都心オアシス。復元竪穴住居と湧水が整備されており、新年の気軽な初縄文散歩にぴったりです。',
      },
      {
        id: '118',
        badge: '井の頭弁財天 × 元日散策自由',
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
        id: '036',
        badge: '公園は元日から散策自由',
        badgeTone: 'park',
        note: '勝坂式土器を生んだ相模原の国史跡公園。復元竪穴住居と敷石住居跡が見どころです（※管理棟は年末年始休館）。',
      },
      {
        id: '035',
        badge: '公園は元日から散策自由',
        badgeTone: 'park',
        note: '5棟の復元竪穴住居が並ぶ人気の史跡公園。冬晴れの富士見台地で縄文ムラのスケールを体感できます（※資料館は年末年始休館）。',
      },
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
    ],
  },
  {
    id: 'parks-other',
    shortLabel: '⛰ 全国の名所史跡公園',
    title: '中部・近畿・西日本の史跡公園',
    subtitle: '八ヶ岳の復元ムラから明石海峡・足摺岬の巨石群、南国の伊計島まで',
    spots: [
      {
        id: '151',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '国宝「仮面の女神」が出土した茅野市の中ッ原遺跡（縄文公園）。冬晴れの八ヶ岳を望む復元住居は圧巻です（※防寒・積雪注意）。',
      },
      {
        id: '132',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '神戸市垂水区の丘に復元竪穴住居が建つ史跡公園。明石海峡大橋を望む開放的なロケーションで初散歩にぴったりです。',
      },
      {
        id: '822',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '足摺半島の山上に高さ6〜7mの巨石群が林立する圧巻のスポット！初日の出＆パワースポット巡りにも大人気です。',
      },
      {
        id: '067',
        badge: '元日から散策自由',
        badgeTone: 'park',
        note: '世界最古級の豆粒文土器が出土した佐世保市の国指定史跡。整備された洞窟現地で1万年以上前の縄文草創期に思いを馳せられます。',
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
  const hatsumodeMuseumCount = HATSUMODE_MUSEUM_SPOTS.length;
  const shrineTotalCount = SHRINE_TEMPLE_GROUPS.reduce((sum, g) => sum + g.spots.length, 0);
  const otherIndoorCount = OTHER_INDOOR_SPOTS.length;
  const parkTotalCount = PARK_GROUPS.reduce((sum, g) => sum + g.spots.length, 0);

  const shareText = encodeURIComponent(
    '🎍 初詣の次は、初縄文！\n\n寛永寺×東博・太宰府天満宮×九博など初詣と巡る博物館＆「縄文遺跡のある寺社（神社・お寺）」をエリア別に大特集しました⛩🏺\n\n👇 初縄文スポット特集はこちら\n'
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
        <span>2027 初縄文スポット特集</span>
      </nav>

      {/* ヒーロー */}
      <header
        className={styles.hero}
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(252, 246, 232, 0.96) 0%, rgba(252, 246, 232, 0.90) 48%, rgba(252, 246, 232, 0.18) 100%), url('/images/special/newyear-2027-bg.jpg')`,
        }}
      >
        <div className={styles.heroInner}>
          <span className={styles.heroPill}>🎍 2027 初縄文スポット特集</span>
          <p className={styles.heroKicker}>初詣で二度美味しい？</p>
          <h1 className={styles.heroTitle}>縄文遺跡のある寺社＆初縄文スポット</h1>
          <p className={styles.heroLead}>
            全国{TOTAL_SITES}カ所の縄文スポットから、寛永寺×東博・太宰府天満宮×九博などの「初詣と巡る博物館」、境内や参道脇に縄文遺跡が残る神社・お寺、元日から散策自由の史跡公園をエリア別に厳選しました。
          </p>
          <div className={styles.heroActions}>
            <a href="#hatsumode-museums" className={styles.jumpBtnPrimary}>
              🏛 初詣×博物館（{hatsumodeMuseumCount}選）
            </a>
            <a href="#shrines" className={styles.jumpBtnPrimary}>
              ⛩ 縄文遺跡のある寺社（{shrineTotalCount}選）
            </a>
            <a href="#indoor" className={styles.jumpBtnSecondary}>
              🏛 三が日開館館（{otherIndoorCount}選）
            </a>
            <a href="#parks" className={styles.jumpBtnSecondary}>
              🌲 元日散策の史跡公園（{parkTotalCount}選）
            </a>
          </div>
        </div>
      </header>

      {/* 注意書き */}
      <aside className={styles.noticeBox} aria-label="お出かけ前のご注意">
        <strong>📌 参拝・お出かけ前のご確認：</strong>
        寺社境内や参道脇の遺跡を見学する際は、参拝マナーを守り立入禁止区域・墓地等へ立ち入らないようご配慮ください。また博物館・資料館は年末年始の特別スケジュールや荒天で変更となる場合がありますので、訪問前に公式サイトをご確認ください。
      </aside>

      {/* セクション1：初詣名所 × 三が日開館の博物館 */}
      <section id="hatsumode-museums" className={styles.section} style={{ scrollMarginTop: '84px' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>HATSUMODE × MUSEUM</span>
          <h2 className={styles.sectionTitle}>🏛 初詣の名所とセットで巡る！三が日開館の博物館</h2>
          <p className={styles.sectionDesc}>
            寛永寺・上野東照宮と東京国立博物館、太宰府天満宮と九州国立博物館、熊野速玉大社や諏訪大社など、初詣と本格的な縄文名品鑑賞を一度に楽しめる定番拠点です。
          </p>
        </div>

        <div className={styles.cardGrid}>
          {HATSUMODE_MUSEUM_SPOTS.map((pick) => (
            <SpotCard key={pick.id} pick={pick} />
          ))}
        </div>
      </section>

      {/* セクション2：メイン特集・縄文遺跡のある寺社（エリア別） */}
      <section id="shrines" className={styles.section} style={{ scrollMarginTop: '84px' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>SHRINE &amp; TEMPLE × JOMON</span>
          <h2 className={styles.sectionTitle}>⛩ 初詣で二度美味しい？縄文遺跡のある寺社（全{shrineTotalCount}選）</h2>
          <p className={styles.sectionDesc}>
            神社やお寺の境内・参道脇に貝塚や復元住居、洞窟遺跡が残るスポットをエリア別に集めました。初詣の参拝とあわせて、身近な縄文の歴史に出会えます。
          </p>
          <div className={styles.heroActions} style={{ marginTop: '12px' }}>
            {SHRINE_TEMPLE_GROUPS.map((g) => (
              <a key={g.id} href={`#${g.id}`} className={styles.jumpBtnSecondary}>
                {g.shortLabel}（{g.spots.length}）
              </a>
            ))}
          </div>
        </div>

        {SHRINE_TEMPLE_GROUPS.map((group) => (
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

      {/* セクション3：その他・三が日開館の博物館 */}
      <section id="indoor" className={styles.section} style={{ scrollMarginTop: '84px' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>NEW YEAR OPEN MUSEUMS</span>
          <h2 className={styles.sectionTitle}>🏛 三が日（1/1〜1/3）から開館する各地の博物館・資料館</h2>
          <p className={styles.sectionDesc}>
            世界遺産・三内丸山遺跡や元日無休の洞穴科学館など、暖かい館内で新年の縄文はじめを楽しめるスポットです。
          </p>
        </div>

        <div className={styles.cardGrid}>
          {OTHER_INDOOR_SPOTS.map((pick) => (
            <SpotCard key={pick.id} pick={pick} />
          ))}
        </div>
      </section>

      {/* セクション4：元日から散策自由の史跡公園 */}
      <section id="parks" className={styles.section} style={{ scrollMarginTop: '84px' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>OUTDOOR PARKS</span>
          <h2 className={styles.sectionTitle}>🌲 元日から散策自由！復元住居・貝塚・巨石群の史跡公園</h2>
          <p className={styles.sectionDesc}>
            展示館がお休みの元日でも、復元竪穴住居や広大な貝塚、巨石群が整備された屋外史跡公園なら入場無料・散策自由。初詣や初日の出とあわせた初縄文散歩におすすめです。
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
