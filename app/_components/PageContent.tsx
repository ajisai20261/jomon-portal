'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState, useMemo, useEffect, useRef } from "react";
import { FACILITY_TYPE_META, FACILITY_TYPE_ORDER, getFacilityTypeMeta, type FacilityType } from "@/app/data/facilityTypes";
import {
  clearBrowseContext,
  clearTopFilterState,
  loadTopFilterState,
  saveBrowseContext,
  saveTopFilterState,
} from "@/app/_lib/browseContext";
import styles from "../page.module.css";

const REGION_LABELS: Record<string, string> = {
  "Hokkaido": "北海道",
  "Tohoku":   "東北",
  "Kanto":    "関東",
  "Chubu":    "中部",
  "Kinki":    "近畿",
  "ChugokuShikoku": "中国四国",
  "KyushuOkinawa":  "九州沖縄",
};

const REGION_COLORS: Record<string, string> = {
  "Hokkaido": "#1A5276",
  "Tohoku":   "#2E6B35",
  "Kanto":    "#1B6FA8",
  "Chubu":    "#7A5C1E",
  "Kinki":    "#6B3A6E",
  "ChugokuShikoku": "#1A7070",
  "KyushuOkinawa":  "#9B2B2B",
};

const REGION_BG_THEMES: Record<string, { bg: string; accent: string }> = {
  "Hokkaido":       { bg: "radial-gradient(circle at 50% 42%, #f4f9fc 0%, #dceaf4 100%)", accent: "#1A5276" },
  "Tohoku":         { bg: "radial-gradient(circle at 50% 42%, #f5faf4 0%, #ddecd9 100%)", accent: "#2E6B35" },
  "Kanto":          { bg: "radial-gradient(circle at 50% 42%, #f4f8fc 0%, #dce8f2 100%)", accent: "#1B6FA8" },
  "Chubu":          { bg: "radial-gradient(circle at 50% 42%, #fcf9f0 0%, #efe2c4 100%)", accent: "#7A5C1E" },
  "Kinki":          { bg: "radial-gradient(circle at 50% 42%, #faf5fb 0%, #eadce9 100%)", accent: "#6B3A6E" },
  "ChugokuShikoku": { bg: "radial-gradient(circle at 50% 42%, #f3fafa 0%, #d8ecec 100%)", accent: "#1A7070" },
  "KyushuOkinawa":  { bg: "radial-gradient(circle at 50% 42%, #fdf6f4 0%, #f1dcd6 100%)", accent: "#9B2B2B" },
};

const REGION_ICONS: Record<string, string> = {
  "Hokkaido": "❄️",
  "Tohoku":   "🌲",
  "Kanto":    "🏺",
  "Chubu":    "⛰️",
  "Kinki":    "🌿",
  "ChugokuShikoku": "🌊",
  "KyushuOkinawa":  "🌋",
};

const PRIORITY_TAGS = new Set(["世界遺産", "国宝", "重要文化財", "特別史跡", "特別名勝"]);

interface Facility {
  id: string;
  name: string;
  region: string;
  prefecture: string;
  lat: number;
  lng: number;
  tags: string[];
  facilityType?: FacilityType;
  thumbnail?: string;
  description?: string;
  copy?: string;
  [key: string]: unknown;
}

interface JomonEvent {
  id: string;
  title: string;
  date_start: string;
  date_end?: string;
  time?: string;
  location?: string;
  facility_name?: string;
  prefecture?: string;
  region?: string;
  url?: string;
  category?: string;
  description?: string;
}

interface JomonNews {
  id: string;
  title: string;
  url: string;
  source_name: string;
  published_at: string;
  category: string;
  prefecture?: string;
}

const PAGE_SIZE = 24;

function buildPaginationItems(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("ellipsis");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push("ellipsis");
  items.push(total);
  return items;
}

