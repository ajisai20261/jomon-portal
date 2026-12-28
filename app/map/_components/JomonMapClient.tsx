'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import 'leaflet/dist/leaflet.css';
import type LType from 'leaflet';
import { getFacilityTypeMeta } from '@/app/data/facilityTypes';
import styles from '../page.module.css';

export interface MapFacility {
  id: string;
  name: string;
  prefecture: string;
  region: string;
  lat: number;
  lng: number;
  tags: string[];
  facilityType?: string;
  description?: string;
  thumbnail?: string;
}

const REGION_VIEWS: Record<string, { label: string; center: [number, number]; zoom: number; color: string }> = {
  '': { label: '全国', center: [37.8, 137.8], zoom: 5, color: '#b8401a' },
  Hokkaido: { label: '北海道', center: [42.8, 142.3], zoom: 7, color: '#0284c7' },
  Tohoku: { label: '東北', center: [39.6, 140.7], zoom: 7, color: '#2563eb' },
  Kanto: { label: '関東', center: [35.9, 139.8], zoom: 8, color: '#16a34a' },
  Chubu: { label: '中部', center: [36.4, 137.7], zoom: 7, color: '#ca8a04' },
  Kinki: { label: '近畿', center: [34.8, 135.6], zoom: 8, color: '#9333ea' },
  ChugokuShikoku: { label: '中国・四国', center: [34.2, 133.4], zoom: 7, color: '#ea580c' },
  KyushuOkinawa: { label: '九州・沖縄', center: [31.0, 130.0], zoom: 6, color: '#e11d48' },
};

const REGIONS = ['Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kinki', 'ChugokuShikoku', 'KyushuOkinawa'];

