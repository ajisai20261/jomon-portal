export type FacilityType = 'both' | 'museum' | 'maibun' | 'park' | 'marker' | 'archive';

export interface FacilityTypeMeta {
  key: FacilityType;
  shortLabel: string;
  label: string;
  icon: string;
  bg: string;
  color: string;
  border: string;
  description: string;
}

export const FACILITY_TYPE_META: Record<FacilityType, FacilityTypeMeta> = {
  both: {
    key: 'both',
    shortLabel: '遺跡＋展示館',
    label: '遺跡＋展示館',
    icon: '🏕',
    bg: '#eef6f0',
    color: '#215a32',
    border: '#b8dcc0',
    description: '復元住居や史跡公園と、出土品を展示するガイダンス施設・博物館が現地で一体になったスポット',
  },
  museum: {
    key: 'museum',
    shortLabel: '博物館・資料館',
    label: '博物館・資料館',
    icon: '🏛',
    bg: '#eef4fb',
    color: '#1a4d7c',
    border: '#b8d2ec',
    description: '縄文土器・土偶・石器などの実物資料を屋内でじっくり鑑賞できる博物館・考古館・郷土資料館',
  },
  maibun: {
    key: 'maibun',
    shortLabel: '埋文センター',
    label: '埋蔵文化財センター',
    icon: '🔍',
    bg: '#f4effa',
    color: '#5b2d82',
    border: '#d4c0eb',
    description: '最新の発掘調査成果の展示や収蔵資料・体験学習が充実した埋蔵文化財センター・調査事務所',
  },
  park: {
    key: 'park',
    shortLabel: '史跡公園',
    label: '史跡・遺跡公園',
    icon: '⛰',
    bg: '#fdf5e8',
    color: '#8a5314',
    border: '#ebd1a7',
    description: '竪穴住居や貝塚・洞窟などの現地遺構が公園として整備され、開放的に見学できるスポット',
  },
  marker: {
    key: 'marker',
    shortLabel: '史跡現地',
    label: '史跡現地（案内板等）',
    icon: '🪧',
    bg: '#f6f2ec',
    color: '#5c4a38',
    border: '#d8ccb8',
    description: '案内板・石碑・発掘現地など史跡本体がある場所（出土品は近隣の博物館・資料館等で展示）',
  },
  archive: {
    key: 'archive',
    shortLabel: '遺跡アーカイブ',
    label: '遺跡アーカイブ（現地非公開）',
    icon: '📜',
    bg: '#f1f5f9',
    color: '#475569',
    border: '#cbd5e1',
    description: '宅地化・湖底・保存等のため現地見学は不可ですが、出土品が博物館・資料館等で公開されている重要遺跡の記録',
  },
};

export const FACILITY_TYPE_ORDER: FacilityType[] = ['both', 'museum', 'maibun', 'park', 'marker', 'archive'];

export function getFacilityTypeMeta(type?: string): FacilityTypeMeta {
  if (type && type in FACILITY_TYPE_META) {
    return FACILITY_TYPE_META[type as FacilityType];
  }
  return FACILITY_TYPE_META.marker;
}
