'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  loadStamps,
  STAMPS_EVENT,
  toggleVisited,
  toggleWant,
  type StampState,
} from '@/app/lib/stamps';

export default function StampActionBar({
  facilityId,
  isArchive = false,
  exhibitHref,
  exhibitName,
  mapUrl,
  variant = 'inline',
}: {
  facilityId: string;
  totalFacilities?: number;
  isArchive?: boolean;
  exhibitHref?: string;
  exhibitName?: string;
  mapUrl?: string;
  variant?: 'inline' | 'sticky';
}) {
  const router = useRouter();
  const [stamps, setStamps] = useState<StampState>({ visited: [], want: [], updatedAt: '' });

  useEffect(() => {
    setStamps(loadStamps());
    const onChange = () => setStamps(loadStamps());
    window.addEventListener(STAMPS_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(STAMPS_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const isVisited = stamps.visited.includes(facilityId);
  const isWant = stamps.want.includes(facilityId);

  const handleVisitedClick = () => {
    if (!isVisited) {
      setStamps(toggleVisited(facilityId));
    }
    router.push('/stamps?tab=visited');
  };

  const handleWantClick = () => {
    if (!isWant) {
      setStamps(toggleWant(facilityId));
    }
    router.push('/stamps?tab=want');
  };

  if (variant === 'sticky') {
    return (
      <div
        role="region"
        aria-label="クイック操作バー"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          width: '100%',
        }}
      >
        {isArchive ? (
          <>
            {exhibitHref && (
              <Link
                href={exhibitHref}
                style={{
                  flex: '1.2 1 0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '44px',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  background: '#2E4A22',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13px',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                🏛️ 収蔵館を見る
              </Link>
            )}
            <button
              type="button"
              onClick={handleWantClick}
              aria-pressed={isWant}
              style={{
                flex: '1 1 0',
                minHeight: '44px',
                padding: '8px 10px',
                borderRadius: '10px',
                border: isWant ? '1.5px solid #d97706' : '1.5px solid rgba(217, 119, 6, 0.55)',
                background: isWant ? '#d97706' : '#fffbeb',
                color: isWant ? '#fff' : '#92400e',
                fontWeight: 800,
                fontSize: '13px',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
            >
              {isWant ? '⭐ 気になる済' : '⭐ 気になる'}
            </button>
          </>
        ) : (
          <>
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  flex: '1.28 1 0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '44px',
                  padding: '8px 5px',
                  borderRadius: '10px',
                  background: '#2E4A22',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '11.5px',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  letterSpacing: '-0.02em',
                }}
              >
                🗺️ Googleマップ ↗
              </a>
            )}
            <button
              type="button"
              onClick={handleVisitedClick}
              aria-pressed={isVisited}
              style={{
                flex: '1 1 0',
                minHeight: '44px',
                padding: '8px 5px',
                borderRadius: '10px',
                border: isVisited ? '1.5px solid #15803d' : '1.5px solid rgba(21, 128, 61, 0.5)',
                background: isVisited ? '#15803d' : '#f0fdf4',
                color: isVisited ? '#fff' : '#166534',
                fontWeight: 800,
                fontSize: '12px',
                whiteSpace: 'nowrap',
                letterSpacing: '-0.02em',
                cursor: 'pointer',
              }}
            >
              {isVisited ? '✅ 行った済' : '✅ 行った！'}
            </button>
            <button
              type="button"
              onClick={handleWantClick}
              aria-pressed={isWant}
              style={{
                flex: '1 1 0',
                minHeight: '44px',
                padding: '8px 5px',
                borderRadius: '10px',
                border: isWant ? '1.5px solid #d97706' : '1.5px solid rgba(217, 119, 6, 0.55)',
                background: isWant ? '#d97706' : '#fffbeb',
                color: isWant ? '#fff' : '#92400e',
                fontWeight: 800,
                fontSize: '12px',
                whiteSpace: 'nowrap',
                letterSpacing: '-0.02em',
                cursor: 'pointer',
              }}
            >
              {isWant ? '⭐ 行きたい済' : '⭐ 行きたい'}
            </button>
          </>
        )}
      </div>
    );
  }

  // Inline bar inside article
  if (isArchive) {
    return (
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          margin: '0 0 18px',
          padding: '7px 8px',
          borderRadius: '12px',
          background: 'rgba(255, 252, 246, 0.94)',
          border: '1px solid rgba(139, 98, 52, 0.22)',
        }}
      >
        {exhibitHref && (
          <Link
            href={exhibitHref}
            style={{
              flex: '1.2 1 160px',
              padding: '8px 12px',
              borderRadius: '999px',
              background: '#2E4A22',
              color: '#fff',
              fontWeight: 800,
              fontSize: '12.5px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textAlign: 'center',
              textDecoration: 'none',
            }}
            title={exhibitName ? `${exhibitName}を見る` : '収蔵館を見る'}
          >
            🏛️ {exhibitName ? `${exhibitName}を見る` : '収蔵館を見る'} →
          </Link>
        )}
        <button
          type="button"
          onClick={handleWantClick}
          aria-pressed={isWant}
          style={{
            flex: '1 1 120px',
            padding: '8px 12px',
            borderRadius: '999px',
            border: isWant ? '1.5px solid #d97706' : '1.5px solid rgba(217, 119, 6, 0.45)',
            background: isWant ? '#d97706' : '#fff',
            color: isWant ? '#fff' : '#92400e',
            fontWeight: 800,
            fontSize: '12.5px',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            textAlign: 'center',
          }}
        >
          {isWant ? '⭐ 気になる済（一覧へ）' : '⭐ 気になる（保存）'}
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'nowrap',
        alignItems: 'center',
        gap: '8px',
        margin: '0 0 18px',
        padding: '7px 8px',
        borderRadius: '12px',
        background: 'rgba(255, 252, 246, 0.94)',
        border: '1px solid rgba(139, 98, 52, 0.22)',
      }}
    >
      <button
        type="button"
        onClick={handleVisitedClick}
        aria-pressed={isVisited}
        style={{
          flex: '1 1 0',
          padding: '8px 10px',
          borderRadius: '999px',
          border: isVisited ? '1.5px solid #15803d' : '1.5px solid rgba(21, 128, 61, 0.35)',
          background: isVisited ? '#15803d' : '#fff',
          color: isVisited ? '#fff' : '#166534',
          fontWeight: 800,
          fontSize: '12.5px',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          textAlign: 'center',
        }}
      >
        {isVisited ? '✅ 行った済（一覧へ）' : '✅ 行った！'}
      </button>

      <button
        type="button"
        onClick={handleWantClick}
        aria-pressed={isWant}
        style={{
          flex: '1 1 0',
          padding: '8px 10px',
          borderRadius: '999px',
          border: isWant ? '1.5px solid #d97706' : '1.5px solid rgba(217, 119, 6, 0.4)',
          background: isWant ? '#d97706' : '#fff',
          color: isWant ? '#fff' : '#92400e',
          fontWeight: 800,
          fontSize: '12.5px',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          textAlign: 'center',
        }}
      >
        {isWant ? '⭐ 行きたい済（一覧へ）' : '⭐ 行きたい！'}
      </button>
    </div>
  );
}
