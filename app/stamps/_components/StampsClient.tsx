'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  exportStampCode,
  exportStampRestoreUrl,
  getJomonRank,
  importStampCode,
  loadStamps,
  setStampNickname,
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
  facilityType: string;
  isClosed: boolean;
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
type TypeFilterKey = 'all' | 'facility' | 'marker';

function isVisitableSpot(f: StampFacility): boolean {
  return f.facilityType !== 'archive' && !f.isClosed;
}

export default function StampsClient({ facilities }: { facilities: StampFacility[] }) {
  const [stamps, setStamps] = useState<StampState>({ visited: [], want: [], nickname: '', updatedAt: '' });
  const [tab, setTab] = useState<TabKey>('all');
  const [regionFilter, setRegionFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilterKey>('all');
  const [includeArchive, setIncludeArchive] = useState(false);
  const [query, setQuery] = useState('');
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [editingNick, setEditingNick] = useState(false);
  const [nickDraft, setNickDraft] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');
    let initial = loadStamps();

    if (codeParam && codeParam.trim().startsWith('JM1-')) {
      const restored = importStampCode(codeParam);
      if (restored) {
        initial = restored;
        setToastMsg(
          `✅ 復元URLからスタンプ記録を復元しました（行った：${restored.visited.length}件 ／ 行きたい：${restored.want.length}件${restored.nickname ? ` ／ ${restored.nickname}さん` : ''}）`
        );
        // リロード時に最新編集を上書きしないよう ?code= をURLから静かに消す
        params.delete('code');
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    }

    setStamps(initial);
    setNickDraft(initial.nickname || '');
    const tabParam = params.get('tab');
    if (tabParam === 'visited' || tabParam === 'want' || tabParam === 'all') {
      setTab(tabParam);
    } else if (initial.visited.length > 0) {
      setTab('visited');
    }
    const onChange = () => {
      const latest = loadStamps();
      setStamps(latest);
    };
    window.addEventListener(STAMPS_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(STAMPS_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const visitedSet = useMemo(() => new Set(stamps.visited), [stamps.visited]);
  const wantSet = useMemo(() => new Set(stamps.want), [stamps.want]);

  const visitableFacilities = useMemo(
    () => facilities.filter(isVisitableSpot),
    [facilities]
  );

  const totalCount = visitableFacilities.length;
  const visitedVisitableCount = useMemo(
    () => visitableFacilities.filter((f) => visitedSet.has(f.id)).length,
    [visitableFacilities, visitedSet]
  );
  const visitedCount = visitedVisitableCount;
  const percent = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;
  const rank = getJomonRank(visitedCount);

  const regionalStats = useMemo(() => {
    return REGION_ORDER.map(({ key, label }) => {
      const list = visitableFacilities.filter((f) => f.region === key);
      const done = list.filter((f) => visitedSet.has(f.id)).length;
      return { key, label, total: list.length, done };
    });
  }, [visitableFacilities, visitedSet]);

  const displayed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (tab === 'visited' && !visitedSet.has(f.id)) return false;
      if (tab === 'want' && !wantSet.has(f.id)) return false;

      // 「全スポットからチェック」タブでは、デフォルトで見学可能のみ表示（案B：アーカイブはトグルで切替）
      if (tab === 'all') {
        if (f.isClosed) return false;
        if (!includeArchive && f.facilityType === 'archive') return false;
      }

      // 種別フィルタ（案C）
      if (typeFilter === 'facility') {
        if (!['museum', 'maibun', 'both', 'park'].includes(f.facilityType)) return false;
      } else if (typeFilter === 'marker') {
        if (f.facilityType !== 'marker') return false;
      }

      if (regionFilter && f.region !== regionFilter) return false;
      if (q) {
        const hay = `${f.name} ${f.prefecture}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [facilities, tab, visitedSet, wantSet, includeArchive, typeFilter, regionFilter, query]);

  const shareUrl = useMemo(() => {
    const doneRegions = regionalStats
      .filter((r) => r.total > 0 && r.done === r.total)
      .map((r) => r.label);
    const regionLine = doneRegions.length > 0 ? `\n👑 制覇エリア：${doneRegions.join('・')}` : '';
    const headerTitle = stamps.nickname
      ? `📒 ${stamps.nickname}の縄文スタンプ帳（Jomon Portal）`
      : '📒 Jomon Portal 縄文スタンプ帳';
    const text = `${headerTitle}\n全国 ${visitedCount} / ${totalCount} 遺跡を訪問！（${percent}%）\n称号：${rank.badge} ${rank.title}${regionLine}\n\n#JomonPortal #縄文遺跡 #縄文スタンプ帳`;
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent('https://www.jomon-portal.jp/stamps')}`;
  }, [stamps.nickname, visitedCount, totalCount, percent, rank, regionalStats]);

  const handleSaveNickname = () => {
    const saved = setStampNickname(nickDraft);
    setStamps(saved);
    setNickDraft(saved.nickname || '');
    setEditingNick(false);
    setToastMsg(
      saved.nickname
        ? `縄文ネーム「${saved.nickname}」をブラウザに保存しました（サーバーには送信されません）`
        : '縄文ネームをクリアしました'
    );
  };

  const handleCopyRestoreUrl = async () => {
    const url = exportStampRestoreUrl(stamps);
    try {
      await navigator.clipboard.writeText(url);
      setStatusMsg('🔗 復元用ブックマークURLをコピーしました！メモ帳やブックマークに保存すると、いつでもこのURLを開くだけで復元できます。');
    } catch {
      setImportText(url);
      setStatusMsg('下の欄に復元用URLを表示しました。コピーして保存してください。');
    }
  };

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
      {toastMsg && (
        <div className={styles.restoreToast} role="status">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg('')}
            className={styles.toastClose}
            aria-label="閉じる"
          >
            ✕
          </button>
        </div>
      )}

      <section className={styles.dashboard}>
        <div className={styles.dashTop}>
          <div>
            <div className={styles.rankBadge}>
              {rank.badge} 現在の称号：{rank.title}
            </div>
            <div className={styles.titleRow}>
              <h1 className={styles.h1}>
                📒 {stamps.nickname ? `${stamps.nickname}さんの縄文スタンプ帳` : '私の縄文スタンプ帳'}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNickDraft(stamps.nickname || '');
                  setEditingNick((v) => !v);
                }}
                className={styles.nickEditBtn}
              >
                ✏️ {stamps.nickname ? '名前を変更' : '縄文ネームを設定'}
              </button>
            </div>
            {editingNick && (
              <div className={styles.nickForm}>
                <input
                  type="text"
                  maxLength={20}
                  value={nickDraft}
                  onChange={(e) => setNickDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveNickname();
                  }}
                  placeholder="ニックネーム（20文字以内・任意）"
                  className={styles.nickInput}
                />
                <button type="button" onClick={handleSaveNickname} className={styles.codeBtn}>
                  保存
                </button>
                <span className={styles.nickHint}>※ブラウザ内のみ保存（サーバー送信なし）</span>
              </div>
            )}
            <p className={styles.dashStats}>
              見学可能スポット <strong>{visitedCount}</strong> / {totalCount} カ所を訪問（<strong>{percent}%</strong>） ／ ⭐ 行きたい {stamps.want.length}件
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

        <div className={styles.topBackupBar}>
          <div className={styles.topBackupBtns}>
            <button type="button" onClick={handleCopyRestoreUrl} className={styles.codeBtnPrimary}>
              🔗 復元用ブックマークURLをコピー
            </button>
            <button type="button" onClick={handleCopyCode} className={styles.codeBtn}>
              📋 引継ぎコード
            </button>
            <button
              type="button"
              onClick={() => setShowRestoreBox((v) => !v)}
              className={styles.codeBtn}
              aria-expanded={showRestoreBox}
            >
              📥 {showRestoreBox ? '復元欄を閉じる' : 'URL・コードから復元'}
            </button>
          </div>
          <p className={styles.topBackupHint}>
            記録はブラウザ内のみ保存（登録不要）。復元用URLをブックマーク・メモしておくと、消えてもURLを開くだけで一発復元できます。
          </p>
          {showRestoreBox && (
            <div className={styles.codeRow} style={{ marginTop: 8 }}>
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="復元用URL または JM1- コードを貼り付け..."
                className={styles.codeInput}
              />
              <button type="button" onClick={handleImportCode} className={styles.codeBtnPrimary}>
                復元する
              </button>
            </div>
          )}
          {statusMsg && <div className={styles.topBackupStatus}>{statusMsg}</div>}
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
          📋 見学可能{totalCount}カ所からチェック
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
        <select
          aria-label="種別で絞り込む"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TypeFilterKey)}
          className={styles.select}
        >
          <option value="all">🏺 種別：すべて</option>
          <option value="facility">🏛 博物館・埋文・公園のみ</option>
          <option value="marker">📍 史跡現地・案内板のみ</option>
        </select>
        <input
          type="text"
          placeholder="🔍 遺跡名・都道府県で絞り込み..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={styles.searchInput}
        />
        {tab === 'all' && (
          <label className={styles.archiveToggle}>
            <input
              type="checkbox"
              checked={includeArchive}
              onChange={(e) => setIncludeArchive(e.target.checked)}
            />
            <span>📚 アーカイブ（現地見学不可）も含める</span>
          </label>
        )}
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
                    {f.facilityType === 'archive' && (
                      <span className={styles.archiveBadge}>📚 アーカイブ</span>
                    )}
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
    </>
  );
}
