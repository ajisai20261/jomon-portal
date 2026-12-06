'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo, useEffect, useRef } from "react";
import styles from "../page.module.css";

const REGION_LABELS: Record<string, string> = {
  "Hokkaido": "北海道",
  "Tohoku":   "東北",
  "Kanto":    "関東",
  "Chubu":    "中部",
  "Kinki":    "近畿",
  "ChugokuShikoku": "中国・四国",
  "KyushuOkinawa":  "九州・沖縄",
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

export default function PageContent({
  facilitiesData,
  eventsData,
}: {
  facilitiesData: Facility[];
  eventsData: JomonEvent[];
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedPrefecture, setSelectedPrefecture] = useState("");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [visibleCount, setVisibleCount] = useState(30);
  const [firstVisibleIndex, setFirstVisibleIndex] = useState(0);
  const [showFloating, setShowFloating] = useState(false);
  const [upcomingEventCount, setUpcomingEventCount] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState<JomonEvent[]>([]);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const visibleIndicesRef = useRef(new Set<number>());

  // URLパラメータ（?region= / ?pref=）からフィルター初期化
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const region = params.get("region");
    const pref = params.get("pref");
    if (region && Object.keys(REGION_LABELS).includes(region)) setSelectedRegion(region);
    if (pref) setSelectedPrefecture(pref);
  }, []);

  // イベント情報を処理
  useEffect(() => {
    if (facilitiesData.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

      const activeAndUpcoming = eventsData.filter((e) => {
        const startDate = new Date(e.date_start);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(e.date_end || e.date_start);
        endDate.setHours(23, 59, 59, 999);

        const isActive = startDate <= today && endDate >= today;
        const isUpcoming = startDate > today && startDate <= thirtyDaysLater;

        return isActive || isUpcoming;
      });

      activeAndUpcoming.sort((a, b) =>
        new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
      );

      setUpcomingEventCount(activeAndUpcoming.length);
      setUpcomingEvents(activeAndUpcoming.slice(0, 5));
      setCurrentEventIndex(0);
    }
  }, [facilitiesData, eventsData]);

  const newestFacilityId = facilitiesData[facilitiesData.length - 1]?.id;
  const newestRegion = facilitiesData[facilitiesData.length - 1]?.region ?? null;
  const allTags = Array.from(new Set(facilitiesData.flatMap((f) => f.tags)));

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    facilitiesData.forEach((f) => {
      counts[f.region] = (counts[f.region] || 0) + 1;
    });
    return counts;
  }, [facilitiesData]);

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

  const handleLocationSort = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setSortByDistance(checked);
    if (checked && !userLocation) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
            setLocationError("");
          },
          () => {
            setLocationError("現在地を取得できませんでした。ブラウザの設定を確認してください。");
            setSortByDistance(false);
          }
        );
      } else {
        setLocationError("お使いのブラウザは位置情報に対応していません。");
        setSortByDistance(false);
      }
    }
  };

  const filteredAndSortedFacilities = useMemo(() => {
    let result = facilitiesData.filter((facility) => {
      const matchQuery =
        facility.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (facility.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
        facility.prefecture.includes(searchQuery);
      const matchType = selectedType === "" || facility.tags.includes(selectedType);
      const matchRegion = selectedRegion === "" || facility.region === selectedRegion;
      const matchPref = selectedPrefecture === "" || facility.prefecture === selectedPrefecture;
      return matchQuery && matchType && matchRegion && matchPref;
    });

    if (sortByDistance && userLocation) {
      result.sort((a, b) =>
        calculateDistance(userLocation.lat, userLocation.lng, a.lat, a.lng) -
        calculateDistance(userLocation.lat, userLocation.lng, b.lat, b.lng)
      );
    } else {
      result = [...result].reverse();
    }
    return result;
  }, [facilitiesData, searchQuery, selectedType, selectedRegion, selectedPrefecture, sortByDistance, userLocation]);

  useEffect(() => {
    setVisibleCount(30);
  }, [searchQuery, selectedType, selectedRegion, selectedPrefecture]);

  useEffect(() => {
    observerRef.current?.disconnect();
    visibleIndicesRef.current.clear();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = parseInt(entry.target.getAttribute("data-card-index") || "0", 10);
          if (entry.isIntersecting) visibleIndicesRef.current.add(idx);
          else visibleIndicesRef.current.delete(idx);
        });
        if (visibleIndicesRef.current.size > 0) {
          setFirstVisibleIndex(Math.min(...visibleIndicesRef.current));
        }
      },
      { threshold: 0.1, rootMargin: "-44px 0px 0px 0px" }
    );

    cardWrapperRefs.current.forEach((el) => {
      if (el) observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [filteredAndSortedFacilities, visibleCount]);

  useEffect(() => {
    const onScroll = () => {
      const distFromBottom =
        document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      setShowFloating(window.scrollY > 500 && distFromBottom > 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const HERO_BACKGROUNDS = [
    "/images/survivor-icons/hero_1.webp",
    "/images/survivor-icons/hero_2.webp",
    "/images/survivor-icons/hero_3.webp",
  ];

  // ヒーロー背景を事前読み込みして切り替え時の待ち時間をなくす
  useEffect(() => {
    HERO_BACKGROUNDS.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, []);

  const getImageUrl = (facility?: { thumbnail?: string; id: string }) => {
    if (facility?.thumbnail) return facility.thumbnail;
    return "/images/survivor-icons/landmark_village.png";
  };

  const mapRegionToDisplay = (rawRegion: string): string => rawRegion;

  const carouselSlides = useMemo(() => {
    const slides: Array<{ kind: 'event'; event: JomonEvent } | { kind: 'survivor' }> =
      upcomingEvents.map((ev) => ({ kind: 'event' as const, event: ev }));
    slides.push({ kind: 'survivor' });
    return slides;
  }, [upcomingEvents]);

  useEffect(() => {
    if (carouselSlides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentEventIndex((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [carouselSlides.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroImageIndex((prev) => (prev + 1) % HERO_BACKGROUNDS.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [HERO_BACKGROUNDS.length]);

  const displayedFacilities = filteredAndSortedFacilities;
  const activeSlide = carouselSlides[currentEventIndex % carouselSlides.length];

  return (
    <>
      <main className={styles.mainWithBar}>
        {/* ── 1. ヒーローセクション（画像スライドショー） ── */}
        <header
          className={styles.hero}
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(16, 12, 8, 0.45) 0%, rgba(16, 12, 8, 0.62) 100%), url('${HERO_BACKGROUNDS[heroImageIndex % HERO_BACKGROUNDS.length]}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
            transition: "background-image 0.8s ease-in-out",
          }}
        >
          <div className={styles.heroContent}>
            <p style={{ fontSize: "0.9rem", opacity: 0.9, margin: 0, letterSpacing: "0.08em" }}>
              全国 {facilitiesData.length} カ所の縄文遺跡・博物館を公開中
            </p>
            <h1 className={styles.heroTitle}>Jomon Portal</h1>
            <div style={{ marginTop: "8px", display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", width: "100%" }}>
              <Link
                href="/survivor"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  background: "linear-gradient(135deg, #d96b27 0%, #b8401a 100%)",
                  color: "#fff",
                  padding: "9px 15px",
                  borderRadius: "999px",
                  fontWeight: 700,
                  fontSize: "0.86rem",
                  textDecoration: "none",
                  boxShadow: "0 4px 14px rgba(184, 64, 26, 0.45)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  whiteSpace: "nowrap",
                }}
              >
                🎮 縄文サバイバー
              </Link>
              <Link
                href="/events"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  background: "rgba(255, 255, 255, 0.14)",
                  backdropFilter: "blur(8px)",
                  color: "#fff",
                  padding: "9px 15px",
                  borderRadius: "999px",
                  fontWeight: 600,
                  fontSize: "0.86rem",
                  textDecoration: "none",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  whiteSpace: "nowrap",
                }}
              >
                📅 イベント情報
              </Link>
              <a
                href="https://x.com/Jomon_Portal"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  background: "rgba(15, 15, 15, 0.72)",
                  backdropFilter: "blur(8px)",
                  color: "#fff",
                  padding: "9px 15px",
                  borderRadius: "999px",
                  fontWeight: 600,
                  fontSize: "0.86rem",
                  textDecoration: "none",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  whiteSpace: "nowrap",
                }}
              >
                𝕏 公式X
              </a>
            </div>
          </div>
        </header>

        {/* ── 1.5 直近イベント＆縄文サバイバー ローテーションバナー ── */}
        {activeSlide && (
          <div style={{ padding: "0 14px", maxWidth: "928px", margin: "20px auto 4px" }}>
            <div
              role="link"
              tabIndex={0}
              onClick={() => {
                if (activeSlide.kind === "survivor") {
                  router.push("/survivor");
                } else if (activeSlide.event.url && /^https?:\/\//.test(activeSlide.event.url)) {
                  window.open(activeSlide.event.url, "_blank", "noopener,noreferrer");
                } else {
                  router.push("/events");
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (activeSlide.kind === "survivor") {
                    router.push("/survivor");
                  } else if (activeSlide.event.url && /^https?:\/\//.test(activeSlide.event.url)) {
                    window.open(activeSlide.event.url, "_blank", "noopener,noreferrer");
                  } else {
                    router.push("/events");
                  }
                }
              }}
              style={{
                background:
                  activeSlide.kind === "survivor"
                    ? "linear-gradient(135deg, rgba(18, 12, 6, 0.80) 0%, rgba(55, 25, 10, 0.76) 100%), url('/images/survivor-icons/hero_1.webp') center/cover no-repeat"
                    : "linear-gradient(135deg, #3D2817 0%, #2B1F12 100%)",
                color: "white",
                padding: "clamp(16px, 4vw, 24px)",
                borderRadius: "14px",
                border:
                  activeSlide.kind === "survivor"
                    ? "1px solid rgba(217, 119, 6, 0.5)"
                    : "1px solid rgba(255, 255, 255, 0.12)",
                boxShadow: "0 8px 24px rgba(61, 40, 23, 0.42)",
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
            >
              {activeSlide.kind === "event" ? (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "13px", opacity: 0.85, marginBottom: "6px" }}>
                    🔥 直近イベント（{(currentEventIndex % carouselSlides.length) + 1} / {carouselSlides.length}）
                  </div>
                  <h3 style={{ fontSize: "clamp(17px, 4.3vw, 20px)", fontWeight: "bold", margin: "6px 0", lineHeight: 1.35 }}>
                    {activeSlide.event.title}
                  </h3>
                  <div
                    style={{
                      fontSize: "13.5px",
                      opacity: 0.92,
                      marginTop: "10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "5px",
                    }}
                  >
                    <div>
                      📅 <strong>{activeSlide.event.date_start}</strong>
                      {activeSlide.event.date_end &&
                        activeSlide.event.date_end !== activeSlide.event.date_start &&
                        ` ～ ${activeSlide.event.date_end}`}
                    </div>
                    {activeSlide.event.time && <div>⏰ {activeSlide.event.time}</div>}
                    <div>
                      📍 {activeSlide.event.prefecture}
                      {activeSlide.event.facility_name &&
                        `${activeSlide.event.prefecture ? " / " : ""}${activeSlide.event.facility_name}`}
                      {activeSlide.event.location && ` (${activeSlide.event.location})`}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "12.5px", color: "#fde68a", fontWeight: 700, marginBottom: "6px" }}>
                    🎮 無料ブラウザゲーム・登録不要（{(currentEventIndex % carouselSlides.length) + 1} / {carouselSlides.length}）
                  </div>
                  <h3 style={{ fontSize: "clamp(17px, 4.3vw, 21px)", fontWeight: 800, margin: "6px 0", lineHeight: 1.35 }}>
                    縄文サバイバーで1万年を生き抜こう！
                  </h3>
                  <p style={{ fontSize: "13px", opacity: 0.92, margin: "8px 0 0", lineHeight: 1.6 }}>
                    全国の縄文遺跡を巡りながら狩猟・採集・土偶の力で生き残るサバイバルアクション。スマホでもPCでもそのまま遊べます！
                  </p>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  {carouselSlides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentEventIndex(idx);
                      }}
                      style={{
                        width: "11px",
                        height: "11px",
                        borderRadius: "50%",
                        border: "none",
                        backgroundColor:
                          idx === currentEventIndex % carouselSlides.length
                            ? "white"
                            : "rgba(255, 255, 255, 0.4)",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                      }}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>

                {activeSlide.kind === "event" ? (
                  <Link
                    href="/events"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      backgroundColor: "white",
                      color: "#B8401A",
                      padding: "9px 18px",
                      borderRadius: "999px",
                      fontWeight: "bold",
                      fontSize: "13.5px",
                      whiteSpace: "nowrap",
                      textDecoration: "none",
                      display: "inline-block",
                    }}
                  >
                    イベント一覧を見る →
                  </Link>
                ) : (
                  <Link
                    href="/survivor"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      background: "linear-gradient(135deg, #ea7528 0%, #b8401a 100%)",
                      color: "#fff",
                      padding: "9px 18px",
                      borderRadius: "999px",
                      fontWeight: "bold",
                      fontSize: "13.5px",
                      whiteSpace: "nowrap",
                      textDecoration: "none",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      display: "inline-block",
                    }}
                  >
                    🎮 今すぐ遊ぶ →
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── 2. 遺跡一覧 ── */}
        <section className={`${styles.section} container`}>
          {/* 地方タイルナビゲーション */}
          <div className={styles.regionTilesGrid}>
            <div className={styles.regionTilesInner}>
              <button
                className={`${styles.regionTile} ${selectedRegion === "" ? styles.regionTileActive : ""}`}
                style={
                  selectedRegion === ""
                    ? { backgroundColor: "#1C150A", borderColor: "#1C150A" }
                    : { borderColor: "#1C150A", color: "#1C150A" }
                }
                onClick={() => {
                  setSelectedRegion("");
                  const params = new URLSearchParams(window.location.search);
                  params.delete("region");
                  const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
                  window.history.replaceState({}, "", newUrl);
                }}
              >
                <span className={styles.regionTileIcon}>🔴</span>
                <span className={styles.regionTileLabel}>全国</span>
                <span className={styles.regionTileCount}>{facilitiesData.length}</span>
              </button>

              {Object.entries(REGION_LABELS).map(([key, label]) =>
                regionCounts[key] ? (
                  <button
                    key={key}
                    className={`${styles.regionTile} ${selectedRegion === key ? styles.regionTileActive : ""}`}
                    style={
                      selectedRegion === key
                        ? { backgroundColor: REGION_COLORS[key], borderColor: REGION_COLORS[key], position: "relative" }
                        : { borderColor: REGION_COLORS[key], color: REGION_COLORS[key], position: "relative" }
                    }
                    onClick={() => {
                      const next = selectedRegion === key ? "" : key;
                      setSelectedRegion(next);
                      const params = new URLSearchParams(window.location.search);
                      if (next) params.set("region", next);
                      else params.delete("region");
                      const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
                      window.history.replaceState({}, "", newUrl);
                    }}
                  >
                    <span className={styles.regionTileIcon}>{REGION_ICONS[key]}</span>
                    <span className={styles.regionTileLabel}>{label}</span>
                    <span className={styles.regionTileCount}>{regionCounts[key]}</span>
                    {newestRegion === key && (
                      <span
                        style={{
                          position: "absolute",
                          top: "-10px",
                          left: "0.35rem",
                          backgroundColor: "#FF4444",
                          color: "white",
                          fontSize: "0.6rem",
                          fontWeight: "800",
                          padding: "2px 5px",
                          borderRadius: "8px",
                          animation: "pulse 2s ease-in-out infinite",
                          whiteSpace: "nowrap",
                          zIndex: 10,
                        }}
                      >
                        NEW
                      </span>
                    )}
                  </button>
                ) : null
              )}
            </div>
          </div>

          {/* タグ・検索・フィルターUI */}
          <div className={styles.tagChipsWrapper}>
            <div className={styles.tagChips}>
              <button
                className={`${styles.tagChip} ${selectedType === "" ? styles.tagChipActive : ""}`}
                onClick={() => setSelectedType("")}
              >
                すべて
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  className={`${styles.tagChip} ${PRIORITY_TAGS.has(tag) ? styles.tagChipPriority : ""} ${
                    selectedType === tag ? styles.tagChipActive : ""
                  }`}
                  onClick={() => setSelectedType((prev) => (prev === tag ? "" : tag))}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.searchBar}>
            <input
              type="text"
              placeholder="名称・説明・都道府県で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
            <label className={styles.locationLabel}>
              <input type="checkbox" checked={sortByDistance} onChange={handleLocationSort} />
              現在地から近い順
            </label>
          </div>
          {locationError && <p className={styles.errorText}>{locationError}</p>}

          {selectedPrefecture && (
            <div className={styles.prefFilterChip}>
              <span>{selectedPrefecture}で絞り込み中</span>
              <button
                className={styles.prefFilterClear}
                onClick={() => {
                  setSelectedPrefecture("");
                  const params = new URLSearchParams(window.location.search);
                  params.delete("pref");
                  const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
                  window.history.replaceState({}, "", newUrl);
                }}
                aria-label="都道府県フィルターを解除"
              >
                ×
              </button>
            </div>
          )}

          <div className={styles.grid}>
            {displayedFacilities.map((facility, index) => {
              const distance = userLocation
                ? calculateDistance(userLocation.lat, userLocation.lng, facility.lat, facility.lng)
                : null;

              return (
                <div
                  key={facility.id}
                  ref={(el: HTMLDivElement | null) => {
                    cardWrapperRefs.current[index] = el;
                  }}
                  data-card-index={index}
                >
                  <Link href={`/facility/${facility.id}`} className={styles.card}>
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
                      <span className={styles.cardIndexNo}>No.{facility.id}</span>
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
                      {facility.id === newestFacilityId && <span className={styles.newBadge}>NEW</span>}
                    </div>
                    <div className={styles.cardContent}>
                      <div className={styles.cardMeta}>
                        <span
                          className={styles.regionTag}
                          style={{ backgroundColor: REGION_COLORS[mapRegionToDisplay(facility.region)] ?? "#666" }}
                        >
                          {REGION_LABELS[mapRegionToDisplay(facility.region)]}
                        </span>
                        <span className={styles.cardPref}>
                          {facility.prefecture}
                          {distance !== null && ` ・ ${distance.toFixed(1)} km`}
                        </span>
                        {facility.tags.slice(0, 2).map((tag: string) => (
                          <span key={tag} className={styles.cardTag}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className={styles.cardTitle}>{facility.name}</h3>
                      {facility.copy && <p className={styles.cardText}>{facility.copy as string}</p>}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* フローティングカウンター */}
      {showFloating && (
        <div className={styles.floatingCounter}>
          全 {filteredAndSortedFacilities.length} 件中 <strong>{firstVisibleIndex + 1}</strong> 番目付近を表示中
        </div>
      )}
    </>
  );
}
