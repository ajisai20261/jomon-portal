import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '縄文サバイバー｜JOMON PORTAL',
  description:
    '日本列島1万年の縄文時代を生き抜くサバイバルアクションゲーム「縄文サバイバー」。Jomon Portal 内でそのままプレイできます。',
};

export default function SurvivorPage() {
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
      <header
        style={{
          flexShrink: 0,
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '0 14px',
          background: 'rgba(28, 25, 23, 0.98)',
          borderBottom: '1px solid rgba(217, 119, 6, 0.4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link
            href="/"
            style={{
              color: '#fde68a',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              padding: '5px 10px',
              borderRadius: '8px',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              background: 'rgba(251, 191, 36, 0.08)',
              whiteSpace: 'nowrap',
            }}
          >
            ← ポータルへ戻る
          </Link>
          <h1
            style={{
              margin: 0,
              fontSize: '0.98rem',
              fontWeight: 700,
              color: '#fef3c7',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            🎮 縄文サバイバー
          </h1>
        </div>

        <a
          href="/survivor-game/index.html"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: '#f5f5f4',
            textDecoration: 'none',
            fontSize: '0.8rem',
            padding: '5px 10px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            background: 'rgba(255, 255, 255, 0.08)',
            whiteSpace: 'nowrap',
          }}
        >
          全画面で開く ↗
        </a>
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
          src="/survivor-game/index.html"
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
