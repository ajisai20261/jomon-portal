'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { DoguAreaGroup, DoguEntry, FacilityDisplayStatus } from '@/app/data/dogu';
import styles from '../page.module.css';

export interface SimpleFacility {
  id: string;
  name: string;
  prefecture: string;
  region: string;
  description?: string;
  thumbnail?: string;
}

type FilterKey = 'all' | 'nt' | 'icp' | DoguAreaGroup;

const REGION_JA: Record<string, string> = {
  Hokkaido: '北海道',
  Tohoku: '東北',
  Kanto: '関東',
  Chubu: '中部',
  Kinki: '近畿',
  ChugokuShikoku: '中国・四国',
  KyushuOkinawa: '九州・沖縄',
};

const STATUS_META: Record<FacilityDisplayStatus, { label: string; className: string }> = {
  original: { label: '✨ 実物展示', className: 'statusOriginal' },
  replica: { label: '🏺 レプリカ・関連展示', className: 'statusReplica' },
  site_only: { label: '📍 史跡現地のみ', className: 'statusSiteOnly' },
  related: { label: '🏛 関連文化圏', className: 'statusRelated' },
};

export default function DoguExplorer({
  entries,
  facilitiesById,
}: {
  entries: DoguEntry[];
  facilitiesById: Record<string, SimpleFacility>;
}) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id || '');
  const detailRef = useRef<HTMLDivElement | null>(null);

  const filters = useMemo<Array<{ key: FilterKey; label: string }>>(() => {
    const ntCount = entries.filter((e) => e.isNationalTreasure).length;
    const icpCount = entries.filter((e) => e.isImportantCulturalProperty).length;
    return [
      { key: 'all', label: `すべて（${entries.length}）` },
      { key: 'nt', label: `👑 国宝土偶（${ntCount}）` },
      { key: 'icp', label: `⭐ 重要文化財（${icpCount}）` },
      { key: 'hokkaido_tohoku', label: '北海道・東北' },
      { key: 'kanto_koshin', label: '関東・甲信' },
      { key: 'west_tokai', label: '東海・西日本' },
    ];
  }, [entries]);

  const visibleEntries = useMemo(() => {
    if (filter === 'all') return entries;
    if (filter === 'nt') return entries.filter((e) => e.isNationalTreasure);
    if (filter === 'icp') return entries.filter((e) => e.isImportantCulturalProperty);
    return entries.filter((e) => e.areaGroup === filter);
  }, [entries, filter]);

  const activeDogu = useMemo(() => {
    return (
      visibleEntries.find((e) => e.id === selectedId) ||
      entries.find((e) => e.id === selectedId) ||
      visibleEntries[0] ||
      entries[0]
    );
  }, [entries, visibleEntries, selectedId]);

  const linkedFacilities = useMemo(() => {
    if (!activeDogu) return [];
    return activeDogu.facilities
      .map((link) => {
        const fac = facilitiesById[link.id];
        if (!fac) return null;
        return { ...fac, status: link.status, note: link.note };
      })
      .filter((x): x is SimpleFacility & { status: FacilityDisplayStatus; note: string | undefined } => x !== null);
  }, [activeDogu, facilitiesById]);

  const handleSelectDogu = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth <= 768 && detailRef.current) {
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  return (
    <>
      {/* 絞り込みタブ */}
      <div className={styles.filterBar} role="tablist" aria-label="土偶の絞り込み">
        {filters.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.filterBtn} ${active ? styles.filterBtnActive : ''}`}
              onClick={() => {
                setFilter(f.key);
                const nextList =
                  f.key === 'all'
                    ? entries
                    : f.key === 'nt'
                      ? entries.filter((e) => e.isNationalTreasure)
                      : f.key === 'icp'
                        ? entries.filter((e) => e.isImportantCulturalProperty)
                        : entries.filter((e) => e.areaGroup === f.key);
                if (nextList.length > 0 && !nextList.some((e) => e.id === selectedId)) {
                  setSelectedId(nextList[0].id);
                }
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* 土偶アイコン一覧グリッド */}
      <div className={styles.iconGrid}>
        {visibleEntries.map((dogu) => {
          const isActive = activeDogu?.id === dogu.id;
          return (
            <button
              key={dogu.id}
              type="button"
              className={`${styles.doguTile} ${isActive ? styles.doguTileActive : ''}`}
              onClick={() => handleSelectDogu(dogu.id)}
              aria-pressed={isActive}
            >
              {dogu.isNationalTreasure ? (
                <span className={styles.ntBadge}>👑国宝</span>
              ) : dogu.isImportantCulturalProperty ? (
                <span className={styles.icpBadge}>⭐重文</span>
              ) : null}
              <div className={styles.tileIconWrap}>
                <img
                  src={dogu.icon}
                  alt={dogu.name}
                  width={78}
                  height={78}
                  className={styles.tileIcon}
                  loading="lazy"
                />
              </div>
              <span className={styles.tileName}>{dogu.name}</span>
              <span className={styles.tileSub}>{dogu.facilities.length}施設</span>
            </button>
          );
        })}
      </div>

      {/* 選択中の土偶詳細 ＋ 会いに行ける遺跡・博物館カード */}
      {activeDogu && (
        <section ref={detailRef} className={styles.detailPanel} aria-live="polite">
          <div className={styles.detailHeader}>
            <div className={styles.detailIconBox}>
              <img
                src={activeDogu.icon}
                alt={activeDogu.name}
                width={124}
                height={124}
                className={styles.detailIcon}
              />
            </div>
            <div>
              <div className={styles.detailMetaRow}>
                {activeDogu.isNationalTreasure && (
                  <span className={`${styles.metaPill} ${styles.metaPillNt}`}>👑 国宝</span>
                )}
                <span className={styles.metaPill}>⏳ {activeDogu.era}</span>
                <span className={styles.metaPill}>📍 {activeDogu.regionLabel}</span>
              </div>
              <h2 className={styles.detailTitle}>{activeDogu.name}</h2>
              <p className={styles.detailTagline}>{activeDogu.tagline}</p>
              <p className={styles.detailDesc}>{activeDogu.description}</p>
              <div className={styles.whereBox}>
                <strong>👀 実物の所蔵・展示先：</strong>
                <span>{activeDogu.whereToSeeReal}</span>
              </div>
              <ul className={styles.highlightList}>
                {activeDogu.highlights.map((h) => (
                  <li key={h}>✨ {h}</li>
                ))}
              </ul>
            </div>
          </div>

          <h3 className={styles.facilityHeading}>
            🏛 ポータル登録の関連遺跡・博物館（{linkedFacilities.length}件）
          </h3>
          <div className={styles.facilityGrid}>
            {linkedFacilities.map((fac) => {
              const st = STATUS_META[fac.status];
              return (
                <Link key={fac.id} href={`/facility/${fac.id}`} className={styles.facilityCard}>
                  <div className={styles.facilityThumbWrap}>
                    <img
                      src={fac.thumbnail || '/images/survivor-icons/landmark_village.png'}
                      alt={fac.name}
                      className={styles.facilityThumb}
                      loading="lazy"
                    />
                    <span className={`${styles.statusBadge} ${styles[st.className]}`}>
                      {st.label}
                    </span>
                  </div>
                  <div className={styles.facilityBody}>
                    <span className={styles.facilityPref}>
                      📍 {fac.prefecture}（{REGION_JA[fac.region] || fac.region}）
                    </span>
                    <span className={styles.facilityName}>{fac.name}</span>
                    {fac.note && <p className={styles.facilityNote}>{fac.note}</p>}
                    <span className={styles.facilityMore}>施設の詳細・アクセスを見る →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
