'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  exportStampCode,
  getJomonRank,
  importStampCode,
  loadStamps,
  STAMPS_EVENT,
  toggleVisited,
  toggleWant,
  type StampState,
} from '@/app/lib/stamps';
import styles from '../page.module.css';

export interface StampFacility {
  id: string;
  name: string;
  prefecture: string;
  region: string;
  thumbnail?: string;
}

const REGION_ORDER: Array<{ key: string; label: string }> = [
  { key: 'Hokkaido', label: '北海道' },
  { key: 'Tohoku', label: '東北' },
  { key: 'Kanto', label: '関東' },
  { key: 'Chubu', label: '中部' },
  { key: 'Kinki', label: '近畿' },
  { key: 'ChugokuShikoku', label: '中国・四国' },
  { key: 'KyushuOkinawa', label: '九州・沖縄' },
];

type TabKey = 'visited' | 'want' | 'all';

export default function StampsClient({ facilities }: { facilities: StampFacility[] }) {
  const [stamps, setStamps] = useState<StampState>({ visited: [], want: [], updatedAt: '' });
  const [tab, setTab] = useState<TabKey>('all');
  const [regionFilter, setRegionFilter] = useState('');
  const [query, setQuery] = useState('');
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const initial = loadStamps();
    setStamps(initial);
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'visited' || tabParam === 'want' || tabParam === 'all') {
      setTab(tabParam);
    } else if (initial.visited.length > 0) {
      setTab('visited');
    }
    const onChange = () => setStamps(loadStamps());
    window.addEventListener(STAMPS_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(STAMPS_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const visitedSet = useMemo(() => new Set(stamps.visited), [stamps.visited]);
  const wantSet = useMemo(() => new Set(stamps.want), [stamps.want]);

  const totalCount = facilities.length;
  const visitedCount = stamps.visited.length;
  const percent = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;
  const rank = getJomonRank(visitedCount);

  const regionalStats = useMemo(() => {
    return REGION_ORDER.map(({ key, label }) => {
      const list = facilities.filter((f) => f.region === key);
      const done = list.filter((f) => visitedSet.has(f.id)).length;
      return { key, label, total: list.length, done };
    });
  }, [facilities, visitedSet]);

  const displayed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (tab === 'visited' && !visitedSet.has(f.id)) return false;
      if (tab === 'want' && !wantSet.has(f.id)) return false;
      if (regionFilter && f.region !== regionFilter) return false;
      if (q) {
        const hay = `${f.name} ${f.prefecture}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [facilities, tab, visitedSet, wantSet, regionFilter, query]);

  const shareUrl = useMemo(() => {
    const doneRegions = regionalStats
      .filter((r) => r.total > 0 && r.done === r.total)
      .map((r) => r.label);
    const regionLine = doneRegions.length > 0 ? `\n👑 制覇エリア：${doneRegions.join('・')}` : '';
    const text = `📒 Jomon Portal 縄文スタンプ帳\n全国 ${visitedCount} / ${totalCount} 遺跡を訪問！（${percent}%）\n称号：${rank.badge} ${rank.title}${regionLine}\n\n#JomonPortal #縄文遺跡 #縄文スタンプ帳`;
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent('https://www.jomon-portal.jp/stamps')}`;
  }, [visitedCount, totalCount, percent, rank, regionalStats]);

  const handleCopyCode = async () => {
    const code = exportStampCode(stamps);
    try {
      await navigator.clipboard.writeText(code);
      setStatusMsg('引継ぎコードをコピーしました！');
    } catch {
      setImportText(code);
      setStatusMsg('下の欄に引継ぎコードを表示しました。コピーして保存してください。');
    }
  };

  const handleImportCode = () => {
    const imported = importStampCode(importText);
    if (imported) {
      setStamps(imported);
      setImportText('');
      setStatusMsg(`復元しました（行った：${imported.visited.length}件 / 行きたい：${imported.want.length}件）`);
    } else {
      setStatusMsg('引継ぎコードの形式が正しくありません（JM1- で始まるコードを入力してください）。');
    }
  };

  return (
    <>
      <section className={styles.dashboard}>
        <div className={styles.dashTop}>
          <div>
            <div className={styles.rankBadge}>
              {rank.badge} 現在の称号：{rank.title}
            </div>
            <h1 className={styles.h1}>📒 私の縄文スタンプ帳</h1>
            <p className={styles.dashStats}>
              全国 <strong>{visitedCount}</strong> / {totalCount} 遺跡を訪問（<strong>{percent}%</strong>） ／ ⭐ 行きたい {stamps.want.length}件
            </p>
          </div>
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.shareBtn}
          >
            𝕏 制覇記録をシェアする
          </a>
        </div>

        <div className={styles.progressTrack} aria-label={`制覇率 ${percent}%`}>
          <div className={styles.progressFill} style={{ width: `${percent}%` }} />
        </div>

        <div className={styles.regionGrid}>
          {regionalStats.map((r) => {
            const complete = r.total > 0 && r.done === r.total;
            const pct = r.total > 0 ? Math.round((r.done / r.total) * 100) : 0;
            return (
              <div
                key={r.key}
                className={`${styles.regionBox} ${complete ? styles.regionBoxDone : ''}`}
              >
                <div className={styles.regionHead}>
                  <span>
                    {complete ? '👑 ' : ''}
                    {r.label}
                  </span>
                  <span>
                    {r.done}/{r.total}
                  </span>
                </div>
                <div className={styles.miniTrack}>
                  <div className={styles.miniFill} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className={styles.tabBar} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'visited'}
          className={`${styles.tabBtn} ${tab === 'visited' ? styles.tabBtnActive : ''}`}
          onClick={() => setTab('visited')}
        >
          ✅ 行った遺跡（{stamps.visited.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'want'}
          className={`${styles.tabBtn} ${tab === 'want' ? styles.tabBtnActive : ''}`}
          onClick={() => setTab('want')}
        >
          ⭐ 行きたい遺跡（{stamps.want.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'all'}
          className={`${styles.tabBtn} ${tab === 'all' ? styles.tabBtnActive : ''}`}
          onClick={() => setTab('all')}
        >
          📋 全{totalCount}遺跡からチェック
        </button>
      </div>

      <div className={styles.filterRow}>
        <select
          aria-label="エリアで絞り込む"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className={styles.select}
        >
          <option value="">🗾 全国エリア</option>
          {REGION_ORDER.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="🔍 遺跡名・都道府県で絞り込み..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {displayed.length === 0 ? (
        <div className={styles.emptyBox}>
          {tab === 'visited'
            ? `まだ「行った！」スタンプがありません。「📋 全${totalCount}遺跡からチェック」タブや各施設ページからスタンプを押してみましょう！`
            : tab === 'want'
              ? 'まだ「行きたい！」リストは空です。気になる遺跡の ☆ ボタンを押して旅の計画を作りましょう！'
              : '条件に一致する遺跡が見つかりませんでした。'}
        </div>
      ) : (
        <div className={styles.listGrid}>
          {displayed.map((f) => {
            const isV = visitedSet.has(f.id);
            const isW = wantSet.has(f.id);
            return (
              <div
                key={f.id}
                className={`${styles.itemCard} ${isV ? styles.itemCardVisited : ''}`}
              >
                <img
                  src={f.thumbnail || '/images/survivor-icons/landmark_village.png'}
                  alt={f.name}
                  className={styles.itemThumb}
                  loading="lazy"
                />
                <div className={styles.itemInfo}>
                  <div className={styles.itemPref}>
                    No.{f.id} ／ {f.prefecture}
                  </div>
                  <Link href={`/facility/${f.id}`} className={styles.itemNameLink}>
                    {f.name}
                  </Link>
                </div>
                <div className={styles.itemActions}>
                  <button
                    type="button"
                    title={isV ? '行った！を解除' : '行った！スタンプを押す'}
                    aria-pressed={isV}
                    className={`${styles.stampBtn} ${isV ? styles.stampBtnVisited : ''}`}
                    onClick={() => setStamps(toggleVisited(f.id))}
                  >
                    ✓
                  </button>
                  <button
                    type="button"
                    title={isW ? '行きたいリストから外す' : '行きたいリストに追加'}
                    aria-pressed={isW}
                    className={`${styles.stampBtn} ${isW ? styles.stampBtnWant : ''}`}
                    onClick={() => setStamps(toggleWant(f.id))}
                  >
                    ★
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <details className={styles.backupDetails}>
        <summary>🔄 データ引継ぎ・バックアップ（登録不要・ブラウザ保存）</summary>
        <div className={styles.backupBody}>
          <p style={{ margin: 0 }}>
            スタンプ記録はお使いのブラウザに自動保存されます。別の端末へ移す場合やバックアップしたい場合は、引継ぎコードをご利用ください。
          </p>
          <div className={styles.codeRow}>
            <button type="button" onClick={handleCopyCode} className={styles.codeBtn}>
              📋 引継ぎコードをコピー
            </button>
          </div>
          <div className={styles.codeRow}>
            <input
              type="text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="JM1- で始まる引継ぎコードを貼り付け..."
              className={styles.codeInput}
            />
            <button type="button" onClick={handleImportCode} className={styles.codeBtn}>
              復元する
            </button>
          </div>
          {statusMsg && <strong style={{ color: '#b8401a' }}>{statusMsg}</strong>}
        </div>
      </details>
    </>
  );
}
