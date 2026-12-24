import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import fs from 'fs';
import path from 'path';
import styles from './page.module.css';
import HistoryMatrix, { type MatrixEraData } from './_components/HistoryMatrix';
import facilitiesRaw from '@/app/data/facilities.json';

const FACILITY_COUNT = (facilitiesRaw as unknown[]).length;
const PAGE_URL = 'https://www.jomon-portal.jp/history';
const PAGE_TITLE =
  '縄文時代とは？「時代 × 地域差」で一目でわかる日本列島1万年の歴史 | Jomon Portal';
const PAGE_DESCRIPTION =
  `草創期から晩期まで約1万数千年続いた縄文時代は、地域ごとに異なる進化を遂げました。東日本・西日本の森と食料・貯蔵法の違い、鬼界アカホヤ大噴火や縄文海進、4.2ka寒冷化への適応、弥生移行の時間差、北海道・沖縄の独自編年まで「時代×地域マトリクス」でわかりやすく解説。全国${FACILITY_COUNT}カ所の遺跡・博物館や無料ゲーム『縄文サバイバー』とも連動。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  keywords: [
    '縄文時代',
    '縄文時代 地域差',
    '縄文時代 時代区分 特徴',
    '草創期 早期 前期 中期 後期 晩期',
    '東日本 西日本 縄文',
    '鬼界アカホヤ大噴火',
    '縄文海進',
    '4.2ka寒冷化',
    '続縄文時代',
    '沖縄貝塚時代',
    '縄文遺跡',
    '縄文サバイバー',
    'Jomon Portal',
  ],
  alternates: {
    canonical: '/history',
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
        url: `/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`,
        width: 1200,
        height: 630,
        alt: '時代 × 地域で一目でわかる「縄文時代」 | Jomon Portal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`],
  },
};

interface FacilityRecord {
  id: string;
  name: string;
  prefecture: string;
  region: string;
  copy?: string;
  thumbnail?: string;
}

function loadFacilitiesMap(): Map<string, FacilityRecord> {
  const prodPath = '/root/jomon-portal/app/data/facilities.json';
  const filePath = fs.existsSync(prodPath)
    ? prodPath
    : path.join(process.cwd(), 'app', 'data', 'facilities.json');
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as FacilityRecord[];
    return new Map(raw.map((f) => [f.id, f]));
  } catch {
    return new Map();
  }
}

interface SiteRef {
  id: string;
  label: string;
}

interface MatrixCell {
  highlight?: boolean;
  summary: string;
  sites?: SiteRef[];
}

type RegionKey =
  | 'hokkaido'
  | 'tohoku'
  | 'kanto'
  | 'chubu'
  | 'kinki'
  | 'chugokuShikoku'
  | 'kyushuOkinawa';

const REGION_COLUMNS: Array<{ key: RegionKey; label: string; sub?: string }> = [
  { key: 'hokkaido', label: '北海道' },
  { key: 'tohoku', label: '東北' },
  { key: 'kanto', label: '関東' },
  { key: 'chubu', label: '中部・北陸' },
  { key: 'kinki', label: '近畿' },
  { key: 'chugokuShikoku', label: '中国・四国' },
  { key: 'kyushuOkinawa', label: '九州・沖縄', sub: '※沖縄は独自編年' },
];

interface EraRow {
  id: string;
  name: string;
  years: string;
  gamePhase: string;
  env: string;
  cells: Record<RegionKey, MatrixCell>;
  detailSummary: string;
  gameExperience: string;
  featuredSites: SiteRef[];
}

