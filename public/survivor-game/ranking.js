// =========================================================================
// ranking.js : 1プレイ獲得貝殻ランキング（縄文風二つ名選択式 ＋ API対策対応）
// =========================================================================
window.JomonRanking = (() => {
  const LOCAL_RANK_KEY = 'jomon_survivor_local_ranking_v1';
  const PRESET_KEY = 'jomon_survivor_player_preset_v1';
  const CLIENT_ID_KEY = 'jomon_survivor_client_id_v1';

  const PREFIXES = [
    '黒曜石の', '翡翠の', '火焔の', '貝塚の', '縄文の', '深森の',
    '朝霧の', '星詠みの', '荒海の', '大地の', '白雪の', '紅蓮の',
    '三内丸山の', '加曽利の', '大湯の', '尖石の', '亀ヶ岡の', '八ヶ岳の',
    '津軽の', '阿蘇の', '桜島の', '北国の', '南風の', '古の'
  ];

  const SUFFIXES = [
    '狩人', '採集民', '長老', '族長', '土偶使い', '土器職人',
    '丸木舟乗り', '旅人', '守り人', '語り部', '開拓者', '弓使い',
    '槍使い', '見張り番', '焚き火守', '貝殻集め', '森の民', '海の民',
    '山の民', '生存者'
  ];

  function getClientId() {
    try {
      let id = localStorage.getItem(CLIENT_ID_KEY);
      if (!id) {
        id = 'jp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(CLIENT_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return 'jp_anon_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function getRandomPreset() {
    const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
    const suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
    return { prefix, suffix };
  }

  function getSavedPreset() {
    try {
      const raw = JSON.parse(localStorage.getItem(PRESET_KEY) || 'null');
      if (raw && PREFIXES.includes(raw.prefix) && SUFFIXES.includes(raw.suffix)) {
        return raw;
      }
    } catch (_) {}
    const init = getRandomPreset();
    setSavedPreset(init.prefix, init.suffix);
    return init;
  }

  function setSavedPreset(prefix, suffix) {
    if (!PREFIXES.includes(prefix) || !SUFFIXES.includes(suffix)) return;
    try {
      localStorage.setItem(PRESET_KEY, JSON.stringify({ prefix, suffix }));
    } catch (_) {}
  }

  function getSavedPlayerName() {
    const p = getSavedPreset();
    return p.prefix + p.suffix;
  }

  function isValidPresetName(name) {
    for (const pre of PREFIXES) {
      if (name.startsWith(pre) && SUFFIXES.includes(name.slice(pre.length))) {
        return true;
      }
    }
    return false;
  }

  function loadLocalEntries() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_RANK_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalEntry(entry) {
    const list = loadLocalEntries();
    list.push(entry);
    list.sort((a, b) => (b.shells - a.shells) || (b.sec - a.sec));
    const trimmed = list.slice(0, 60);
    try { localStorage.setItem(LOCAL_RANK_KEY, JSON.stringify(trimmed)); } catch (_) {}
    return trimmed;
  }

  async function fetchRanking(diff = 'all') {
    const diffParam = String(diff || 'all');
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(`/api/ranking?diff=${encodeURIComponent(diffParam)}`, {
        method: 'GET',
        signal: ctrl.signal
      });
      clearTimeout(t);
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.entries)) {
          return { mode: 'online', entries: data.entries };
        }
      }
    } catch (_) {
      // オフライン時はローカル自己ベストにフォールバック
    }

    const allLocal = loadLocalEntries();
    const filtered = diffParam === 'all'
      ? allLocal
      : allLocal.filter(e => String(e.diff) === diffParam);
    filtered.sort((a, b) => (b.shells - a.shells) || (b.sec - a.sec));
    return { mode: 'local', entries: filtered.slice(0, 30) };
  }

  async function submitRanking({ prefix, suffix, name, shells, diff, char, sec, ending }) {
    const finalName = (prefix && suffix) ? (String(prefix) + String(suffix)) : String(name || '').trim();
    if (!isValidPresetName(finalName)) {
      return { ok: false, error: '通り名と称号の組み合わせを選んでください' };
    }
    const cleanShells = Math.max(0, Math.floor(Number(shells) || 0));
    if (cleanShells <= 0) return { ok: false, error: '貝殻を1枚以上獲得した記録のみ登録できます' };
    const cleanSec = Math.max(0, Math.min(1200, Math.floor(Number(sec) || 0)));
    if (cleanSec < 10) return { ok: false, error: '10秒以上生存した記録から登録できます' };

    if (prefix && suffix) setSavedPreset(prefix, suffix);

    const entry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      clientId: getClientId(),
      name: finalName,
      shells: cleanShells,
      diff: Number(diff) || 0,
      char: char === 'girl' ? 'girl' : 'boy',
      sec: cleanSec,
      ending: String(ending || '').slice(0, 24),
      at: Date.now()
    };

    saveLocalEntry(entry);

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch('/api/ranking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
        signal: ctrl.signal
      });
      clearTimeout(t);
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.ok) {
        return { ok: true, mode: 'online', keptBest: Boolean(data.keptBest), entry: data.entry || entry };
      }
      if (data && data.error) {
        return { ok: false, error: data.error };
      }
    } catch (_) {
      // 通信失敗時はローカル保存済みとしてフォールバック
    }

    return { ok: true, mode: 'local', entry };
  }

  return {
    PREFIXES,
    SUFFIXES,
    getRandomPreset,
    getSavedPreset,
    setSavedPreset,
    getSavedPlayerName,
    fetchRanking,
    submitRanking
  };
})();
