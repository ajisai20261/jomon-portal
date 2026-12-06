import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '縄文サバイバーとは？遊び方・登場遺跡・特徴ガイド',
  description:
    '縄文時代をテーマにした完全無料・登録不要のブラウザゲーム『縄文サバイバー』の公式紹介ページ。スマホ・PC対応で、日本列島1万年・全国112の縄文ムラを巡りながら狩猟・採集・土偶の力で生き抜くサバイバルアクションです。',
  keywords: [
    '縄文サバイバー',
    '縄文 ゲーム',
    '縄文時代 ブラウザゲーム',
    '無料 ブラウザゲーム',
    '歴史 ゲーム 無料',
    '土偶 ゲーム',
    'JOMON PORTAL',
  ],
  alternates: {
    canonical: '/survivor/guide',
  },
  openGraph: {
    title: '縄文サバイバーとは？遊び方・登場遺跡ガイド｜JOMON PORTAL',
    description:
      '縄文時代をテーマにした完全無料・登録不要のブラウザゲーム『縄文サバイバー』。スマホ・PCでそのまま遊べます。',
    url: 'https://www.jomon-portal.jp/survivor/guide',
    type: 'article',
    images: [
      {
        url: '/images/survivor-icons/hero_1.webp',
        width: 1200,
        height: 630,
        alt: '縄文サバイバー 公式ガイド',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '縄文サバイバーとは？遊び方・登場遺跡ガイド｜JOMON PORTAL',
    description:
      '縄文時代をテーマにした完全無料・登録不要のブラウザゲーム『縄文サバイバー』。スマホ・PCで今すぐプレイ！',
    images: ['/images/survivor-icons/hero_1.webp'],
  },
};

const VIDEO_GAME_JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: '縄文サバイバー（Jomon Survivor）',
    alternateName: 'Jomon Survivor',
    description:
      '日本列島1万年の縄文時代（紀元前11,000年〜）を生き抜く、完全無料・登録不要のブラウザ向けサバイバルアクションゲーム。全国112カ所の縄文ムラや自然名勝を巡り、黒曜石の槍・火焔土器・縄文犬・土偶の力で生き残ります。',
    url: 'https://www.jomon-portal.jp/survivor',
    image: 'https://www.jomon-portal.jp/images/survivor-icons/hero_1.webp',
    inLanguage: 'ja',
    genre: ['Action', 'Survival', 'Roguelite', 'Educational'],
    gamePlatform: ['Web Browser', 'Mobile Web', 'Desktop Web'],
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
    publisher: {
      '@type': 'Organization',
      name: 'JOMON PORTAL（縄文ポータル）',
      url: 'https://www.jomon-portal.jp/',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://www.jomon-portal.jp/' },
      { '@type': 'ListItem', position: 2, name: '縄文サバイバー', item: 'https://www.jomon-portal.jp/survivor' },
      { '@type': 'ListItem', position: 3, name: '遊び方・公式ガイド', item: 'https://www.jomon-portal.jp/survivor/guide' },
    ],
  },
];

const FEATURED_SITES = [
  { id: '001', name: '特別史跡 三内丸山遺跡', pref: '青森県' },
  { id: '085', name: '大平山元遺跡', pref: '青森県' },
  { id: '003', name: '特別史跡 加曽利貝塚', pref: '千葉県' },
  { id: '002', name: '茅野市尖石縄文考古館', pref: '長野県' },
  { id: '004', name: '是川縄文館', pref: '青森県' },
  { id: '011', name: '大湯環状列石', pref: '秋田県' },
  { id: '037', name: '釈迦堂遺跡博物館', pref: '山梨県' },
  { id: '046', name: '十日町市博物館（笹山遺跡）', pref: '新潟県' },
  { id: '100', name: '長者ケ原遺跡', pref: '新潟県' },
  { id: '023', name: '鳥浜貝塚', pref: '福井県' },
  { id: '093', name: '橿原遺跡', pref: '奈良県' },
  { id: '008', name: '上野原縄文の森', pref: '鹿児島県' },
];

