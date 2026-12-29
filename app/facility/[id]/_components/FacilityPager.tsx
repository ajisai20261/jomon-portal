'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loadBrowseContext } from '@/app/_lib/browseContext';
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
  currentIndex: number;
  total: number;
  variant?: 'full' | 'mobileHint';
}

interface ActivePagerState {
  prev: FacilityNavItem;
  next: FacilityNavItem;
  position: number;
  total: number;
  label: string;
  distanceKm?: number;
}

export default function FacilityPager({
  prev,
  next,
  currentId,
  currentIndex,
  total,
  variant = 'full',
}: FacilityPagerProps) {
  const router = useRouter();
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const [pager, setPager] = useState<ActivePagerState>({
    prev,
    next,
    position: currentIndex,
    total,
    label: '',
  });

  // 別の遺跡ページへ切り替えた際は必ず画面最上部へスクロールする
  useEffect(() => {
    if (variant !== 'full') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    const raf = window.requestAnimationFrame(() => {
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [currentId, variant]);

  useEffect(() => {
    const ctx = loadBrowseContext();
    if (ctx && ctx.items.length > 0) {
      const idx = ctx.items.findIndex((item) => item.id === currentId);
      if (idx >= 0) {
        const len = ctx.items.length;
        const ctxCurrent = ctx.items[idx];
        const ctxPrev = ctx.items[(idx - 1 + len) % len];
        const ctxNext = ctx.items[(idx + 1) % len];
        setPager({
          prev: ctxPrev,
          next: ctxNext,
          position: idx + 1,
          total: len,
          label: ctx.label,
          distanceKm:
            typeof ctxCurrent.distanceKm === 'number' && Number.isFinite(ctxCurrent.distanceKm)
              ? ctxCurrent.distanceKm
              : undefined,
        });
        return;
      }
    }
    setPager({
      prev,
      next,
      position: currentIndex,
      total,
      label: '',
    });
  }, [currentId, currentIndex, next, prev, total]);

  const canNavigate = pager.total > 1;

  useEffect(() => {
    if (!canNavigate || variant !== 'full') return;

    // 前後ページを先読みしてフリック・クリック遷移を高速化
    router.prefetch(`/facility/${pager.prev.id}`);
    router.prefetch(`/facility/${pager.next.id}`);

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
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

      if (dt > 850) return;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      const minDistance = dt < 260 ? 36 : 48;
      if (absX < minDistance) return;
      if (absX <= absY * 1.25) return;

      if (dx < 0) {
        router.push(`/facility/${pager.next.id}`, { scroll: true });
      } else {
        router.push(`/facility/${pager.prev.id}`, { scroll: true });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        router.push(`/facility/${pager.prev.id}`, { scroll: true });
      } else if (e.key === 'ArrowRight') {
        router.push(`/facility/${pager.next.id}`, { scroll: true });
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
  }, [canNavigate, pager.next.id, pager.prev.id, router, variant]);

  if (variant === 'mobileHint') {
    if (!canNavigate) return null;
    return (
      <div className={styles.mobileSwipeHint} aria-label="スワイプ切替ガイド">
        <Link
          href={`/facility/${pager.prev.id}`}
          prefetch={true}
          className={styles.mobileSwipeArrow}
          aria-label={`前の遺跡：${pager.prev.name}`}
        >
          ‹ 前へ
        </Link>
        <span className={styles.mobileSwipeText}>
          👆 左右スワイプで遺跡を切替（{pager.position}/{pager.total}）
        </span>
        <Link
          href={`/facility/${pager.next.id}`}
          prefetch={true}
          className={styles.mobileSwipeArrow}
          aria-label={`次の遺跡：${pager.next.name}`}
        >
          次へ ›
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* PC用 画面左右フローティング矢印 */}
      {canNavigate && (
        <>
          <Link
            href={`/facility/${pager.prev.id}`}
            prefetch={true}
            className={`${styles.floatingNavBtn} ${styles.floatingNavPrev}`}
            aria-label={`前の遺跡：${pager.prev.name}`}
            title={`← ${pager.prev.name}（${pager.prev.prefecture}）`}
          >
            ‹
          </Link>
          <Link
            href={`/facility/${pager.next.id}`}
            prefetch={true}
            className={`${styles.floatingNavBtn} ${styles.floatingNavNext}`}
            aria-label={`次の遺跡：${pager.next.name}`}
            title={`${pager.next.name}（${pager.next.prefecture}） →`}
          >
            ›
          </Link>
        </>
      )}

      {/* 上部インライン前後ナビバー */}
      <nav aria-label="前後の遺跡ナビゲーション" className={styles.facilityPagerBar}>
        {canNavigate ? (
          <Link
            href={`/facility/${pager.prev.id}`}
            prefetch={true}
            className={styles.pagerLink}
            title={`前の遺跡：${pager.prev.name}（${pager.prev.prefecture}）`}
          >
            <span className={styles.pagerArrow}>←</span>
            <span className={styles.pagerName}>{pager.prev.name}</span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}

        <span className={styles.pagerCount}>
          {pager.label && (
            <span className={styles.pagerContextBadge}>
              {pager.label}
              {typeof pager.distanceKm === 'number' ? `・約${pager.distanceKm.toFixed(1)}km` : ''}
            </span>
          )}
          <span>{pager.position} / {pager.total}</span>
        </span>

        {canNavigate ? (
          <Link
            href={`/facility/${pager.next.id}`}
            prefetch={true}
            className={`${styles.pagerLink} ${styles.pagerLinkNext}`}
            title={`次の遺跡：${pager.next.name}（${pager.next.prefecture}）`}
          >
            <span className={styles.pagerName}>{pager.next.name}</span>
            <span className={styles.pagerArrow}>→</span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
      </nav>
    </>
  );
}
