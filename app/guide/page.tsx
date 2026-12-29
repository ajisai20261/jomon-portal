import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import { DOGU_ENTRIES } from '@/app/data/dogu';
import styles from './page.module.css';

const facilitiesList = facilitiesRaw as Array<{ id: string; thumbnail?: string; facilityType?: string }>;
const TOTAL_SITES = facilitiesList.length;
const DOGU_COUNT = DOGU_ENTRIES.length;
const FACILITY_THUMB_BY_ID = new Map(facilitiesList.map((f) => [f.id, f.thumbnail]));
const PAGE_URL = 'https://www.jomon-portal.jp/guide';
const PAGE_TITLE = `🧭 Jomon Portal の楽しみ方・総合ガイド（全国${TOTAL_SITES}遺跡・埋文センター・ニュース・土偶・スタンプ帳・ゲーム） | Jomon Portal`;
const PAGE_DESCRIPTION =
  `Jomon Portalの全機能をわかりやすく紹介する総合ガイド。全国${TOTAL_SITES}の縄文遺跡・博物館・埋蔵文化財センター検索、毎朝更新の縄文ニュース速報、日本列島マップ、土偶図鑑、モデルコース、スタンプ帳、歴史解説、無料ゲーム『縄文サバイバー』の楽しみ方をまとめました。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/guide',
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: 'website',
    siteName: 'JOMON PORTAL（縄文ポータル）',
    locale: 'ja_JP',
    images: [
      {
        url: `/images/ogp_jomon_portal.jpg?v=${TOTAL_SITES}`,
        width: 1200,
        height: 630,
        alt: PAGE_TITLE,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    creator: '@Jomon_Portal',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`/images/ogp_jomon_portal.jpg?v=${TOTAL_SITES}`],
  },
};

const BEGINNER_JOMON_FAQ = [
  {
    q: 'そもそも縄文時代っていつからいつまで？',
    a: '約1万6,000年前〜約2,400年前まで、実に1万年以上も続いた時代です。土器を使い始め、竪穴住居で定住しながら、森の木の実・海の魚介・狩猟の恵みを活かして持続可能な暮らしを営みました。くわしくは「縄文時代 総合解説ハブ（/history）」で6時期に分けて解説しています。',
  },
  {
    q: '土偶（どぐう）と埴輪（はにわ）は何が違うの？',
    a: '時代も役割もまったく別ものです！土偶は「縄文時代」に祈りや安産・再生の願いを込めて作られた小型の土人形（多くは高さ10〜30cm前後）で、女性がモチーフのものが中心です。一方、埴輪はずっと後の「古墳時代（約1,700〜1,400年前）」に王の墓（古墳）の周囲に並べられた素焼きの造形物です。',
  },
  {
    q: 'なぜ土偶の多くは手足が壊れた状態で見つかるの？',
    a: '偶然割れただけでなく、病気やケガ、災いを土偶に身代わりとして移し、わざと割って土に埋める「おまじない（祭祀）」に使われたという説が有力です。そのため、完全な形で残る国宝土偶5体は極めて貴重な奇跡の発見と言えます。',
  },
  {
    q: '子どもや縄文初心者でも楽しめるおすすめの場所は？',
    a: '復元された竪穴住居の中に入れたり、火起こし・勾玉づくり・土器づくり体験ができる公園一体型の施設がおすすめです。青森「三内丸山遺跡」、千葉「加曽利貝塚」、東京「東京都埋蔵文化財センター（縄文の村）」、長野「尖石縄文考古館」、岩手「御所野遺跡」、鹿児島「上野原縄文の森」などは家族連れにも大人気です。',
  },
];

const BEGINNER_SPOTS = [
  {
    id: '001',
    name: '特別史跡 三内丸山遺跡',
    pref: '青森県',
    badge: '世界遺産・体験充実',
    point: '巨大掘立柱建物や竪穴住居の復元が圧巻。ミニ土偶づくりなどの体験工房も人気！',
  },
  {
    id: '003',
    name: '特別史跡 加曽利貝塚',
    pref: '千葉県',
    badge: '電車OK・入館無料',
    point: '日本最大級の貝塚。貝層の断面観察や土器・火起こし体験など首都圏から気軽に行けます。',
  },
  {
    id: '082',
    name: '東京都埋蔵文化財センター（縄文の村）',
    pref: '東京都',
    badge: '駅徒歩5分・無料',
    point: '多摩センター駅から徒歩約5分！屋外の復元竪穴住居とわかりやすい展示で初見に最適。',
  },
  {
    id: '002',
    name: '茅野市尖石縄文考古館',
    pref: '長野県',
    badge: '国宝土偶2体',
    point: '「縄文のビーナス」「仮面の女神」の2体の国宝土偶に一度に会える聖地。公園も併設。',
  },
  {
    id: '018',
    name: '御所野遺跡',
    pref: '岩手県',
    badge: '世界遺産・土屋根住居',
    point: 'めずらしい土屋根の復元住居が並ぶ美しい縄文公園。プロジェクション展示も迫力満点。',
  },
  {
    id: '008',
    name: '上野原縄文の森',
    pref: '鹿児島県',
    badge: '南九州・体験充実',
    point: '約9,500年前の定住集落を体感できる大型公園。火起こし・勾玉づくり体験が充実。',
  },
];

const FAQ_ITEMS = [
  {
    q: '利用するのに会員登録や料金は必要ですか？',
    a: 'いいえ、すべての機能（遺跡検索・日本地図・土偶図鑑・スタンプ帳・歴史解説・イベント情報・ゲーム『縄文サバイバー』）を会員登録不要・完全無料でご利用いただけます。',
  },
  {
    q: 'スタンプ帳やゲームのセーブデータはどこに保存されますか？',
    a: 'お使いのブラウザ内（localStorage）に自動保存されます。機種変更やPC⇔スマホ間でデータを移したい場合は、スタンプ帳およびゲーム内の「引継ぎコード」を使って簡単に復元できます。',
  },
  {
    q: 'イベント情報や縄文ニュースはどのくらいの頻度で更新されますか？',
    a: `全国${TOTAL_SITES}件の登録データと連携し、全国の自治体・博物館・埋蔵文化財センターの公式サイトやPR TIMES等のニュースソースから、毎朝自動で収集・更新しています。お出かけ前には必ずリンク先の公式サイトで最新の開館情報をご確認ください。`,
  },
];

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [...BEGINNER_JOMON_FAQ, ...FAQ_ITEMS].map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

export default function SiteGuidePage() {
  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <span>サイトの楽しみ方</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.heroBadge}>🧭 はじめての方へ・完全無料・登録不要</span>
        <h1 className={styles.h1}>Jomon Portal の楽しみ方・総合ガイド</h1>
        <p className={styles.lead}>
          全国{TOTAL_SITES}の実在する縄文遺跡・博物館・埋蔵文化財センターの検索から、毎朝更新の縄文ニュース速報、日本地図・モデルコースでの旅づくり、国宝5体を含む土偶図鑑、登録不要のスタンプ帳、6時期の歴史解説、無料ブラウザゲーム『縄文サバイバー』まで――Jomon Portal を120%楽しむための機能ガイドです。
        </p>
      </header>

      {/* 目的別おすすめルート */}
      <section className={styles.section}>
        <h2 className={styles.h2}>🎯 目的別・おすすめの楽しみ方</h2>
        <div className={styles.purposeGrid}>
          <div className={styles.purposeCard}>
            <span className={styles.purposeTag}>🚗 お出かけ・旅行計画</span>
            <h3 className={styles.purposeTitle}>今週末に行ける縄文スポットを探したい</h3>
            <ul className={styles.purposeFlow}>
              <li>
                ① <Link href="/map">日本地図マップ</Link> や <Link href="/courses">モデルコース・駅チカ特集</Link> で行きたいエリアを決める
              </li>
              <li>
                ② <Link href="/events">イベント情報</Link> で「いま開催中」の企画展・体験を確認
              </li>
              <li>
                ③ 気になる施設の「⭐ 行きたい！」を押して <Link href="/stamps">スタンプ帳</Link> に保存
              </li>
            </ul>
          </div>

          <div className={styles.purposeCard}>
            <span className={styles.purposeTag}>📰 最新動向・土偶ファン</span>
            <h3 className={styles.purposeTitle}>最新の発掘ニュースや国宝土偶を知りたい</h3>
            <ul className={styles.purposeFlow}>
              <li>
                ① <Link href="/news">縄文ニュース速報</Link> で全国の発掘・新発見・研究ニュースをチェック
              </li>
              <li>
                ② <Link href="/dogu">土偶に会う</Link> や <Link href="/history">縄文時代 総合解説</Link> で背景を深掘り
              </li>
              <li>
                ③ ニュース内の「📍 関連施設を見る」からそのまま施設詳細へ移動！
              </li>
            </ul>
          </div>

          <div className={styles.purposeCard}>
            <span className={styles.purposeTag}>🎮 まずは気軽に遊ぶ</span>
            <h3 className={styles.purposeTitle}>ゲームで縄文1万年を体験してみたい</h3>
            <ul className={styles.purposeFlow}>
              <li>
                ① <Link href="/survivor">縄文サバイバー</Link> をブラウザで即起動（やさしい「観光」モードあり）
              </li>
              <li>
                ② プレイ中に出会った100以上の実在ムラを「ムラ図鑑」で確認
              </li>
              <li>
                ③ 気になったムラの詳細ページを開いて、いつかリアルで現地訪問！
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 全9機能ガイド */}
      <section className={styles.section}>
        <h2 className={styles.h2}>✨ Jomon Portal の9つのコンテンツ</h2>
        <div className={styles.featureGrid}>
          {/* 1. 全国遺跡・博物館・埋文センター検索 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>🏛</div>
              <div>
                <div className={styles.featureSub}>まずはここから</div>
                <h3 className={styles.featureTitle}>全国{TOTAL_SITES}の遺跡・博物館・埋文センター検索</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              北海道から沖縄まで全国{TOTAL_SITES}件の実在遺跡・考古博物館・埋蔵文化財センター・縄文遺跡のある寺社を横断検索。都道府県・6つの施設タイプ・タグ・GPSによる「📍近くの遺跡」でサクッと絞り込めます。
            </p>
            <ul className={styles.tipList}>
              <li>各詳細ページにアクセスランク（S〜C）・基本時間＋詳細アコーディオンを掲載</li>
              <li>スマホは左右スワイプ、PCは画面横の矢印で前後の遺跡へサクサク切替</li>
              <li>アクセス情報の直下に「出土品の展示先・近くの縄文遺跡」を距離順で表示</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/" className={styles.btnPrimary}>
                遺跡を探す →
              </Link>
            </div>
          </article>

          {/* 2. 日本列島マップ */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>🗺</div>
              <div>
                <div className={styles.featureSub}>旅のルートづくりに</div>
                <h3 className={styles.featureTitle}>日本列島 縄文遺跡マップ</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              見学できる全国の縄文スポットを日本地図上にクラスタリング表示。ズームすると個別ピンに展開され、7地方ごとの色分けや世界遺産・国宝のゴールド枠で一目で探せます。
            </p>
            <ul className={styles.tipList}>
              <li>「看板・記念碑も含める」は初期OFF（展示館・公園を優先表示し現地ガッカリを防止）</li>
              <li>「📍 現在地へ移動」で周辺の遺跡を即発見し、Googleマップ経路案内へ直結</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/map" className={styles.btnPrimary}>
                地図を開く →
              </Link>
            </div>
          </article>

          {/* 3. 土偶に会う */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>
                <img
                  src="/images/survivor-icons/dogu_shakoki.png"
                  alt=""
                  className={styles.featureImgIcon}
                />
              </div>
              <div>
                <div className={styles.featureSub}>国宝5体完全収録・全{DOGU_COUNT}種</div>
                <h3 className={styles.featureTitle}>土偶に会う（アイコン図鑑）</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              国宝土偶5体（縄文のビーナス・仮面の女神・合掌土偶・中空土偶・縄文の女神）をはじめ、遮光器・みみずく・山形・ハート形など全{DOGU_COUNT}種の土偶・土製品アイコンから会える施設を探せます。
            </p>
            <ul className={styles.tipList}>
              <li>カードをタップするとその場で詳細シートが開き、一覧をスクロールせず見比べ可能</li>
              <li>「✨ 実物展示」「🏺 レプリカ」「🏛 関連文化圏」の区分バッジで実物所蔵先を明示</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/dogu" className={styles.btnPrimary}>
                土偶に会いに行く →
              </Link>
            </div>
          </article>

          {/* 4. 縄文スタンプ帳 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>📒</div>
              <div>
                <div className={styles.featureSub}>登録不要・ブラウザ自動保存</div>
                <h3 className={styles.featureTitle}>私の縄文スタンプ帳</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              全国{TOTAL_SITES}スポットの「✅ 行った！」「⭐ 行きたい！」を記録できる自分だけのスタンプ帳。7地方別の制覇バーや8段階の縄文ランク称号が楽しめます。
            </p>
            <ul className={styles.tipList}>
              <li>スマホは詳細ページ下部の固定バー（Googleマップ／行った！／行きたい）から片手で即登録</li>
              <li>現地非公開のアーカイブ遺跡は「🏛 収蔵館を見る」「⭐ 気になる」で安全にブックマーク</li>
              <li>制覇率＆称号をXにシェア可能。引継ぎコード（JM1-...）で機種変も安心</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/stamps" className={styles.btnPrimary}>
                スタンプ帳を開く →
              </Link>
            </div>
          </article>

          {/* 5. 縄文ニュース速報 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>📰</div>
              <div>
                <div className={styles.featureSub}>毎朝自動更新・縄文の「今」がわかる</div>
                <h3 className={styles.featureTitle}>縄文ニュース速報（JOMON TIMES）</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              全国の発掘調査・新発見・DNAや黒曜石の最新研究・国宝や史跡指定などの報道ニュースを毎朝自動で収集し、新聞の見出し風にわかりやすくまとめています。
            </p>
            <ul className={styles.tipList}>
              <li>「⛏ 発掘・新発見」「🔬 研究・分析」「🏛 文化財・指定」のカテゴリ別タブ</li>
              <li>記事内に登録施設が登場すると自動で施設詳細ページへリンク</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/news" className={styles.btnPrimary}>
                最新ニュースを読む →
              </Link>
            </div>
          </article>

          {/* 6. イベント・企画展 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>📅</div>
              <div>
                <div className={styles.featureSub}>全国の公式サイト・PR TIMES等から毎日自動更新</div>
                <h3 className={styles.featureTitle}>縄文イベント・企画展タイムライン</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              全国の縄文遺跡・博物館・埋蔵文化財センターで開催される企画展・体験ワークショップ・講演会・ラリー情報を毎朝自動収集してお届けします。
            </p>
            <ul className={styles.tipList}>
              <li>「🟢 いま開催中」「📅 これから開催」やカテゴリ・エリアで絞り込み</li>
              <li>イベントカードからそのまま「⭐ 行きたい！」スタンプ帳へ保存可能</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/events" className={styles.btnPrimary}>
                イベントを見る →
              </Link>
            </div>
          </article>

          {/* 6. 縄文時代 総合解説ハブ */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>📚</div>
              <div>
                <div className={styles.featureSub}>1万年の歴史を立体的に理解</div>
                <h3 className={styles.featureTitle}>縄文時代 総合解説ハブ</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              草創期〜晩期の「6時期」と「地域差（東日本vs西日本・北と南の独自ルート）」を、最新の考古学知見をベースにわかりやすく解説した読み物ページです。
            </p>
            <ul className={styles.tipList}>
              <li>一目でわかる「時期 × 地域」列島ヒートマップ（3モード切替）</li>
              <li>解説に出てくる代表遺跡からそのままポータルの施設詳細へ移動可能</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/history" className={styles.btnPrimary}>
                歴史解説を読む →
              </Link>
            </div>
          </article>

          {/* 7. モデルコース特集 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>🚃</div>
              <div>
                <div className={styles.featureSub}>週末のお出かけ・旅行計画に</div>
                <h3 className={styles.featureTitle}>縄文遺跡めぐり モデルコース</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              「青森・世界遺産1泊2日」「八ヶ岳・国宝土偶めぐり」「首都圏・電車で行ける日帰りコース」など、所要時間や車なしでの回り方までまとめた実用ルート集です。
            </p>
            <ul className={styles.tipList}>
              <li>滞在目安・移動手段（電車／車）とセットで巡りたい遺跡を整理</li>
              <li>そのまま各施設詳細やGoogleマップへ移動して旅の計画が完了</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/courses" className={styles.btnPrimary}>
                モデルコースを見る →
              </Link>
            </div>
          </article>

          {/* 8. 縄文サバイバー */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>🎮</div>
              <div>
                <div className={styles.featureSub}>インストール不要・PC＆スマホ対応</div>
                <h3 className={styles.featureTitle}>オリジナル無料ゲーム『縄文サバイバー』</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              1,000秒で日本列島1万年を生き延びる2DサバイバルアクションRPG。全国100以上の実在ムラを巡り、守護土偶の力で精霊ボスに挑みます。やさしい「観光」モードも搭載！
            </p>
            <div className={styles.featureActions}>
              <Link href="/survivor" className={styles.btnPrimary}>
                🎮 今すぐ無料でプレイ →
              </Link>
              <Link href="/survivor/guide" className={styles.btnSub}>
                🎬 紹介動画・遊び方
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 6つの施設タイプ（バッジ）＆アクセスランクの見方 */}
      <section className={styles.section} id="facility-types">
        <h2 className={styles.h2}>🏷 6つの施設タイプ（バッジ）＆アクセスランクの見方</h2>
        <p className={styles.featureDesc} style={{ marginBottom: '14px' }}>
          カード右上や詳細ページには、現地で何が見られるかが一目でわかる6種の施設タイプを表示しています（左上は地方・都道府県カラー）。あわせて、公共交通や車での行きやすさを示すアクセスランク（S〜C）も参考にしてください。
        </p>
        <div className={styles.featureGrid}>
          <article className={styles.featureCard}>
            <h3 className={styles.featureTitle}>🏕 遺跡＋展示館</h3>
            <p className={styles.featureDesc}>
              復元された竪穴住居や貝塚の現地と、出土品を展示するガイダンス施設・資料館の両方を一度に楽しめる定番スポット（三内丸山遺跡・加曽利貝塚など）。
            </p>
          </article>
          <article className={styles.featureCard}>
            <h3 className={styles.featureTitle}>🏛 博物館・資料館</h3>
            <p className={styles.featureDesc}>
              国立・都道府県立・市区町村立の考古博物館や郷土資料館。国宝土偶や重要文化財の「実物」をじっくり鑑賞したいときにおすすめです。
            </p>
          </article>
          <article className={styles.featureCard}>
            <h3 className={styles.featureTitle}>🔍 埋文センター</h3>
            <p className={styles.featureDesc}>
              発掘調査や遺物の整理・復元を行う埋蔵文化財センターの展示室。入館無料で充実した穴場が多い一方、平日のみ／要予約の施設もあるため事前確認がコツです。
            </p>
          </article>
          <article className={styles.featureCard}>
            <h3 className={styles.featureTitle}>⛰ 史跡公園</h3>
            <p className={styles.featureDesc}>
              復元住居や環状列石、保存遺構を屋外で体感できる史跡公園。天気のよい日の散策やファミリーでのお出かけにぴったりです。
            </p>
          </article>
          <article className={styles.featureCard}>
            <h3 className={styles.featureTitle}>🪧 史跡現地（案内板等）</h3>
            <p className={styles.featureDesc}>
              解説板・標柱・地形や、縄文遺跡のある寺社（神社・お寺）の現地スポット。詳細ページ内の「出土品の展示先」から近くの博物館とセットで巡れます。
            </p>
          </article>
          <article className={styles.featureCard}>
            <h3 className={styles.featureTitle}>📜 遺跡アーカイブ（現地非公開）</h3>
            <p className={styles.featureDesc}>
              宅地化・湖底・保存等のため現地見学はできないものの、考古学的に重要な遺跡の記録。近隣配慮のため現地訪問は控え、詳細ページ上部の「🏛 出土品の見学・収蔵先」ボタンから展示館へご案内します。
            </p>
          </article>
        </div>
        <div
          style={{
            marginTop: '14px',
            padding: '12px 16px',
            borderRadius: '12px',
            background: '#faf5ec',
            border: '1px solid rgba(139, 98, 52, 0.22)',
            fontSize: '13px',
            lineHeight: 1.7,
            color: '#3f3222',
          }}
        >
          <strong style={{ display: 'block', marginBottom: '4px', color: '#2b1f12' }}>
            🚃 アクセスランク（S〜C）の目安
          </strong>
          <strong>S（駅チカ）</strong>：最寄り駅から徒歩圏内 ／ <strong>A（公共交通良好）</strong>：駅徒歩圏内またはバス便充実 ／ <strong>B（電車＋バス・車）</strong>：駅からバス・タクシーまたは車 ／ <strong>C（車推奨）</strong>：郊外・山間部・離島のためマイカーやレンタカー推奨
        </div>
      </section>

      {/* はじめての縄文Q&A（ライト層・初見向け） */}
      <section className={styles.section} id="beginner-qa">
        <h2 className={styles.h2}>🌱 まずはここから！はじめての縄文Q&A</h2>
        <div className={styles.faqList}>
          {BEGINNER_JOMON_FAQ.map((item) => (
            <div key={item.q} className={styles.faqItem}>
              <h3 className={styles.faqQ}>Q. {item.q}</h3>
              <p className={styles.faqA}>A. {item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 初心者・ファミリーにおすすめの体験・見学スポット */}
      <section className={styles.section} id="beginner-spots">
        <h2 className={styles.h2}>🌱 初心者におすすめ！はじめての縄文スポット6選</h2>
        <div className={styles.featureGrid}>
          {BEGINNER_SPOTS.map((spot) => {
            const thumb =
              FACILITY_THUMB_BY_ID.get(spot.id) || '/images/survivor-icons/landmark_village.png';
            return (
              <article key={spot.id} className={styles.beginnerSpotCard}>
                <Link
                  href={`/facility/${spot.id}`}
                  className={styles.beginnerSpotIconBox}
                  aria-label={`${spot.name}の詳細を見る`}
                >
                  <img
                    src={thumb}
                    alt={`${spot.name}のアイコン`}
                    className={styles.beginnerSpotIcon}
                    loading="lazy"
                  />
                </Link>
                <div className={styles.beginnerSpotBody}>
                  <div className={styles.featureSub}>
                    📍 {spot.pref}｜{spot.badge}
                  </div>
                  <div className={styles.beginnerSpotHead}>
                    <h3 className={styles.featureTitle}>{spot.name}</h3>
                    <Link href={`/facility/${spot.id}`} className={styles.beginnerDetailBtn}>
                      詳しくはコチラ
                    </Link>
                  </div>
                  <p className={styles.featureDesc}>{spot.point}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* サイト機能のFAQ */}
      <section className={styles.section}>
        <h2 className={styles.h2}>❓ サイト利用のよくある質問</h2>
        <div className={styles.faqList}>
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className={styles.faqItem}>
              <h3 className={styles.faqQ}>Q. {item.q}</h3>
              <p className={styles.faqA}>A. {item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.bottomBox}>
        <div>
          <strong style={{ fontSize: '15px', display: 'block', marginBottom: '4px' }}>
            サイト設立の背景・免責事項・お問い合わせ
          </strong>
          <span style={{ fontSize: '13px', opacity: 0.9 }}>
            運営方針や関係機関様向けの修正・掲載窓口は「このサイトについて」をご覧ください。
          </span>
        </div>
        <div className={styles.bottomActions}>
          <Link href="/about" className={styles.ctaGhost}>
            このサイトについて →
          </Link>
          <Link href="/" className={styles.ctaGhost}>
            🏛 トップへ戻る
          </Link>
        </div>
      </section>
    </main>
  );
}
