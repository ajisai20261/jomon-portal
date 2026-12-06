'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../page.module.css';

export interface FacilityNavItem {
  id: string;
  name: string;
  prefecture: string;
}

interface FacilityPagerProps {
  prev: FacilityNavItem;
  next: FacilityNavItem;
  currentId: string;
  total: number;
}

export default function FacilityPager({ prev, next, currentId, total }: FacilityPagerProps) {
  const router = useRouter();
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || e.changedTouches.length !== 1) return;
      const start = touchStartRef.current;
      touchStartRef.current = null;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const dt = Date.now() - start.time;

      if (dt > 700) return;
      if (Math.abs(dx) < 72) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.6) return;

      if (dx < 0) {
        router.push(`/facility/${next.id}`);
      } else {
        router.push(`/facility/${prev.id}`);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        router.push(`/facility/${prev.id}`);
      } else if (e.key === 'ArrowRight') {
        router.push(`/facility/${next.id}`);
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [next.id, prev.id, router]);

  return (
    <>
      {/* PC用 画面左右フローティング矢印 */}
      <Link
        href={`/facility/${prev.id}`}
        className={`${styles.floatingNavBtn} ${styles.floatingNavPrev}`}
        aria-label={`前の遺跡：${prev.name}`}
        title={`← No.${prev.id} ${prev.name}（${prev.prefecture}）`}
      >
        ‹
      </Link>
      <Link
        href={`/facility/${next.id}`}
        className={`${styles.floatingNavBtn} ${styles.floatingNavNext}`}
        aria-label={`次の遺跡：${next.name}`}
        title={`No.${next.id} ${next.name}（${next.prefecture}） →`}
      >
        ›
      </Link>

      {/* 上部インライン前後ナビバー（スマホのスワイプ案内付き） */}
      <nav aria-label="前後の遺跡ナビゲーション" className={styles.facilityPagerBar}>
        <Link href={`/facility/${prev.id}`} className={styles.pagerLink} title={`${prev.name}（${prev.prefecture}）`}>
          <span className={styles.pagerArrow}>←</span>
          <span className={styles.pagerText}>
            <span className={styles.pagerSub}>前の遺跡 No.{prev.id}</span>
            <span className={styles.pagerName}>{prev.name}</span>
          </span>
        </Link>

        <div className={styles.pagerCenter}>
          <span className={styles.pagerCount}>No.{currentId} / {total}</span>
          <span className={styles.pagerHint}>← スワイプ・矢印キーで切替 →</span>
        </div>

        <Link
          href={`/facility/${next.id}`}
          className={`${styles.pagerLink} ${styles.pagerLinkNext}`}
          title={`${next.name}（${next.prefecture}）`}
        >
          <span className={styles.pagerText}>
            <span className={styles.pagerSub}>次の遺跡 No.{next.id}</span>
            <span className={styles.pagerName}>{next.name}</span>
          </span>
          <span className={styles.pagerArrow}>→</span>
        </Link>
      </nav>
    </>
  );
}