const ERA_DATA: EraRow[] = [
  {
    id: 'incipient',
    name: '草創期',
    years: '約16,000〜11,500年前',
    gamePhase: '草創期',
    env: '晩氷期の激しい寒暖変動〜完新世前夜。世界最古級の土器と弓矢が誕生し、サケ・マス類など水産物の煮炊きに広く活用。',
    cells: {
      hokkaido: {
        summary: '旧石器終末の細石刃文化から移行。寒冷な針葉樹林帯で狩猟と河川漁労を展開。',
      },
      tohoku: {
        highlight: true,
        summary: '世界最古級の無文土器が出土。隆起線文土器など初期土器文化が確立。',
        sites: [{ id: '085', label: '大平山元遺跡' }],
      },
      kanto: {
        summary: '定住の兆しとなる竪穴住居や隆起線文土器が出現。',
        sites: [{ id: '117', label: '西鹿田中島遺跡' }],
      },
      chubu: {
        highlight: true,
        summary: '若狭湾沿岸の湿地で草創期層を確認。黒曜石・石器製作も活発化。',
        sites: [{ id: '023', label: '鳥浜貝塚' }],
      },
      kinki: {
        summary: '山間部や河岸段丘を中心に隆起線文土器・有舌尖頭器が点在。',
      },
      chugokuShikoku: {
        highlight: true,
        summary: '女神線刻礫と日本最古級の犬の埋葬、草創期土器が岩陰・洞窟から出土。',
        sites: [
          { id: '025', label: '上黒岩岩陰遺跡' },
          { id: '136', label: '不動ガ岩屋洞窟' },
        ],
      },
      kyushuOkinawa: {
        highlight: true,
        summary: '旧石器からの連続性を示す豆粒文土器・隆起線文土器。南九州で早期に繋がる定住の萌芽。',
        sites: [
          { id: '069', label: '福井洞窟' },
          { id: '067', label: '泉福寺洞窟' },
          { id: '138', label: '掃除山遺跡' },
        ],
      },
    },
    detailSummary:
      '氷河期が終わる晩氷期の激しい気候変動のなか、日本列島では世界最古級の土器と弓矢が誕生しました。土器の付着炭化物の化学分析からは、全国的にサケ・マス類などの水産物の煮炊きに広く使われていたことが判明しています。東北の無文土器、九州の豆粒文土器、四国の岩陰での線刻礫や犬の埋葬など、すでに地域ごとの個性が芽生えていました。',
    gameExperience:
      '旅立ちの拠点ムラ（大平山元・上野原・上黒岩など）から旧石器〜草創期の列島へ出発。黒曜石の槍や石鏃を手に、ナウマンゾウなど更新世の名残を残す地域ボスや野生動物を相手に生き抜く序盤フェーズです。',
    featuredSites: [
      { id: '085', label: '大平山元遺跡' },
      { id: '067', label: '国指定史跡 泉福寺洞窟' },
      { id: '069', label: '福井洞窟ミュージアム' },
      { id: '025', label: '上黒岩岩陰遺跡' },
    ],
  },
  {
    id: 'initial',
    name: '早期',
    years: '約11,500〜7,000年前',
    gamePhase: '早期〜アカホヤ噴火',
    env: '完新世の急速な温暖化と海面上昇が始まり貝塚が出現。早期末（約7,300年前）に鬼界アカホヤ大噴火が発生。',
    cells: {
      hokkaido: {
        highlight: true,
        summary: '東北海道で貝塚形成と定住が本格化。平底・尖底の早期土器が展開。',
        sites: [{ id: '084', label: '東釧路貝塚' }],
      },
      tohoku: {
        summary: '貝殻文土器（常世式など）が普及し、沿岸・内陸ともに定住拠点が増加。',
        sites: [{ id: '114', label: '常世遺跡' }],
      },
      kanto: {
        highlight: true,
        summary: '東京湾海進の幕開けとともに国内最古級の貝塚と尖底土器が誕生。',
        sites: [{ id: '120', label: '夏島貝塚' }],
      },
      chubu: {
        summary: '押型文土器が広がり、山間部と沿岸部の広域移動・黒曜石交易が活発化。',
      },
      kinki: {
        highlight: true,
        summary: '琵琶湖岸で大量のクリの皮が集積した早期「クリ塚」を形成。',
        sites: [{ id: '073', label: '粟津湖底遺跡' }],
      },
      chugokuShikoku: {
        summary: '瀬戸内海が形成途上。押型文土器文化と内海沿岸の貝塚が出現。',
      },
      kyushuOkinawa: {
        highlight: true,
        summary: '南九州で先進的定住集落、北部九州で湿地貝塚＆編みかご貯蔵穴が発達。約7,300年前の鬼界アカホヤ大噴火後は地域ごとに多様な適応。沖縄では約7,000〜6,700年前頃に爪形文土器が開始。',
        sites: [
          { id: '008', label: '上野原縄文の森' },
          { id: '052', label: '東名遺跡' },
        ],
      },
    },
    detailSummary:
      '完新世に入り温暖化と海面上昇が進むと、南九州の上野原遺跡や北部九州の東名遺跡など、西日本でいち早く大規模な定住集落や低湿地型の貯蔵穴・編みかご文化が開花しました。関東の夏島貝塚や北海道の東釧路貝塚など貝塚形成も始まります。早期末の約7,300年前には鬼界カルデラの「鬼界アカホヤ大噴火」が起き、南九州では人口減少が加速する一方、九州北部では増加が持続するなど地域ごとに多様な移動と適応が生じました。',
    gameExperience:
      '早期後半に「鬼界アカホヤ大噴火」イベントが発生！降り注ぐ火山灰による継続ダメージを、実在のムラへ避難しながら凌ぐ緊迫のサバイバル体験や、鬼界カルデラの火霊との戦いが待ち受けます。',
    featuredSites: [
      { id: '008', label: '上野原縄文の森' },
      { id: '052', label: '国指定史跡 東名遺跡' },
      { id: '120', label: '国指定史跡 夏島貝塚' },
      { id: '084', label: '釧路市立博物館（東釧路貝塚）' },
    ],
  },
  {
    id: 'early',
    name: '前期',
    years: '約7,000〜5,500年前',
    gamePhase: '前期・縄文海進',
    env: '縄文海進のピーク（約6,500〜6,000年前）。現在より1〜2℃温暖で、奥東京湾が内陸深くまで侵入するなど海岸線が激変。',
    cells: {
      hokkaido: {
        highlight: true,
        summary: '道南〜北東北に円筒下層式土器文化圏が成立。大型土坑墓や漆利用が進展。',
        sites: [{ id: '016', label: '垣ノ島遺跡' }],
      },
      tohoku: {
        highlight: true,
        summary: '三内丸山遺跡の拠点集落化が始まり、クリ林管理と長期定住が軌道に乗る。',
        sites: [{ id: '001', label: '三内丸山遺跡' }],
      },
      kanto: {
        highlight: true,
        summary: '奥東京湾が埼玉・栃木県境付近まで侵入。内湾沿いに貝塚と環状集落が拡大。',
        sites: [
          { id: '035', label: '水子貝塚' },
          { id: '044', label: '黒浜貝塚' },
        ],
      },
      chubu: {
        highlight: true,
        summary: '赤漆塗りの櫛・丸木舟・エゴマなど高度な湿地文化が花開く。',
        sites: [{ id: '023', label: '鳥浜貝塚' }],
      },
      kinki: {
        summary: '河内湾の形成とともに、沿岸・湖岸で北白川下層式土器文化が展開。',
      },
      chugokuShikoku: {
        summary: '瀬戸内海がほぼ現在の姿に近づき、彦崎貝塚など沿岸部の漁労拠点が拡大。',
        sites: [{ id: '041', label: '彦崎貝塚' }],
      },
      kyushuOkinawa: {
        summary: '曽畑式土器が九州一円〜沖縄・朝鮮海峡へ広域流通。対馬・離島を介した海上交易が活発化。',
        sites: [
          { id: '142', label: '曽畑貝塚' },
          { id: '145', label: '越高遺跡' },
        ],
      },
    },
    detailSummary:
      '約6,500〜6,000年前の「縄文海進」ピークには、平均気温が現在より1〜2℃高くなり、地殻変動やハイドロアイソスタシーの影響も加わって海岸線が大きく変化しました。関東では奥東京湾沿いに水子貝塚・黒浜貝塚などの定住集落が広がり、福井県の鳥浜貝塚では丸木舟や赤漆塗り製品が多数発見されています。北東北・道南では三内丸山遺跡の拠点化と円筒土器文化圏が成立し、九州〜対馬〜沖縄では曽畑式土器が海を越えて広がりました。',
    gameExperience:
      '「縄文海進」によって日本列島の海岸線がリアルタイムで上昇し、陸地だった場所が海へと変化します。「携帯丸木舟」を手に入れれば海を渡って神津島・佐渡島・対馬・沖縄のムラへ乗り出せます。',
    featuredSites: [
      { id: '023', label: '鳥浜貝塚' },
      { id: '001', label: '特別史跡 三内丸山遺跡' },
      { id: '035', label: '水子貝塚資料館' },
      { id: '145', label: '国指定史跡 越高遺跡' },
    ],
  },
  {
    id: 'middle',
    name: '中期',
    years: '約5,500〜4,400年前',
    gamePhase: '中期',
    env: '気候安定期。クリ・ウルシ林の管理やダイズ・アズキの栽培化、ヒスイ・黒曜石・アスファルトの広域交易が進み東日本が人口ピークへ。',
    cells: {
      hokkaido: {
        summary: '大船遺跡の巨大竪穴建物や静川遺跡の環壕集落など、個性的な定住拠点が繁栄。',
        sites: [
          { id: '010', label: '大船遺跡' },
          { id: '108', label: '静川遺跡' },
        ],
      },
      tohoku: {
        highlight: true,
        summary: '三内丸山遺跡や御所野遺跡など大型拠点集落が最盛期。土偶・大型掘立柱建物が発達。',
        sites: [
          { id: '001', label: '三内丸山遺跡' },
          { id: '018', label: '御所野遺跡' },
        ],
      },
      kanto: {
        highlight: true,
        summary: '勝坂式土器・加曽利E式土器など立体装飾が隆盛。大規模な環状集落が各地に林立。',
        sites: [{ id: '036', label: '勝坂遺跡公園' }],
      },
      chubu: {
        highlight: true,
        summary: '八ヶ岳山麓で国宝土偶を生む大繁栄、信濃川流域で火焔型土器が誕生。ダイズ・アズキ栽培化も進展。',
        sites: [
          { id: '002', label: '尖石縄文考古館' },
          { id: '005', label: '井戸尻考古館' },
          { id: '047', label: '馬高縄文館' },
        ],
      },
      kinki: {
        highlight: true,
        summary: '琵琶湖岸にセタシジミ主体の巨大淡水貝塚を形成。東西文化の結節点に。',
        sites: [{ id: '073', label: '粟津湖底遺跡' }],
      },
      chugokuShikoku: {
        summary: '里木式・船元式土器が展開。瀬戸内海沿岸と中国山地を結ぶ生業ネットワークを維持。',
      },
      kyushuOkinawa: {
        summary: '阿高式土器が九州に広がる一方、沖縄本島でも貝塚文化の土台が着実に形成。',
        sites: [{ id: '080', label: '阿高・黒橋貝塚' }],
      },
    },
    detailSummary:
      '気候が安定した縄文中期は、東日本を中心に人口と造形文化が最高潮に達した時代です。クリやウルシの林の管理に加え、中部高地〜西関東ではダイズ・アズキの栽培化も進みました。八ヶ岳山麓の尖石遺跡・井戸尻遺跡からは国宝「縄文のビーナス」などの名品が生まれ、信濃川流域では馬高遺跡に代表される火焔型土器が開花。東北では三内丸山遺跡・御所野遺跡、近畿でも粟津湖底遺跡の巨大淡水貝塚が栄えました。',
    gameExperience:
      '装備の強化と「超進化」が本格化する最盛期フェーズ。火焔土器や黒曜石武器を組み合わせて強力な精霊（土偶）ボスに挑み、全国のムラを巡って地方制覇ボーナスを解放していく醍醐味が味わえます。',
    featuredSites: [
      { id: '002', label: '茅野市尖石縄文考古館' },
      { id: '005', label: '井戸尻考古館' },
      { id: '047', label: '長岡市馬高縄文館（馬高遺跡）' },
      { id: '036', label: '史跡勝坂遺跡公園' },
    ],
  },
  {
    id: 'late',
    name: '後期',
    years: '約4,400〜3,200年前',
    gamePhase: '後期',
    env: '4.2ka（4.3ka）寒冷化イベントを契機に冷涼化。集落分散・トチノキのアク抜き水場遺構・共同祭祀による「社会の再編と適応」が進展。',
    cells: {
      hokkaido: {
        highlight: true,
        summary: 'キウス周堤墓群など大規模な円形集団墓地が出現。北東北と共通の祭祀文化圏を形成。',
        sites: [{ id: '059', label: 'キウス周堤墓群' }],
      },
      tohoku: {
        highlight: true,
        summary: '大湯・伊勢堂岱・小牧野など大規模な環状列石（ストーンサークル）が各地に築造。',
        sites: [
          { id: '011', label: '大湯環状列石' },
          { id: '012', label: '伊勢堂岱遺跡' },
          { id: '013', label: '小牧野遺跡' },
        ],
      },
      kanto: {
        highlight: true,
        summary: '東京湾東岸に加曽利貝塚などの巨大馬蹄形貝塚が集中。貝の干物加工・広域交易が発達。',
        sites: [{ id: '003', label: '加曽利貝塚' }],
      },
      chubu: {
        summary: '高地から山麓・低地へ集落が分散。トチノキのアク抜き水場遺構や環状木柱列が発達。',
        sites: [{ id: '101', label: 'チカモリ遺跡' }],
      },
      kinki: {
        summary: '磨消縄文土器が広がり、河内平野・奈良盆地周辺で低湿地利用と祭祀が活発化。',
      },
      chugokuShikoku: {
        highlight: true,
        summary: '抜歯風習や豊富な装身具を伴う集団墓地・貝塚が西日本の拠点として発達。',
        sites: [{ id: '024', label: '津雲貝塚' }],
      },
      kyushuOkinawa: {
        highlight: true,
        summary: '南九州で本野原遺跡など大型環状集落。沖縄では荻堂式・伊波式土器を生む独自の「沖縄貝塚文化」が開花。',
        sites: [
          { id: '048', label: '荻堂貝塚' },
          { id: '148', label: '伊波貝塚' },
          { id: '099', label: '本野原遺跡' },
        ],
      },
    },
    detailSummary:
      '中期末から始まった集落構造の変化に重なる形で、約4,200〜4,300年前の地球規模の寒冷化（4.2kaイベント）が進行しました。縄文社会は単なる「衰退・崩壊」ではなく柔軟な「再編と適応」を遂げ、大規模集落から小規模集落への分散とともに、トチノキの高度なアク抜きを行う水場遺構や低湿地利用が拡大。北海道・北東北では大湯環状列石やキウス周堤墓群など地域全体で祀る共同祭祀場が築かれ、関東では加曽利貝塚などの巨大馬蹄形貝塚、西日本では津雲貝塚、沖縄では独自の「沖縄貝塚文化」が開花しました。',
    gameExperience:
      '敵の攻勢が激化し、大串貝塚のダイダラボッチなど手強い地域ボスとの決戦や守護土偶のレベルアップが鍵となる後半戦。環状列石や巨大貝塚のムラを巡りながら、終盤の試練に備えます。',
    featuredSites: [
      { id: '011', label: '大湯環状列石' },
      { id: '003', label: '特別史跡 加曽利貝塚' },
      { id: '059', label: 'キウス周堤墓群' },
      { id: '024', label: '津雲貝塚' },
    ],
  },
  {
    id: 'final',
    name: '晩期',
    years: '約3,200〜2,400年前（※東日本基準）',
    gamePhase: '晩期〜マルチED',
    env: 'さらなる寒冷化と、大陸からの往来拡大に伴う未知の疫病（感染症）流行説も議論される人口減少期。列島内で「弥生文化」と「縄文晩期」が数百年間にわたり同時並存。',
    cells: {
      hokkaido: {
        summary: '亀ヶ岡文化の影響を受けつつ、水田稲作を受容せず次の「続縄文時代」へ移行。',
      },
      tohoku: {
        highlight: true,
        summary: '遮光器土偶・精緻な大洞式土器・赤漆器を頂点とする「亀ヶ岡文化」が絢爛に繁栄。',
        sites: [
          { id: '014', label: '亀ヶ岡石器時代遺跡' },
          { id: '004', label: '是川縄文館' },
          { id: '112', label: '大洞貝塚' },
        ],
      },
      kanto: {
        summary: '亀ヶ岡系土器の影響を受けつつ、内陸低湿地の真福寺貝塚などでミミズク土偶が発達。',
        sites: [{ id: '065', label: '真福寺貝塚' }],
      },
      chubu: {
        summary: '亀ヶ岡系文化と西日本系文化が交錯。石棒・土偶祭祀が高度化しつつ水稲の波が到達。',
        sites: [{ id: '123', label: '元屋敷遺跡' }],
      },
      kinki: {
        summary: '突帯文土器文化が展開し、橿原遺跡など大規模祭祀拠点ののち弥生文化へ移行。',
        sites: [{ id: '093', label: '橿原遺跡' }],
      },
      chugokuShikoku: {
        summary: '突帯文土器とともに、九州から東進する初期水稲農耕を比較的早期に受容。',
      },
      kyushuOkinawa: {
        highlight: true,
        summary: '北部九州で紀元前10世紀後半頃（※較正年代説・諸説あり）〜最古級の水田稲作が開幕。一方、沖縄は水稲を受容せず独自の貝塚時代後期へ。',
        sites: [
          { id: '030', label: '菜畑遺跡' },
          { id: '150', label: '下田原貝塚' },
        ],
      },
    },
    detailSummary:
      '縄文時代晩期は、寒冷化の進行とともに東日本の人口が大きく減少した激動期です。食料資源の減少に加え、広域交流や大陸からの人の往来によって未知の疫病（感染症）が流行したのではないかという仮説も提唱されており、遮光器土偶や精緻な祭祀具の隆盛には「病や死を鎮める祈り」が込められていたとも考えられています。北部九州では紀元前10世紀後半頃（※歴博較正年代説・開始年代には諸説あり）に菜畑遺跡などで水田稲作が始まった一方、東北では「亀ヶ岡文化」が頂点を迎え、北海道は「続縄文時代」、沖縄は「沖縄貝塚時代」へと独自の道を歩み始めます。',
    gameExperience:
      '1,000秒のクライマックス！寒冷化や未知の疫病の脅威を象徴する「病霊」などの試練を乗り越え、1万年を生き抜く標準・真エンディングのほか、丸木舟で外海へ旅立つルートなど全11種類のマルチエンディングへ分岐します。',
    featuredSites: [
      { id: '014', label: '亀ヶ岡石器時代遺跡' },
      { id: '004', label: '八戸市埋蔵文化財センター 是川縄文館' },
      { id: '112', label: '国指定史跡 大洞貝塚' },
      { id: '030', label: '菜畑遺跡' },
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: '縄文時代の遺跡や土偶が東日本に多いのはなぜですか？',
    a: '東日本の落葉広葉樹林帯では、クリ・クルミ・ナラ類・トチノキなど保存性の高い堅果類と高度なアク抜き・林の管理技術、さらにサケ・マス類や寒流・暖流が交わる豊かな沿岸水産資源が組み合わさり、中〜後期に大規模な定住集落と人口集中が生まれました。一方、西日本は沖積低地の厚い土砂の下に埋没している遺跡が多く発見されにくいという地形的バイアスもあるため、近年は東名遺跡や粟津湖底遺跡などの調査から西日本の豊かさも再評価されています。',
  },
  {
    q: '鬼界アカホヤ大噴火で西日本の縄文文化は全滅したのですか？',
    a: 'いいえ、全滅したわけではありません。約7,300年前の鬼界アカホヤ大噴火は火砕流と広域火山灰によって南九州の集落に壊滅的な打撃を与えましたが、最新の人口復元研究では、噴火後に南九州で減少が加速する一方、九州北部では人口増加が持続していたことが判明しています。人々は他地域への移動や生業・土器文化の転換を通じて柔軟に適応し、その後の西日本縄文文化へと繋いでいきました。',
  },
  {
    q: '縄文時代は全国一斉に弥生時代へ変わったのですか？',
    a: 'いいえ、地域によって数百年以上の大きな時間差がありました。北部九州の菜畑遺跡などでは紀元前10世紀後半頃（※較正年代説。開始年代には諸説あり）には最古級の水田稲作が始まりましたが、同じ時期の東北地方では遮光器土偶や漆器で知られる縄文晩期の「亀ヶ岡文化」が栄えていました。さらに北海道では水田稲作を受容せず紀元後7世紀頃まで「続縄文時代」が続き、沖縄でも独自の「沖縄貝塚時代（弥生〜平安並行時代）」が展開しました。',
  },
  {
    q: '縄文時代の1万年と地域差を無料で体験できるブラウザゲームはありますか？',
    a: 'はい、Jomon Portal 内で公開している完全無料・登録不要のブラウザゲーム『縄文サバイバー』で体験できます。草創期から晩期までの時代進行、縄文海進や鬼界アカホヤ大噴火、北海道から沖縄まで実在する全国の縄文ムラ巡り、全11種類のマルチエンディングをPC・スマホのブラウザからそのまま遊べます。',
  },
];

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${PAGE_URL}#article`,
      headline: '「時期」×「地域」でわかる縄文時代',
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      mainEntityOfPage: PAGE_URL,
      inLanguage: 'ja',
      image: 'https://www.jomon-portal.jp/images/ogp_jomon_portal.jpg',
      datePublished: '2026-12-06',
      dateModified: '2026-12-06',
      author: {
        '@type': 'Organization',
        name: 'JOMON PORTAL（縄文ポータル）',
        url: 'https://www.jomon-portal.jp/',
      },
      publisher: {
        '@type': 'Organization',
        name: 'JOMON PORTAL（縄文ポータル）',
        url: 'https://www.jomon-portal.jp/',
        logo: {
          '@type': 'ImageObject',
          url: 'https://www.jomon-portal.jp/favicon.svg',
        },
      },
      about: [
        '縄文時代',
        '縄文時代の地域差',
        '縄文時代の時代区分',
        '鬼界アカホヤ大噴火',
        '縄文海進',
        '続縄文時代',
        '沖縄貝塚時代',
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${PAGE_URL}#faq`,
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://www.jomon-portal.jp/' },
        { '@type': 'ListItem', position: 2, name: '縄文時代とは（時代×地域差）', item: PAGE_URL },
      ],
    },
  ],
};

