'use client';

import { useEffect, useState } from 'react';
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
}: {
  facilityId: string;
  totalFacilities?: number;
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
          padding: '7px 10px',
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
          padding: '7px 10px',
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
