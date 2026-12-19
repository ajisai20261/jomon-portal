'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  loadStamps,
  STAMPS_EVENT,
  toggleVisited,
  toggleWant,
  type StampState,
} from '@/app/lib/stamps';

export default function StampActionBar({
  facilityId,
  totalFacilities = 150,
}: {
  facilityId: string;
  totalFacilities?: number;
}) {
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

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'nowrap',
        alignItems: 'center',
        gap: '6px',
        margin: '0 0 18px',
        padding: '7px 8px',
        borderRadius: '12px',
        background: 'rgba(255, 252, 246, 0.94)',
        border: '1px solid rgba(139, 98, 52, 0.22)',
        overflowX: 'auto',
      }}
    >
      <button
        type="button"
        onClick={() => setStamps(toggleVisited(facilityId))}
        aria-pressed={isVisited}
        style={{
          flex: '1 1 0',
          padding: '6px 8px',
          borderRadius: '999px',
          border: isVisited ? '1.5px solid #15803d' : '1.5px solid rgba(21, 128, 61, 0.35)',
          background: isVisited ? '#15803d' : '#fff',
          color: isVisited ? '#fff' : '#166534',
          fontWeight: 800,
          fontSize: '12px',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          textAlign: 'center',
        }}
      >
        {isVisited ? '✅ 行った済' : '✅ 行った！'}
      </button>

      <button
        type="button"
        onClick={() => setStamps(toggleWant(facilityId))}
        aria-pressed={isWant}
        style={{
          flex: '1 1 0',
          padding: '6px 8px',
          borderRadius: '999px',
          border: isWant ? '1.5px solid #d97706' : '1.5px solid rgba(217, 119, 6, 0.4)',
          background: isWant ? '#d97706' : '#fff',
          color: isWant ? '#fff' : '#92400e',
          fontWeight: 800,
          fontSize: '12px',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          textAlign: 'center',
        }}
      >
        {isWant ? '⭐ 行きたい済' : '⭐ 行きたい！'}
      </button>

      <Link
        href="/stamps"
        style={{
          flex: '0 0 auto',
          fontSize: '11.5px',
          fontWeight: 800,
          color: '#b8401a',
          textDecoration: 'none',
          padding: '6px 9px',
          borderRadius: '999px',
          background: 'rgba(184, 64, 26, 0.08)',
          whiteSpace: 'nowrap',
        }}
      >
        📒 スタンプ帳 →
      </Link>
    </div>
  );
}
