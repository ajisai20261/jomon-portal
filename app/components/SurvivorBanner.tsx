import Link from 'next/link';

export default function SurvivorBanner({
  marginTop = '32px',
  marginBottom = '20px',
}: {
  marginTop?: string;
  marginBottom?: string;
}) {
  return (
    <Link
      href="/survivor"
      aria-label="縄文サバイバーを今すぐ遊ぶ"
      style={{
        display: 'block',
        textDecoration: 'none',
        marginTop,
        marginBottom,
        borderRadius: '18px',
        overflow: 'hidden',
        position: 'relative',
        backgroundImage:
          "linear-gradient(135deg, rgba(18, 12, 6, 0.80) 0%, rgba(45, 22, 10, 0.74) 100%), url('/images/survivor-icons/hero_1.webp')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: '1px solid rgba(217, 119, 6, 0.45)',
        boxShadow: '0 10px 28px rgba(30, 18, 8, 0.22)',
        padding: 'clamp(18px, 4vw, 24px) clamp(16px, 4vw, 24px)',
        color: '#fef3c7',
        cursor: 'pointer',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1 1 220px', minWidth: 0 }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#fde68a',
              background: 'rgba(217, 119, 6, 0.28)',
              border: '1px solid rgba(251, 191, 36, 0.45)',
              padding: '3px 10px',
              borderRadius: '999px',
              marginBottom: '8px',
            }}
          >
            🎮 無料ブラウザゲーム・登録不要
          </span>
          <h2
            style={{
              margin: '0 0 6px 0',
              fontSize: 'clamp(17px, 4.4vw, 23px)',
              fontWeight: 800,
              color: '#fff',
              lineHeight: 1.35,
            }}
          >
            縄文サバイバーで1万年を生き抜こう！
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 'clamp(12px, 3.2vw, 13.5px)',
              color: 'rgba(254, 243, 199, 0.9)',
              lineHeight: 1.6,
            }}
          >
            全国の縄文遺跡を巡りながら狩猟・採集・土偶の力で生き残るサバイバルアクション。スマホでもPCでもそのまま遊べます！
          </p>
        </div>

        <span
          style={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #ea7528 0%, #b8401a 100%)',
            color: '#fff',
            padding: '11px 22px',
            borderRadius: '999px',
            fontWeight: 800,
            fontSize: '14px',
            boxShadow: '0 6px 18px rgba(184, 64, 26, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            whiteSpace: 'nowrap',
          }}
        >
          🎮 今すぐ遊ぶ →
        </span>
      </div>
    </Link>
  );
}
