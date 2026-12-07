import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';

const PAGE_URL = 'https://www.jomon-portal.jp/survivor/guide';
const PLAY_URL = 'https://www.jomon-portal.jp/survivor';
const OGP_IMAGE_URL = 'https://www.jomon-portal.jp/images/game/jomon-survivor-title.jpg';

const PAGE_TITLE =
  '【無料ブラウザゲーム】縄文サバイバー 〜1,000秒・日本列島1万年の旅〜 | 11種のマルチエンディング搭載 | Jomon Portal';
const PAGE_DESCRIPTION =
  'インストール不要・完全無料で遊べる縄文時代サバイバルアクションRPG『縄文サバイバー』。時代ごとの土偶の精霊ボスや、ナウマンゾウ・ダイダラボッチなどの地域ボスに挑み、11種類のマルチエンディングを目指そう。PC・スマホ対応。';

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  keywords: [
    '縄文サバイバー',
    '無料ブラウザゲーム',
    '縄文時代 無料 ブラウザゲーム',
    'サバイバルアクションRPG',
    '精霊（土偶）ボス',
    'ナウマンゾウ',
    'ダイダラボッチ',
    '全11種類のマルチエンディング',
    'Jomon Portal',
  ],
  alternates: {
    canonical: '/survivor/guide',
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
        url: OGP_IMAGE_URL,
        width: 695,
        height: 701,
        alt: '縄文サバイバーのタイトル画面。キャラクター選択（ナギ・ナミ）や旅立ちのムラ設定',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OGP_IMAGE_URL],
  },
};

const FAQ_ITEMS = [
  {
    q: '本当に無料で遊べますか？会員登録やインストールは必要ですか？',
    a: 'はい、完全無料で遊べます。会員登録・アプリのインストール・課金要素は一切なく、ブラウザから起動ボタンを押すだけですぐにプレイを開始できます。セーブデータはお使いのブラウザに自動保存され、データ引継ぎコードでの移行にも対応しています。',
  },
  {
    q: 'スマートフォンでも遊べますか？',
    a: 'はい、PC・スマートフォンの両方に対応しています。スマートフォンでは画面のドラッグ操作、PCでは矢印キー・WASDキーまたはマウスドラッグで直感的に操作でき、攻撃は自動で行われます。',
  },
  {
    q: 'クリア条件やエンディングはいくつありますか？',
    a: 'エンディングは全11種類のマルチエンディングを搭載しています。1,000秒（縄文時代1万年）を生き抜く標準ルートや真エンディングに加え、丸木舟で日本列島の外海へ旅立つルート、特定条件の達成で分岐する多彩な結末が用意されています。',
  },
  {
    q: 'ゲームに出てくる遺跡は実在するものですか？',
    a: 'はい、三内丸山遺跡・加曽利貝塚・尖石遺跡・大湯環状列石・大平山元遺跡など、日本全国に実在する112カ所の縄文遺跡（ムラ）が登場します。発見したムラは「縄文図鑑」に記録され、Jomon Portal内の各施設詳細ページへ直接リンクして実際の見どころやアクセス情報も調べられます。',
  },
];

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'VideoGame',
      '@id': `${PLAY_URL}#videogame`,
      name: '縄文サバイバー 〜1,000秒・日本列島1万年の旅〜',
      alternateName: ['縄文サバイバー', 'Jomon Survivor'],
      description:
        'インストール不要・完全無料で遊べる縄文時代テーマの2DサバイバルアクションRPG（無料ブラウザゲーム）。草創期〜晩期の1万年を1,000秒で生き抜き、時代ごとの精霊（土偶）ボスや、ナウマンゾウ・ダイダラボッチなどの地域ボスに挑み、全11種類のマルチエンディングを目指す。PC・スマホ対応。',
      keywords:
        '無料ブラウザゲーム, 縄文サバイバー, 縄文時代, 2DサバイバルアクションRPG, 精霊（土偶）ボス, ナウマンゾウ, ダイダラボッチ, 全11種類のマルチエンディング, 縄文遺跡, Jomon Portal',
      url: PLAY_URL,
      mainEntityOfPage: PAGE_URL,
      image: [
        'https://www.jomon-portal.jp/images/game/jomon-survivor-title.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-kaishin.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-akahoya.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-middle.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-boss.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-play.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-mura.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-ending.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-kaizuka.jpg',
        'https://www.jomon-portal.jp/images/game/jomon-survivor-result.jpg',
      ],
      inLanguage: 'ja',
      genre: ['Action RPG', 'Survival', 'Roguelite', '2D Action'],
      gamePlatform: ['Web Browser', 'PC', 'Smartphone'],
      operatingSystem: 'iOS, Android, Windows, macOS',
      applicationCategory: 'Game',
      playMode: 'SinglePlayer',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'JPY',
        availability: 'https://schema.org/InStock',
      },
      author: {
        '@type': 'Organization',
        name: 'Ajisai Game Studio',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Jomon Portal',
        url: 'https://www.jomon-portal.jp/',
      },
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
        { '@type': 'ListItem', position: 2, name: '縄文サバイバー', item: PLAY_URL },
        { '@type': 'ListItem', position: 3, name: 'ゲーム紹介・ガイド', item: PAGE_URL },
      ],
    },
  ],
};