export default function SurvivorGuidePage() {
  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: '24px 16px 64px', color: '#2b1f12' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(VIDEO_GAME_JSON_LD) }}
      />

      <nav style={{ fontSize: '13px', marginBottom: '16px', color: '#78716c' }}>
        <Link href="/" style={{ color: '#b8401a', textDecoration: 'none' }}>ホーム</Link>
        {' / '}
        <Link href="/survivor" style={{ color: '#b8401a', textDecoration: 'none' }}>縄文サバイバー</Link>
        {' / '}
        <span>公式ガイド</span>
      </nav>

      {/* ヒーロー */}
      <section
        style={{
          borderRadius: '18px',
          padding: 'clamp(22px, 5vw, 36px)',
          backgroundImage:
            "linear-gradient(135deg, rgba(18, 12, 6, 0.82) 0%, rgba(50, 22, 10, 0.78) 100%), url('/images/survivor-icons/hero_1.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fef3c7',
          marginBottom: '28px',
          boxShadow: '0 10px 28px rgba(30, 18, 8, 0.22)',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            fontSize: '12px',
            fontWeight: 700,
            background: 'rgba(217, 119, 6, 0.3)',
            border: '1px solid rgba(251, 191, 36, 0.5)',
            padding: '4px 12px',
            borderRadius: '999px',
            marginBottom: '10px',
          }}
        >
          🎮 無料ブラウザゲーム・登録不要・スマホ＆PC対応
        </span>
        <h1 style={{ margin: '0 0 12px', fontSize: 'clamp(22px, 5vw, 32px)', color: '#fff', lineHeight: 1.3 }}>
          『縄文サバイバー』公式ガイド
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: '14.5px', lineHeight: 1.75, color: 'rgba(254, 243, 199, 0.94)' }}>
          <strong>『縄文サバイバー』</strong>は、JOMON PORTAL が提供する<strong>完全無料・登録不要の縄文時代サバイバルアクションゲーム</strong>です。
          スマホでもPCでもブラウザを開くだけで即プレイでき、日本列島1万年（1,000秒）の時代変化を生き抜きながら、実在する全国112カ所の縄文ムラを巡って図鑑を埋めていきます。
        </p>
        <Link
          href="/survivor"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #ea7528 0%, #b8401a 100%)',
            color: '#fff',
            padding: '12px 26px',
            borderRadius: '999px',
            fontWeight: 800,
            fontSize: '15px',
            textDecoration: 'none',
            boxShadow: '0 6px 18px rgba(184, 64, 26, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
          }}
        >
          🎮 今すぐ『縄文サバイバー』を遊ぶ →
        </Link>
      </section>

      {/* 基本スペック表 */}
      <section style={sectionStyle}>
        <h2 style={h2Style}>ゲーム概要・特徴</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>🗺️ 実在する日本列島マップ</div>
            <p style={cardBodyStyle}>
              地形データをもとにした日本列島を自由に探索。時代が進むにつれ縄文海進で海岸線が変化し、丸木舟で海峡を渡って北海道〜沖縄まで旅できます。
            </p>
          </div>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>🏺 全国112の縄文ムラ＆図鑑</div>
            <p style={cardBodyStyle}>
              三内丸山・加曽利貝塚・尖石など実在の縄文遺跡が112ムラ登場。発見したムラは「縄文図鑑」に記録され、63遺跡はJOMON PORTALの実地ガイドページへ直接リンクしています。
            </p>
          </div>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>🔥 縄文装備・土偶・超進化</div>
            <p style={cardBodyStyle}>
              黒曜石の槍・火焔土器・鹿角の弓・縄文犬などの装備や、遮光器土偶・合掌土偶などの守護土偶を強化して、自然の脅威や地方ボスに挑みます。
            </p>
          </div>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>🏆 貝塚強化＆全国ランキング</div>
            <p style={cardBodyStyle}>
              持ち帰った貝殻はマイ貝塚に積み上がり、基礎能力の永続強化や高難度モード解放が可能。1プレイの獲得貝殻数で全国オンラインランキングにも挑戦できます。
            </p>
          </div>
        </div>
      </section>

      {/* 遊び方 */}
      <section style={sectionStyle}>
        <h2 style={h2Style}>基本的な遊び方</h2>
        <ol style={{ paddingLeft: '20px', lineHeight: 1.85, fontSize: '14.5px', color: '#3f3224' }}>
          <li><strong>移動はドラッグ（スマホ）または矢印／WASDキー（PC）</strong>：攻撃は自動で行われるため、回避と位置取りに集中できます。</li>
          <li><strong>ドングリと貝殻を集めてレベルアップ</strong>：レベルアップ時に3択の縄文装備・スキルを選んでビルドを強化します。</li>
          <li><strong>各地の縄文ムラを発見して回復＆交易</strong>：ムラに辿り着くと回復や貝殻ボーナスを獲得でき、地方の全ムラを制覇すると強力な地方特典が解放されます。</li>
          <li><strong>持ち帰った貝殻でマイ貝塚を育成</strong>：タイトル画面の「マイ貝塚（強化）」で基礎ステータスを伸ばし、1万年の完走や真エンディングを目指しましょう。</li>
        </ol>
      </section>

      {/* ゲームに登場する代表的な実在遺跡 */}
      <section style={sectionStyle}>
        <h2 style={h2Style}>ゲームに登場する代表的な実在遺跡（一部）</h2>
        <p style={{ fontSize: '13.5px', color: '#5c4932', marginBottom: '12px' }}>
          ゲーム内で見つけた遺跡は、JOMON PORTAL で実際のアクセス・見どころ・公式情報をそのまま調べられます。
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {FEATURED_SITES.map((s) => (
            <Link
              key={s.id}
              href={`/facility/${s.id}`}
              style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '999px',
                background: '#fff',
                border: '1px solid rgba(139, 98, 52, 0.25)',
                color: '#3d2817',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              🏛 {s.name}（{s.pref}）
            </Link>
          ))}
        </div>
      </section>

      <div style={{ textAlign: 'center', marginTop: '32px' }}>
        <Link
          href="/survivor"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #ea7528 0%, #b8401a 100%)',
            color: '#fff',
            padding: '13px 30px',
            borderRadius: '999px',
            fontWeight: 800,
            fontSize: '15px',
            textDecoration: 'none',
            boxShadow: '0 6px 18px rgba(184, 64, 26, 0.35)',
          }}
        >
          🎮 今すぐプレイする →
        </Link>
      </div>
    </main>
  );
}

const sectionStyle: React.CSSProperties = {
  background: 'rgba(255, 252, 246, 0.9)',
  border: '1px solid rgba(139, 98, 52, 0.16)',
  borderRadius: '16px',
  padding: '22px',
  marginBottom: '20px',
};

const h2Style: React.CSSProperties = {
  margin: '0 0 14px',
  fontSize: '19px',
  fontWeight: 800,
  color: '#3d2817',
  borderBottom: '2px solid rgba(184, 64, 26, 0.25)',
  paddingBottom: '6px',
};

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid rgba(139, 98, 52, 0.15)',
  borderRadius: '12px',
  padding: '14px',
};

const cardTitleStyle: React.CSSProperties = {
  fontWeight: 700,
  fontSize: '14px',
  color: '#b8401a',
  marginBottom: '6px',
};

const cardBodyStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '13px',
  lineHeight: 1.65,
  color: '#4b3b2a',
};
