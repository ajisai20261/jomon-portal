export interface PrefectureInfo {
  slug: string;
  name: string;
  shortName: string;
  region: string;
  regionLabel: string;
}

export const PREFECTURES: PrefectureInfo[] = [
  // 北海道
  { slug: 'hokkaido', name: '北海道', shortName: '北海道', region: 'Hokkaido', regionLabel: '北海道' },
  // 東北
  { slug: 'aomori', name: '青森県', shortName: '青森', region: 'Tohoku', regionLabel: '東北' },
  { slug: 'iwate', name: '岩手県', shortName: '岩手', region: 'Tohoku', regionLabel: '東北' },
  { slug: 'miyagi', name: '宮城県', shortName: '宮城', region: 'Tohoku', regionLabel: '東北' },
  { slug: 'akita', name: '秋田県', shortName: '秋田', region: 'Tohoku', regionLabel: '東北' },
  { slug: 'yamagata', name: '山形県', shortName: '山形', region: 'Tohoku', regionLabel: '東北' },
  { slug: 'fukushima', name: '福島県', shortName: '福島', region: 'Tohoku', regionLabel: '東北' },
  // 関東
  { slug: 'ibaraki', name: '茨城県', shortName: '茨城', region: 'Kanto', regionLabel: '関東' },
  { slug: 'tochigi', name: '栃木県', shortName: '栃木', region: 'Kanto', regionLabel: '関東' },
  { slug: 'gunma', name: '群馬県', shortName: '群馬', region: 'Kanto', regionLabel: '関東' },
  { slug: 'saitama', name: '埼玉県', shortName: '埼玉', region: 'Kanto', regionLabel: '関東' },
  { slug: 'chiba', name: '千葉県', shortName: '千葉', region: 'Kanto', regionLabel: '関東' },
  { slug: 'tokyo', name: '東京都', shortName: '東京', region: 'Kanto', regionLabel: '関東' },
  { slug: 'kanagawa', name: '神奈川県', shortName: '神奈川', region: 'Kanto', regionLabel: '関東' },
  // 中部
  { slug: 'niigata', name: '新潟県', shortName: '新潟', region: 'Chubu', regionLabel: '中部' },
  { slug: 'toyama', name: '富山県', shortName: '富山', region: 'Chubu', regionLabel: '中部' },
  { slug: 'ishikawa', name: '石川県', shortName: '石川', region: 'Chubu', regionLabel: '中部' },
  { slug: 'fukui', name: '福井県', shortName: '福井', region: 'Chubu', regionLabel: '中部' },
  { slug: 'yamanashi', name: '山梨県', shortName: '山梨', region: 'Chubu', regionLabel: '中部' },
  { slug: 'nagano', name: '長野県', shortName: '長野', region: 'Chubu', regionLabel: '中部' },
  { slug: 'gifu', name: '岐阜県', shortName: '岐阜', region: 'Chubu', regionLabel: '中部' },
  { slug: 'shizuoka', name: '静岡県', shortName: '静岡', region: 'Chubu', regionLabel: '中部' },
  { slug: 'aichi', name: '愛知県', shortName: '愛知', region: 'Chubu', regionLabel: '中部' },
  // 近畿
  { slug: 'mie', name: '三重県', shortName: '三重', region: 'Kinki', regionLabel: '近畿' },
  { slug: 'shiga', name: '滋賀県', shortName: '滋賀', region: 'Kinki', regionLabel: '近畿' },
  { slug: 'kyoto', name: '京都府', shortName: '京都', region: 'Kinki', regionLabel: '近畿' },
  { slug: 'osaka', name: '大阪府', shortName: '大阪', region: 'Kinki', regionLabel: '近畿' },
  { slug: 'hyogo', name: '兵庫県', shortName: '兵庫', region: 'Kinki', regionLabel: '近畿' },
  { slug: 'nara', name: '奈良県', shortName: '奈良', region: 'Kinki', regionLabel: '近畿' },
  { slug: 'wakayama', name: '和歌山県', shortName: '和歌山', region: 'Kinki', regionLabel: '近畿' },
  // 中国・四国
  { slug: 'tottori', name: '鳥取県', shortName: '鳥取', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'shimane', name: '島根県', shortName: '島根', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'okayama', name: '岡山県', shortName: '岡山', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'hiroshima', name: '広島県', shortName: '広島', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'yamaguchi', name: '山口県', shortName: '山口', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'tokushima', name: '徳島県', shortName: '徳島', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'kagawa', name: '香川県', shortName: '香川', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'ehime', name: '愛媛県', shortName: '愛媛', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  { slug: 'kochi', name: '高知県', shortName: '高知', region: 'ChugokuShikoku', regionLabel: '中国・四国' },
  // 九州・沖縄
  { slug: 'fukuoka', name: '福岡県', shortName: '福岡', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'saga', name: '佐賀県', shortName: '佐賀', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'nagasaki', name: '長崎県', shortName: '長崎', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'kumamoto', name: '熊本県', shortName: '熊本', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'oita', name: '大分県', shortName: '大分', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'miyazaki', name: '宮崎県', shortName: '宮崎', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'kagoshima', name: '鹿児島県', shortName: '鹿児島', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
  { slug: 'okinawa', name: '沖縄県', shortName: '沖縄', region: 'KyushuOkinawa', regionLabel: '九州・沖縄' },
];

export const REGION_GROUPS: Array<{ key: string; label: string }> = [
  { key: 'Hokkaido', label: '北海道' },
  { key: 'Tohoku', label: '東北' },
  { key: 'Kanto', label: '関東' },
  { key: 'Chubu', label: '中部' },
  { key: 'Kinki', label: '近畿' },
  { key: 'ChugokuShikoku', label: '中国・四国' },
  { key: 'KyushuOkinawa', label: '九州・沖縄' },
];

const BY_SLUG = new Map(PREFECTURES.map((p) => [p.slug, p]));
const BY_NAME = new Map(PREFECTURES.map((p) => [p.name, p]));

export function getPrefBySlug(slug: string): PrefectureInfo | undefined {
  return BY_SLUG.get(slug.toLowerCase());
}

export function getPrefByName(name: string): PrefectureInfo | undefined {
  return BY_NAME.get(name);
}