export default function JomonMapClient({ facilities }: { facilities: MapFacility[] }) {
  const markerCount = useMemo(
    () => facilities.filter((f) => f.facilityType === 'marker').length,
    [facilities]
  );
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [query, setQuery] = useState('');
  const [includeMarkers, setIncludeMarkers] = useState(markerCount <= 100);
  const [selectedFacility, setSelectedFacility] = useState<MapFacility | null>(null);
  const [locError, setLocError] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const [viewportTick, setViewportTick] = useState(0);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const markersLayerRef = useRef<LType.LayerGroup | null>(null);
  const userMarkerRef = useRef<LType.CircleMarker | null>(null);

  const allTags = useMemo(() => {
    const counts: Record<string, number> = {};
    facilities.forEach((f) => {
      (f.tags || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [facilities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (!Number.isFinite(f.lat) || !Number.isFinite(f.lng)) return false;
      if (!includeMarkers && f.facilityType === 'marker') return false;
      if (selectedRegion && f.region !== selectedRegion) return false;
      if (selectedTag && !(f.tags || []).includes(selectedTag)) return false;
      if (q) {
        const hay = `${f.name} ${f.prefecture} ${f.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [facilities, selectedRegion, selectedTag, query, includeMarkers]);

  // Leaflet 初期化
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!mapContainerRef.current || mapRef.current) return;
      const L = (await import('leaflet')).default;
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = L;
      const map = L.map(mapContainerRef.current, {
        center: [37.8, 137.8],
        zoom: 5,
        minZoom: 4,
        maxZoom: 17,
        zoomControl: true,
      });

      L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">国土地理院</a>',
        maxZoom: 18,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      map.on('zoomend moveend', () => {
        setViewportTick((t) => t + 1);
      });
      mapRef.current = map;
      setMapReady(true);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // ピン＆クラスタ描画（3,000件対応：広域ズーム時はピクセルグリッドで自動クラスタリング）
  useEffect(() => {
    if (!mapReady || !leafletRef.current || !markersLayerRef.current || !mapRef.current) return;
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    const zoom = map.getZoom();
    const bounds = map.getBounds().pad(0.22);
    const inView = filtered.filter((f) => bounds.contains([f.lat, f.lng]));

    const renderSingleMarker = (f: MapFacility) => {
      const isSelected = selectedFacility?.id === f.id;
      const isSpecial = (f.tags || []).includes('世界遺産') || (f.tags || []).includes('国宝');
      const regionColor = REGION_VIEWS[f.region]?.color || '#b8401a';

      const marker = L.circleMarker([f.lat, f.lng], {
        radius: isSelected ? 11 : isSpecial ? 8.5 : 6.5,
        fillColor: isSelected ? '#b8401a' : isSpecial ? '#d97706' : regionColor,
        color: isSelected ? '#ffffff' : isSpecial ? '#fef08a' : '#ffffff',
        weight: isSelected ? 3 : isSpecial ? 2.5 : 1.8,
        opacity: 1,
        fillOpacity: isSelected ? 1 : 0.9,
      });

      marker.bindTooltip(`${f.name}（${f.prefecture}）`, {
        direction: 'top',
        offset: [0, -6],
      });

      marker.on('click', () => {
        setSelectedFacility(f);
        if (mapRef.current) {
          const currentZoom = mapRef.current.getZoom();
          mapRef.current.panTo([f.lat, f.lng], { animate: true });
          if (currentZoom < 9) {
            mapRef.current.setZoom(9, { animate: true });
          }
        }
      });

      marker.addTo(layer);
    };

    // ズーム12以上（または表示件数が少ない時）は個別ピンをそのまま表示
    if (zoom >= 12 || inView.length <= 28) {
      inView.forEach(renderSingleMarker);
      return;
    }

    // ズームに応じたクラスタセル幅（px）
    const cellSize = zoom <= 6 ? 48 : zoom <= 8 ? 44 : 38;
    const cells = new Map<string, MapFacility[]>();

    for (const f of inView) {
      if (selectedFacility?.id === f.id) {
        renderSingleMarker(f);
        continue;
      }
      const pt = map.latLngToContainerPoint([f.lat, f.lng]);
      const key = `${Math.floor(pt.x / cellSize)}_${Math.floor(pt.y / cellSize)}`;
      const bucket = cells.get(key);
      if (bucket) {
        bucket.push(f);
      } else {
        cells.set(key, [f]);
      }
    }

    cells.forEach((items) => {
      if (items.length === 1) {
        renderSingleMarker(items[0]);
        return;
      }
      let sumLat = 0;
      let sumLng = 0;
      let hasSpecial = false;
      for (const it of items) {
        sumLat += it.lat;
        sumLng += it.lng;
        if ((it.tags || []).includes('世界遺産') || (it.tags || []).includes('国宝')) {
          hasSpecial = true;
        }
      }
      const avgLat = sumLat / items.length;
      const avgLng = sumLng / items.length;
      const count = items.length;
      const size = count >= 100 ? 44 : count >= 30 ? 38 : count >= 10 ? 34 : 30;
      const bg = count >= 50 ? '#9a3412' : count >= 15 ? '#b8401a' : '#2e4a22';
      const ring = hasSpecial ? '2.5px solid #fde047' : '2.5px solid #ffffff';

      const icon = L.divIcon({
        className: 'jomon-cluster-icon',
        html: `<div style="width:${size}px;height:${size}px;border-radius:999px;background:${bg};color:#fff;border:${ring};box-shadow:0 3px 10px rgba(0,0,0,0.32);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${count >= 100 ? 12 : 13}px;line-height:1;cursor:pointer;">${count}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const clusterMarker = L.marker([avgLat, avgLng], { icon });
      clusterMarker.bindTooltip(`${count}件の縄文スポット（タップして拡大）`, {
        direction: 'top',
        offset: [0, -size / 2],
      });
      clusterMarker.on('click', () => {
        const clusterBounds = L.latLngBounds(items.map((it) => [it.lat, it.lng] as [number, number]));
        if (clusterBounds.isValid()) {
          map.fitBounds(clusterBounds, {
            padding: [52, 52],
            maxZoom: Math.min(zoom + 3, 14),
            animate: true,
          });
        } else {
          map.setView([avgLat, avgLng], Math.min(zoom + 2, 14), { animate: true });
        }
      });
      clusterMarker.addTo(layer);
    });
  }, [filtered, mapReady, selectedFacility, viewportTick]);

  const handleRegionChange = (region: string) => {
    setSelectedRegion(region);
    const view = REGION_VIEWS[region] || REGION_VIEWS[''];
    if (mapRef.current) {
      mapRef.current.flyTo(view.center, view.zoom, { duration: 0.7 });
    }
  };

  const handleLocateMe = () => {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError('お使いのブラウザは位置情報に対応していません。');
      return;
    }

    const onSuccess = (pos: GeolocationPosition) => {
      const { latitude, longitude } = pos.coords;
      const map = mapRef.current;
      const L = leafletRef.current;
      if (map && L) {
        if (userMarkerRef.current) {
          userMarkerRef.current.remove();
        }
        userMarkerRef.current = L.circleMarker([latitude, longitude], {
          radius: 9,
          fillColor: '#2563eb',
          color: '#ffffff',
          weight: 3,
          fillOpacity: 0.95,
        })
          .bindTooltip('現在地')
          .addTo(map);
        map.flyTo([latitude, longitude], 10, { duration: 0.9 });
      }
    };

    const onFinalError = () => {
      setLocError('現在地を取得できませんでした。ブラウザの位置情報設定をご確認ください。');
    };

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

  return (
    <>
      <div className={styles.controls}>
        <select
          aria-label="地域で絞り込む"
          value={selectedRegion}
          onChange={(e) => handleRegionChange(e.target.value)}
          className={styles.select}
        >
          <option value="">🗾 全国エリア</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {REGION_VIEWS[r].label}
            </option>
          ))}
        </select>

        <select
          aria-label="種類・特徴で絞り込む"
          value={selectedTag}
          onChange={(e) => setSelectedTag(e.target.value)}
          className={styles.select}
        >
          <option value="">🏛 すべての種類</option>
          {allTags.map(([tag, cnt]) => (
            <option key={tag} value={tag}>
              {tag}（{cnt}件）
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

        <button type="button" onClick={handleLocateMe} className={styles.locBtn}>
          📍 現在地へ移動
        </button>

        {markerCount > 0 && (
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              color: '#4a3f35',
              cursor: 'pointer',
              padding: '6px 10px',
              background: '#fffaf3',
              border: '1px solid #e2d5c3',
              borderRadius: 8,
            }}
          >
            <input
              type="checkbox"
              checked={includeMarkers}
              onChange={(e) => setIncludeMarkers(e.target.checked)}
            />
            🪧 看板・記念碑も含める（{markerCount}件）
          </label>
        )}
      </div>

      {locError && <p className={styles.errorMsg}>{locError}</p>}

      <div className={styles.statusBar}>
        <span>
          表示中：<strong>{filtered.length}</strong> / {facilities.length} 遺跡（ピンをタップすると詳細カードが開きます）
        </span>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDotGold} />
            世界遺産・国宝
          </span>
          {REGIONS.map((r) => (
            <span key={r} className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: REGION_VIEWS[r].color }}
              />
              {REGION_VIEWS[r].label}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.mapWrap}>
        <div ref={mapContainerRef} className={styles.mapCanvas} />

        {selectedFacility && (
          <div className={styles.previewCard} role="region" aria-label="選択中の遺跡">
            <button
              type="button"
              className={styles.previewClose}
              onClick={() => setSelectedFacility(null)}
              aria-label="閉じる"
            >
              ×
            </button>
            <div className={styles.previewThumbWrap}>
              <img
                src={selectedFacility.thumbnail || '/images/survivor-icons/landmark_village.png'}
                alt={selectedFacility.name}
                className={styles.previewThumb}
              />
            </div>
            <div className={styles.previewBody}>
              <div className={styles.previewMeta}>
                {(() => {
                  const ftMeta = getFacilityTypeMeta(selectedFacility.facilityType);
                  return (
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '1px 7px',
                        borderRadius: '999px',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        backgroundColor: ftMeta.bg,
                        color: ftMeta.color,
                        border: `1px solid ${ftMeta.border}`,
                        marginRight: '6px',
                        verticalAlign: 'middle',
                      }}
                    >
                      {ftMeta.icon} {ftMeta.shortLabel}
                    </span>
                  );
                })()}
                📍 {selectedFacility.prefecture}（{REGION_VIEWS[selectedFacility.region]?.label || selectedFacility.region}）
                {selectedFacility.tags?.length > 0 && ` ／ ${selectedFacility.tags.slice(0, 2).join('・')}`}
              </div>
              <h2 className={styles.previewTitle}>{selectedFacility.name}</h2>
              {selectedFacility.description && (
                <p className={styles.previewDesc}>{selectedFacility.description}</p>
              )}
              <div className={styles.previewActions}>
                <Link href={`/facility/${selectedFacility.id}`} className={styles.btnPrimary}>
                  施設の詳細を見る →
                </Link>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedFacility.lat},${selectedFacility.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSub}
                >
                  🗺 Googleマップ ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