function renderSiteChip(ref: SiteRef, facMap: Map<string, FacilityRecord>) {
  const fac = facMap.get(ref.id);
  if (!fac) {
    return (
      <span key={ref.id} className={styles.siteChipPlain}>
        {ref.label}
      </span>
    );
  }
  return (
    <Link
      key={ref.id}
      href={`/facility/${fac.id}`}
      className={styles.siteChip}
      title={`${fac.name}（${fac.prefecture}）の詳細を見る`}
    >
      🏛 {ref.label}
    </Link>
  );
}

export default function HistoryPage() {
  const facMap = loadFacilitiesMap();
  const totalFacilities = facMap.size || 150;

  const matrixEras: MatrixEraData[] = ERA_DATA.map((era) => {
    const resolvedCells = {} as MatrixEraData['cells'];
    for (const col of REGION_COLUMNS) {
      const cell = era.cells[col.key];
      resolvedCells[col.key] = {
        highlight: cell.highlight,
        summary: cell.summary,
        sites: (cell.sites ?? []).map((s) => {
          const fac = facMap.get(s.id);
          return {
            id: s.id,
            label: s.label,
            fullName: fac?.name,
            prefecture: fac?.prefecture,
            exists: Boolean(fac),
          };
        }),
      };
    }
    return {
      id: era.id,
      name: era.name,
      years: era.years,
      gamePhase: era.gamePhase,
      env: era.env,
      cells: resolvedCells,
    };
  });

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />

      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <span>縄文時代とは（時代 × 地域差）</span>
      </nav>

      {/* ファーストビュー */}
      <section className={styles.hero}>
        <span className={styles.badge}>📚 縄文時代 総合解説ハブ</span>
        <h1 className={styles.h1}>「時期」×「地域」でわかる縄文時代</h1>
        <p className={styles.lead}>
          一万年を超える縄文時代は、日本列島全体が一律に変化したわけではありません。
          <br />
          気候変動や火山噴火、森の植生の違いによって時代ごとに主役となる地域や文化が大きく移り変わりました。
          <br />
          本ページでは、縄文6時期と地域ごとの違いを最新の考古学知見に基づいて俯瞰しながら
          <br />
          縄文ポータル登録の全国の遺跡やゲーム『縄文サバイバー』の内容とあわせて立体的に解説します。
        </p>
        <p className={styles.noteBadge}>
          ※本ページの年代はAMS放射性炭素年代測定に基づく暦年較正年代の目安です（『縄文サバイバー』ではゲーム体験として1万年＝1,000秒に凝縮・アレンジしています）。
        </p>

        <div className={styles.tocRow}>
          <a href="#basics" className={styles.tocLink}>
            1. 縄文のきほん
          </a>
          <a href="#eras" className={styles.tocLink}>
            2. 6時期の解説
          </a>
          <a href="#east-west" className={styles.tocLink}>
            3. 地域差（東vs西・北と南）
          </a>
          <a href="#matrix" className={styles.tocLink}>
            4. 時期×地域ヒートマップ
          </a>
          <a href="#faq" className={styles.tocLink}>
            5. Q&amp;A
          </a>
        </div>
      </section>

      {/* ① まずはここから！中学生でもわかる縄文時代のきほん */}
      <section id="basics" className={styles.section}>
        <h2 className={styles.h2}>まずはここから！縄文時代のきほん</h2>
        <p className={styles.sectionLead}>
          縄文時代は、世界史でいう<strong>「新石器時代」</strong>にあたります。
          <br />
          人々が自然の恵みと工夫だけで<strong>1万年以上</strong>も持続的な暮らしが続けられた時代です。
          <br />
          まずは縄文の暮らしの基本を6つのポイントでおさえておきましょう。
        </p>

        <div className={styles.basicsGrid}>
          <article className={styles.basicCard}>
            <div className={styles.basicCardHead}>
              <div className={styles.basicIconWrap}>
                <Image
                  src="/images/survivor-icons/landmark_sannai.png"
                  alt="1万年以上続いた縄文時代の象徴"
                  width={42}
                  height={42}
                  className={styles.basicIconImg}
                />
              </div>
              <h3 className={styles.basicTitle}>1万年以上つづいた超ロング時代</h3>
            </div>
            <p className={styles.basicText}>
              約1万6,000年前〜約2,400年前まで続きました。氷河期が終わって気候が暖かくなり、海面が上がって今の日本列島のかたちができた時代です。
            </p>
          </article>

          <article className={styles.basicCard}>
            <div className={styles.basicCardHead}>
              <div className={styles.basicIconWrap}>
                <Image
                  src="/images/survivor-icons/landmark_village.png"
                  alt="竪穴住居と定住集落"
                  width={42}
                  height={42}
                  className={styles.basicIconImg}
                />
              </div>
              <h3 className={styles.basicTitle}>竪穴住居と「定住」のはじまり</h3>
            </div>
            <p className={styles.basicText}>
              移動生活だった旧石器時代から一転、地面を掘ってカヤぶき屋根をかけた<strong>竪穴（たてあな）住居</strong>をつくり、同じムラに長く住む「定住生活」が始まりました。
            </p>
          </article>

          <article className={styles.basicCard}>
            <div className={styles.basicCardHead}>
              <div className={styles.basicIconWrap}>
                <Image
                  src="/images/survivor-icons/landmark_kaizuka.png"
                  alt="貝塚と狩猟・漁労・採集"
                  width={42}
                  height={42}
                  className={styles.basicIconImg}
                />
              </div>
              <h3 className={styles.basicTitle}>狩猟・漁労・採集と「貝塚」</h3>
            </div>
            <p className={styles.basicText}>
              森で<strong>クリ・クルミ・ドングリ</strong>を集め、山で<strong>シカ・イノシシ</strong>を狩り、海や川で<strong>魚や貝</strong>をとって暮らしました。食べた貝殻や道具を積んだ跡が<strong>貝塚</strong>です。
            </p>
          </article>

          <article className={styles.basicCard}>
            <div className={styles.basicCardHead}>
              <div className={styles.basicIconWrap}>
                <Image
                  src="/images/survivor-icons/landmark_kaen_doki.png"
                  alt="縄文土器（火焔型土器）"
                  width={42}
                  height={42}
                  className={styles.basicIconImg}
                />
              </div>
              <h3 className={styles.basicTitle}>縄文土器と磨製石器・弓矢</h3>
            </div>
            <p className={styles.basicText}>
              粘土を焼いた<strong>縄文土器</strong>（縄目の文様が名前の由来）の発明で、ドングリのアク抜きや煮炊きが可能に！石を磨いた<strong>磨製石器</strong>や<strong>弓矢</strong>も大活躍しました。
            </p>
          </article>

          <article className={styles.basicCard}>
            <div className={styles.basicCardHead}>
              <div className={styles.basicIconWrap}>
                <Image
                  src="/images/survivor-icons/unique_jomon_venus.png"
                  alt="土偶（縄文のビーナス）"
                  width={42}
                  height={42}
                  className={styles.basicIconImg}
                />
              </div>
              <h3 className={styles.basicTitle}>祈りとおしゃれ（土偶・列石）</h3>
            </div>
            <p className={styles.basicText}>
              命の誕生や無事を祈る<strong>土偶（どぐう）</strong>や、石を輪に並べた祈りの場<strong>環状列石</strong>を築きました。ヒスイのアクセサリーや漆塗りのクシなどおしゃれも豊かです。
            </p>
          </article>

          <article className={styles.basicCard}>
            <div className={styles.basicCardHead}>
              <div className={styles.basicIconWrap}>
                <Image
                  src="/images/survivor-icons/unique_marukibune.png"
                  alt="丸木舟と広域ネットワーク"
                  width={42}
                  height={42}
                  className={styles.basicIconImg}
                />
              </div>
              <h3 className={styles.basicTitle}>丸木舟でつながる広域ネットワーク</h3>
            </div>
            <p className={styles.basicText}>
              閉じたムラだけで暮らしていたわけではありません。<strong>丸木舟</strong>で海を渡り、切れ味バツグンの<strong>黒曜石</strong>や<strong>ヒスイ</strong>を何百kmも先と交換していました。
            </p>
          </article>
        </div>

        <p className={styles.basicsBridge}>
          💡 <strong>次のステップ：</strong>
          基本の暮らしを押さえたら、1万数千年の移り変わりを
          <a href="#eras" className={styles.bridgeLink}>「6つの時代（草創期〜晩期）」</a>
          でたどってみましょう！
        </p>
      </section>

      {/* ② 6時期の詳細解説 ＆ サイト内循環リンク */}
      <section id="eras" className={styles.section}>
        <h2 className={styles.h2}>縄文6時期の詳細解説</h2>
        <p className={styles.sectionLead}>
          各時代の特徴と環境イベント、ポータル掲載の代表遺跡（全国{totalFacilities}施設から厳選）、そして『縄文サバイバー』内での体験ポイントをまとめました。
        </p>

        <div className={styles.eraList}>
          {ERA_DATA.map((era, idx) => (
            <article key={era.id} id={`era-${era.id}`} className={styles.eraDetailCard}>
              <div className={styles.eraDetailHeader}>
                <div className={styles.eraDetailTitleGroup}>
                  <span className={styles.eraStepNum}>0{idx + 1}</span>
                  <div>
                    <h3 className={styles.eraDetailTitle}>
                      縄文{era.name}
                      <span className={styles.eraDetailYears}>（{era.years}）</span>
                    </h3>
                  </div>
                </div>
                <span className={styles.eraGamePill}>🎮 ゲーム：{era.gamePhase}</span>
              </div>

              <p className={styles.eraDetailBody}>{era.detailSummary}</p>

              <div className={styles.gameBox}>
                <div className={styles.gameBoxContent}>
                  <span className={styles.gameBoxLabel}>🎮 『縄文サバイバー』での体験</span>
                  <p className={styles.gameBoxText}>{era.gameExperience}</p>
                </div>
                <Link href="/survivor" className={styles.gameMiniBtn}>
                  プレイする →
                </Link>
              </div>

              <div className={styles.eraSitesWrap}>
                <span className={styles.eraSitesLabel}>🏛 この時代を代表する掲載遺跡</span>
                <div className={styles.eraSitesGrid}>
                  {era.featuredSites.map((ref) => {
                    const fac = facMap.get(ref.id);
                    if (!fac) return null;
                    return (
                      <Link key={fac.id} href={`/facility/${fac.id}`} className={styles.eraSiteCard}>
                        <div className={styles.eraSiteThumb}>
                          <Image
                            src={fac.thumbnail || '/images/survivor-icons/landmark_village.png'}
                            alt={fac.name}
                            width={48}
                            height={48}
                            className={styles.eraSiteImg}
                          />
                        </div>
                        <div className={styles.eraSiteInfo}>
                          <span className={styles.eraSiteName}>{fac.name}</span>
                          <span className={styles.eraSiteMeta}>
                            {fac.prefecture}
                            {fac.copy ? ` ／ ${fac.copy}` : ''}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className={styles.basicsBridge}>
          💡 <strong>次のステップ：</strong>
          6時期の流れをつかんだら、次はなぜ東日本と西日本・北海道・沖縄でこれほど文化が違うのか、
          <a href="#east-west" className={styles.bridgeLink}>「地域差が生まれた理由」</a>
          を見ていきましょう！
        </p>
      </section>

      {/* ③ なぜ地域差が生まれたのか？（東日本 vs 西日本 ＋ 北と南の独自ルート） */}
      <section id="east-west" className={styles.section}>
        <h2 className={styles.h2}>なぜ地域差が生まれたのか？</h2>
        <p className={styles.sectionLead}>
          日本列島は南北に長く、東日本と西日本では森をつくる木の種類（植生）や食料の加工・貯蔵法が大きく異なりました。この自然環境の差が、土器や集落、祭祀のかたちまで多様な地域差を生み出しています。
        </p>
        <div className={styles.compareGrid}>
          <article className={`${styles.compareCard} ${styles.compareEast}`}>
            <div className={styles.compareHeader}>
              <span className={styles.compareTagEast}>東日本</span>
              <h3 className={styles.compareTitle}>落葉広葉樹林帯（ナラ・ブナ・クリの森）</h3>
            </div>
            <ul className={styles.compareList}>
              <li>
                <strong>木の実と高度なアク抜き：</strong>
                クリ・クルミに加え、加熱アク抜きが必要なナラ類や、水さらし（水場遺構）や木灰など高度なアク抜き技術を要するトチノキが主力。乾燥保存に適した炉上空間（火棚）や台地型貯蔵穴が発達しました。
              </li>
              <li>
                <strong>林の管理・栽培化と水産資源：</strong>
                クリ・ウルシの林の管理に加え、中部高地〜西関東を中心に<strong>ダイズ・アズキの栽培化</strong>も進展。北海道・東北などでは沿岸漁労やサケ・マス類の利用も組み合わさり、中期の大型集落・火焔型土器・土偶・環状列石が大きく発達しました。
              </li>
            </ul>
            <div className={styles.inlineSites}>
              {renderSiteChip({ id: '001', label: '三内丸山遺跡' }, facMap)}
              {renderSiteChip({ id: '002', label: '尖石縄文考古館' }, facMap)}
              {renderSiteChip({ id: '047', label: '馬高縄文館' }, facMap)}
            </div>
          </article>

          <article className={`${styles.compareCard} ${styles.compareWest}`}>
            <div className={styles.compareHeader}>
              <span className={styles.compareTagWest}>西日本</span>
              <h3 className={styles.compareTitle}>照葉樹林帯（シイ・カシの森）</h3>
            </div>
            <ul className={styles.compareList}>
              <li>
                <strong>シイ・イチイガシと水さらし・低湿地貯蔵：</strong>
                タンニンが少なくアク抜き不要で食べられるシイ類（スダジイ等）やイチイガシに加え、アラカシ・アカガシなど水さらしでアク抜きするカシ類を活用（加熱・木灰を使う東日本との工程差が特徴）。大量保管と防虫を兼ねた<strong>低湿地型貯蔵穴</strong>（佐賀県・東名遺跡の編みかご等）が早期末〜後晩期に発達しました。
              </li>
              <li>
                <strong>先進的定住・大噴火・水稲の玄関口：</strong>
                早期には南九州でいち早く定住化が進んだが、約7,300年前の「鬼界アカホヤ大噴火」で大きな転機を迎えます。沖積低地に埋没した遺跡が多く従来は過小評価されがちでしたが、鳥浜貝塚や粟津湖底遺跡など豊かな水辺拠点が存在し、晩期には大陸からいち早く水稲耕作が伝来しました。
              </li>
            </ul>
            <div className={styles.inlineSites}>
              {renderSiteChip({ id: '052', label: '東名遺跡' }, facMap)}
              {renderSiteChip({ id: '023', label: '鳥浜貝塚' }, facMap)}
              {renderSiteChip({ id: '073', label: '粟津湖底遺跡' }, facMap)}
            </div>
          </article>
        </div>

        {/* 北と南の独自ルート */}
        <div id="north-south" className={styles.columnWrap}>
          <h3 className={styles.columnHeading}>
            【重要コラム】本州とは異なる「北」と「南」の独自ルート
          </h3>
          <div className={styles.columnGrid}>
            <article className={styles.columnCard}>
              <h4 className={styles.columnTitle}>❄ 北海道：続縄文時代（紀元前3世紀頃〜紀元後7世紀頃）</h4>
              <p className={styles.columnBody}>
                本州以南に水田稲作（弥生文化）が広がった後も、寒冷な北海道では稲作を受容せず、狩猟・漁労・採集を基盤とした縄文の伝統を受け継ぐ<strong>「続縄文文化」</strong>が紀元後7世紀頃まで続きました。本州との鉄器や貝輪の交易を行いながら、独自の土器・墓制を発展させています。
              </p>
              <div className={styles.inlineSites}>
                {renderSiteChip({ id: '059', label: 'キウス周堤墓群' }, facMap)}
                {renderSiteChip({ id: '063', label: 'ところ遺跡の森' }, facMap)}
                {renderSiteChip({ id: '084', label: '東釧路貝塚' }, facMap)}
              </div>
            </article>

            <article className={styles.columnCard}>
              <h4 className={styles.columnTitle}>🌺 沖縄：沖縄貝塚時代／弥生〜平安並行時代</h4>
              <p className={styles.columnBody}>
                サンゴ礁やジュゴンなど亜熱帯の海洋環境に適応した独自文化が発達しました。本土の縄文後期頃に<strong>荻堂式・伊波式土器</strong>が成立し、その後も水田稲作をすぐには受容せず、九州との貝輪交易などを展開しながら<strong>「弥生〜平安並行時代（貝塚時代後期）」</strong>という独自の編年を歩みました（※宮古・八重山の先島諸島はさらに独自の文化圏を形成しています）。
              </p>
              <div className={styles.inlineSites}>
                {renderSiteChip({ id: '048', label: '荻堂貝塚' }, facMap)}
                {renderSiteChip({ id: '148', label: '伊波貝塚' }, facMap)}
                {renderSiteChip({ id: '150', label: '下田原貝塚' }, facMap)}
              </div>
            </article>
          </div>
        </div>

        <p className={styles.basicsBridge}>
          💡 <strong>次のステップ：</strong>
          「時期」と「地域差」の2つの視点がそろいました！下の
          <a href="#matrix" className={styles.bridgeLink}>「時期 × 地域ヒートマップ」</a>
          で、気になる時期や地元エリアを切り替えて見比べてみましょう！
        </p>
      </section>

      {/* ④ 時期 × 地域 列島ヒートマップ（3モード切替対応） */}
      <section id="matrix" className={styles.section}>
        <div className={styles.matrixHeadRow}>
          <h2 className={styles.h2} style={{ marginBottom: 0, borderBottom: 'none', paddingBottom: 0 }}>
            一目でわかる「時期 × 地域」列島ヒートマップ
          </h2>
          <span className={styles.legendHighlight}>★ 注目エリア（転換点・繁栄の中心）</span>
        </div>
        <HistoryMatrix eras={matrixEras} regions={REGION_COLUMNS} />
      </section>

      {/* ⑤ よくある質問（FAQ） */}
      <section id="faq" className={styles.section}>
        <h2 className={styles.h2}>よくある質問（FAQ）</h2>
        <div className={styles.faqList}>
          {FAQ_ITEMS.map((item, i) => (
            <div key={item.q} className={styles.faqItem}>
              <h3 className={styles.faqQ}>Q. {item.q}</h3>
              <p className={styles.faqA}>
                A. {item.a}
                {i === FAQ_ITEMS.length - 1 && (
                  <>
                    {' '}
                    <Link href="/survivor" className={styles.faqInlineLink}>
                      今すぐ『縄文サバイバー』をプレイする →
                    </Link>
                  </>
                )}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 下部 CTA */}
      <section className={styles.bottomCta}>
        <h2 className={styles.bottomCtaTitle}>知識を「体験」と「旅」へつなげよう</h2>
        <p className={styles.bottomCtaText}>
          全国{totalFacilities}カ所の実在遺跡を巡るもよし、まずはブラウザゲームで1万年の列島史を駆け抜けるもよし。
        </p>
        <div className={styles.bottomCtaRow}>
          <Link href="/survivor" className={styles.ctaPrimary}>
            🎮 『縄文サバイバー』を無料でプレイ
          </Link>
          <Link href="/" className={styles.ctaSecondary}>
            🏛 全国{totalFacilities}遺跡一覧から探す
          </Link>
          <Link href="/survivor/guide" className={styles.ctaSecondary}>
            📖 ゲーム紹介・ガイドを見る
          </Link>
        </div>
      </section>
    </main>
  );
}
