'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo, useEffect, useRef } from "react";
import { FACILITY_TYPE_META, FACILITY_TYPE_ORDER, getFacilityTypeMeta, type FacilityType } from "@/app/data/facilityTypes";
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

  const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const visibleIndicesRef = useRef(new Set<number>());

  // URLパラメータ（?region= / ?pref= / ?q=）からフィルター初期化
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const region = params.get("region");
    const pref = params.get("pref");
    const q = params.get("q");
    if (region && Object.keys(REGION_LABELS).includes(region)) setSelectedRegion(region);
    if (pref) setSelectedPrefecture(pref);
    if (q) setSearchQuery(q);
  }, []);

  // イベント情報を処理（開催中・今後のイベントからランダムに最大5件選出）
  useEffect(() => {
    if (facilitiesData.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const activeAndUpcoming = eventsData.filter((e) => {
        const endDate = new Date(e.date_end || e.date_start);
        endDate.setHours(23, 59, 59, 999);
        return endDate >= today;
      });

      // Fisher-Yates シャッフルでランダムに5件選出
      const shuffled = [...activeAndUpcoming];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setUpcomingEventCount(activeAndUpcoming.length);
      setUpcomingEvents(shuffled.slice(0, 2));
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
    ? `pref:${selectedPrefecture}`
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

  const handleToggleLocationSort = () => {
    const next = !sortByDistance;
    setSortByDistance(next);
    if (next && !userLocation) {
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

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedRegion) ||
    Boolean(selectedType) ||
    Boolean(selectedPrefecture) ||
    sortByDistance;

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedRegion("");
    setSelectedType("");
    setSelectedPrefecture("");
    setSortByDistance(false);
    setLocationError("");
    window.history.replaceState({}, "", window.location.pathname);
  };

  const filteredAndSortedFacilities = useMemo(() => {
    let result = facilitiesData.filter((facility) => {
      const matchQuery =
        facility.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (facility.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
        facility.prefecture.includes(searchQuery);
      const matchType =
        selectedType === ""
          ? true
          : selectedType === "special:world_or_kokuhou"
            ? facility.tags.includes("世界遺産") || facility.tags.includes("国宝")
            : selectedType.startsWith("ftype:")
              ? (facility.facilityType || "marker") === selectedType.slice("ftype:".length)
              : facility.tags.includes(selectedType);
      const matchRegion = selectedRegion === "" || facility.region === selectedRegion;
      const matchPref = selectedPrefecture === "" || facility.prefecture === selectedPrefecture;
      return matchQuery && matchType && matchRegion && matchPref;
    });

    if (sortByDistance && userLocation) {
      result.sort((a, b) =>
        calculateDistance(userLocation.lat, userLocation.lng, a.lat, a.lng) -
        calculateDistance(userLocation.lat, userLocation.lng, b.lat, b.lng)
      );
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

  return (
    <>
      <main className={styles.mainWithBar}>
        {/* ── 1. ヒーローセクション（公式ヘッダー固定） ── */}
        <header
          className={styles.hero}
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(16, 12, 8, 0.36) 0%, rgba(16, 12, 8, 0.56) 100%), url('/images/jomon_portal_hero.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className={styles.heroContent}>
            <h1
              style={{
                margin: "0 auto 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <img
                src="/images/jomon_portal_logo.webp"
                alt={`全国${facilitiesData.length}カ所の縄文遺跡・博物館を探せる縄文ポータル｜JOMON PORTAL`}
                width={148}
                height={148}
                style={{
                  width: "clamp(112px, 28vw, 152px)",
                  height: "clamp(112px, 28vw, 152px)",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2.5px solid rgba(253, 230, 138, 0.72)",
                  boxShadow: "0 10px 28px rgba(0, 0, 0, 0.55), 0 0 0 4px rgba(28, 21, 10, 0.35)",
                  display: "block",
                }}
              />
            </h1>
            <p className={styles.heroLeadCopy}>
              全国 {facilitiesData.length} カ所の縄文遺跡・博物館・埋文センターを網羅
            </p>
            <p className={styles.heroSubCopy}>
              最新の発掘ニュース・企画展・土偶図鑑まで、縄文の「今」がわかる総合ポータル
            </p>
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
                🎮 ゲーム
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
                📅 イベント
              </Link>
              <Link
                href="/news"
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
                📰 ニュース
              </Link>
              <Link
                href="/guide"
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
                🧭 楽しみ方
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
              <a
                href="https://note.com/jomon_portal/n/n906557d252df"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  background: "rgba(255, 255, 255, 0.16)",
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
                📝 note
              </a>
            </div>
          </div>
        </header>

        {/* ── 1.5 直近イベント＆縄文サバイバー ローテーションバナー ── */}
        {activeSlide && (
          <section aria-label="開催中・予定の縄文イベント・企画展" style={{ padding: "0 14px", maxWidth: "928px", margin: "20px auto 4px" }}>
            <h2 style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 }}>
              開催中・予定の縄文イベント・企画展
            </h2>
            <div
              role="link"
              tabIndex={0}
              onClick={() => {
                if (activeSlide.kind === "survivor") {
                  router.push("/survivor");
                } else if (activeSlide.kind === "news") {
                  if (activeSlide.news.url && /^https?:\/\//.test(activeSlide.news.url)) {
                    window.open(activeSlide.news.url, "_blank", "noopener,noreferrer");
                  } else {
                    router.push("/news");
                  }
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
                  } else if (activeSlide.kind === "news") {
                    if (activeSlide.news.url && /^https?:\/\//.test(activeSlide.news.url)) {
                      window.open(activeSlide.news.url, "_blank", "noopener,noreferrer");
                    } else {
                      router.push("/news");
                    }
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
                    : activeSlide.kind === "news"
                      ? "linear-gradient(135deg, #1E293B 0%, #0F172A 100%)"
                      : "linear-gradient(135deg, #3D2817 0%, #2B1F12 100%)",
                color: "white",
                padding: "clamp(12px, 3vw, 18px) clamp(14px, 3.5vw, 22px)",
                borderRadius: "14px",
                border:
                  activeSlide.kind === "survivor"
                    ? "1px solid rgba(217, 119, 6, 0.5)"
                    : activeSlide.kind === "news"
                      ? "1px solid rgba(148, 163, 184, 0.35)"
                      : "1px solid rgba(255, 255, 255, 0.12)",
                boxShadow: "0 8px 24px rgba(61, 40, 23, 0.42)",
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
            >
              {activeSlide.kind === "event" ? (
                <div style={{ marginBottom: "10px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px 12px",
                      fontSize: "12px",
                      opacity: 0.9,
                      marginBottom: "6px",
                    }}
                  >
                    <span style={{ fontWeight: 700, color: "#fde68a", whiteSpace: "nowrap" }}>
                      🔥 イベント（{(currentEventIndex % carouselSlides.length) + 1}/{carouselSlides.length}）
                    </span>
                    <span style={{ whiteSpace: "nowrap" }}>
                      📅 <strong>{activeSlide.event.date_start}</strong>
                      {activeSlide.event.date_end &&
                        activeSlide.event.date_end !== activeSlide.event.date_start &&
                        `〜${activeSlide.event.date_end}`}
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
                      📍 {activeSlide.event.prefecture}
                      {activeSlide.event.facility_name &&
                        `${activeSlide.event.prefecture ? " / " : ""}${activeSlide.event.facility_name}`}
                    </span>
                  </div>
                  <h3 style={{ fontSize: "clamp(15.5px, 4vw, 19px)", fontWeight: "bold", margin: 0, lineHeight: 1.35 }}>
                    {activeSlide.event.title}
                  </h3>
                </div>
              ) : activeSlide.kind === "news" ? (
                <div style={{ marginBottom: "10px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px 12px",
                      fontSize: "12px",
                      opacity: 0.92,
                      marginBottom: "6px",
                    }}
                  >
                    <span style={{ fontWeight: 700, color: "#93c5fd", whiteSpace: "nowrap" }}>
                      📰 縄文ニュース（{(currentEventIndex % carouselSlides.length) + 1}/{carouselSlides.length}）
                    </span>
                    <span style={{ whiteSpace: "nowrap" }}>
                      <strong>{activeSlide.news.published_at}</strong>
                    </span>
                    <span style={{ whiteSpace: "nowrap", opacity: 0.9 }}>
                      {activeSlide.news.category} ・ {activeSlide.news.source_name}
                    </span>
                    {activeSlide.news.prefecture && (
                      <span style={{ whiteSpace: "nowrap" }}>📍 {activeSlide.news.prefecture}</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: "clamp(15.5px, 4vw, 19px)", fontWeight: "bold", margin: 0, lineHeight: 1.35 }}>
                    {activeSlide.news.title}
                  </h3>
                </div>
              ) : (
                <div style={{ marginBottom: "10px" }}>
                  <div style={{ fontSize: "12px", color: "#fde68a", fontWeight: 700, marginBottom: "4px" }}>
                    🎮 無料ブラウザゲーム・登録不要（{(currentEventIndex % carouselSlides.length) + 1}/{carouselSlides.length}）
                  </div>
                  <h3 style={{ fontSize: "clamp(16px, 4vw, 20px)", fontWeight: 800, margin: "0 0 4px", lineHeight: 1.3 }}>
                    縄文サバイバーで1万年を生き抜こう！
                  </h3>
                  <p style={{ fontSize: "12.5px", opacity: 0.9, margin: 0, lineHeight: 1.45 }}>
                    全国の縄文遺跡を巡りながら狩猟・採集・土偶の力で生き残るサバイバルアクション！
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
                ) : activeSlide.kind === "news" ? (
                  <Link
                    href="/news"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      backgroundColor: "white",
                      color: "#1E293B",
                      padding: "9px 18px",
                      borderRadius: "999px",
                      fontWeight: "bold",
                      fontSize: "13.5px",
                      whiteSpace: "nowrap",
                      textDecoration: "none",
                      display: "inline-block",
                    }}
                  >
                    ニュース一覧を見る →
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
          </section>
        )}

        {/* ── 2. 遺跡一覧 ── */}
        <section className={`${styles.section} container`}>
          <h2 style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 }}>
            全国の縄文遺跡・博物館一覧（全{facilitiesData.length}件）
          </h2>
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
                    <option value="">🗾 都道府県（全国{facilitiesData.length}）</option>
                    {Object.entries(REGION_LABELS).map(([key, label]) => {
                      const count = regionCounts[key];
                      if (!count) return null;
                      const prefs = Object.entries(prefCountsByRegion[key] || {}).sort(
                        (a, b) => b[1] - a[1]
                      );
                      return (
                        <optgroup key={key} label={`${label}（${count}件）`}>
                          <option value={`region:${key}`}>{label}すべて（{count}件）</option>
                          {prefs.map(([pref, pCount]) => (
                            <option key={pref} value={`pref:${pref}`}>
                              　{pref}（{pCount}件）
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                </div>

                <div className={styles.filterSelectWrap}>
                  <select
                    aria-label="種類で絞り込む"
                    value={selectedType === "special:world_or_kokuhou" ? "" : selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="">🏛 種類（すべて）</option>
                    <optgroup label="施設タイプ（遺跡／博物館）">
                      {FACILITY_TYPE_ORDER.map((ft) => {
                        const meta = FACILITY_TYPE_META[ft];
                        const cnt = facilityTypeCounts[ft] || 0;
                        if (!cnt) return null;
                        return (
                          <option key={`ftype:${ft}`} value={`ftype:${ft}`}>
                            {meta.icon} {meta.shortLabel}（{cnt}件）
                          </option>
                        );
                      })}
                    </optgroup>
                    <optgroup label="特徴・テーマ">
                      {allTags
                        .slice()
                        .sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0))
                        .map((tag) => (
                          <option key={tag} value={tag}>
                            {tag}（{tagCounts[tag] || 0}件）
                          </option>
                        ))}
                    </optgroup>
                  </select>
                </div>
              </div>
            </div>

            {/* 2段目: ショートカット列（自然な折り返し） */}
            <div className={styles.quickTagRow}>
              <div className={styles.specialNavLinks}>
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
                <Link href="/pref" className={styles.mapGuideLink}>
                  🗾 都道府県別
                </Link>
                <button
                  type="button"
                  onClick={handleToggleLocationSort}
                  className={`${styles.nearPillBtn} ${sortByDistance ? styles.nearPillBtnActive : ""}`}
                  aria-pressed={sortByDistance}
                >
                  {sortByDistance ? "📍 近くの遺跡 ✓" : "📍 近くの遺跡"}
                </button>
                <Link href="/courses" className={styles.mapGuideLink}>
                  🚃 モデルコース
                </Link>
                <Link href="/stamps" className={styles.stampGuideLink}>
                  📒 スタンプ帳
                </Link>
              </div>
            </div>

            {/* 絞り込み中ステータス */}
            {hasActiveFilters && (
              <div className={styles.filterStatusRow}>
                <span>
                  {selectedPrefecture ? `${selectedPrefecture} / ` : ""}
                  該当 <strong>{displayedFacilities.length}</strong> 件
                </span>
                <button type="button" onClick={resetAllFilters} className={styles.filterResetBtn}>
                  条件をリセット
                </button>
              </div>
            )}
          </div>
          {locationError && <p className={styles.errorText}>{locationError}</p>}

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
                            {ftMeta.icon} {ftMeta.shortLabel}
                          </span>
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
                        {facility.tags
                          .filter((tag: string) => tag === "世界遺産" || tag === "国宝")
                          .map((tag: string) => (
                            <span key={tag} className={styles.cardTag}>
                              {tag === "世界遺産" ? "🌍 世界遺産" : "👑 国宝"}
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
