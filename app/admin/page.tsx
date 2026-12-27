"use client";

import { useState, useEffect } from "react";
import AnalyticsPanel from "./_components/AnalyticsPanel";
import XPostPanel from "./_components/XPostPanel";

interface Facility {
  id: string;
  name: string;
  prefecture: string;
  description?: string;
  url?: string;
  thumbnail?: string;
  region?: string;
  address?: string;
  tags?: string[];
  facilityType?: "museum" | "park" | "marker";
  hours?: string;
  closed?: string;
  lat?: number;
  lng?: number;
  copy?: string;
  access?: {
    train?: string;
    bus?: string;
    car?: string;
    rank?: string;
  };
  name_en?: string;
  description_en?: string;
  address_en?: string;
  [key: string]: any;
}

const SURVIVOR_ICONS: { label: string; path: string }[] = [
  { label: "合掌土偶", path: "/images/survivor-icons/unique_gassho_dogu.png" },
  { label: "中空土偶", path: "/images/survivor-icons/unique_chuku_dogu.png" },
  { label: "縄文の女神", path: "/images/survivor-icons/unique_jomon_megami.png" },
  { label: "縄文ビーナス", path: "/images/survivor-icons/unique_jomon_venus.png" },
  { label: "釈迦堂土偶", path: "/images/survivor-icons/unique_shakado_head.png" },
  { label: "井戸尻土器", path: "/images/survivor-icons/unique_idojiri_doki.png" },
  { label: "水煙文土器", path: "/images/survivor-icons/unique_suien_doki.png" },
  { label: "縄文丸木舟", path: "/images/survivor-icons/unique_marukibune.png" },
  { label: "真脇イルカ", path: "/images/survivor-icons/unique_mawaki_dolphin.png" },
  { label: "カリンバ漆櫛", path: "/images/survivor-icons/unique_karinba_comb.png" },
  { label: "豆粒文土器", path: "/images/survivor-icons/unique_toryumon_doki.png" },
  { label: "大平山元土器", path: "/images/survivor-icons/unique_odai_yamamoto_doki.png" },
  { label: "大森勝山列石", path: "/images/survivor-icons/unique_omori_katsuyama.png" },
  { label: "田小屋野貝輪", path: "/images/survivor-icons/unique_tagoyano_shell_ring.png" },
  { label: "榛東耳飾り", path: "/images/survivor-icons/unique_mimikazari.png" },
  { label: "玦状耳飾り", path: "/images/survivor-icons/unique_ketsujo_earring.png" },
  { label: "橿原土偶", path: "/images/survivor-icons/unique_kashihara_dogu.png" },
  { label: "サヌカイト石器", path: "/images/survivor-icons/unique_sanukite.png" },
  { label: "押出彩漆土器", path: "/images/survivor-icons/unique_oshidashi_lacquer.png" },
  { label: "出産文土器", path: "/images/survivor-icons/unique_shussanmon_doki.png" },
  { label: "大洞式注口土器", path: "/images/survivor-icons/unique_obora_doki.png" },
  { label: "夏島式尖底土器", path: "/images/survivor-icons/unique_natsushima_doki.png" },
  { label: "三崎山青銅刀子", path: "/images/survivor-icons/unique_misakiyama_bronze.png" },
  { label: "不動堂大型住居", path: "/images/survivor-icons/unique_fudodo_longhouse.png" },
  { label: "神津島黒曜石", path: "/images/survivor-icons/unique_kozushima_obsidian.png" },
  { label: "伊波式土器", path: "/images/survivor-icons/unique_iha_doki.png" },
  { label: "静川環壕集落", path: "/images/survivor-icons/unique_shizukawa_moat.png" },
  { label: "伊川津有髯土偶", path: "/images/survivor-icons/unique_ikawazu_dogu.png" },
  { label: "越高海峡交易", path: "/images/survivor-icons/unique_koshidaka_sobata.png" },
  { label: "元屋敷ヒスイ大珠", path: "/images/survivor-icons/unique_motoyashiki_jade.png" },
  { label: "御所野土屋根住居", path: "/images/survivor-icons/unique_goshono_earth_roof.png" },
  { label: "垣ノ島足形付土版", path: "/images/survivor-icons/unique_kakinoshima_footprint.png" },
  { label: "大船巨大竪穴建物", path: "/images/survivor-icons/unique_ofune_pit_house.png" },
  { label: "伊勢堂岱板状土偶", path: "/images/survivor-icons/unique_isedotai_dogu.png" },
  { label: "小牧野環状列石", path: "/images/survivor-icons/unique_komakino_stone_circle.png" },
  { label: "北黄金水場祭祀", path: "/images/survivor-icons/unique_kitakogane_ritual.png" },
  { label: "大串ダイダラボウ", path: "/images/survivor-icons/unique_ogushi_daidarabo.png" },
  { label: "上黒岩女神線刻礫", path: "/images/survivor-icons/unique_kamikuroiwa_venus.png" },
  { label: "東名編みかご", path: "/images/survivor-icons/unique_higashimyo_basket.png" },
  { label: "二ツ森鹿角製の櫛", path: "/images/survivor-icons/unique_futatsumori_comb.png" },
  { label: "三内丸山", path: "/images/survivor-icons/landmark_sannai.png" },
  { label: "尖石", path: "/images/survivor-icons/landmark_togariishi.png" },
  { label: "加曽利貝塚", path: "/images/survivor-icons/landmark_kasori.png" },
  { label: "大湯環状列石", path: "/images/survivor-icons/landmark_oyu.png" },
  { label: "亀ヶ岡", path: "/images/survivor-icons/landmark_kamegaoka.png" },
  { label: "貝塚", path: "/images/survivor-icons/landmark_kaizuka.png" },
  { label: "集落跡", path: "/images/survivor-icons/landmark_village.png" },
  { label: "環状列石", path: "/images/survivor-icons/landmark_stone_circle.png" },
  { label: "周堤墓", path: "/images/survivor-icons/landmark_earth_ring.png" },
  { label: "環状木柱列", path: "/images/survivor-icons/landmark_wood_circle.png" },
  { label: "洞窟・岩陰", path: "/images/survivor-icons/landmark_rock_shelter.png" },
  { label: "黒曜石", path: "/images/survivor-icons/landmark_obsidian_mine.png" },
  { label: "ヒスイ工房", path: "/images/survivor-icons/landmark_jade_workshop.png" },
  { label: "火焔型土器", path: "/images/survivor-icons/landmark_kaen_doki.png" },
  { label: "水田跡", path: "/images/survivor-icons/landmark_rice_paddy.png" },
  { label: "祭祀遺跡", path: "/images/survivor-icons/landmark_shrine.png" },
  { label: "遮光器土偶", path: "/images/survivor-icons/dogu_shakoki.png" },
  { label: "ハート形土偶", path: "/images/survivor-icons/dogu_heart.png" },
  { label: "火焔土偶", path: "/images/survivor-icons/dogu_flame.png" },
  { label: "縄文土器（標準）", path: "/images/survivor-icons/standard_doki.png" },
  { label: "火焔土器（ゲーム用）", path: "/images/survivor-icons/doki.png" },
  { label: "竪穴住居", path: "/images/survivor-icons/hut.png" },
  { label: "富士山", path: "/images/survivor-icons/landmark_nat_fuji.png" },
  { label: "阿蘇山", path: "/images/survivor-icons/landmark_nat_aso.png" },
  { label: "桜島", path: "/images/survivor-icons/landmark_nat_sakurajima.png" },
  { label: "琵琶湖", path: "/images/survivor-icons/landmark_nat_biwako.png" },
  { label: "ヒスイ海岸", path: "/images/survivor-icons/landmark_nat_jade_coast.png" },
  { label: "山岳", path: "/images/survivor-icons/landmark_nat_mountain.png" },
  { label: "火山", path: "/images/survivor-icons/landmark_nat_volcano.png" },
  { label: "カルデラ", path: "/images/survivor-icons/landmark_nat_caldera.png" },
  { label: "湖", path: "/images/survivor-icons/landmark_nat_lake.png" },
  { label: "海峡", path: "/images/survivor-icons/landmark_nat_strait.png" },
];