export default function PageContent({
  facilitiesData,
  eventsData,
  newsData = [],
}: {
  facilitiesData: Facility[];
  eventsData: JomonEvent[];
  newsData?: JomonNews[];
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFacilityType, setSelectedFacilityType] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedPrefecture, setSelectedPrefecture] = useState("");
  const [includeArchive, setIncludeArchive] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [upcomingEventCount, setUpcomingEventCount] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState<JomonEvent[]>([]);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);

  const listTopRef = useRef<HTMLElement | null>(null);
  const didMountFilterRef = useRef(false);
  const skipNextPageResetRef = useRef(false);
  const hasRestoredFiltersRef = useRef(false);

  // URLパラメータ（?region= / ?pref= / ?q= / ?page=）または sessionStorage から初期化
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const region = params.get("region");
    const pref = params.get("pref");
    const q = params.get("q");
    const pageRaw = params.get("page");
    const pageParam = parseInt(pageRaw || "1", 10);
    const hasExplicitUrlFilter = Boolean(region || pref || q);

    if (hasExplicitUrlFilter) {
      skipNextPageResetRef.current = true;
      if (region && Object.keys(REGION_LABELS).includes(region)) setSelectedRegion(region);
      if (pref) setSelectedPrefecture(pref);
      if (q) setSearchQuery(q);
      if (!Number.isNaN(pageParam) && pageParam >= 1) setCurrentPage(pageParam);
    } else {
      const saved = loadTopFilterState();
      if (saved) {
        skipNextPageResetRef.current = true;
        setSearchQuery(saved.searchQuery);
        setSelectedFacilityType(saved.selectedFacilityType || "");
        setSelectedType(saved.selectedType);
        setSelectedRegion(saved.selectedRegion);
        setSelectedPrefecture(saved.selectedPrefecture);
        setIncludeArchive(Boolean(saved.includeArchive));
        setUserLocation(saved.userLocation);
        setSortByDistance(Boolean(saved.sortByDistance && saved.userLocation));
        if (pageRaw && !Number.isNaN(pageParam) && pageParam >= 1) {
          setCurrentPage(pageParam);
        } else {
          setCurrentPage(saved.currentPage);
        }
      } else if (!Number.isNaN(pageParam) && pageParam >= 1) {
        setCurrentPage(pageParam);
      }
    }
    hasRestoredFiltersRef.current = true;
  }, []);

  // イベント情報を処理（募集終了・締切済みを除外し、開催中の企画展・予約不要イベントを優先選出）
  useEffect(() => {
    if (facilitiesData.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const closedRe = /募集終了|募集は締め切|締め切りました|締切済み|受付終了|申込終了|申し込み終了|定員に達|満員|開催終了|終了しました/;
      const exhibitOrNoReserveRe = /企画展|特別展|特別陳列|テーマ展|ミニ展示|展覧会|展示|予約不要|申込不要/;
      const needsReserveRe = /要申込|要予約|事前申込|定員|募集|ワークショップ|講座/;

      const activeAndUpcoming = eventsData.filter((e) => {
        const endDate = new Date(e.date_end || e.date_start);
        endDate.setHours(23, 59, 59, 999);
        return endDate >= today;
      });

      const openEvents = activeAndUpcoming.filter((e) => {
        const text = `${e.title || ""} ${e.description || ""}`;
        return !closedRe.test(text);
      });

      const pool = openEvents.length > 0 ? openEvents : activeAndUpcoming;

      const shuffle = <T,>(arr: T[]): T[] => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };

      const tier1: JomonEvent[] = []; // 現在開催中 × 企画展・展示・予約不要
      const tier2: JomonEvent[] = []; // 現在開催中のその他 or 今後の企画展・展示
      const tier3: JomonEvent[] = []; // その他今後のイベント

      for (const e of pool) {
        const startDate = new Date(e.date_start);
        startDate.setHours(0, 0, 0, 0);
        const isOngoing = startDate <= today;
        const text = `${e.title || ""} ${e.description || ""}`;
        const isExhibitOrWalkIn = exhibitOrNoReserveRe.test(text) && !needsReserveRe.test(e.title || "");

        if (isOngoing && isExhibitOrWalkIn) {
          tier1.push(e);
        } else if (isOngoing || isExhibitOrWalkIn) {
          tier2.push(e);
        } else {
          tier3.push(e);
        }
      }

      const prioritized = [...shuffle(tier1), ...shuffle(tier2), ...shuffle(tier3)];

      setUpcomingEventCount(pool.length);
      setUpcomingEvents(prioritized.slice(0, 2));
      setCurrentEventIndex(0);
    }
  }, [facilitiesData, eventsData]);

  const newestFacilityId = facilitiesData[facilitiesData.length - 1]?.id;
  const newestRegion = facilitiesData[facilitiesData.length - 1]?.region ?? null;
  const allTags = Array.from(new Set(facilitiesData.flatMap((f) => f.tags)));

  const QUICK_TAGS: Array<{ key: string; label: string; iconSrc?: string }> = [
    { key: "special:world_or_kokuhou", label: "🌍👑 世界遺産・国宝" },
  ];

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    facilitiesData.forEach((f) => {
      counts[f.region] = (counts[f.region] || 0) + 1;
    });
    return counts;
  }, [facilitiesData]);

  const prefCountsByRegion = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    facilitiesData.forEach((f) => {
      if (!map[f.region]) map[f.region] = {};
      if (f.prefecture) {
        map[f.region][f.prefecture] = (map[f.region][f.prefecture] || 0) + 1;
      }
    });
    return map;
  }, [facilitiesData]);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    facilitiesData.forEach((f) => {
      (f.tags || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return counts;
  }, [facilitiesData]);

  const facilityTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    facilitiesData.forEach((f) => {
      const k = f.facilityType || "marker";
      counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  }, [facilitiesData]);

  const areaSelectValue = selectedPrefecture
    ? selectedPrefecture === "北海道"
      ? "region:Hokkaido"
      : `pref:${selectedPrefecture}`
    : selectedRegion
      ? `region:${selectedRegion}`
      : "";

  const handleAreaSelectChange = (val: string) => {
    const params = new URLSearchParams(window.location.search);
    if (!val) {
      setSelectedRegion("");
      setSelectedPrefecture("");
      params.delete("region");
    } else if (val.startsWith("region:")) {
      const regionKey = val.slice("region:".length);
      setSelectedRegion(regionKey);
      setSelectedPrefecture("");
      params.set("region", regionKey);
    } else if (val.startsWith("pref:")) {
      const prefName = val.slice("pref:".length);
      setSelectedRegion("");
      setSelectedPrefecture(prefName);
      params.delete("region");
    }
    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const requestFreshLocation = (keepSortOnError = false) => {
    if (!navigator.geolocation) {
      setLocationError("お使いのブラウザは位置情報に対応していません。");
      if (!keepSortOnError) setSortByDistance(false);
      setIsLocating(false);
      return;
    }
    setIsLocating(true);
    setLocationError("");

    const onSuccess = (position: GeolocationPosition) => {
      setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
      setLocationError("");
      setIsLocating(false);
    };

    const onFinalError = () => {
      setLocationError("現在地を取得できませんでした。ブラウザの位置情報設定を確認してください。");
      if (!keepSortOnError) setSortByDistance(false);
      setIsLocating(false);
    };

    // 常にキャッシュを使わず最新GPSを取得（maximumAge: 0）。高精度でタイムアウトしたら通常精度へ自動フォールバック
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          onFinalError();
          return;
        }
        navigator.geolocation.getCurrentPosition(onSuccess, onFinalError, {
          enableHighAccuracy: false,
          maximumAge: 0,
          timeout: 10000,
        });
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 12000,
      }
    );
  };

  const handleToggleLocationSort = () => {
    const next = !sortByDistance;
    setSortByDistance(next);
    if (!next) {
      setIsLocating(false);
      return;
    }
    requestFreshLocation(false);
  };

  const handleRefreshLocation = () => {
    requestFreshLocation(true);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedRegion) ||
    Boolean(selectedFacilityType) ||
    Boolean(selectedType) ||
    Boolean(selectedPrefecture) ||
    includeArchive ||
    sortByDistance;

  const browseContextLabel = useMemo(() => {
    const parts: string[] = [];
    if (sortByDistance && userLocation) parts.push("近くの遺跡");
    if (selectedPrefecture) {
      parts.push(selectedPrefecture);
    } else if (selectedRegion && REGION_LABELS[selectedRegion]) {
      parts.push(REGION_LABELS[selectedRegion]);
    }
    if (selectedFacilityType) {
      parts.push(getFacilityTypeMeta(selectedFacilityType).label);
    }
    if (selectedType) {
      if (selectedType === "special:world_or_kokuhou") {
        parts.push("世界遺産・国宝");
      } else {
        parts.push(selectedType);
      }
    }
    if (searchQuery.trim()) parts.push(`「${searchQuery.trim()}」`);
    return parts.join("・");
  }, [sortByDistance, userLocation, selectedPrefecture, selectedRegion, selectedFacilityType, selectedType, searchQuery]);

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedRegion("");
    setSelectedFacilityType("");
    setSelectedType("");
    setSelectedPrefecture("");
    setIncludeArchive(false);
    setSortByDistance(false);
    setIsLocating(false);
    setLocationError("");
    clearTopFilterState();
    clearBrowseContext();
    window.history.replaceState({}, "", window.location.pathname);
  };

  const { filteredAndSortedFacilities, hiddenArchiveCount } = useMemo(() => {
    const isExplicitArchive = selectedFacilityType === "archive";
    const qLower = searchQuery.toLowerCase();
    let hiddenArch = 0;
    const result = facilitiesData.filter((facility) => {
      const matchQuery =
        facility.name.toLowerCase().includes(qLower) ||
        (facility.description?.toLowerCase().includes(qLower) ?? false) ||
        facility.prefecture.includes(searchQuery);
      const matchFacilityType =
        selectedFacilityType === ""
          ? true
          : (facility.facilityType || "marker") === selectedFacilityType;
      const matchType =
        selectedType === ""
          ? true
          : selectedType === "special:world_or_kokuhou"
            ? facility.tags.includes("世界遺産") || facility.tags.includes("国宝")
            : facility.tags.includes(selectedType);
      const matchRegion = selectedRegion === "" || facility.region === selectedRegion;
      const matchPref = selectedPrefecture === "" || facility.prefecture === selectedPrefecture;
      if (!(matchQuery && matchFacilityType && matchType && matchRegion && matchPref)) return false;

      // 現地非公開アーカイブは検索時もデフォルト除外（「アーカイブも含める」ONまたは施設種類でアーカイブ選択時のみ表示）
      if (facility.facilityType === "archive" && !isExplicitArchive && !includeArchive) {
        hiddenArch += 1;
        return false;
      }
      return true;
    });

    if (sortByDistance && userLocation) {
      result.sort((a, b) =>
        calculateDistance(userLocation.lat, userLocation.lng, a.lat, a.lng) -
        calculateDistance(userLocation.lat, userLocation.lng, b.lat, b.lng)
      );
    }
    return { filteredAndSortedFacilities: result, hiddenArchiveCount: hiddenArch };
  }, [facilitiesData, searchQuery, selectedFacilityType, selectedType, selectedRegion, selectedPrefecture, includeArchive, sortByDistance, userLocation]);

  useEffect(() => {
    if (!didMountFilterRef.current) {
      didMountFilterRef.current = true;
      return;
    }
    if (skipNextPageResetRef.current) {
      skipNextPageResetRef.current = false;
      return;
    }
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    params.delete("page");
    const nextUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    window.history.replaceState({}, "", nextUrl);
  }, [searchQuery, selectedFacilityType, selectedType, selectedRegion, selectedPrefecture, includeArchive, sortByDistance]);

  // 絞り込み・並び替え・ページ状態を sessionStorage へ保存（詳細ページから戻った際に復元）
  useEffect(() => {
    if (!hasRestoredFiltersRef.current) return;
    if (!hasActiveFilters && currentPage === 1 && !userLocation) {
      clearTopFilterState();
      return;
    }
    saveTopFilterState({
      searchQuery,
      selectedFacilityType,
      selectedType,
      selectedRegion,
      selectedPrefecture,
      includeArchive,
      sortByDistance,
      userLocation,
      currentPage,
    });
  }, [hasActiveFilters, searchQuery, selectedFacilityType, selectedType, selectedRegion, selectedPrefecture, includeArchive, sortByDistance, userLocation, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedFacilities.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * PAGE_SIZE;
  const pageEndIndex = Math.min(pageStartIndex + PAGE_SIZE, filteredAndSortedFacilities.length);
  const pagedFacilities = filteredAndSortedFacilities.slice(pageStartIndex, pageEndIndex);

  const goToPage = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(next);
    const params = new URLSearchParams(window.location.search);
    if (next <= 1) params.delete("page");
    else params.set("page", String(next));
    const nextUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    window.history.replaceState({}, "", nextUrl);
    if (listTopRef.current) {
      const y = listTopRef.current.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const getImageUrl = (facility?: { thumbnail?: string; id: string }) => {
    if (facility?.thumbnail) return facility.thumbnail;
    return "/images/survivor-icons/landmark_village.png";
  };

  const mapRegionToDisplay = (rawRegion: string): string => rawRegion;

  const carouselSlides = useMemo(() => {
    const slides: Array<
      { kind: 'event'; event: JomonEvent } | { kind: 'news'; news: JomonNews } | { kind: 'survivor' }
    > = upcomingEvents.slice(0, 2).map((ev) => ({ kind: 'event' as const, event: ev }));

    const priorityNews = newsData.filter((n) => n.category !== 'トピック');
    const pickedNews = (priorityNews.length >= 2 ? priorityNews : newsData).slice(0, 2);
    pickedNews.forEach((n) => slides.push({ kind: 'news' as const, news: n }));

    slides.push({ kind: 'survivor' });
    return slides;
  }, [upcomingEvents, newsData]);

  useEffect(() => {
    if (carouselSlides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentEventIndex((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [carouselSlides.length]);

  const displayedFacilities = filteredAndSortedFacilities;
  const activeSlide = carouselSlides[currentEventIndex % carouselSlides.length];

  // お正月「初縄文」バナーの期間限定表示（12月20日〜1月15日 JST）
  const showNewYearBanner = useMemo(() => {
    const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
    const m = jst.getUTCMonth() + 1;
    const d = jst.getUTCDate();
    return (m === 12 && d >= 20) || (m === 1 && d <= 15);
  }, []);

  return (
    <>
      <main className={styles.mainWithBar}>
        {/* ── 1. ヒーローセクション（紀行ポスター風ワイドビジュアル＋長方形ロゴ） ── */}
        <header
          className={styles.hero}
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(16, 11, 6, 0.34) 0%, rgba(16, 11, 6, 0.50) 100%), url('/images/jomon_portal_hero_v2.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center 42%",
          }}
        >
          <div className={styles.heroContent}>
            <h1 className={styles.heroLogoHeading}>
              <img
                src="/images/jomon_portal_logo_hero_jp.png"
                alt={`全国${facilitiesData.length}カ所の縄文遺跡・博物館・埋文センターを探せる縄文ポータル｜JOMON PORTAL`}
                width={380}
                height={145}
                className={styles.heroRectLogo}
              />
            </h1>
            <p className={styles.heroLeadCopy}>
              全国 {facilitiesData.length} カ所の縄文遺跡・展示施設を紹介!
            </p>
            <p className={styles.heroSubCopy}>
              最新縄文ニュース/イベント・土偶図鑑まで、縄文の「今」がわかる総合サイト
            </p>
          </div>
        </header>

        {/* ── 2. 遺跡一覧（ファーストビュー最優先：検索・近くの遺跡・地図） ── */}
        <section ref={listTopRef} className={`${styles.section} container`}>
          <div className={styles.filterSectionHeaderRow}>
            <h2 className={styles.filterSectionHeading}>縄文を訪ねる</h2>
            <Link href="/guide#beginner-spots" className={styles.beginnerHeadingLink}>
              🌱 はじめての方へ
            </Link>
          </div>
          {/* スマホ最適化 統合検索・絞り込みパネル */}
          <div className={styles.filterPanel}>
            {/* 1段目: 検索ボックス ＋ 都道府県 ＆ 種類（PCは横1列・スマホは検索1行＋2プルダウン1行） */}
            <div className={styles.filterSearchRow}>
              <div className={styles.filterSearchBox}>
                <span className={styles.filterSearchIcon} aria-hidden="true">🔍</span>
                <input
                  type="text"
                  placeholder="遺跡名・キーワードで検索..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.filterSearchInput}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className={styles.filterClearBtn}
                    aria-label="検索をクリア"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className={styles.filterSelectRow}>
                <div className={styles.filterSelectWrap}>
                  <select
                    aria-label="都道府県で絞り込む"
                    value={areaSelectValue}
                    onChange={(e) => handleAreaSelectChange(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="">🗾 都道府県</option>
                    {Object.entries(REGION_LABELS).map(([key, label]) => {
                      const count = regionCounts[key];
                      if (!count) return null;
                      const prefs = Object.entries(prefCountsByRegion[key] || {}).sort(
                        (a, b) => b[1] - a[1]
                      );
                      return (
                        <Fragment key={key}>
                          <option value={`region:${key}`}>{label}</option>
                          {prefs.length > 1 &&
                            prefs.map(([pref]) => (
                              <option key={pref} value={`pref:${pref}`}>
                                　{pref}
                              </option>
                            ))}
                        </Fragment>
                      );
                    })}
                  </select>
                </div>

                <div className={styles.filterSelectWrap}>
                  <select
                    aria-label="施設の種類で絞り込む"
                    value={selectedFacilityType}
                    onChange={(e) => setSelectedFacilityType(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="">🏛 施設</option>
                    {FACILITY_TYPE_ORDER.map((ft) => {
                      const meta = FACILITY_TYPE_META[ft];
                      const cnt = facilityTypeCounts[ft] || 0;
                      if (!cnt) return null;
                      return (
                        <option key={ft} value={ft}>
                          {meta.icon} {meta.shortLabel}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className={styles.filterSelectWrap}>
                  <select
                    aria-label="テーマで絞り込む"
                    value={selectedType === "special:world_or_kokuhou" ? "" : selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="">🏷 テーマ</option>
                    {allTags
                      .slice()
                      .sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0))
                      .map((tag) => (
                        <option key={tag} value={tag}>
                          {tag}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 2段目: ショートカット列（自然な折り返し） */}
            <div className={styles.quickTagRow}>
              <div className={styles.specialNavLinks}>
                <button
                  type="button"
                  onClick={handleToggleLocationSort}
                  className={`${styles.nearPillBtn} ${sortByDistance ? styles.nearPillBtnActive : ""}`}
                  aria-pressed={sortByDistance}
                  disabled={isLocating}
                >
                  {isLocating ? "📍 取得中…" : sortByDistance ? "📍 近くの遺跡 ✓" : "📍 近くの遺跡"}
                </button>
                {sortByDistance && !isLocating && (
                  <button
                    type="button"
                    onClick={handleRefreshLocation}
                    className={styles.quickTagBtn}
                    title="現在地を最新のGPS情報で再取得します"
                  >
                    🔄 現在地を更新
                  </button>
                )}
                {QUICK_TAGS.map((item) => {
                  const active = selectedType === item.key;
                  return (
                    <button
                      type="button"
                      key={item.key}
                      className={`${styles.quickTagBtn} ${active ? styles.quickTagBtnActive : ""}`}
                      onClick={() => setSelectedType((prev) => (prev === item.key ? "" : item.key))}
                      aria-pressed={active}
                    >
                      {item.label}{active ? " ✓" : ""}
                    </button>
                  );
                })}
                <Link href="/dogu" className={styles.doguGuideLink}>
                  <img
                    src="/images/survivor-icons/dogu_shakoki.png"
                    alt=""
                    width={17}
                    height={17}
                    style={{ width: 17, height: 17, objectFit: "contain", marginRight: 4 }}
                  />
                  土偶に会う
                </Link>
                <Link href="/map" className={styles.mapGuideLink}>
                  🗺 地図で探す
                </Link>
                <Link href="/stamps" className={styles.mapGuideLink}>
                  📒 スタンプ帳
                </Link>
                <Link href="/events" className={styles.mapGuideLink}>
                  📅 イベント
                </Link>
                <Link href="/courses" className={styles.mapGuideLink}>
                  🚃 モデルコース
                </Link>
              </div>
            </div>

            {/* 絞り込み中ステータス */}
            {hasActiveFilters && (
              <div className={styles.filterStatusRow}>
                <span>
                  {selectedPrefecture ? `${selectedPrefecture} / ` : ""}
                  該当 <strong>{displayedFacilities.length}</strong> 件
                  {!includeArchive && selectedFacilityType !== "archive" && "（見学可能スポット）"}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  {selectedFacilityType !== "archive" && (hiddenArchiveCount > 0 || includeArchive) && (
                    <button
                      type="button"
                      onClick={() => setIncludeArchive((v) => !v)}
                      className={`${styles.quickTagBtn} ${includeArchive ? styles.quickTagBtnActive : ""}`}
                      aria-pressed={includeArchive}
                    >
                      {includeArchive
                        ? "📚 アーカイブ含む ✓"
                        : `📚 アーカイブも含める（+${hiddenArchiveCount}件）`}
                    </button>
                  )}
                  <button type="button" onClick={resetAllFilters} className={styles.filterResetBtn}>
                    条件をリセット
                  </button>
                </div>
              </div>
            )}
          </div>
          {locationError && <p className={styles.errorText}>{locationError}</p>}

          {/* ── 期間限定：お正月「初縄文」バナー＆イベント・ニューススリムバー（検索直下に配置） ── */}
          {showNewYearBanner && (
            <div style={{ margin: "10px 0 8px" }}>
              <Link
                href="/special/new-year"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  textDecoration: "none",
                  backgroundImage:
                    "linear-gradient(90deg, rgba(252, 245, 229, 0.96) 0%, rgba(252, 245, 229, 0.90) 56%, rgba(252, 245, 229, 0.25) 100%), url('/images/special/newyear-2027-bg.jpg')",
                  backgroundSize: "cover",
                  backgroundPosition: "right center",
                  border: "1.5px solid #d4a654",
                  borderRadius: "14px",
                  padding: "clamp(10px, 2.2vw, 15px) clamp(14px, 2.8vw, 22px)",
                  boxShadow: "0 4px 14px rgba(110, 62, 20, 0.14)",
                  color: "#341e10",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px 10px", marginBottom: "3px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        background: "#a82622",
                        color: "#fff8e8",
                        fontSize: "11px",
                        fontWeight: 800,
                        padding: "2px 10px",
                        borderRadius: "999px",
                        border: "1px solid #e4ba67",
                        whiteSpace: "nowrap",
                      }}
                    >
                      🎍 2027 お正月・三が日特集
                    </span>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#9e2d24" }}>
                      初詣の次は、縄文へ。
                    </span>
                  </div>
                  <div style={{ fontSize: "clamp(15px, 3vw, 19px)", fontWeight: 900, lineHeight: 1.3, color: "#341e10" }}>
                    初縄文スポット特集｜縄文遺跡のある寺社＆初詣と巡る博物館
                  </div>
                  <div style={{ fontSize: "12px", color: "#5c422a", marginTop: "2px", fontWeight: 600 }}>
                    寛永寺×東博・太宰府×九博、縄文遺跡のある神社・お寺（22選）＆元日散策の史跡公園まとめ
                  </div>
                </div>
                <span
                  style={{
                    flexShrink: 0,
                    background: "#a82622",
                    color: "#fff8e8",
                    fontSize: "12px",
                    fontWeight: 800,
                    padding: "7px 13px",
                    borderRadius: "999px",
                    whiteSpace: "nowrap",
                    boxShadow: "0 3px 10px rgba(168, 38, 34, 0.3)",
                  }}
                >
                  特集を見る →
                </span>
              </Link>
            </div>
          )}

          {activeSlide && (
            <div aria-label="開催中・予定の縄文イベント・最新ニュース" style={{ margin: "8px 0 12px" }}>
              <div
                role="link"
                tabIndex={0}
                onClick={() => {
                  if (activeSlide.kind === "survivor") {
                    router.push("/survivor");
                  } else if (activeSlide.kind === "news") {
                    router.push(`/news#news-${activeSlide.news.id}`);
                  } else {
                    router.push(`/events#event-${activeSlide.event.id}`);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (activeSlide.kind === "survivor") {
                      router.push("/survivor");
                    } else if (activeSlide.kind === "news") {
                      router.push(`/news#news-${activeSlide.news.id}`);
                    } else {
                      router.push(`/events#event-${activeSlide.event.id}`);
                    }
                  }
                }}
                style={{
                  background:
                    activeSlide.kind === "survivor"
                      ? "linear-gradient(135deg, rgba(18, 12, 6, 0.80) 0%, rgba(55, 25, 10, 0.76) 100%), url('/images/survivor-icons/hero_1.webp') center/cover no-repeat"
                      : activeSlide.kind === "news"
                        ? "linear-gradient(135deg, #1E293B 0%, #0F172A 100%)"
                        : "linear-gradient(135deg, #3D2817 0%, #2B1F12 100%)",
                  color: "white",
                  padding: "clamp(10px, 2.2vw, 13px) clamp(14px, 2.8vw, 18px)",
                  borderRadius: "12px",
                  border:
                    activeSlide.kind === "survivor"
                      ? "1px solid rgba(217, 119, 6, 0.5)"
                      : activeSlide.kind === "news"
                        ? "1px solid rgba(148, 163, 184, 0.35)"
                        : "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: "0 4px 14px rgba(61, 40, 23, 0.25)",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  {activeSlide.kind === "event" ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px 10px", fontSize: "11.5px", opacity: 0.9, marginBottom: "3px" }}>
                        <span style={{ fontWeight: 700, color: "#fde68a", whiteSpace: "nowrap" }}>🔥 縄文イベント</span>
                        <span style={{ whiteSpace: "nowrap" }}>
                          📅 <strong>{activeSlide.event.date_start}</strong>
                          {activeSlide.event.date_end && activeSlide.event.date_end !== activeSlide.event.date_start && `〜${activeSlide.event.date_end}`}
                        </span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
                          📍 {activeSlide.event.prefecture}
                          {activeSlide.event.facility_name && `${activeSlide.event.prefecture ? " / " : ""}${activeSlide.event.facility_name}`}
                        </span>
                      </div>
                      <h3 style={{ fontSize: "clamp(14px, 3.4vw, 16.5px)", fontWeight: "bold", margin: 0, lineHeight: 1.35 }}>
                        {activeSlide.event.title}
                      </h3>
                    </>
                  ) : activeSlide.kind === "news" ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px 10px", fontSize: "11.5px", opacity: 0.92, marginBottom: "3px" }}>
                        <span style={{ fontWeight: 700, color: "#93c5fd", whiteSpace: "nowrap" }}>📰 縄文ニュース</span>
                        <span style={{ whiteSpace: "nowrap" }}><strong>{activeSlide.news.published_at}</strong></span>
                      </div>
                      <h3 style={{ fontSize: "clamp(14px, 3.4vw, 16.5px)", fontWeight: "bold", margin: 0, lineHeight: 1.35 }}>
                        {activeSlide.news.title}
                      </h3>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: "11.5px", color: "#fde68a", fontWeight: 700, marginBottom: "2px" }}>🎮 無料ブラウザゲーム・登録不要</div>
                      <h3 style={{ fontSize: "clamp(14.5px, 3.6vw, 17px)", fontWeight: 800, margin: 0, lineHeight: 1.35 }}>
                        縄文サバイバーで1万年を生き抜こう！
                      </h3>
                    </>
                  )}
                </div>
                <span aria-hidden="true" style={{ fontSize: "20px", fontWeight: 700, opacity: 0.72, flexShrink: 0, lineHeight: 1 }}>›</span>
              </div>
            </div>
          )}

          <div className={styles.listSummaryRow}>
            <span className={styles.listSummaryText}>
              {displayedFacilities.length > 0 ? (
                !hasActiveFilters && displayedFacilities.length < facilitiesData.length ? (
                  <>
                    <strong>{pageStartIndex + 1}-{pageEndIndex}</strong> / 見学可 {displayedFacilities.length}件
                    <span style={{ opacity: 0.75, fontSize: "0.85em", marginLeft: "4px" }}>（全{facilitiesData.length}件中）</span>
                  </>
                ) : (
                  <>
                    <strong>{pageStartIndex + 1}-{pageEndIndex}</strong>/{displayedFacilities.length}件
                  </>
                )
              ) : (
                "0/0"
              )}
            </span>

            {totalPages > 1 && (
              <nav className={`${styles.pagination} ${styles.paginationTop}`} aria-label="ページ切り替え（上部）">
                <button
                  type="button"
                  className={styles.pageNavBtn}
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="前のページへ"
                >
                  ←<span className={styles.pageNavLabel}> 前へ</span>
                </button>
                <div className={styles.pageNumbers}>
                  {buildPaginationItems(safePage, totalPages).map((item, idx) =>
                    item === "ellipsis" ? (
                      <span key={`et-${idx}`} className={styles.pageEllipsis}>
                        …
                      </span>
                    ) : (
                      <button
                        key={`t-${item}`}
                        type="button"
                        className={`${styles.pageNumBtn} ${item === safePage ? styles.pageNumBtnActive : ""}`}
                        onClick={() => goToPage(item)}
                        aria-current={item === safePage ? "page" : undefined}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  className={styles.pageNavBtn}
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  aria-label="次のページへ"
                >
                  <span className={styles.pageNavLabel}>次へ </span>→
                </button>
              </nav>
            )}
          </div>

          <div className={styles.grid}>
            {pagedFacilities.map((facility) => {
              const distance =
                sortByDistance && userLocation
                  ? calculateDistance(userLocation.lat, userLocation.lng, facility.lat, facility.lng)
                  : null;

              return (
                <div key={facility.id}>
                  <Link
                    href={`/facility/${facility.id}`}
                    className={styles.card}
                    onClick={() => {
                      if (browseContextLabel) {
                        const navItems = filteredAndSortedFacilities.map((f) => ({
                          id: f.id,
                          name: f.name,
                          prefecture: f.prefecture,
                          ...(sortByDistance && userLocation
                            ? {
                                distanceKm: calculateDistance(
                                  userLocation.lat,
                                  userLocation.lng,
                                  f.lat,
                                  f.lng
                                ),
                              }
                            : {}),
                        }));
                        saveBrowseContext(browseContextLabel, navItems);
                      } else {
                        clearBrowseContext();
                      }
                    }}
                  >
                    <div
                      className={styles.cardImageWrapper}
                      style={{
                        background:
                          REGION_BG_THEMES[mapRegionToDisplay(facility.region)]?.bg ??
                          "radial-gradient(circle at 50% 42%, #fcf8f0 0%, #eadec8 100%)",
                      }}
                    >
                      <span
                        className={styles.cardWatermark}
                        aria-hidden="true"
                        style={{
                          color:
                            REGION_BG_THEMES[mapRegionToDisplay(facility.region)]?.accent ?? "#7A5C1E",
                        }}
                      >
                        {REGION_LABELS[mapRegionToDisplay(facility.region)] ?? "縄文"}
                      </span>
                      <span
                        className={styles.cardRegionCorner}
                        style={{ backgroundColor: REGION_COLORS[mapRegionToDisplay(facility.region)] ?? "#666" }}
                      >
                        {(() => {
                          const reg = REGION_LABELS[mapRegionToDisplay(facility.region)] ?? "";
                          const prefShort = facility.prefecture.replace(/[都府県]$/, "");
                          const areaLabel = reg === prefShort || !reg ? facility.prefecture : `${reg}・${prefShort}`;
                          return distance !== null ? `${areaLabel} ${distance.toFixed(1)}km` : areaLabel;
                        })()}
                      </span>
                      {(() => {
                        const ftMeta = getFacilityTypeMeta(facility.facilityType);
                        return (
                          <span
                            className={styles.cardTypeBadge}
                            style={{
                              backgroundColor: ftMeta.bg,
                              color: ftMeta.color,
                              borderColor: ftMeta.border,
                            }}
                          >
                            {ftMeta.shortLabel}
                          </span>
                        );
                      })()}
                      {(() => {
                        const isPermanentlyClosed = facility.tags.includes("閉館");
                        const isTempClosed = !isPermanentlyClosed && facility.tags.includes("休館中");
                        const specialTags = facility.tags.filter((tag: string) => tag === "世界遺産" || tag === "国宝");
                        if (!isPermanentlyClosed && !isTempClosed && specialTags.length === 0) return null;
                        return (
                          <div className={styles.cardSpecialCorner}>
                            {isPermanentlyClosed && (
                              <span
                                className={styles.cardSpecialPill}
                                style={{ backgroundColor: "#334155", color: "#f8fafc", borderColor: "#64748b" }}
                              >
                                🏛 閉館
                              </span>
                            )}
                            {isTempClosed && (
                              <span
                                className={styles.cardSpecialPill}
                                style={{ backgroundColor: "#b91c1c", color: "#fef2f2", borderColor: "#fca5a5" }}
                              >
                                ⚠️ 休館中
                              </span>
                            )}
                            {specialTags.map((tag: string) => (
                              <span key={tag} className={styles.cardSpecialPill}>
                                {tag === "世界遺産" ? "🌍 世界遺産" : "👑 国宝"}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                      <div
                        className={styles.cardIconRing}
                        style={{
                          borderColor: `${REGION_BG_THEMES[mapRegionToDisplay(facility.region)]?.accent ?? "#8b6234"}2e`,
                        }}
                      />
                      <div className={styles.cardGroundShadow} aria-hidden="true" />
                      <Image
                        src={getImageUrl(facility)}
                        alt={`${facility.name} の遺跡アイコン`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className={styles.cardImage}
                      />
                    </div>
                    <div className={styles.cardContent}>
                      <h3 className={styles.cardTitle}>{facility.name}</h3>
                      {facility.copy && <p className={styles.cardText}>{facility.copy as string}</p>}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="ページ切り替え">
              <button
                type="button"
                className={styles.pageNavBtn}
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage <= 1}
                aria-label="前のページへ"
              >
                ←<span className={styles.pageNavLabel}> 前へ</span>
              </button>
              <div className={styles.pageNumbers}>
                {buildPaginationItems(safePage, totalPages).map((item, idx) =>
                  item === "ellipsis" ? (
                    <span key={`e-${idx}`} className={styles.pageEllipsis}>
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      className={`${styles.pageNumBtn} ${item === safePage ? styles.pageNumBtnActive : ""}`}
                      onClick={() => goToPage(item)}
                      aria-current={item === safePage ? "page" : undefined}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>
              <button
                type="button"
                className={styles.pageNavBtn}
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages}
                aria-label="次のページへ"
              >
                <span className={styles.pageNavLabel}>次へ </span>→
              </button>
            </nav>
          )}
        </section>
      </main>
    </>
  );
}
