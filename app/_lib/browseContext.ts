'use client';

export interface BrowseFacilityItem {
  id: string;
  name: string;
  prefecture: string;
  distanceKm?: number;
}

export interface BrowseContextPayload {
  label: string;
  items: BrowseFacilityItem[];
  savedAt: number;
}

export interface TopFilterState {
  searchQuery: string;
  selectedFacilityType?: string;
  selectedType: string;
  selectedRegion: string;
  selectedPrefecture: string;
  includeArchive?: boolean;
  sortByDistance: boolean;
  userLocation: { lat: number; lng: number } | null;
  currentPage: number;
}

const BROWSE_CONTEXT_KEY = 'jomon_browse_context_v1';
const TOP_FILTER_STATE_KEY = 'jomon_top_filter_state_v1';

export function saveBrowseContext(label: string, items: BrowseFacilityItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: BrowseContextPayload = {
      label,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        prefecture: item.prefecture,
        ...(typeof item.distanceKm === 'number' && Number.isFinite(item.distanceKm)
          ? { distanceKm: Math.round(item.distanceKm * 10) / 10 }
          : {}),
      })),
      savedAt: Date.now(),
    };
    window.sessionStorage.setItem(BROWSE_CONTEXT_KEY, JSON.stringify(payload));
  } catch {
    // sessionStorage unavailable or quota exceeded
  }
}

export function loadBrowseContext(): BrowseContextPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(BROWSE_CONTEXT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BrowseContextPayload>;
    if (!Array.isArray(parsed.items) || parsed.items.length === 0) return null;
    return {
      label: typeof parsed.label === 'string' ? parsed.label : '',
      items: parsed.items,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : 0,
    };
  } catch {
    return null;
  }
}

export function clearBrowseContext(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(BROWSE_CONTEXT_KEY);
  } catch {
    // ignore
  }
}

export function saveTopFilterState(state: TopFilterState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(TOP_FILTER_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadTopFilterState(): TopFilterState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(TOP_FILTER_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TopFilterState>;
    const rawSelectedType = typeof parsed.selectedType === 'string' ? parsed.selectedType : '';
    const isLegacyFtype = rawSelectedType.startsWith('ftype:');
    return {
      searchQuery: typeof parsed.searchQuery === 'string' ? parsed.searchQuery : '',
      selectedFacilityType:
        typeof parsed.selectedFacilityType === 'string'
          ? parsed.selectedFacilityType
          : isLegacyFtype
            ? rawSelectedType.slice('ftype:'.length)
            : '',
      selectedType: isLegacyFtype ? '' : rawSelectedType,
      selectedRegion: typeof parsed.selectedRegion === 'string' ? parsed.selectedRegion : '',
      selectedPrefecture: typeof parsed.selectedPrefecture === 'string' ? parsed.selectedPrefecture : '',
      includeArchive: Boolean(parsed.includeArchive),
      sortByDistance: Boolean(parsed.sortByDistance),
      userLocation:
        parsed.userLocation &&
        typeof parsed.userLocation.lat === 'number' &&
        typeof parsed.userLocation.lng === 'number'
          ? { lat: parsed.userLocation.lat, lng: parsed.userLocation.lng }
          : null,
      currentPage:
        typeof parsed.currentPage === 'number' && parsed.currentPage >= 1
          ? Math.floor(parsed.currentPage)
          : 1,
    };
  } catch {
    return null;
  }
}

export function clearTopFilterState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(TOP_FILTER_STATE_KEY);
  } catch {
    // ignore
  }
}
