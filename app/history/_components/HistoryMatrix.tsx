'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '../page.module.css';

export type RegionKey =
  | 'hokkaido'
  | 'tohoku'
  | 'kanto'
  | 'chubu'
  | 'kinki'
  | 'chugokuShikoku'
  | 'kyushuOkinawa';

export interface ResolvedSiteLink {
  id: string;
  label: string;
  fullName?: string;
  prefecture?: string;
  exists: boolean;
}

export interface MatrixCellData {
  highlight?: boolean;
  summary: string;
  sites: ResolvedSiteLink[];
}

export interface MatrixEraData {
  id: string;
  name: string;
  years: string;
  gamePhase: string;
  env: string;
  cells: Record<RegionKey, MatrixCellData>;
}

export interface RegionColDef {
  key: RegionKey;
  label: string;
  sub?: string;
}

interface HistoryMatrixProps {
  eras: MatrixEraData[];
  regions: RegionColDef[];
}

type ViewMode = 'era' | 'region' | 'all';

function SiteChip({ site }: { site: ResolvedSiteLink }) {
  if (!site.exists) {
    return <span className={styles.siteChipPlain}>{site.label}</span>;
  }
  return (
    <Link
      href={`/facility/${site.id}`}
      className={styles.siteChip}
      title={site.fullName ? `${site.fullName}（${site.prefecture ?? ''}）の詳細を見る` : site.label}
    >
      🏛 {site.label}
    </Link>
  );
}

