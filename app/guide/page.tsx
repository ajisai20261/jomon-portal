import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import styles from './page.module.css';

const TOTAL_SITES = (facilitiesRaw as unknown[]).length;
const PAGE_URL = 'https://www.jomon-portal.jp/guide';
const PAGE_TITLE = `🧭 Jomon Portal の楽しみ方・総合ガイド（全国${TOTAL_SITES}遺跡・地図・土偶・スタンプ帳・歴史・ゲーム） | Jomon Portal`;
const PAGE_DESCRIPTION =
  `Jomon Portalの全機能をわかりやすく紹介する総合ガイド。全国${TOTAL_SITES}の縄文遺跡検索、日本列島マップ、土偶に会う図鑑、登録不要の縄文スタンプ帳、最新イベント情報、縄文時代6時期の総合解説、無料ゲーム『縄文サバイバー』の楽しみ方をまとめました。`;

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
  },
};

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
    q: 'イベント情報はどのくらいの頻度で更新されますか？',
    a: `全国${TOTAL_SITES}の登録遺跡・博物館に加え、全国の主要な埋蔵文化財センターや県立博物館の公式サイト・ニュースから毎朝自動で収集・更新しています。お出かけ前には必ずリンク先の公式サイトで最新の開館情報をご確認ください。`,
  },
];

export default function SiteGuidePage() {
  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <span>サイトの楽しみ方</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.heroBadge}>🧭 はじめての方へ・完全無料・登録不要</span>
        <h1 className={styles.h1}>Jomon Portal の楽しみ方・総合ガイド</h1>
        <p className={styles.lead}>
          全国{TOTAL_SITES}の実在する縄文遺跡・博物館の検索から、日本地図での旅づくり、国宝5体を含む土偶図鑑、登録不要のスタンプ帳、6時期の総合解説、無料ブラウザゲーム『縄文サバイバー』まで――Jomon Portal を120%楽しむための機能ガイドです。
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
                ① <Link href="/map">日本地図マップ</Link> やトップの「近くの遺跡を探す」で周辺をチェック
              </li>
              <li>
                ② <Link href="/events">イベント情報</Link> で「いま開催中」の企画展を確認
              </li>
              <li>
                ③ 気になる施設の「⭐ 行きたい！」を押して <Link href="/stamps">スタンプ帳</Link> に保存
              </li>
            </ul>
          </div>

          <div className={styles.purposeCard}>
            <span className={styles.purposeTag}>📚 知識・土偶ファン</span>
            <h3 className={styles.purposeTitle}>縄文時代の流れや国宝土偶を知りたい</h3>
            <ul className={styles.purposeFlow}>
              <li>
                ① <Link href="/history">縄文時代 総合解説</Link> で6時期×地域差をざっくり掴む
              </li>
              <li>
                ② <Link href="/dogu">土偶に会う</Link> で国宝5体・遮光器・みみずく等の実物展示先を確認
              </li>
              <li>
                ③ 施設詳細ページから公式サイト・アクセスランクをチェック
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

      {/* 全7機能ガイド */}
      <section className={styles.section}>
        <h2 className={styles.h2}>✨ Jomon Portal の7つのコンテンツ</h2>
        <div className={styles.featureGrid}>
          {/* 1. 全国150遺跡検索 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>🏛</div>
              <div>
                <div className={styles.featureSub}>まずはここから</div>
                <h3 className={styles.featureTitle}>全国{TOTAL_SITES}の縄文遺跡データベース</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              北海道から沖縄まで全国{TOTAL_SITES}の実在遺跡・博物館を横断検索。都道府県・種類（世界遺産・国宝・土偶・貝塚など）・現在地からの距離でサクッと絞り込めます。
            </p>
            <ul className={styles.tipList}>
              <li>各施設ページに公式サイト直リンク・電車/車のアクセスランクを掲載</li>
              <li>ページ下部には「近くの縄文遺跡」や関連イベントも自動表示</li>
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
              全国{TOTAL_SITES}施設を国土地理院の日本地図上にピン表示。世界遺産・国宝はゴールド枠で目立ち、7地方ごとに色分けされています。
            </p>
            <ul className={styles.tipList}>
              <li>「📍 現在地へ移動」で今いる場所の周辺遺跡をすぐ発見</li>
              <li>ピンを押すとプレビューカードが開き、Googleマップ経路案内へ直結</li>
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
                <div className={styles.featureSub}>国宝5体完全収録・全14種</div>
                <h3 className={styles.featureTitle}>土偶に会う（アイコン図鑑）</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              国宝土偶5体（縄文のビーナス・仮面の女神・合掌土偶・中空土偶・縄文の女神）をはじめ、遮光器・みみずく・山形・ハート形など全14種の土偶アイコンから会える施設を探せます。
            </p>
            <ul className={styles.tipList}>
              <li>「✨ 実物展示」「🏺 レプリカ」「📍 史跡現地のみ」の区分バッジ付き</li>
              <li>東京国立博物館や山形県立博物館など実物所蔵先も丁寧に案内</li>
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
              全国{TOTAL_SITES}遺跡の「✅ 行った！」「⭐ 行きたい！」を記録できる自分だけのスタンプ帳。7地方別の制覇バーや8段階の縄文ランク称号が楽しめます。
            </p>
            <ul className={styles.tipList}>
              <li>各施設ページの上部バー、またはスタンプ帳の一覧からワンタップ登録</li>
              <li>制覇率＆称号をXにシェア可能。引継ぎコード（JM1-...）で機種変も安心</li>
            </ul>
            <div className={styles.featureActions}>
              <Link href="/stamps" className={styles.btnPrimary}>
                スタンプ帳を開く →
              </Link>
            </div>
          </article>

          {/* 5. イベント・企画展 */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>📅</div>
              <div>
                <div className={styles.featureSub}>全国159公式サイトから毎日自動更新</div>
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

          {/* 7. 縄文サバイバー */}
          <article className={styles.featureCard} style={{ gridColumn: '1 / -1' }}>
            <div className={styles.featureHead}>
              <div className={styles.featureIconBox}>🎮</div>
              <div>
                <div className={styles.featureSub}>インストール不要・PC＆スマホ対応</div>
                <h3 className={styles.featureTitle}>オリジナル無料ゲーム『縄文サバイバー』</h3>
              </div>
            </div>
            <p className={styles.featureDesc}>
              1,000秒で日本列島1万年を生き延びる2DサバイバルアクションRPG。縄文海進や鬼界アカホヤ大噴火を乗り越え、全国100以上の実在ムラを巡り、守護土偶の力で精霊ボスや地域ボスに挑みます。スマホでも気軽に遊べるやさしい「観光」モードや全11種のマルチエンディングを搭載！
            </p>
            <div className={styles.featureActions}>
              <Link href="/survivor" className={styles.btnPrimary}>
                🎮 今すぐ無料でプレイ →
              </Link>
              <Link href="/survivor/guide" className={styles.btnSub}>
                🎬 35秒紹介動画・くわしい遊び方を見る
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.section}>
        <h2 className={styles.h2}>❓ よくある質問</h2>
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