const HIGHLIGHT_SCENES = [
  {
    src: '/images/game/jomon-survivor-kaishin.jpg',
    badge: '🌊 縄文前期・縄文海進',
    title: '海面が迫る列島を探索',
    desc: '温暖化で海岸線が変化。井の頭ムラや花見山ムラを巡り、丸木舟の渡し場から海へも漕ぎ出せる。',
    alt: '縄文サバイバーの縄文海進シーン。井の頭ムラ・花見山ムラと青い海、シカの群れのサバイバル画面',
  },
  {
    src: '/images/game/jomon-survivor-akahoya.jpg',
    badge: '🌋 465秒目・大噴火',
    title: '鬼界アカホヤ大噴火を突破',
    desc: '約7,300年前の巨大災害が発生。噴煙上がる南九州の海を丸木舟で駆け抜け、敵対部族や海の脅威を生き延びろ。',
    alt: '縄文サバイバーの鬼界アカホヤ大噴火シーン。噴火する火山と掃除山ムラ、丸木舟での海上移動',
  },
  {
    src: '/images/game/jomon-survivor-middle.jpg',
    badge: '🗻 縄文中期・全国100遺跡超',
    title: '霊峰と実在ムラを巡る冒険',
    desc: '霊峰富士山や釈迦堂ムラなど実在のランドマークが次々登場。火焔土器と守護土偶の加護で敵の大群を蹴散らす。',
    alt: '縄文サバイバーの縄文中期シーン。霊峰富士山と守護土偶の加護、火焔土器の攻撃エフェクト',
  },
  {
    src: '/images/game/jomon-survivor-boss.jpg',
    badge: '✨ 精霊（土偶）ボス戦',
    title: '巨大な精霊ボスとの激闘',
    desc: '時代の節目に立ち塞がる精霊ボス「荒海を統べる潮霊」らと専用BGMで激突。守護土偶の力を解放して挑め！',
    alt: '縄文サバイバーの精霊ボス戦シーン。荒海を統べる潮霊とのバトルと下部ボス専用HPゲージ',
  },
];

const PORTAL_SITES = [
  { id: '001', name: '特別史跡 三内丸山遺跡', pref: '青森県', note: '世界遺産・日本最大級の縄文集落' },
  { id: '003', name: '特別史跡 加曽利貝塚', pref: '千葉県', note: '日本最大級の環状貝塚' },
  { id: '002', name: '茅野市尖石縄文考古館', pref: '長野県', note: '国宝「縄文のビーナス」「仮面の女神」' },
  { id: '011', name: '大湯環状列石', pref: '秋田県', note: '世界遺産・大規模ストーンサークル' },
  { id: '085', name: '大平山元遺跡（むーもん館）', pref: '青森県', note: '世界遺産・日本最古級の土器出土地' },
  { id: '050', name: '大串貝塚ふれあい公園', pref: '茨城県', note: 'ダイダラボウ伝説の貝塚' },
  { id: '037', name: '釈迦堂遺跡博物館', pref: '山梨県', note: '1,116点の土偶が出土した聖地' },
  { id: '008', name: '上野原縄文の森', pref: '鹿児島県', note: '南九州・縄文早期の大規模定住集落' },
];