export default function AdminPage() {
  // 認証
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<"analytics" | "xpost" | "facilities">("analytics");
  const [excludeTracking, setExcludeTracking] = useState(false);

  useEffect(() => {
    try {
      setExcludeTracking(window.localStorage.getItem("jomon_exclude_tracking") === "1");
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleExcludeTracking = () => {
    try {
      const next = !excludeTracking;
      if (next) {
        window.localStorage.setItem("jomon_exclude_tracking", "1");
      } else {
        window.localStorage.removeItem("jomon_exclude_tracking");
      }
      setExcludeTracking(next);
    } catch {
      // ignore storage errors
    }
  };

  // 施設管理
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [iconOptions, setIconOptions] = useState<{ label: string; path: string }[]>(SURVIVOR_ICONS);
  const [iconSearch, setIconSearch] = useState("");
  const [sortKey, setSortKey] = useState<"default" | "icon" | "id" | "name" | "prefecture">("default");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleColumnSort = (key: "default" | "icon" | "id" | "name" | "prefecture") => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const getSortArrow = (key: "default" | "icon" | "id" | "name" | "prefecture") => {
    if (sortKey !== key) return " ↕";
    return sortDir === "asc" ? " ▲" : " ▼";
  };

  const displayedFacilities = (() => {
    const list = facilities.map((f, idx) => ({ facility: f, originalIndex: idx }));
    if (sortKey === "default") {
      return sortDir === "asc" ? list : [...list].reverse();
    }
    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      let va = "";
      let vb = "";
      if (sortKey === "icon") {
        va = a.facility.thumbnail || "";
        vb = b.facility.thumbnail || "";
      } else if (sortKey === "id") {
        va = a.facility.id || "";
        vb = b.facility.id || "";
      } else if (sortKey === "name") {
        va = a.facility.name || "";
        vb = b.facility.name || "";
      } else if (sortKey === "prefecture") {
        va = a.facility.prefecture || "";
        vb = b.facility.prefecture || "";
      }
      const cmp = va.localeCompare(vb, "ja", { numeric: true });
      if (cmp !== 0) return cmp * dir;
      return (a.originalIndex - b.originalIndex) * dir;
    });
  })();

  // 保存状態（文字列のみ：これでError #130を回避）
  const [saveStatus, setSaveStatus] = useState<"" | "saving" | "saved" | "error">("");
  const [saveMessage, setSaveMessage] = useState("");

  // 自動発掘
  const [discoveryKeyword, setDiscoveryKeyword] = useState("");
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState("");

  // ディープリマスター
  const [remasteringFacility, setRemasteringFacility] = useState<Facility | null>(null);
  const [remasterImages, setRemasterImages] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [remasterLoading, setRemasterLoading] = useState(false);
  const [remasterError, setRemasterError] = useState("");
  const [remasterLocked, setRemasterLocked] = useState(false);
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0);

  // 編集機能
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editError, setEditError] = useState("");

  // ソート機能
  const [showSortModal, setShowSortModal] = useState(false);
  const [sortError, setSortError] = useState("");

  // ロック時間カウントダウン
  useEffect(() => {
    if (!remasterLocked) return;
    const interval = setInterval(() => {
      setLockTimeRemaining((prev) => {
        if (prev <= 1) {
          setRemasterLocked(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [remasterLocked]);

  // ログイン処理
  const handleLogin = () => {
    const correctPassword = "jomon2026";
    if (password === correctPassword) {
      setIsAuthenticated(true);
      setPassword("");
      setError("");
    } else {
      setError("パスワードが違います");
    }
  };

  // 施設一覧を読み込み（元の配列順＝001〜昇順を維持。編集保存時に順番が反転しないようにする）
  const loadFacilities = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/facilities", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid response");
      setFacilities(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // survivor-icons ディレクトリから全アイコン一覧を自動取得
  const loadIcons = async () => {
    try {
      const res = await fetch("/api/admin/icons", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (!Array.isArray(json.icons)) return;
      const labelByPath = new Map(SURVIVOR_ICONS.map((ic) => [ic.path, ic.label]));
      const merged: { label: string; path: string }[] = [];
      const seen = new Set<string>();
      for (const preset of SURVIVOR_ICONS) {
        seen.add(preset.path);
        merged.push(preset);
      }
      for (const item of json.icons as Array<{ file: string; path: string }>) {
        if (seen.has(item.path)) continue;
        seen.add(item.path);
        const autoLabel =
          labelByPath.get(item.path) ||
          item.file
            .replace(/\.(png|jpg|jpeg|webp)$/i, "")
            .replace(/^(unique_|generic_|landmark_)/, "")
            .replace(/_/g, " ");
        merged.push({ label: autoLabel, path: item.path });
      }
      setIconOptions(merged);
    } catch {
      // fallback to SURVIVOR_ICONS
    }
  };

  // 初回ログイン時に施設・アイコンを読み込み
  useEffect(() => {
    if (isAuthenticated) {
      loadFacilities();
      loadIcons();
    }
  }, [isAuthenticated]);

  // 自動発掘（キーワードから新しい施設を探す）
  const handleDiscover = async () => {
    if (!discoveryKeyword.trim()) {
      setDiscoveryError("キーワードを入力してください");
      return;
    }

    setDiscovering(true);
    setDiscoveryError("");
    try {
      const response = await fetch("/api/auto-excavate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: discoveryKeyword }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      // 成功後、施設一覧をリロード
      await loadFacilities();
      setDiscoveryKeyword("");
      setError("✓ 新しい遺跡を発掘・保存しました！");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to discover";
      setDiscoveryError(msg);
    } finally {
      setDiscovering(false);
    }
  };

  // ディープリマスター：3案の画像を生成（429対策付き）
  const handleGenerateRemaster = async (facility: Facility) => {
    if (remasterLocked) {
      setRemasterError(`制限中です。あと${lockTimeRemaining}秒お待ちください。`);
      return;
    }

    setRemasteringFacility(facility);
    setRemasterLoading(true);
    setRemasterError("");
    setRemasterImages([]);
    setSelectedImageIndex(null);

    try {
      const response = await fetch("/api/deep-remaster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId: facility.id,
          url: facility.url || "",
          description: facility.description || "",
          name: facility.name,
          prefecture: facility.prefecture,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // APIからプロンプトを取得
      const prompts = await response.json();

      // 3つの画像を順番に生成（429対策付き）
      const images: string[] = [];
      const conceptKeys = ["concept_a", "concept_b", "concept_c"];

      for (const key of conceptKeys) {
        let retryCount = 0;
        const maxRetries = 3;
        let success = false;

        while (retryCount < maxRetries && !success) {
          try {
            const prompt = prompts[key];
            const imgResponse = await fetch("/api/generate-image-imagen", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt }),
            });

            if (imgResponse.status === 429) {
              // 429: Too Many Requests
              if (retryCount < maxRetries - 1) {
                // 指数バックオフで待機
                const waitTime = Math.pow(2, retryCount) * 2000;
                await new Promise((r) => setTimeout(r, waitTime));
                retryCount++;
              } else {
                throw new Error(
                  "API制限中です。1分ほど待機してからお試しください。"
                );
              }
            } else if (imgResponse.ok) {
              const imgData = await imgResponse.json();
              images.push(imgData.dataUrl || "");
              success = true;
            } else {
              throw new Error(`HTTP ${imgResponse.status}`);
            }
          } catch (err) {
            if (retryCount === maxRetries - 1) {
              throw err;
            }
            retryCount++;
          }
        }

        if (!success) {
          images.push("");
        }
      }

      setRemasterImages(images);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate";
      setRemasterError(msg);

      // 429エラーの場合はロック
      if (msg.includes("API制限中") || msg.includes("制限")) {
        setRemasterLocked(true);
        setLockTimeRemaining(60);
      }
    } finally {
      setRemasterLoading(false);
    }
  };

  // 選択した画像をサーバーに保存（concept フィールドを追加）
  const handleSaveRemaster = async () => {
    if (!remasteringFacility || selectedImageIndex === null || !remasterImages[selectedImageIndex]) {
      setRemasterError("画像を選択してください");
      return;
    }

    setSaveStatus("saving");
    setSaveMessage("");
    setRemasterError("");

    try {
      // conceptラベルを"A", "B", "C"から選択
      const conceptLabels = ["A", "B", "C"];
      const concept = conceptLabels[selectedImageIndex];

      const response = await fetch("/api/save-remaster-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId: remasteringFacility.id,
          imageUrl: remasterImages[selectedImageIndex],
          concept: concept,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      // 成功時：施設一覧をリロード
      await loadFacilities();

      setSaveStatus("saved");
      setSaveMessage("✓ ディープリマスター画像を保存しました！");
      setTimeout(() => {
        setRemasteringFacility(null);
        setRemasterImages([]);
        setSelectedImageIndex(null);
        setSaveStatus("");
        setSaveMessage("");
      }, 2000);
    } catch (err) {
      setSaveStatus("error");
      const msg = err instanceof Error ? err.message : "Failed to save";
      setSaveMessage(msg);
    }
  };

  // 施設情報を編集用モーダルで開く
  const handleEditClick = (facility: Facility) => {
    setEditingFacility({ ...facility });
    setShowEditModal(true);
    setEditError("");
  };

  // 編集内容をサーバーに保存
  const handleSaveEdit = async () => {
    if (!editingFacility || !editingFacility.name.trim()) {
      setEditError("施設名は必須です");
      return;
    }

    setSaveStatus("saving");
    setSaveMessage("");

    try {
      const updatedFacilities = facilities.map((f) =>
        f.id === editingFacility.id ? editingFacility : f
      );
      const response = await fetch("/api/save-facilities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facilities: updatedFacilities }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || `HTTP ${response.status}`);
      }

      setFacilities(updatedFacilities);
      setSaveStatus("saved");
      setSaveMessage("✓ 施設情報を更新しました！");
      setShowEditModal(false);
      setEditingFacility(null);
      setTimeout(() => {
        setSaveStatus("");
        setSaveMessage("");
      }, 2500);
    } catch (err) {
      setSaveStatus("error");
      const msg = err instanceof Error ? err.message : "Failed to save";
      setSaveMessage(msg);
    }
  };

  // 施設を削除
  const handleDeleteFacility = async (facility: Facility) => {
    const confirmed = window.confirm(
      `「${facility.name}」（ID: ${facility.id}）を削除しますか？\n※この操作は取り消せません。`
    );
    if (!confirmed) return;

    setSaveStatus("saving");
    setSaveMessage("");

    try {
      const updatedFacilities = facilities.filter((f) => f.id !== facility.id);
      const response = await fetch("/api/save-facilities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facilities: updatedFacilities }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || `HTTP ${response.status}`);
      }

      setFacilities(updatedFacilities);
      setSaveStatus("saved");
      setSaveMessage(`✓ 「${facility.name}」を削除しました（残り ${updatedFacilities.length} 件）`);
      setTimeout(() => {
        setSaveStatus("");
        setSaveMessage("");
      }, 3000);
    } catch (err) {
      setSaveStatus("error");
      const msg = err instanceof Error ? err.message : "Failed to delete";
      setSaveMessage(msg);
    }
  };

  // 施設の順序を変更（上へ）
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newFacilities = [...facilities];
    [newFacilities[index], newFacilities[index - 1]] = [newFacilities[index - 1], newFacilities[index]];
    setFacilities(newFacilities);
  };

  // 施設の順序を変更（下へ）
  const handleMoveDown = (index: number) => {
    if (index === facilities.length - 1) return;
    const newFacilities = [...facilities];
    [newFacilities[index], newFacilities[index + 1]] = [newFacilities[index + 1], newFacilities[index]];
    setFacilities(newFacilities);
  };

  // ソート順序をサーバーに保存
  const handleSaveOrder = async () => {
    setSaveStatus("saving");
    setSaveMessage("");
    setSortError("");

    try {
      const response = await fetch("/api/save-facilities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facilities }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setSaveStatus("saved");
      setSaveMessage("✓ 施設の順序を保存しました！");
      setShowSortModal(false);
      setTimeout(() => {
        setSaveStatus("");
        setSaveMessage("");
      }, 2000);
    } catch (err) {
      setSaveStatus("error");
      const msg = err instanceof Error ? err.message : "Failed to save order";
      setSaveMessage(msg);
    }
  };

  // ===== ログイン画面
  if (!isAuthenticated) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        backgroundColor: "#f5f5f5"
      }}>
        <div style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px"
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "40px",
            borderRadius: "8px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
            width: "100%",
            maxWidth: "400px"
          }}>
            <h1 style={{ textAlign: "center", marginBottom: "15px", color: "#333" }}>Admin Login</h1>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "block",
                textAlign: "center",
                marginBottom: "20px",
                fontSize: "13px",
                color: "#0066cc",
                textDecoration: "none",
                borderBottom: "1px solid #0066cc"
              }}
            >
              🌐 ポータルサイトを開く
            </a>

            {error && (
              <div style={{
                backgroundColor: "#fee",
                color: "#c00",
                padding: "10px",
                borderRadius: "4px",
                marginBottom: "15px",
                fontSize: "14px"
              }}>
                {error}
              </div>
            )}

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              placeholder="Enter password"
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "15px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "16px",
                boxSizing: "border-box"
              }}
              autoFocus
            />

            <button
              onClick={handleLogin}
              style={{
                width: "100%",
                padding: "12px",
                backgroundColor: "#0066cc",
                color: "white",
                border: "none",
                borderRadius: "4px",
                fontSize: "16px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Login
            </button>

            <div style={{ marginTop: "18px", paddingTop: "16px", borderTop: "1px dashed #e5e7eb" }}>
              <button
                type="button"
                onClick={handleToggleExcludeTracking}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  backgroundColor: excludeTracking ? "#15803d" : "#fffbeb",
                  color: excludeTracking ? "#fff" : "#92400e",
                  border: excludeTracking ? "1.5px solid #15803d" : "1.5px solid #d97706",
                  borderRadius: "8px",
                  fontSize: "13.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {excludeTracking ? "🚫 この端末を計測除外中（GA4/解析）" : "📊 この端末を計測除外する（GA4/解析）"}
              </button>
            </div>
          </div>
        </div>

        {/* フッター */}
        <footer style={{
          backgroundColor: "white",
          borderTop: "1px solid #ddd",
          padding: "20px",
          textAlign: "center",
          fontSize: "13px",
          color: "#666"
        }}>
          <nav style={{ marginBottom: "10px" }}>
            <a href="/about" style={{ color: "#0066cc", textDecoration: "none", marginRight: "15px" }}>
              このサイトについて
            </a>
            <span style={{ margin: "0 10px", color: "#ccc" }}>|</span>
            <a href="/events" style={{ color: "#0066cc", textDecoration: "none", marginRight: "15px" }}>
              イベント情報
            </a>
            <span style={{ margin: "0 10px", color: "#ccc" }}>|</span>
            <a href="/privacy-policy" style={{ color: "#0066cc", textDecoration: "none", marginRight: "15px" }}>
              プライバシーポリシー
            </a>
            <span style={{ margin: "0 10px", color: "#ccc" }}>|</span>
            <a
              href="https://forms.gle/tU9VMU4mLtGBstrf7"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#0066cc", textDecoration: "none" }}
            >
              お問い合わせ
            </a>
          </nav>
          <p style={{ margin: "10px 0 0 0" }}>
            &copy; 2026 JOMON PORTAL &nbsp;·&nbsp;
            <a href="/" style={{ color: "#0066cc", textDecoration: "none" }}>
              jomon-portal.jp
            </a>
          </p>
        </footer>
      </div>
    );
  }

  // ===== メイン管理画面
  return (
    <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
      {/* ヘッダー */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "30px",
        paddingBottom: "15px",
        borderBottom: "2px solid #ddd"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: 0, fontSize: "28px" }}>Admin Dashboard</h1>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "6px 14px",
              backgroundColor: "#b8401a",
              color: "white",
              textDecoration: "none",
              borderRadius: "999px",
              fontSize: "13px",
              fontWeight: 700,
              boxShadow: "0 2px 6px rgba(184, 64, 26, 0.25)",
            }}
          >
            🏛 ポータルを開く ↗
          </a>
          <button
            type="button"
            onClick={handleToggleExcludeTracking}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "6px 14px",
              backgroundColor: excludeTracking ? "#15803d" : "#fff",
              color: excludeTracking ? "#fff" : "#92400e",
              border: excludeTracking ? "1.5px solid #15803d" : "1.5px solid #d97706",
              borderRadius: "999px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
            title="このブラウザ（スマホ・PC）のGA4および独自アクセス解析の計測を除外します"
          >
            {excludeTracking ? "🚫 この端末を計測除外中（GA4/解析）" : "📊 この端末を計測除外する"}
          </button>
        </div>
        <button
          onClick={() => setIsAuthenticated(false)}
          style={{
            padding: "8px 16px",
            backgroundColor: "#999",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "14px"
          }}
        >
          Logout
        </button>
      </div>

      {/* エラーメッセージ */}
      {error && (
        <div style={{
          backgroundColor: "#fee",
          color: "#c00",
          padding: "12px",
          borderRadius: "4px",
          marginBottom: "20px",
          fontSize: "14px"
        }}>
          {error}
        </div>
      )}

      {/* 保存メッセージ */}
      {saveMessage && (
        <div style={{
          backgroundColor: saveStatus === "error" ? "#fee" : "#efe",
          color: saveStatus === "error" ? "#c00" : "#060",
          padding: "12px",
          borderRadius: "4px",
          marginBottom: "20px",
          fontSize: "14px"
        }}>
          {saveStatus === "saving" ? "💾 保存中..." : saveMessage}
        </div>
      )}

      {/* タブ切り替え */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "24px", borderBottom: "1px solid #e5e7eb", paddingBottom: "12px", flexWrap: "wrap" }}>
        <button
          onClick={() => setActiveTab("analytics")}
          style={{
            padding: "10px 18px",
            backgroundColor: activeTab === "analytics" ? "#b8401a" : "#f3f4f6",
            color: activeTab === "analytics" ? "#fff" : "#374151",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 700,
          }}
        >
          📊 アナリティクス & SEO
        </button>
        <button
          onClick={() => setActiveTab("xpost")}
          style={{
            padding: "10px 18px",
            backgroundColor: activeTab === "xpost" ? "#111827" : "#f3f4f6",
            color: activeTab === "xpost" ? "#fff" : "#374151",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 700,
          }}
        >
          𝕏 1クリック投稿
        </button>
        <button
          onClick={() => setActiveTab("facilities")}
          style={{
            padding: "10px 18px",
            backgroundColor: activeTab === "facilities" ? "#b8401a" : "#f3f4f6",
            color: activeTab === "facilities" ? "#fff" : "#374151",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 700,
          }}
        >
          🏛️ 施設管理 ({facilities.length})
        </button>
      </div>

      {/* ========== アナリティクスセクション ========== */}
      {activeTab === "analytics" && <AnalyticsPanel />}

      {/* ========== X投稿アシスタントセクション ========== */}
      {activeTab === "xpost" && <XPostPanel facilities={facilities} />}

      {/* ========== 施設一覧セクション ========== */}
      {activeTab === "facilities" && (
      <section>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px"
        }}>
          <h2 style={{ margin: 0, fontSize: "20px" }}>Facilities ({facilities.length})</h2>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={loadFacilities}
              disabled={loading}
              style={{
                padding: "8px 12px",
                backgroundColor: loading ? "#ccc" : "#2196F3",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "13px",
                fontWeight: "bold"
              }}
            >
              🔄 更新
            </button>
            <button
              onClick={() => setShowSortModal(true)}
              style={{
                padding: "8px 12px",
                backgroundColor: "#FF9800",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "bold"
              }}
            >
              📋 ソート
            </button>
          </div>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : facilities.length === 0 ? (
          <p>No facilities</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px",
              backgroundColor: "white",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
              <thead>
                <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
                  <th
                    onClick={() => handleColumnSort("default")}
                    style={{ padding: "10px", textAlign: "left", width: "54px", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                    title="登録順で昇順/降順切替"
                  >
                    No.{getSortArrow("default")}
                  </th>
                  <th
                    onClick={() => handleColumnSort("icon")}
                    style={{ padding: "10px", textAlign: "center", width: "80px", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                    title="アイコン種別で昇順/降順切替"
                  >
                    アイコン{getSortArrow("icon")}
                  </th>
                  <th
                    onClick={() => handleColumnSort("id")}
                    style={{ padding: "10px", textAlign: "left", minWidth: "70px", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                    title="IDで昇順/降順切替"
                  >
                    ID{getSortArrow("id")}
                  </th>
                  <th
                    onClick={() => handleColumnSort("name")}
                    style={{ padding: "10px", textAlign: "left", minWidth: "150px", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                    title="名称で昇順/降順切替"
                  >
                    名称{getSortArrow("name")}
                  </th>
                  <th
                    onClick={() => handleColumnSort("prefecture")}
                    style={{ padding: "10px", textAlign: "left", minWidth: "110px", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                    title="都道府県で昇順/降順切替"
                  >
                    都道府県{getSortArrow("prefecture")}
                  </th>
                  <th style={{ padding: "10px", textAlign: "center", minWidth: "160px" }}>アクション</th>
                </tr>
              </thead>
              <tbody>
                {displayedFacilities.map(({ facility, originalIndex }, index) => (
                  <tr key={facility.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "10px", textAlign: "center", color: "#999" }}>{originalIndex + 1}</td>
                    <td style={{ padding: "6px", textAlign: "center" }}>
                      {facility.thumbnail ? (
                        <img
                          src={facility.thumbnail}
                          alt={facility.name}
                          style={{
                            width: "36px",
                            height: "36px",
                            objectFit: "contain",
                            background: "#f7f1e3",
                            borderRadius: "6px",
                            padding: "2px",
                            border: "1px solid #e5d8bf",
                            verticalAlign: "middle"
                          }}
                        />
                      ) : (
                        <span style={{ color: "#ccc", fontSize: "11px" }}>-</span>
                      )}
                    </td>
                    <td style={{ padding: "10px" }}><code style={{ fontSize: "12px" }}>{facility.id}</code></td>
                    <td style={{ padding: "10px" }}>{facility.name}</td>
                    <td style={{ padding: "10px" }}>{facility.prefecture}</td>
                    <td style={{ padding: "10px", textAlign: "center", display: "flex", gap: "5px", justifyContent: "center", flexWrap: "wrap" }}>
                      <button
                        onClick={() => handleEditClick(facility)}
                        style={{
                          padding: "5px 10px",
                          backgroundColor: "#0066cc",
                          color: "white",
                          border: "none",
                          borderRadius: "3px",
                          cursor: "pointer",
                          fontSize: "11px",
                          fontWeight: "bold"
                        }}
                      >
                        ✎ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFacility(facility)}
                        style={{
                          padding: "5px 10px",
                          backgroundColor: "#dc2626",
                          color: "white",
                          border: "none",
                          borderRadius: "3px",
                          cursor: "pointer",
                          fontSize: "11px",
                          fontWeight: "bold"
                        }}
                      >
                        🗑️ 削除
                      </button>
                      {sortKey === "default" && sortDir === "asc" && index > 0 && (
                        <button
                          onClick={() => handleMoveUp(originalIndex)}
                          style={{
                            padding: "5px 8px",
                            backgroundColor: "#666",
                            color: "white",
                            border: "none",
                            borderRadius: "3px",
                            cursor: "pointer",
                            fontSize: "11px"
                          }}
                        >
                          ↑
                        </button>
                      )}
                      {sortKey === "default" && sortDir === "asc" && index < facilities.length - 1 && (
                        <button
                          onClick={() => handleMoveDown(originalIndex)}
                          style={{
                            padding: "5px 8px",
                            backgroundColor: "#666",
                            color: "white",
                            border: "none",
                            borderRadius: "3px",
                            cursor: "pointer",
                            fontSize: "11px"
                          }}
                        >
                          ↓
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {facilities.length > 0 && (
              <div style={{ marginTop: "15px", textAlign: "right" }}>
                <button
                  onClick={handleSaveOrder}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#4CAF50",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: "bold"
                  }}
                >
                  💾 順序を保存
                </button>
              </div>
            )}
          </div>
        )}
      </section>
      )}

      {/* ========== 編集モーダル ========== */}
      {showEditModal && editingFacility && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px",
          boxSizing: "border-box",
          overflowY: "auto"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "30px",
            maxWidth: "800px",
            width: "100%",
            boxShadow: "0 10px 40px rgba(0,0,0,0.3)"
          }}>
            <h2 style={{ margin: "0 0 20px 0", fontSize: "22px", color: "#333" }}>
              施設を編集: {editingFacility.id}
            </h2>

            {editError && (
              <div style={{
                backgroundColor: "#fee",
                color: "#c00",
                padding: "10px",
                borderRadius: "4px",
                marginBottom: "15px",
                fontSize: "13px"
              }}>
                {editError}
              </div>
            )}

            <div style={{
              maxHeight: "70vh",
              overflowY: "auto",
              paddingRight: "10px"
            }}>
              {/* 基本情報 */}
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#333", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>基本情報</h3>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>施設名（日本語）</label>
                  <input
                    type="text"
                    value={editingFacility.name}
                    onChange={(e) => setEditingFacility({ ...editingFacility, name: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>施設名（英語）</label>
                  <input
                    type="text"
                    value={editingFacility.name_en || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, name_en: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>都道府県</label>
                    <input
                      type="text"
                      value={editingFacility.prefecture}
                      onChange={(e) => setEditingFacility({ ...editingFacility, prefecture: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>地域（Region）</label>
                    <input
                      type="text"
                      value={editingFacility.region || ""}
                      onChange={(e) => setEditingFacility({ ...editingFacility, region: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>住所（日本語）</label>
                  <input
                    type="text"
                    value={editingFacility.address || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, address: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>住所（英語）</label>
                  <input
                    type="text"
                    value={editingFacility.address_en || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, address_en: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>

              {/* 説明・コンテンツ */}
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#333", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>説明・コンテンツ</h3>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>説明（日本語）</label>
                  <textarea
                    value={editingFacility.description || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, description: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box",
                      minHeight: "80px"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>説明（英語）</label>
                  <textarea
                    value={editingFacility.description_en || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, description_en: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box",
                      minHeight: "80px"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>キャッチコピー（14文字以内推奨）</label>
                  <input
                    type="text"
                    value={editingFacility.copy || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, copy: e.target.value })}
                    maxLength={14}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                  <span style={{ fontSize: "12px", color: "#999" }}>
                    {(editingFacility.copy || "").length}/14
                  </span>
                </div>
              </div>

              {/* URL・画像 */}
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#333", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>URL・画像</h3>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>公式URL</label>
                  <input
                    type="url"
                    value={editingFacility.url || ""}
                    onChange={(e) => setEditingFacility({ ...editingFacility, url: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "13px" }}>
                    遺跡アイコン（クリックで差し替え）
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
                    <div style={{
                      width: "64px",
                      height: "64px",
                      flexShrink: 0,
                      borderRadius: "10px",
                      background: "radial-gradient(circle, #fcf8f0 0%, #eadec8 100%)",
                      border: "1px solid #d8c6a6",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "6px"
                    }}>
                      {editingFacility.thumbnail ? (
                        <img
                          src={editingFacility.thumbnail}
                          alt="プレビュー"
                          style={{ width: "100%", height: "100%", objectFit: "contain" }}
                        />
                      ) : (
                        <span style={{ fontSize: "11px", color: "#999" }}>未設定</span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={editingFacility.thumbnail || ""}
                      onChange={(e) => setEditingFacility({ ...editingFacility, thumbnail: e.target.value })}
                      placeholder="/images/survivor-icons/..."
                      style={{
                        flex: 1,
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>
                  <div style={{ marginBottom: "6px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="text"
                      value={iconSearch}
                      onChange={(e) => setIconSearch(e.target.value)}
                      placeholder={`アイコン絞り込み（全${iconOptions.length}件：例 dogu / kaizuka / obsidian）`}
                      style={{
                        flex: 1,
                        padding: "6px 8px",
                        border: "1px solid #e5d8bf",
                        borderRadius: "6px",
                        fontSize: "12px",
                        background: "#fff",
                      }}
                    />
                    {iconSearch && (
                      <button
                        type="button"
                        onClick={() => setIconSearch("")}
                        style={{ padding: "5px 8px", fontSize: "11px", border: "1px solid #ddd", borderRadius: "4px", background: "#fff", cursor: "pointer" }}
                      >
                        クリア
                      </button>
                    )}
                  </div>
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(76px, 1fr))",
                    gap: "6px",
                    maxHeight: "240px",
                    overflowY: "auto",
                    padding: "8px",
                    background: "#faf7f0",
                    border: "1px solid #e5d8bf",
                    borderRadius: "8px"
                  }}>
                    {iconOptions
                      .filter((icon) => {
                        const q = iconSearch.trim().toLowerCase();
                        if (!q) return true;
                        return icon.label.toLowerCase().includes(q) || icon.path.toLowerCase().includes(q);
                      })
                      .map((icon) => {
                      const isSelected = editingFacility.thumbnail === icon.path;
                      return (
                        <button
                          key={icon.path}
                          type="button"
                          onClick={() => setEditingFacility({ ...editingFacility, thumbnail: icon.path })}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "3px",
                            padding: "6px 4px",
                            borderRadius: "6px",
                            border: isSelected ? "2px solid #d96b27" : "1px solid #e0d6c3",
                            background: isSelected ? "#fff3e6" : "#fff",
                            cursor: "pointer",
                            fontSize: "10px",
                            color: "#333",
                            fontWeight: isSelected ? "bold" : "normal"
                          }}
                        >
                          <img
                            src={icon.path}
                            alt={icon.label}
                            loading="lazy"
                            style={{ width: "36px", height: "36px", objectFit: "contain" }}
                          />
                          <span style={{ lineHeight: 1.1, textAlign: "center", wordBreak: "break-word" }}>
                            {icon.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 施設種別・開館時間・休館日 */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginTop: "12px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>施設種別</label>
                    <select
                      value={editingFacility.facilityType || "marker"}
                      onChange={(e) =>
                        setEditingFacility({
                          ...editingFacility,
                          facilityType: e.target.value as "museum" | "park" | "marker",
                        })
                      }
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box",
                        background: "#fff",
                      }}
                    >
                      <option value="museum">博物館・資料館</option>
                      <option value="park">史跡公園・復元住居</option>
                      <option value="marker">史跡現地（案内板等）</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>開館時間</label>
                    <input
                      type="text"
                      value={editingFacility.hours || ""}
                      onChange={(e) => setEditingFacility({ ...editingFacility, hours: e.target.value })}
                      placeholder="例: 9:00-17:00"
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>休館日</label>
                    <input
                      type="text"
                      value={editingFacility.closed || ""}
                      onChange={(e) => setEditingFacility({ ...editingFacility, closed: e.target.value })}
                      placeholder="例: 月・年末年始"
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* アクセス情報 */}
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#333", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>アクセス情報</h3>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>公共交通アクセス</label>
                  <textarea
                    value={editingFacility.access?.train || ""}
                    onChange={(e) => setEditingFacility({
                      ...editingFacility,
                      access: { ...editingFacility.access, train: e.target.value }
                    })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box",
                      minHeight: "60px"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>バスアクセス</label>
                  <textarea
                    value={editingFacility.access?.bus || ""}
                    onChange={(e) => setEditingFacility({
                      ...editingFacility,
                      access: { ...editingFacility.access, bus: e.target.value }
                    })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box",
                      minHeight: "60px"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>車でのアクセス</label>
                  <textarea
                    value={editingFacility.access?.car || ""}
                    onChange={(e) => setEditingFacility({
                      ...editingFacility,
                      access: { ...editingFacility.access, car: e.target.value }
                    })}
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box",
                      minHeight: "60px"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>アクセスランク</label>
                  <input
                    type="text"
                    value={editingFacility.access?.rank || ""}
                    onChange={(e) => setEditingFacility({
                      ...editingFacility,
                      access: { ...editingFacility.access, rank: e.target.value }
                    })}
                    placeholder="A / B / C など"
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "13px",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>

              {/* 地理情報 */}
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#333", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>地理情報</h3>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>緯度</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={editingFacility.lat || 0}
                      onChange={(e) => setEditingFacility({ ...editingFacility, lat: parseFloat(e.target.value) || 0 })}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>経度</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={editingFacility.lng || 0}
                      onChange={(e) => setEditingFacility({ ...editingFacility, lng: parseFloat(e.target.value) || 0 })}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* タグ */}
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#333", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>タグ</h3>

                <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", fontSize: "13px" }}>
                  タグ（カンマ区切り）
                </label>
                <input
                  type="text"
                  value={(editingFacility.tags || []).join(", ")}
                  onChange={(e) => setEditingFacility({
                    ...editingFacility,
                    tags: e.target.value.split(",").map(t => t.trim()).filter(t => t)
                  })}
                  placeholder="博物館, 国宝, 土器 など"
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    fontSize: "13px",
                    boxSizing: "border-box"
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #ddd" }}>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingFacility(null);
                  setEditError("");
                }}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#ccc",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "bold"
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#0066cc",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "bold"
                }}
              >
                💾 保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== ソートモーダル ========== */}
      {showSortModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px",
          boxSizing: "border-box"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "30px",
            maxWidth: "600px",
            width: "100%",
            maxHeight: "95vh",
            overflow: "auto",
            boxShadow: "0 10px 40px rgba(0,0,0,0.3)"
          }}>
            <h2 style={{ margin: "0 0 20px 0", fontSize: "22px", color: "#333" }}>
              施設の順序を変更
            </h2>

            {sortError && (
              <div style={{
                backgroundColor: "#fee",
                color: "#c00",
                padding: "10px",
                borderRadius: "4px",
                marginBottom: "15px",
                fontSize: "13px"
              }}>
                {sortError}
              </div>
            )}

            <div style={{
              maxHeight: "400px",
              overflowY: "auto",
              border: "1px solid #ddd",
              borderRadius: "4px",
              padding: "10px"
            }}>
              {facilities.map((facility, index) => (
                <div
                  key={facility.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px",
                    borderBottom: index < facilities.length - 1 ? "1px solid #eee" : "none",
                    fontSize: "13px"
                  }}
                >
                  <span style={{ marginRight: "10px", color: "#999", minWidth: "25px" }}>
                    {index + 1}.
                  </span>
                  <span style={{ flex: 1 }}>{facility.name}</span>
                  <div style={{ display: "flex", gap: "5px" }}>
                    {index > 0 && (
                      <button
                        onClick={() => handleMoveUp(index)}
                        style={{
                          padding: "4px 8px",
                          backgroundColor: "#666",
                          color: "white",
                          border: "none",
                          borderRadius: "3px",
                          cursor: "pointer",
                          fontSize: "11px"
                        }}
                      >
                        ↑
                      </button>
                    )}
                    {index < facilities.length - 1 && (
                      <button
                        onClick={() => handleMoveDown(index)}
                        style={{
                          padding: "4px 8px",
                          backgroundColor: "#666",
                          color: "white",
                          border: "none",
                          borderRadius: "3px",
                          cursor: "pointer",
                          fontSize: "11px"
                        }}
                      >
                        ↓
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "20px" }}>
              <button
                onClick={() => {
                  setShowSortModal(false);
                  setSortError("");
                  loadFacilities();
                }}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#ccc",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "bold"
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveOrder}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#4CAF50",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "bold"
                }}
              >
                💾 順序を保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* リマスターモーダルはアイコン運用移行に伴い削除済み */}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
