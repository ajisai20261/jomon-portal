export interface CourseStop {
  facilityId: string;
  timeSlot: string;
  stayDuration: string;
  highlight: string;
  moveNote?: string;
}

export interface JomonCourse {
  slug: string;
  areaBadge: string;
  title: string;
  subtitle: string;
  duration: string;
  transportMode: 'train_ok' | 'car_recommended' | 'both';
  transportLabel: string;
  bestFor: string;
  summary: string;
  transitTip: string;
  stops: CourseStop[];
}

export const JOMON_COURSES: JomonCourse[] = [
  {
    slug: 'yatsugatake-dogu',
    areaBadge: '長野・山梨｜中部高地',
    title: '八ヶ岳・国宝土偶2体と「縄文アート」を巡る日帰りコース',
    subtitle: '縄文のビーナス・仮面の女神の実物から出土地の縄文公園、水煙文土器・釈迦堂土偶まで一気見！',
    duration: '日帰り（約6〜7時間）',
    transportMode: 'car_recommended',
    transportLabel: '🚗 車・レンタカー推奨（茅野駅からバス併用も可）',
    bestFor: '土偶ファン・国宝めぐり・日帰りドライブ',
    summary:
      '日本屈指の縄文中期文化が花開いた八ヶ岳山麓を巡る王道ルート。茅野市尖石縄文考古館で2体の国宝土偶と対面したあと、すぐ近くの出土地「中ッ原遺跡（縄文公園）」を訪れ、さらに井戸尻・釈迦堂へ足を延ばせば、1日で縄文造形の最高峰を体感できます。',
    transitTip:
      '車なら中央道・諏訪ICまたは諏訪南IC起点で各スポット間は10〜35分ほど。電車利用の場合はJR茅野駅からバスで「尖石考古館」と「中ッ原遺跡（花蒔入口）」の2カ所を半日で巡るのがおすすめです。',
    stops: [
      {
        facilityId: '002',
        timeSlot: '10:00',
        stayDuration: '滞在目安 90分',
        highlight: '国宝「縄文のビーナス」と「仮面の女神」の2体に同時対面！屋外の復元住居も必見。',
        moveNote: '車で約10分（約4km）',
      },
      {
        facilityId: '151',
        timeSlot: '11:45',
        stayDuration: '滞在目安 30分',
        highlight: '「仮面の女神」が出土した発掘現場を再現した縄文公園。八ヶ岳の雄大な景色とともに体感。',
        moveNote: '車で約25分（富士見町方面へ）',
      },
      {
        facilityId: '005',
        timeSlot: '13:30',
        stayDuration: '滞在目安 60分',
        highlight: '神話的な文様を刻む「水煙文土器」や「顔面把手付土器」など中部高地ならではの造形美。',
        moveNote: '中央道経由で車で約40分（時間に余裕があれば）',
      },
      {
        facilityId: '037',
        timeSlot: '15:15',
        stayDuration: '滞在目安 60分',
        highlight: '1,116個もの土偶（国重文）が並ぶ圧巻の展示室。中央道・釈迦堂PAからも徒歩でアクセス可能。',
      },
    ],
  },
  {
    slug: 'aomori-world-heritage',
    areaBadge: '青森県｜世界遺産',
    title: '青森・世界遺産「北東北の縄文」王道1泊2日コース',
    subtitle: '三内丸山遺跡の巨大集落からストーンサークル、国宝「合掌土偶」の是川縄文館まで完全制覇！',
    duration: '1泊2日',
    transportMode: 'both',
    transportLabel: '🚃 電車・バス＋🚗 車どちらもOK',
    bestFor: '世界遺産めぐり・はじめての青森縄文旅',
    summary:
      '世界遺産「北海道・北東北の縄文遺跡群」のハイライトを青森県内で凝縮して巡る定番ルート。1日目は青森市内で巨大集落と環状列石を巡り、2日目は八戸へ移動して国宝「合掌土偶」と縄文漆器の名品に出会います。',
    transitTip:
      '1日目の三内丸山遺跡はJR新青森駅・青森駅からシャトルバス「ねぶたん号」で楽々アクセス可能。小牧野遺跡は冬季閉鎖（11月中旬〜4月下旬）があるため、春〜秋の訪問がベストです。',
    stops: [
      {
        facilityId: '001',
        timeSlot: '1日目 10:00',
        stayDuration: '滞在目安 2〜3時間',
        highlight: '日本最大級の縄文集落。大型掘立柱建物や竪穴住居、さんまるミュージアムと体験工房を満喫。',
        moveNote: '車で約30分（市街地から南東へ）',
      },
      {
        facilityId: '013',
        timeSlot: '1日目 14:30',
        stayDuration: '滞在目安 60分',
        highlight: '独特の「小牧野式配列」で組まれた直径55mの環状列石。ガイダンス施設「縄文の学び舎」も併設。',
        moveNote: '翌朝、新幹線または車で八戸エリアへ移動（約1〜1.5時間）',
      },
      {
        facilityId: '004',
        timeSlot: '2日目 10:00',
        stayDuration: '滞在目安 90分',
        highlight: '国宝「合掌土偶」の実物展示と、鮮やかな赤漆の縄文工芸品（国重文）をじっくり鑑賞。',
      },
    ],
  },
  {
    slug: 'tokyo-chiba-train',
    areaBadge: '東京・千葉｜車なしOK',
    title: '電車で行ける！首都圏の縄文＆巨大貝塚 日帰りコース',
    subtitle: '車なし・公共交通だけでOK！都心のカキ水産加工場から日本最大級の加曽利貝塚まで巡る週末旅。',
    duration: '半日〜日帰り（約4〜6時間）',
    transportMode: 'train_ok',
    transportLabel: '🚃 電車・モノレールだけで完結（車なしOK）',
    bestFor: '週末のお出かけ・子連れ・車なし派',
    summary:
      '実は東京湾周辺は世界有数の貝塚密集地帯！JRやモノレールなど公共交通だけで気軽にアクセスできる首都圏の名スポットを組み合わせたコースです。すべて屋内展示があるため雨の日のプランにもおすすめです。',
    transitTip:
      '北区・王子（飛鳥山）からJR総武線・千葉都市モノレール経由で千葉・加曽利貝塚へは約1時間15分。時間や体力に合わせて「東京エリアのみ」「千葉エリアのみ」の半日プランにも調整しやすいルートです。',
    stops: [
      {
        facilityId: '156',
        timeSlot: '10:00',
        stayDuration: '滞在目安 60分',
        highlight: 'JR王子駅徒歩5分！飛鳥山博物館で「カキ・ハマグリの巨大水産加工場」中里貝塚の剥ぎ取り標本を見学。',
        moveNote: 'JR京浜東北線→総武線快速→千葉都市モノレール「桜木駅」徒歩15分（約75分）',
      },
      {
        facilityId: '003',
        timeSlot: '13:00',
        stayDuration: '滞在目安 90分',
        highlight: '特別史跡・日本最大級の貝塚！貝層断面観覧施設は迫力満点で、入館無料・体験イベントも充実。',
        moveNote: '（別日や西東京方面なら）京王・小田急「多摩センター駅」徒歩5分の東京都埋文センターもおすすめ',
      },
      {
        facilityId: '082',
        timeSlot: '別案・西東京ルート',
        stayDuration: '滞在目安 60〜90分',
        highlight: '多摩センター駅徒歩5分。復元された「縄文の村」の竪穴住居と充実した展示室が無料で楽しめます。',
      },
    ],
  },
  {
    slug: 'hakodate-jomon',
    areaBadge: '北海道・道南｜世界遺産',
    title: '函館・国宝「中空土偶」と世界遺産・北の縄文1泊2日コース',
    subtitle: '北海道初の国宝土偶と、道の駅併設のミュージアム・2つの世界遺産遺跡を巡る海辺の旅。',
    duration: '1泊2日（函館市内観光と併用OK）',
    transportMode: 'car_recommended',
    transportLabel: '🚗 レンタカー推奨（函館中心部から約50分）',
    bestFor: '函館旅行の＋1日・国宝土偶・世界遺産',
    summary:
      '函館観光とあわせて楽しめる南茅部（みなみかやべ）エリアの縄文集中ルート。国宝「中空土偶」を展示する縄文文化交流センターを拠点に、すぐ近くの世界遺産構成資産2遺跡を効率よく巡れます。',
    transitTip:
      '3スポットは半径数km圏内にまとまっているため、函館中心部からレンタカーを使えば半日〜1日で無理なく周遊できます。道の駅「縄文ロマン 南かやべ」が併設されており休憩・食事も便利です。',
    stops: [
      {
        facilityId: '031',
        timeSlot: '10:00',
        stayDuration: '滞在目安 90分',
        highlight: '北海道初の国宝「中空土偶（カックウ）」の実物を間近で鑑賞。精巧な文様と薄手の造形は必見。',
        moveNote: '車で約5分（道の駅隣接エリア）',
      },
      {
        facilityId: '016',
        timeSlot: '11:45',
        stayDuration: '滞在目安 45分',
        highlight: '世界遺産構成資産。子どもの足形を押した「足形付土版」や国内最大級の盛り土遺構を体感。',
        moveNote: '車で約10分（海沿いルート）',
      },
      {
        facilityId: '010',
        timeSlot: '13:30',
        stayDuration: '滞在目安 60分',
        highlight: '深さ2mを超える大型竪穴建物が復元された世界遺産集落。海の幸に支えられた北の縄文を学べます。',
      },
    ],
  },
  {
    slug: 'south-kyushu-early',
    areaBadge: '鹿児島県｜縄文草創期',
    title: '南九州・日本最古級の定住集落と火山の大地コース',
    subtitle: '桜島・霧島を望む9,500年前のムラ「上野原縄文の森」と、1万2,000年前の草創期遺跡を巡る旅。',
    duration: '1泊2日（鹿児島空港起点）',
    transportMode: 'car_recommended',
    transportLabel: '🚗 レンタカー推奨（鹿児島空港から好アクセス）',
    bestFor: '縄文のはじまりを知りたい方・九州ドライブ',
    summary:
      '東日本より一足早く定住生活が始まった南九州の「縄文草創期〜早期」を体感するコース。火山灰層（鬼界アカホヤなど）と向き合いながら暮らした南の縄文人の知恵を、大型公園と郷土資料館で深く学べます。',
    transitTip:
      '鹿児島空港から上野原縄文の森までは車で約35〜40分。1日目に霧島・上野原エリアを満喫し、2日目に薩摩半島（南さつま市）へ足を延ばすドライブプランが快適です。',
    stops: [
      {
        facilityId: '008',
        timeSlot: '1日目 10:30',
        stayDuration: '滞在目安 2時間',
        highlight: '約9,500年前の大規模定住集落。復元竪穴住居や地層観察館、火起こし・土器づくり体験が充実。',
        moveNote: '翌朝、鹿児島市内経由で南さつま市へ車で約1.5時間',
      },
      {
        facilityId: '169',
        timeSlot: '2日目 10:30',
        stayDuration: '滞在目安 60分',
        highlight: '約1万2,000年前（草創期）の「舟形配石炉」や煙道付炉穴が出土。加世田郷土資料館とあわせて見学。',
      },
    ],
  },
];