export default function SurvivorGuidePage() {
  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />

      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <Link href="/survivor">縄文サバイバー</Link>
        {' / '}
        <span>公式紹介・ガイド</span>
      </nav>

      {/* ファーストビュー */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <span className={styles.badge}>🎮 インストール不要・完全無料・PC＆スマホ対応</span>
          <h1 className={styles.h1}>
            縄文サバイバー 〜1,000秒・日本列島1万年の旅〜【無料ブラウザゲーム】
          </h1>
          <p className={styles.lead}>
            インストール不要・完全無料で遊べる縄文時代テーマの2DサバイバルアクションRPG。旧石器〜縄文晩期の1万年を1,000秒で生き抜き、実在する全国の縄文遺跡（ムラ）を巡る。PC・スマホ対応。
          </p>
          <div className={styles.ctaRow}>
            <Link href="/survivor" className={styles.ctaPrimary}>
              🎮 今すぐ無料でプレイする（ブラウザ起動）
            </Link>
          </div>
        </div>

        <figure className={styles.figure}>
          <Image
            src="/images/game/jomon-survivor-title.jpg"
            alt="縄文サバイバーのタイトル画面。キャラクター選択（ナギ・ナミ）や旅立ちのムラ設定"
            width={695}
            height={701}
            priority
            className={styles.screenshotImg}
          />
          <figcaption className={styles.caption}>
            タイトル画面：ナギ・ナミの選択や旅立ちのムラ、難易度設定からすぐに1万年の旅へ出発できます。
          </figcaption>
        </figure>
      </section>

      {/* 基本情報テーブル */}
      <section className={styles.section}>
        <h2 className={styles.h2}>基本情報</h2>
        <table className={styles.specTable}>
          <tbody>
            <tr>
              <th>タイトル</th>
              <td>縄文サバイバー 〜1,000秒・日本列島1万年の旅〜</td>
            </tr>
            <tr>
              <th>ジャンル</th>
              <td>2DサバイバルアクションRPG</td>
            </tr>
            <tr>
              <th>料金</th>
              <td>完全無料（課金要素なし・登録不要）</td>
            </tr>
            <tr>
              <th>対応環境</th>
              <td>PC・スマホ（Webブラウザ／インストール不要）</td>
            </tr>
            <tr>
              <th>1プレイ目安</th>
              <td>最大1,000秒（倍速対応・途中帰還でも貝殻を引き継ぎ可能）</td>
            </tr>
            <tr>
              <th>エンディング数</th>
              <td>全11種類（マルチエンディング）</td>
            </tr>
            <tr>
              <th>制作</th>
              <td>Ajisai Game Studio / Jomon Portal</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* 4つの特徴 */}
      <section className={styles.section}>
        <h2 className={styles.h2}>『縄文サバイバー』4つの特徴</h2>

        {/* 特徴1 + プレイ画面 */}
        <div className={styles.featureBlock}>
          <div>
            <h3 className={styles.h3}>1. 縄文1万年の時代進行と「精霊（土偶）ボス」</h3>
            <p className={styles.featureBody}>
              紀元前11,000年の草創期から早期・前期・中期・後期・晩期まで、<strong>縄文時代1万年の歴史が1,000秒の中でダイナミックに進行</strong>します。
              時代が進むと温暖化による「縄文海進」で海岸線が変化し、約7,300年前の「鬼界アカホヤ大噴火」などの歴史的災害も発生。
              各時代の節目には、合掌土偶・遮光器土偶などをモチーフにした<strong>時代ごとの「精霊（土偶）ボス」</strong>がオリジナルBGMとともに立ち塞がります。
            </p>
          </div>
          <figure className={styles.figureLight}>
            <Image
              src="/images/game/jomon-survivor-play.jpg"
              alt="縄文サバイバーのプレイ画面。貝鳥貝塚ムラ周辺でのサバイバルバトルと探索"
              width={1003}
              height={865}
              className={styles.screenshotImg}
            />
            <figcaption className={styles.captionLight}>
              プレイ画面：実在の地形とムラを舞台に、黒曜石の槍や火焔土器を駆使して生き抜くサバイバルバトル。
            </figcaption>
          </figure>
        </div>

        {/* 特徴2 + 遺跡発見ポップアップ */}
        <div className={styles.featureBlock}>
          <div>
            <h3 className={styles.h3}>2. 実在の日本列島マップと「地域ボス」</h3>
            <p className={styles.featureBody}>
              北海道から沖縄まで実在の地形データをもとに構成された広大な日本列島マップを自由に探索できます。
              各地に点在する<strong>112の実在縄文遺跡（ムラ）</strong>を発見すると「縄文ムラ図鑑」に登録され、地方を制覇すると強力な制覇ボーナスが解放。
              さらに野尻湖の<strong>ナウマンゾウ</strong>、大串貝塚の<strong>ダイダラボッチ</strong>、鬼界カルデラの火霊など、特定の場所に出現する「地域ボス」との熱いバトルも楽しめます。
            </p>
          </div>
          <figure className={styles.figureLight}>
            <Image
              src="/images/game/jomon-survivor-mura.jpg"
              alt="実在の縄文遺跡「蛇王洞洞窟ムラ（岩手県住田町）」を発見したポップアップ画面"
              width={1024}
              height={719}
              className={styles.screenshotImg}
            />
            <figcaption className={styles.captionLight}>
              遺跡発見ポップアップ：旅の途中で実在する全国の縄文ムラを発見し、図鑑を埋めていく楽しさ。
            </figcaption>
          </figure>
        </div>

        {/* 特徴3 + マルチエンディング画面 */}
        <div className={styles.featureBlock}>
          <div>
            <h3 className={styles.h3}>3. 1,000秒の生存だけではない「全11種類のマルチエンディング」</h3>
            <p className={styles.featureBody}>
              ゴールはただ1,000秒を生き残るだけではありません。
              丸木舟で日本列島の境界を越えて朝鮮半島・大陸・南島・北方など外海へ旅立つフロンティアルートや、膨大な貝殻を積み上げて迎えるルート、
              さらには特定条件を満たした者だけが辿り着く真エンディングなど、<strong>プレイスタイルと探索次第で分岐する全11種類のマルチエンディング</strong>を収録しています。
            </p>
          </div>
          <figure className={`${styles.figureLight} ${styles.figureCompact}`}>
            <Image
              src="/images/game/jomon-survivor-ending.jpg"
              alt="縄文サバイバーのマルチエンディング例「縄文からの遠航 END III 蒼き日本海を越え、沿海州へ」"
              width={315}
              height={412}
              className={styles.screenshotImg}
            />
            <figcaption className={styles.captionLight}>
              マルチエンディング例：丸木舟で外海へ漕ぎ出し、対岸の大陸を目指す「縄文からの遠航」ルート。
            </figcaption>
          </figure>
        </div>

        {/* 特徴4 + マイ貝塚（成長）＆リザルト画面 */}
        <div className={styles.featureStacked}>
          <div>
            <h3 className={styles.h3}>4. 石器・土偶・丸木舟、そして「マイ貝塚」での強化＆ランキング</h3>
            <p className={styles.featureBody}>
              黒曜石の槍・磨製石斧・火焔土器・相棒の縄文犬・携帯丸木舟などの装備を組み合わせて強力な「超進化」を狙うローグライト要素が充実。
              旅の途中で倒れても、持ち帰った貝殻は<strong>「マイ貝塚」</strong>に積み上がり、攻撃力・最大HP・移動速度・回収範囲などの基礎ステータス強化や、能力振り直し・祖霊の復活といった永続成長、高難度モードの解放に活用できます。
              リザルト画面からは、480通りの<strong>「縄文の二つ名」</strong>を選んで全国オンラインランキングへ記録を登録可能です。
            </p>
          </div>
          <div className={styles.figurePair}>
            <figure className={styles.figureLight}>
              <Image
                src="/images/game/jomon-survivor-kaizuka.jpg"
                alt="マイ貝塚の永続強化画面。持ち帰った貝殻で攻撃力・最大HP・移動速度・回収範囲などを強化"
                width={315}
                height={319}
                className={styles.screenshotImg}
              />
              <figcaption className={styles.captionLight}>
                マイ貝塚（成長の例）：持ち帰った貝殻を積み上げて貝塚をレベルアップし、基礎ステータスや特殊能力を永続強化。
              </figcaption>
            </figure>
            <figure className={styles.figureLight}>
              <Image
                src="/images/game/jomon-survivor-result.jpg"
                alt="サバイバル記録のリザルト画面。マイ貝塚での強化や縄文の二つ名ランキング登録"
                width={1024}
                height={835}
                className={styles.screenshotImg}
              />
              <figcaption className={styles.captionLight}>
                リザルト画面：獲得した貝殻はマイ貝塚へ引き継がれ、そのまま「縄文の二つ名」でランキング登録できます。
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 35秒ショート紹介動画 */}
      <section className={styles.section}>
        <h2 className={styles.h2}>🎬 35秒でわかる！公式ショート紹介動画</h2>
        <div className={styles.videoShowcase}>
          <div className={styles.videoFrame}>
            <video
              controls
              playsInline
              preload="metadata"
              poster="/images/game/jomon-survivor-boss.jpg"
              className={styles.videoPlayer}
            >
              <source src="/videos/jomon-survivor-short.mp4" type="video/mp4" />
            </video>
          </div>
          <div className={styles.videoInfo}>
            <p className={styles.featureBody}>
              『縄文サバイバー』の本番ゲームプレイとゲーム内オリジナルBGMを35秒に凝縮した縦型ショートPVです。
              海進・大噴火・全国100以上の実在ムラ探索・精霊ボス戦まで、実際のプレイ感をそのままご覧いただけます。
            </p>
            <ul className={styles.videoTimeline}>
              <li>
                <strong>0:00〜</strong> 縄文前期・縄文海進（丸木舟と海岸線の変化）
              </li>
              <li>
                <strong>0:08〜</strong> 465秒目に訪れる『鬼界アカホヤ大噴火』
              </li>
              <li>
                <strong>0:17〜</strong> 縄文中期・全国100以上の実在遺跡と霊峰探索
              </li>
              <li>
                <strong>0:25〜</strong> 守護土偶の力で挑む『精霊（土偶）ボス戦』
              </li>
            </ul>
            <div className={styles.videoActions}>
              <Link href="/survivor" className={styles.ctaPrimary}>
                🎮 今すぐ無料でプレイする
              </Link>
              <a
                href="/videos/jomon-survivor-short.mp4"
                download="jomon-survivor-short.mp4"
                className={styles.ctaSecondary}
              >
                ⬇ 動画を保存（MP4）
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4つの見どころシーン ギャラリー */}
      <section className={styles.section}>
        <h2 className={styles.h2}>📸 1,000秒で駆け抜ける4つの見どころシーン</h2>
        <p className={styles.sceneLead}>
          縄文前期の海進、約7,300年前の鬼界アカホヤ大噴火、霊峰や全国100以上の実在ムラ探索、そして時代ごとの精霊ボス戦まで――実際のゲームプレイ画面で旅のハイライトを紹介します。
        </p>
        <div className={styles.sceneGrid}>
          {HIGHLIGHT_SCENES.map((scene) => (
            <figure key={scene.src} className={styles.sceneCard}>
              <div className={styles.sceneThumbWrap}>
                <Image
                  src={scene.src}
                  alt={scene.alt}
                  width={540}
                  height={960}
                  className={styles.sceneImg}
                />
                <span className={styles.sceneBadge}>{scene.badge}</span>
              </div>
              <figcaption className={styles.sceneCaption}>
                <span className={styles.sceneTitle}>{scene.title}</span>
                <span className={styles.sceneDesc}>{scene.desc}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ポータル連携セクション */}
      <section className={styles.section}>
        <h2 className={styles.h2}>ゲームに登場する実在遺跡を Jomon Portal で調べる</h2>
        <p className={styles.featureBody}>
          『縄文サバイバー』に登場する遺跡の多くは、Jomon Portal 内の施設詳細ページと連携しています。
          ゲームで見つけた気になるムラの実地情報・見どころ・アクセス方法を、ぜひあわせてチェックしてみてください。
        </p>
        <div className={styles.siteGrid}>
          {PORTAL_SITES.map((site) => (
            <Link key={site.id} href={`/facility/${site.id}`} className={styles.siteLink}>
              <span className={styles.siteLinkName}>🏛 {site.name}</span>
              <span className={styles.siteLinkMeta}>
                {site.pref} ／ {site.note}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* よくある質問（FAQ） */}
      <section className={styles.section}>
        <h2 className={styles.h2}>よくある質問（FAQ）</h2>
        <div className={styles.faqList}>
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className={styles.faqItem}>
              <h3 className={styles.faqQ}>Q. {item.q}</h3>
              <p className={styles.faqA}>A. {item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 下部 CTA */}
      <section className={styles.bottomCta}>
        <p style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700 }}>
          登録不要・完全無料。今すぐブラウザで1万年の縄文の旅へ！
        </p>
        <Link href="/survivor" className={styles.ctaPrimary}>
          🎮 今すぐ無料でプレイする（ブラウザ起動）
        </Link>
      </section>
    </main>
  );
}
