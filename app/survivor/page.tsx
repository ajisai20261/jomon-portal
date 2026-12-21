import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '縄文サバイバー｜無料ブラウザゲーム',
  description:
    '日本列島1万年の縄文時代を生き抜くサバイバルアクションゲーム「縄文サバイバー」。スマホでもPCでも登録不要でそのままプレイできます。',
  alternates: {
    canonical: '/survivor',
  },
  openGraph: {
    title: '縄文サバイバー｜JOMON PORTAL',
    description:
      '日本列島1万年の縄文時代を生き抜く無料サバイバルアクションゲーム。全国の縄文ムラを巡り、全国ランキングに挑戦しよう！',
    url: 'https://www.jomon-portal.jp/survivor',
    images: [
      {
        url: '/images/game/jomon-survivor-title.jpg',
        width: 695,
        height: 701,
        alt: '縄文サバイバーのタイトル画面',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '縄文サバイバー｜JOMON PORTAL',
    description:
      '日本列島1万年の縄文時代を生き抜く無料サバイバルアクションゲーム。スマホ・PCで登録不要！',
    images: ['/images/game/jomon-survivor-title.jpg'],
  },
};

const SURVIVOR_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: '縄文サバイバー 〜1,000秒・日本列島1万年の旅〜',
  alternateName: ['縄文サバイバー', 'Jomon Survivor'],
  description:
    '日本列島1万年の縄文時代を生き抜く完全無料・登録不要のブラウザサバイバルアクションRPG。時代ごとの精霊（土偶）ボスや地域ボス、全11種類のマルチエンディング、実在112遺跡を収録。スマホ・PC対応。',
  url: 'https://www.jomon-portal.jp/survivor',
  mainEntityOfPage: 'https://www.jomon-portal.jp/survivor/guide',
  image: 'https://www.jomon-portal.jp/images/game/jomon-survivor-title.jpg',
  inLanguage: 'ja',
  genre: ['Action RPG', 'Survival', 'Roguelite'],
  gamePlatform: ['Web Browser', 'PC', 'Smartphone'],
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
};

export default async function SurvivorPage({
  searchParams,
}: {
  searchParams?: Promise<{ demo?: string; hud?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const iframeParams = new URLSearchParams();
  iframeParams.set('v', '20261221a');
  if (typeof sp.demo === 'string' && sp.demo.trim()) iframeParams.set('demo', sp.demo.trim());
  if (typeof sp.hud === 'string' && sp.hud.trim()) iframeParams.set('hud', sp.hud.trim());
  const qs = iframeParams.toString();
  const iframeSrc = `/survivor-game/index.html?${qs}`;

  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        width: '100vw',
        height: '100dvh',
        background: '#0c0a09',
        color: '#f5f5f4',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SURVIVOR_JSON_LD) }}
      />
      <header
        style={{
          flexShrink: 0,
          height: '44px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '0 10px',
          background: 'rgba(28, 25, 23, 0.98)',
          borderBottom: '1px solid rgba(217, 119, 6, 0.4)',
        }}
      >
        <Link
          href="/"
          style={{
            flexShrink: 0,
            color: '#fde68a',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.78rem',
            padding: '5px 9px',
            borderRadius: '7px',
            border: '1px solid rgba(251, 191, 36, 0.4)',
            background: 'rgba(251, 191, 36, 0.08)',
            whiteSpace: 'nowrap',
          }}
        >
          ← 戻る
        </Link>

        <h1
          style={{
            margin: 0,
            fontSize: '0.88rem',
            fontWeight: 700,
            color: '#fef3c7',
            letterSpacing: '0.03em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            textAlign: 'center',
            minWidth: 0,
          }}
        >
          🎮 縄文サバイバー
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <Link
            href="/survivor/guide"
            style={{
              flexShrink: 0,
              color: '#fde68a',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.75rem',
              padding: '5px 8px',
              borderRadius: '7px',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              background: 'rgba(251, 191, 36, 0.1)',
              whiteSpace: 'nowrap',
            }}
          >
            📖 ガイド
          </Link>
          <a
            href={iframeSrc}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flexShrink: 0,
              color: '#f5f5f4',
              textDecoration: 'none',
              fontSize: '0.75rem',
              padding: '5px 8px',
              borderRadius: '7px',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              background: 'rgba(255, 255, 255, 0.08)',
              whiteSpace: 'nowrap',
            }}
          >
            全画面 ↗
          </a>
        </div>
      </header>

      <div
        style={{
          flex: 1,
          width: '100%',
          position: 'relative',
          minHeight: 0,
        }}
      >
        <iframe
          src={iframeSrc}
          title="縄文サバイバー"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
            background: '#0c0a09',
          }}
          allow="fullscreen; autoplay"
        />
      </div>
    </main>
  );
}