export default function HistoryMatrix({ eras, regions }: HistoryMatrixProps) {
  const [mode, setMode] = useState<ViewMode>('era');
  const [selectedEraId, setSelectedEraId] = useState<string>(eras[0]?.id ?? 'incipient');
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>('tohoku');

  const activeEra = eras.find((e) => e.id === selectedEraId) ?? eras[0];
  const activeRegion = regions.find((r) => r.key === selectedRegion) ?? regions[0];

  return (
    <div className={styles.matrixInteractive}>
      {/* 3モード切替タブ */}
      <div className={styles.modeTabs} role="tablist" aria-label="ヒートマップ表示モード切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'era'}
          className={`${styles.modeTabBtn} ${mode === 'era' ? styles.modeTabActive : ''}`}
          onClick={() => setMode('era')}
        >
          ⏳ 時代別で見る
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'region'}
          className={`${styles.modeTabBtn} ${mode === 'region' ? styles.modeTabActive : ''}`}
          onClick={() => setMode('region')}
        >
          🗾 地域別で見る
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'all'}
          className={`${styles.modeTabBtn} ${mode === 'all' ? styles.modeTabActive : ''}`}
          onClick={() => setMode('all')}
        >
          📊 全体ヒートマップ
        </button>
      </div>

      {/* モード1: 時代別で見る */}
      <div role="tabpanel" hidden={mode !== 'era'}>
        <div className={styles.subPills} aria-label="時代を選択">
          {eras.map((era, idx) => (
            <button
              key={era.id}
              type="button"
              className={`${styles.subPill} ${selectedEraId === era.id ? styles.subPillActive : ''}`}
              onClick={() => setSelectedEraId(era.id)}
            >
              {idx + 1}. {era.name}
            </button>
          ))}
        </div>

        {activeEra && (
          <div className={styles.focusPanel}>
            <div className={styles.focusSummaryBar}>
              <div className={styles.focusTitleRow}>
                <strong className={styles.focusTitle}>
                  {eras.findIndex((e) => e.id === activeEra.id) + 1}. 縄文{activeEra.name}
                </strong>
                <span className={styles.focusYears}>{activeEra.years}</span>
                <span className={styles.eraGameTag}>🎮 {activeEra.gamePhase}</span>
              </div>
              <p className={styles.focusEnv}>{activeEra.env}</p>
            </div>

            <div className={styles.focusCardsGrid}>
              {regions.map((col) => {
                const cell = activeEra.cells[col.key];
                return (
                  <article
                    key={col.key}
                    className={`${styles.focusCard} ${cell.highlight ? styles.focusCardHighlight : ''}`}
                  >
                    <div className={styles.focusCardHead}>
                      <span className={styles.focusCardLabel}>
                        {col.label}
                        {col.sub ? <span className={styles.focusCardSub}> {col.sub}</span> : null}
                      </span>
                      {cell.highlight && <span className={styles.cellBadge}>★ 注目</span>}
                    </div>
                    <p className={styles.cellText}>{cell.summary}</p>
                    {cell.sites.length > 0 && (
                      <div className={styles.cellSites}>
                        {cell.sites.map((s) => (
                          <SiteChip key={s.id} site={s} />
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* モード2: 地域別で見る */}
      <div role="tabpanel" hidden={mode !== 'region'}>
        <div className={styles.subPills} aria-label="地域を選択">
          {regions.map((col) => (
            <button
              key={col.key}
              type="button"
              className={`${styles.subPill} ${selectedRegion === col.key ? styles.subPillActive : ''}`}
              onClick={() => setSelectedRegion(col.key)}
            >
              {col.label}
            </button>
          ))}
        </div>

        {activeRegion && (
          <div className={styles.focusPanel}>
            <div className={styles.focusSummaryBar}>
              <div className={styles.focusTitleRow}>
                <strong className={styles.focusTitle}>{activeRegion.label}の1万年</strong>
                {activeRegion.sub && <span className={styles.focusYears}>{activeRegion.sub}</span>}
              </div>
              <p className={styles.focusEnv}>
                草創期から晩期まで、{activeRegion.label}エリアの移り変わりを時代順にたどれます。
              </p>
            </div>

            <div className={styles.timelineGrid}>
              {eras.map((era, idx) => {
                const cell = era.cells[activeRegion.key];
                return (
                  <article
                    key={era.id}
                    className={`${styles.focusCard} ${cell.highlight ? styles.focusCardHighlight : ''}`}
                  >
                    <div className={styles.focusCardHead}>
                      <div>
                        <a href={`#era-${era.id}`} className={styles.eraNameLink}>
                          {idx + 1}. {era.name}
                        </a>
                        <span className={styles.timelineYears}>（{era.years}）</span>
                      </div>
                      {cell.highlight && <span className={styles.cellBadge}>★ 注目</span>}
                    </div>
                    <p className={styles.cellText}>{cell.summary}</p>
                    {cell.sites.length > 0 && (
                      <div className={styles.cellSites}>
                        {cell.sites.map((s) => (
                          <SiteChip key={s.id} site={s} />
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* モード3: 全体ヒートマップ（SSR HTMLに常時含まれるためSEO/LLMOも完全維持） */}
      <div role="tabpanel" hidden={mode !== 'all'}>
        <p className={styles.matrixHint}>
          ※狭い画面では横スクロールで7エリアを比較できます。各遺跡名から詳細ページへ移動できます。
        </p>
        <div className={styles.matrixScroll}>
          <table className={styles.matrixTable}>
            <thead>
              <tr>
                <th scope="col" className={styles.stickyEraCol}>
                  時代区分・環境
                </th>
                {regions.map((col) => (
                  <th key={col.key} scope="col" className={styles.regionTh}>
                    <span>{col.label}</span>
                    {col.sub && <span className={styles.regionThSub}>{col.sub}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {eras.map((era, idx) => (
                <tr key={era.id}>
                  <th scope="row" className={styles.stickyEraCell}>
                    <a href={`#era-${era.id}`} className={styles.eraNameLink}>
                      {idx + 1}. {era.name}
                    </a>
                    <span className={styles.eraYears}>{era.years}</span>
                    <span className={styles.eraGameTag}>🎮 {era.gamePhase}</span>
                    <p className={styles.eraEnv}>{era.env}</p>
                  </th>
                  {regions.map((col) => {
                    const cell = era.cells[col.key];
                    return (
                      <td
                        key={col.key}
                        className={cell.highlight ? styles.cellHighlight : styles.cellNormal}
                      >
                        {cell.highlight && <span className={styles.cellBadge}>★ 注目</span>}
                        <p className={styles.cellText}>{cell.summary}</p>
                        {cell.sites.length > 0 && (
                          <div className={styles.cellSites}>
                            {cell.sites.map((s) => (
                              <SiteChip key={s.id} site={s} />
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
