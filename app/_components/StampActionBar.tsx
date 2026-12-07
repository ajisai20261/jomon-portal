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
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px',
        margin: '12px 0 16px',
        padding: '10px 12px',
        borderRadius: '12px',
        background: 'rgba(255, 252, 246, 0.94)',
        border: '1px solid rgba(139, 98, 52, 0.22)',
      }}
    >
      <button
        type="button"
        onClick={() => setStamps(toggleVisited(facilityId))}
        aria-pressed={isVisited}
        style={{
          padding: '7px 14px',
          borderRadius: '999px',
          border: isVisited ? '1.5px solid #15803d' : '1.5px solid rgba(21, 128, 61, 0.35)',
          background: isVisited ? '#15803d' : '#fff',
          color: isVisited ? '#fff' : '#166534',
          fontWeight: 800,
          fontSize: '13px',
          cursor: 'pointer',
        }}
      >
        {isVisited ? '✅ 行った！（スタンプ済）' : '✅ 行った！'}
      </button>

      <button
        type="button"
        onClick={() => setStamps(toggleWant(facilityId))}
        aria-pressed={isWant}
        style={{
          padding: '7px 14px',
          borderRadius: '999px',
          border: isWant ? '1.5px solid #d97706' : '1.5px solid rgba(217, 119, 6, 0.4)',
          background: isWant ? '#d97706' : '#fff',
          color: isWant ? '#fff' : '#92400e',
          fontWeight: 800,
          fontSize: '13px',
          cursor: 'pointer',
        }}
      >
        {isWant ? '⭐ 行きたいリスト済' : '⭐ 行きたい！'}
      </button>

      <Link
        href="/stamps"
        style={{
          marginLeft: 'auto',
          fontSize: '12.5px',
          fontWeight: 800,
          color: '#b8401a',
          textDecoration: 'none',
          padding: '6px 10px',
          borderRadius: '999px',
          background: 'rgba(184, 64, 26, 0.08)',
        }}
      >
        📒 スタンプ帳（{stamps.visited.length}/{totalFacilities}）→
      </Link>
    </div>
  );
}
