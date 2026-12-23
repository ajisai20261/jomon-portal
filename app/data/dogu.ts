export type DoguAreaGroup = 'hokkaido_tohoku' | 'kanto_koshin' | 'west_tokai';

export type FacilityDisplayStatus = 'original' | 'replica' | 'site_only' | 'related';

export interface DoguFacilityLink {
  id: string;
  status: FacilityDisplayStatus;
  note?: string;
}

export interface DoguEntry {
  id: string;
  name: string;
  era: string;
  regionLabel: string;
  areaGroup: DoguAreaGroup;
  isNationalTreasure?: boolean;
  isImportantCulturalProperty?: boolean;
  icon: string;
  tagline: string;
  description: string;
  whereToSeeReal: string;
  highlights: string[];
  facilities: DoguFacilityLink[];
}

export const DOGU_ENTRIES: DoguEntry[] = [
  {
    id: 'venus',
    name: '縄文のビーナス',
    era: '縄文中期（約5,000年前）',
    regionLabel: '長野県・八ヶ岳山麓',
    areaGroup: 'kanto_koshin',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_jomon_venus_v2.png',
    tagline: '雲母がきらめく、日本初の国宝土偶',
    description:
      '長野県茅野市の棚畑遺跡からほぼ完全な形で出土した妊婦姿の土偶（高さ27cm・重さ2.14kg）。胎土に雲母（うんも）が混じっており、光に当たるとほのかに輝きます。1995年に縄文時代の遺物として初めて国宝に指定されました。',
    whereToSeeReal:
      '実物は「茅野市尖石縄文考古館」（長野県茅野市）で常設展示されています（館外貸出期間を除く）。',
    highlights: ['1995年指定・国宝第1号の土偶', '高さ27cm・自立する安定した造形', '八ヶ岳の豊かな定住文化の象徴'],
    facilities: [
      { id: '002', status: 'original', note: '国宝「縄文のビーナス」実物を常設展示' },
      { id: '005', status: 'related', note: '同じ八ヶ岳山麓の中期土偶・土器文化を体感（ビーナス本体は尖石所蔵）' },
    ],
  },
  {
    id: 'kamen',
    name: '仮面の女神',
    era: '縄文後期前半（約4,000年前）',
    regionLabel: '長野県・八ヶ岳山麓',
    areaGroup: 'kanto_koshin',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_kamen_megami.png',
    tagline: '逆三角形の仮面をつけた大型の中空国宝土偶',
    description:
      '長野県茅野市の中ッ原遺跡から出土した高さ34cm・重さ2.7kgの大型中空土偶。逆三角形の仮面を装着し、体には衣服とも刺青とも議論される緻密な渦巻き・同心円文様が刻まれています。右脚が壊れた状態で墓穴（土坑）に横たわるように埋納されており、周囲の浅鉢形土器8点も「附（つけたり）」として国宝指定されています。',
    whereToSeeReal:
      '実物は「茅野市尖石縄文考古館」（長野県茅野市）で附の土器8点とともに常設展示されています（館外貸出期間を除く）。',
    highlights: ['高さ34cm・内部が空洞の大型中空構造', '象徴的な逆三角形の仮面と緻密な文様', '尖石縄文考古館でビーナスと国宝2体を同時鑑賞可能'],
    facilities: [
      { id: '002', status: 'original', note: '国宝「仮面の女神」実物と附の土器8点を常設展示' },
      { id: '151', status: 'site_only', note: '国宝「仮面の女神」の出土地・発掘現場を再現した縄文公園' },
    ],
  },
  {
    id: 'gassho',
    name: '合掌土偶',
    era: '縄文後期後半（約3,500年前）',
    regionLabel: '青森県・八戸',
    areaGroup: 'hokkaido_tohoku',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_gassho_dogu_v2.png',
    tagline: '膝を立てて手を合わせる、祈りの国宝土偶',
    description:
      '青森県八戸市の風張1遺跡から出土（高さ19.8cm・重さ1,050g）。体育座りのように膝を立て、胸の前で両手を合わせる姿は極めて珍しく、製作当時は全身に赤色顔料が塗られていました。祈りや出産（座産）・再生への願いが込められていると考えられています。',
    whereToSeeReal:
      '実物は「八戸市埋蔵文化財センター 是川縄文館」（青森県八戸市）の常設展示室で公開されています。',
    highlights: ['完存品として国内唯一の合掌ポーズ', '天然アスファルトによる縄文時代の修復痕が残る', '製作当時は全身に赤色顔料を塗布'],
    facilities: [
      { id: '004', status: 'original', note: '国宝「合掌土偶」実物を常設展示' },
    ],
  },
  {
    id: 'chuku',
    name: '中空土偶（カックウ）',
    era: '縄文後期後半（約3,500年前）',
    regionLabel: '北海道・函館',
    areaGroup: 'hokkaido_tohoku',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_chuku_dogu_v3.png',
    tagline: '国内最大の中空構造を誇る北海道初の国宝',
    description:
      '北海道函館市の著保内野（ちょぼないの）遺跡から出土した高さ41.5cmの中空土偶。内部が空洞で薄く精巧に作られており、繊細な縄文と眉・鼻・口の優美な造形は高度な焼成技術の結晶です。2007年に北海道初の国宝に指定されました（北海道唯一の縄文国宝）。',
    whereToSeeReal:
      '原品（実物）は「函館市縄文文化交流センター」（北海道函館市）で常設展示されています。',
    highlights: ['高さ41.5cm・中空土偶として国内最大', '北海道初の国宝（北海道唯一の縄文国宝）', '愛称「茅空（カックウ）」で親しまれる'],
    facilities: [
      { id: '031', status: 'original', note: '国宝「中空土偶」原品（実物）を常設展示' },
      { id: '016', status: 'related', note: '交流センターすぐ海側に隣接する世界遺産（出土地は近隣の著保内野遺跡）' },
    ],
  },
  {
    id: 'megami',
    name: '縄文の女神',
    era: '縄文中期（約4,500年前）',
    regionLabel: '山形県・舟形町／山形市',
    areaGroup: 'hokkaido_tohoku',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_jomon_megami_v2.png',
    tagline: '高さ45cm・現存する立像土偶として日本最大の国宝',
    description:
      '山形県舟形町の西ノ前遺跡から5片（頭部・胸部・腰部・脚部）に割れた状態で出土し、接合復元された高さ45.0cmの日本最大の立像土偶。8頭身に近いすらりとしたプロポーションとデフォルメされた美しい曲線は、現代アートのような洗練さを感じさせます。',
    whereToSeeReal:
      '実物（国宝）は「山形県立博物館」（山形市・国宝展示室）で常設展示されています。地元・舟形町歴史民俗資料館では精巧なレプリカや関連出土品を展示しています。',
    highlights: ['高さ45.0cm・現存立像土偶として日本最大', '5片から接合復元された完形品', '実物は山形県立博物館（山形市）で常設展示'],
    facilities: [
      { id: '177', status: 'original', note: '国宝「縄文の女神」の実物を国宝展示室で常設展示' },
      { id: '049', status: 'replica', note: '地元・舟形町の拠点。レプリカと町内出土の関連土器・土偶を展示（実物は山形県立博物館）' },
    ],
  },
  {
    id: 'shakoki',
    name: '遮光器土偶',
    era: '縄文晩期（約3,000〜2,400年前）',
    regionLabel: '青森県・東北一帯',
    areaGroup: 'hokkaido_tohoku',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/dogu_shakoki_v3.png',
    tagline: '大きな目と華麗な装飾で最も有名な縄文土偶',
    description:
      '北方民族の雪中サングラス（遮光器）に似た大きな目が特徴的な、縄文晩期・亀ヶ岡文化を代表する土偶。大型品を中心に精巧な中空構造をもち、亀ヶ岡石器時代遺跡（高さ34.2cm）・岩手県手代森遺跡・宮城県恵比須田遺跡の出土品などが国の重要文化財に指定されています。',
    whereToSeeReal:
      '亀ヶ岡出土の代表作（重文・左脚欠損）や恵比須田出土品の実物は「東京国立博物館」所蔵（展示替えあり）。その他、手代森出土品（重文）は岩手県立博物館、亀ヶ岡出土の別個体は明治大学博物館、宮城・泉沢貝塚出土の遮光器土偶は石巻市博物館が所蔵しています。地元つがる市の「カルコ」では精巧なレプリカを展示しています。',
    highlights: ['亀ヶ岡石器時代遺跡が代表的な出土地・聖地', 'あえて脚などを欠損させて祭祀に使われた説', '重要文化財を含む名品が東北各地から出土'],
    facilities: [
      { id: '170', status: 'original', note: '亀ヶ岡出土の遮光器土偶（重文）等を所蔵（※展示替えあり）' },
      { id: '174', status: 'original', note: '手代森遺跡出土の遮光器土偶（重文）を所蔵・展示' },
      { id: '182', status: 'original', note: '亀ヶ岡出土の遮光器土偶など重要考古資料を所蔵・展示' },
      { id: '289', status: 'original', note: '泉沢貝塚出土の遮光器土偶など仙台湾北部の晩期遺物を常設展示' },
      { id: '004', status: 'original', note: '是川石器時代遺跡（亀ヶ岡文化圏）の晩期土偶実物を展示' },
      { id: '064', status: 'replica', note: '実物から型どりした精巧な遮光器土偶レプリカと亀ヶ岡文化資料を展示' },
      { id: '014', status: 'site_only', note: '代表的な出土地・世界遺産（史跡現地のため展示館はカルコを利用）' },
    ],
  },
  {
    id: 'mimizuku',
    name: 'みみずく土偶',
    era: '縄文後期後半〜晩期前半（約3,500〜2,500年前）',
    regionLabel: '埼玉県・千葉県など関東平野',
    areaGroup: 'kanto_koshin',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_mimizuku_dogu.png',
    tagline: '丸い耳飾りとフクロウのような顔が愛らしい関東のスター',
    description:
      '埼玉県の真福寺貝塚（高さ20.5cm・重文）や千葉県の余山貝塚（高さ13.2cm・重文）など、関東平野の貝塚を中心に数多く出土する土偶。大きな円盤状の耳飾りと頭頂部の突起がミミズク（フクロウ）に似ていることから名付けられました。',
    whereToSeeReal:
      '真福寺貝塚出土の重要文化財は「東京国立博物館」所蔵（展示替えあり）、余山貝塚出土の重要文化財は「辰馬考古資料館」（兵庫県・常時展示ではない）所蔵です。埼玉県立歴史と民俗の博物館やいせきぴあ茨城、加曽利貝塚博物館でも関連個体や資料を鑑賞できます。',
    highlights: ['真福寺貝塚・余山貝塚の出土品が国の重要文化財', '大きな円盤状耳飾りと丸い目・口がトレードマーク', '関東の貝塚文化を象徴する人気土偶'],
    facilities: [
      { id: '170', status: 'original', note: '真福寺貝塚出土のみみずく土偶（重文）を所蔵（※展示替えあり）' },
      { id: '180', status: 'original', note: '埼玉県内出土のみみずく土偶・縄文後晩期資料を展示' },
      { id: '198', status: 'original', note: '茨城県内出土のみみずく土偶など埋蔵文化財を無料公開' },
      { id: '003', status: 'original', note: '加曽利貝塚博物館でみみずく形土偶などの関連展示を実施（展示替えあり）' },
      { id: '039', status: 'related', note: '千葉・市川エリアの縄文後・晩期貝塚文化の拠点博物館' },
      { id: '065', status: 'site_only', note: '重要文化財みみずく土偶の出土地（史跡現地のみ・実物は東京国立博物館蔵）' },
    ],
  },
  {
    id: 'yamagata',
    name: '山形土偶',
    era: '縄文後期中葉（約4,000〜3,700年前）',
    regionLabel: '千葉県・茨城県など関東〜東北南部',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_yamagata_dogu.png',
    tagline: '山の字のように尖った頭が特徴の関東後期土偶',
    description:
      '頭部が三角形の山のように尖り、切れ長の目と吊り上がった眉を持つ縄文後期中葉の代表的な土偶。千葉・茨城の常総地域を中心に関東全域から東北南部まで広く分布し、みみずく土偶に先行する形式として知られます。',
    whereToSeeReal:
      '加曽利貝塚出土の山形土偶は「加曽利貝塚博物館」で展示（展示替えあり）。茨城県椎塚貝塚・立木貝塚出土の代表例は「東京国立博物館」、江原台遺跡出土例は「明治大学博物館」が所蔵しています。',
    highlights: ['三角形の「山形」シルエットの頭部', 'みみずく土偶に先行する関東後期の重要形式', '常総地域を中心に東日本へ広く分布'],
    facilities: [
      { id: '170', status: 'original', note: '椎塚貝塚・立木貝塚出土の山形土偶代表例を所蔵（※展示替えあり）' },
      { id: '182', status: 'original', note: '江原台遺跡出土の山形土偶等を所蔵・展示' },
      { id: '003', status: 'original', note: '加曽利貝塚出土の山形土偶を展示（展示替えあり）' },
      { id: '039', status: 'related', note: '縄文後期の標式遺跡・堀之内貝塚などの出土資料を展示' },
      { id: '058', status: 'related', note: '霞ヶ浦湖岸の縄文後期〜晩期貝塚文化の拠点資料館' },
      { id: '040', status: 'related', note: '霞ヶ浦湖岸・陸平貝塚の縄文後期〜晩期文化を展示' },
    ],
  },
  {
    id: 'heart',
    name: 'ハート形土偶',
    era: '縄文後期前半（約4,000〜3,500年前）',
    regionLabel: '群馬県・関東甲信〜東北南部',
    areaGroup: 'kanto_koshin',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/dogu_heart_v2.png',
    tagline: 'ハート型の顔に癒やされる重要文化財のユニーク土偶',
    description:
      '顔を正面から見ると愛らしいハート型に見えることから名付けられた縄文後期前半の土偶。群馬県東吾妻町の郷原遺跡から出土した高さ約30.5cmの個体（国の重要文化財）が特に有名で、南関東〜北関東・東北南部にかけて広く作られました。',
    whereToSeeReal:
      '郷原遺跡出土の重要文化財「ハート形土偶」は「東京国立博物館」（東京都・個人蔵寄託）で保管・展示されています（展示替えあり）。また仙台市博物館では大野田遺跡出土のハート型土偶など東北南部の個体も公開されています。',
    highlights: ['郷原遺跡出土品（高さ約30.5cm）が国の重要文化財', '眉と鼻が連続した独特のハート型フェイス', '関東から仙台平野まで広く分布する人気形式'],
    facilities: [
      { id: '170', status: 'original', note: '郷原遺跡出土の重要文化財「ハート形土偶」を保管・展示（※展示替えあり）' },
      { id: '290', status: 'original', note: '仙台市・大野田遺跡出土のハート型土偶などを季節替わりで展示' },
      { id: '088', status: 'related', note: '群馬の縄文後期〜晩期文化（茅野遺跡の耳飾り・土偶等）を体感できる関連施設' },
    ],
  },
  {
    id: 'shakado',
    name: '釈迦堂の土偶群',
    era: '縄文中期主体（約5,000年前）',
    regionLabel: '山梨県・甲府盆地',
    areaGroup: 'kanto_koshin',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_shakado_dogu.png',
    tagline: '1遺跡群から1,116点が出土した日本屈指の土偶の聖地',
    description:
      '山梨県の釈迦堂遺跡群からは1,116個体もの土偶が出土し（うち1,108個体が中期・重要文化財）、三内丸山遺跡に次ぐ日本第2位の出土数を誇ります。大半が破片で見つかり、同一土偶の破片が数百m離れて出土した例や分割塊作成法の痕跡から、意図的破壊による祭祀が行われていたと考えられています。',
    whereToSeeReal:
      '「釈迦堂遺跡博物館」（山梨県笛吹市）で、1,116体の土偶群をはじめとする重要文化財の実物が一斉展示されています。',
    highlights: ['1,116個体という圧倒的な出土数（重要文化財）', '離散出土・分割塊作成法が示す意図的破壊の祭祀', '釈迦堂遺跡博物館で圧巻の一斉常設展示'],
    facilities: [
      { id: '037', status: 'original', note: '1,116体の重要文化財土偶群を常設一斉展示' },
      { id: '009', status: 'related', note: '山梨県内の重文土偶（「いっちゃん」「のんさん」等）を展示する関連館' },
      { id: '005', status: 'related', note: '中部高地・八ヶ岳山麓の縄文中期土偶文化をめぐる関連館' },
    ],
  },
  {
    id: 'banjo',
    name: '板状土偶',
    era: '縄文中期〜後期（約5,000〜3,500年前）',
    regionLabel: '青森県・秋田県・北海道',
    areaGroup: 'hokkaido_tohoku',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_isedotai_dogu.png',
    tagline: '十字形など扁平な板状の体を持つ北東北・北海道の土偶',
    description:
      '板状土偶は早期・前期には東日本各地に見られましたが、他地域が立体化した中期以降も、北東北〜道央では三内丸山遺跡の大型板状土偶（高さ約32cm・重文）や伊勢堂岱遺跡の板状土偶など、扁平な造形が独自に発展・継続しました。',
    whereToSeeReal:
      '三内丸山遺跡の大型板状土偶は「さんまるミュージアム」、伊勢堂岱遺跡の板状土偶は「伊勢堂岱縄文館」で実物が常設展示されています。北海道の江別市郷土資料館や青森のつがる市森田歴史民俗資料館でも関連資料を鑑賞できます。',
    highlights: ['三内丸山遺跡からは2,000点以上の土偶が出土（日本最多）', '伊勢堂岱遺跡の環状列石周辺からも約200点が出土', '両腕を広げた十字形など扁平で力強いデザイン'],
    facilities: [
      { id: '001', status: 'original', note: 'さんまるミュージアムで大型板状土偶（重要文化財）の実物を常設展示' },
      { id: '012', status: 'original', note: '伊勢堂岱縄文館で完形復元品を含む板状土偶の実物を常設展示' },
      { id: '267', status: 'original', note: '石神遺跡出土の円筒土器群とともに津軽の土偶資料を展示' },
      { id: '240', status: 'original', note: '北海道・江別エリアの縄文〜続縄文の土偶・装身具を展示' },
      { id: '013', status: 'related', note: '北東北の環状列石と土偶祭祀の広がりを体感できる世界遺産' },
    ],
  },
  {
    id: 'kashihara',
    name: '橿原・天白の土偶（近畿）',
    era: '縄文後期中葉〜晩期（約3,500〜2,500年前）',
    regionLabel: '奈良県・三重県',
    areaGroup: 'west_tokai',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_kashihara_dogu.png',
    tagline: '東日本との交流を物語る近畿屈指の祭祀土偶',
    description:
      '土偶は東日本が中心ですが、近畿地方でも縄文後期中葉〜晩期初頭の三重県・天白遺跡（土偶75点・2023年重要文化財指定）や、縄文晩期の奈良県・橿原遺跡（200点近く出土・西日本突出）から重要な土偶が多数出土しています。',
    whereToSeeReal:
      '「奈良県立橿原考古学研究所附属博物館」および「嬉野考古館（天白遺跡）」でそれぞれ実物が展示されています。',
    highlights: ['橿原遺跡（晩期）からは東北の亀ヶ岡系土器も伴出', '天白遺跡（後期中葉〜晩期初頭）の出土品は2023年に重要文化財指定', '素朴でシャープな西日本独自の造形美'],
    facilities: [
      { id: '093', status: 'original', note: '橿原遺跡出土の縄文晩期土偶の実物を展示' },
      { id: '090', status: 'original', note: '嬉野考古館で天白遺跡出土の重要文化財土偶の実物を展示' },
    ],
  },
  {
    id: 'ikawazu',
    name: '伊川津の土偶（有髯土偶）',
    era: '縄文後期後半〜晩期（約3,500〜2,400年前）',
    regionLabel: '愛知県・渥美半島',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_ikawazu_dogu.png',
    tagline: '顎のヒゲ（または刺青）表現で名高い東海の「有髯土偶」',
    description:
      '愛知県田原市の伊川津貝塚は、埋葬人骨191体や抜歯・叉状研歯の風習で知られる東海地方を代表する大規模貝塚。明治37年（1904年）に発見された「有髯（ゆうぜん）土偶」は、顎の周囲にヒゲや刺青のような表現をもつ極めて個性的な晩期土偶です。',
    whereToSeeReal:
      '伊川津貝塚の現地には博物館がありません。「有髯土偶」の実物は「東京大学総合研究博物館」（東京都）所蔵、伊川津貝塚の出土資料および有髯土偶のレプリカは「田原市渥美郷土資料館」（愛知県田原市）で展示されています。',
    highlights: ['代名詞となる名品「有髯（ゆうぜん）土偶」の出土地', '東日本と西日本の文化が交差する渥美半島の重要拠点', '現地展示館はないため田原市渥美郷土資料館や吉胡貝塚と併訪推奨'],
    facilities: [
      { id: '186', status: 'replica', note: '伊川津貝塚の出土資料と「有髯土偶」の精巧なレプリカを展示' },
      { id: '131', status: 'site_only', note: '有髯土偶の出土地（神明社周辺の史跡現地のみ・展示施設なし）' },
      { id: '022', status: 'related', note: '同じ渥美半島三大貝塚の展示拠点（資料館「シェルマよしご」併設）' },
    ],
  },
  {
    id: 'kamikuroiwa',
    name: '上黒岩の線刻礫ヴィーナス',
    era: '縄文草創期（約14,500年前）',
    regionLabel: '愛媛県・四国山地（＋土偶のルーツ）',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_kamikuroiwa_venus.png',
    tagline: '粘土製土偶に先行する日本最古級の女性像（線刻礫）',
    description:
      '愛媛県久万高原町の上黒岩岩陰遺跡第9層（細隆線文土器伴出）から出土した、緑泥片岩の小石に長い髪・乳房・腰蓑らしき線を刻んだ「線刻礫（女神石）」。較正年代で約14,500年前（縄文草創期）に遡り、粘土製土偶の誕生以前から続く縄文の祈りの原点を伝えます。',
    whereToSeeReal:
      '隣接する「上黒岩遺跡考古館」で展示されていますが、所蔵は慶應義塾大学・愛媛大学・久万高原町等に分かれており著名な女神像にはレプリカ展示が含まれます。また毎年12月1日〜3月31日は冬季休館（毎週月曜休館）のためご注意ください。',
    highlights: ['約14,500年前（較正年代）・日本最古級の女性表現', '隣接の上黒岩遺跡考古館は12月〜3月が冬季休館', '滋賀・相谷熊原遺跡の日本最古級粘土製土偶（約13,000年前）へと繋がる系譜'],
    facilities: [
      { id: '025', status: 'replica', note: '隣接の上黒岩遺跡考古館で展示（一部レプリカ含・12/1〜3/31冬季休館）' },
      { id: '061', status: 'replica', note: '日本最古級の粘土製土偶（相谷熊原遺跡・約13,000年前）のレプリカ等を展示' },
    ],
  },
  // === 新規追加10種（北海道・東北・関東・西日本のスター土偶＆土製品） ===
  {
    id: 'jomon_kurara',
    name: '板状立脚土偶「縄文くらら」',
    era: '縄文後期（約3,500年前）',
    regionLabel: '青森県・野辺地町',
    areaGroup: 'hokkaido_tohoku',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_noheji_jomon_kurara.png',
    tagline: 'ちょこんと自立する姿が愛らしい国指定重要文化財',
    description:
      '青森県野辺地町の有戸鳥井平（4）遺跡から出土した縄文時代後期の板状立脚土偶。扁平な板状の体でありながら2本の足でしっかり自立する構造をもち、親しみやすい表情から「縄文くらら」の愛称で愛されています。',
    whereToSeeReal:
      '実物は「野辺地町立歴史民俗資料館」（青森県野辺地町）の1階考古コーナーで、同じく国重文の「赤漆塗木鉢」とともに常設展示されています。',
    highlights: ['国指定重要文化財（有戸鳥井平遺跡出土）', '扁平な板状ボディで自立する希少な立脚構造', '同館で日本最古級の螺鈿痕跡を持つ赤漆塗木鉢も同時鑑賞可能'],
    facilities: [
      { id: '268', status: 'original', note: '国重文「板状立脚土偶（縄文くらら）」と「赤漆塗木鉢」を常設展示' },
    ],
  },
  {
    id: 'keppatsu',
    name: '結髪土偶',
    era: '縄文晩期（約3,000〜2,500年前）',
    regionLabel: '山形県・秋田県など東北日本海側',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_yamagata_keppatu_dogu_v2.png',
    tagline: 'アーチ状に結い上げた髪型が象徴的な東北のオシャレ土偶',
    description:
      '頭頂部にアーチ状の髷（まげ）を結い上げたような華やかな髪型表現が特徴の縄文晩期土偶。山形県寒河江市出土の個体（高さ15cm・山形大学附属博物館蔵）や、秋田県湯沢市の鐙田遺跡出土の結髪土偶（秋田県立博物館展示）が名品として知られます。',
    whereToSeeReal:
      '寒河江市出土の結髪土偶は「山形大学附属博物館」（平日無料・公開日程要確認）、秋田・鐙田遺跡出土の結髪土偶は「秋田県立博物館」で鑑賞できます。',
    highlights: ['縄文人の洗練されたヘアスタイルを伝える造形', '山形大学附属博物館の象徴的コレクション（平日無料）', '秋田県立博物館でも東北日本海側の名品を公開'],
    facilities: [
      { id: '293', status: 'original', note: '寒河江市出土の「結髪土偶」を所蔵（※展示日程・平日開館を要確認）' },
      { id: '176', status: 'original', note: '湯沢市・鐙田遺跡出土の結髪土偶など秋田の縄文名品を展示' },
    ],
  },
  {
    id: 'ikechan',
    name: '土偶付き土器「イケちゃん」',
    era: '縄文中期中葉（約5,000年前）',
    regionLabel: '福島県・奥会津（柳津町）',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_yanaizu_ikechan_doki.png',
    tagline: '土器のフチからちょこんと顔を出す超希少な人体像把手付き土器',
    description:
      '福島県柳津町の石生前遺跡など奥会津の縄文文化を象徴する、東北南部の大木8a式としては極めて希少な「土偶付き土器（人体像把手付土器）」。深鉢の口縁に小さな土偶がちょこんと佇むユーモラスな姿から「イケちゃん」の愛称で親しまれています。',
    whereToSeeReal:
      '実物は「やないづ縄文館 〜土器とくらしのミュージアム〜」（福島県柳津町・入館無料）で、県重文の石生前遺跡出土品・火焔系土器とともに公開されています。',
    highlights: ['大木8a式としては極めて珍しい人体像把手付き土器', '入館無料で2階収蔵庫の膨大な土器群も間近に見学可能', '新潟方面との交流を物語る火焔系土器も同時展示'],
    facilities: [
      { id: '297', status: 'original', note: '土偶付き土器「イケちゃん」と県重文・石生前遺跡出土品を無料公開' },
    ],
  },
  {
    id: 'misawa_oldest',
    name: '北日本最古の土偶',
    era: '縄文早期（約8,000年前）',
    regionLabel: '青森県・三沢市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_misawa_oldest_dogu.png',
    tagline: '東北・北日本の土偶文化の幕開けを告げる素朴な古式土偶',
    description:
      '青森県三沢市から出土した、北日本における最古級の土偶。後期・晩期の華麗な遮光器土偶へと至る数千年の歴史の原点ともいえる素朴で神秘的な造形が特徴で、縄文早期の祈りの形を今に伝えています。',
    whereToSeeReal:
      '実物は「三沢市歴史民俗資料館」（青森県三沢市・入館無料）で、三沢市内の先史・古代出土品とともに常設展示されています。',
    highlights: ['北日本最古級とされる縄文早期の貴重な土偶', '入館無料・解説員による丁寧な案内も受けられる', '前日予約でものづくり体験教室にも参加可能'],
    facilities: [
      { id: '273', status: 'original', note: '「北日本最古の土偶」をはじめ三沢の先史遺物を無料常設展示' },
    ],
  },
  {
    id: 'hirosaki_boar',
    name: '猪形土製品（動物形土製品）',
    era: '縄文後期（約3,500年前）',
    regionLabel: '青森県・弘前市',
    areaGroup: 'hokkaido_tohoku',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_hirosaki_boar_clay.png',
    tagline: '丸っこい背中とウリ坊模様が愛らしい国重文のイノシシ',
    description:
      '青森県弘前市の十腰内（とこしない）2遺跡から出土した国指定重要文化財「猪形土製品」。縄文人にとって重要な狩猟対象であり豊穣の象徴でもあったイノシシを、丸みのある愛らしいフォルムと背中の線刻表現で見事に造形しています。',
    whereToSeeReal:
      '実物は「弘前市立博物館」（青森県弘前市・弘前公園内）が所蔵しています（※企画展・展示替えにより展示状況が変わるため、訪問前に公式サイトで公開状況をご確認ください）。',
    highlights: ['国指定重要文化財（十腰内2遺跡出土）', '動物形土製品のなかでも屈指の完成度と愛らしさ', '前川國男設計の名建築・弘前市立博物館が所蔵'],
    facilities: [
      { id: '269', status: 'original', note: '国重文「猪形土製品」を所蔵（※展示替えがあるため来館前に公式要確認）' },
    ],
  },
  {
    id: 'hatten_face',
    name: '耳・鼻・口の土製品（八天遺跡）',
    era: '縄文後期（約3,500年前）',
    regionLabel: '岩手県・北上市',
    areaGroup: 'hokkaido_tohoku',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_kitakami_hatten_face_v2.png',
    tagline: '実物大の耳・T字の鼻・突起びっしりの口！異彩を放つ国重文',
    description:
      '岩手県北上市の国指定史跡「八天遺跡」の墓壙とみられる遺構から出土した、鼻5点・口2点・耳1点の国指定重要文化財土製品群。ほぼ実物大の耳、紐通し穴の空いたT字型の鼻、口髭を思わせる無数の突起で囲まれた口など、日本考古学史上でも唯一無二の造形です。',
    whereToSeeReal:
      '「北上市立博物館」（岩手県北上市）の常設テーマ「縄文人の生活と祈り『樺山遺跡と八天遺跡』」で展示紹介されています（※実物・複製の公開状況は公式要確認）。',
    highlights: ['国指定重要文化財（耳1・鼻5・口2のパーツ土製品）', '紐通し穴があり仮面や遺体装飾に使われた可能性も議論', '国史跡・樺山遺跡の出土資料とあわせて常設展示'],
    facilities: [
      { id: '270', status: 'original', note: '八天遺跡の耳・鼻・口土製品と樺山遺跡資料を常設展示' },
    ],
  },
  {
    id: 'kayumi_ijiri',
    name: '粥見井尻遺跡の土偶',
    era: '縄文草創期（約11,000年前）',
    regionLabel: '三重県・松阪市',
    areaGroup: 'west_tokai',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_kayumi_ijiri_dogu.png',
    tagline: '日本最古級の粘土製立像土偶（国指定重要文化財）',
    description:
      '三重県松阪市の粥見井尻（かゆみいじり）遺跡から出土した縄文草創期（約11,000年前）の小型土偶。乳房と腰のくびれを表現した立体的な女性像で、滋賀・相谷熊原遺跡出土品と並び「日本最古級の粘土製土偶」として国の重要文化財に指定されています。',
    whereToSeeReal:
      '実物は「松阪市文化財センター はにわ館」（三重県松阪市）で常設公開されています（貸出期間を除く）。',
    highlights: ['約11,000年前・日本最古級の粘土製土偶（国重文）', '高さ約6.8cmの掌サイズに込められた縄文草創期の祈り', '三重・天白遺跡や滋賀・相谷熊原遺跡とあわせて西日本土偶の系譜を体感'],
    facilities: [
      { id: '165', status: 'original', note: '国重文・粥見井尻遺跡の縄文草創期土偶を展示' },
      { id: '061', status: 'related', note: '同じく日本最古級（約13,000年前）の相谷熊原遺跡土偶の関連展示' },
    ],
  },
  {
    id: 'kobe_oshigatamon',
    name: '押型文土器期の早期土偶（西日本最古級）',
    era: '縄文早期（約9,000年前）',
    regionLabel: '兵庫県・神戸市',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_kobe_oshigatamon_dogu.png',
    tagline: '西日本の縄文早期・押型文文化が育んだ素朴な小型土偶',
    description:
      '兵庫県神戸市の大歳山遺跡・日暮遺跡など押型文土器を伴う縄文早期の遺跡群から出土した西日本最古級の土偶。東日本の大型土偶とは異なるコンパクトでシンプルなフォルムに、西日本独自の縄文精神文化が息づいています。',
    whereToSeeReal:
      '「神戸市埋蔵文化財センター」（兵庫県神戸市・入館無料）の常設展示室で、押型文土器や神戸の縄文遺跡出土品とともに見学できます。',
    highlights: ['西日本における縄文早期土偶の貴重な作例', '入館無料で神戸市内の発掘成果を幅広く公開', '近畿の橿原遺跡・天白遺跡へと繋がる西日本土偶史の重要ピース'],
    facilities: [
      { id: '218', status: 'original', note: '押型文土器期の早期土偶や神戸市内出土の縄文遺物を無料展示' },
    ],
  },
  {
    id: 'kitakanto_dogu',
    name: '北関東の土偶（友蔵遺跡ほか）',
    era: '縄文中期〜晩期（約4,500〜2,500年前）',
    regionLabel: '栃木県・茨城県',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_tochigi_tomozo_dogu_v3.png',
    tagline: '東北と南関東の文化が交差する北関東の個性派土偶',
    description:
      '栃木県・茨城県の北関東エリアは、南関東の山形・みみずく土偶文化と東北の亀ヶ岡・大木文化が交差する豊かな縄文地帯。栃木県埋蔵文化財センターの友蔵遺跡出土土偶をはじめ、ひたちなか市・茨城県内の埋文センターで多彩な実物土偶に出会えます。',
    whereToSeeReal:
      '「栃木県埋蔵文化財センター」（下野市・無料）や「ひたちなか市埋蔵文化財調査センター」（無料）などで、発掘されたばかりの最新成果を含め実物展示を行っています。',
    highlights: ['東北系と関東系の造形が融合した多様なバリエーション', '埋蔵文化財センターならではの無料＆濃密な実物展示', 'ハート形土偶やみみずく土偶との比較鑑賞にも最適'],
    facilities: [
      { id: '200', status: 'original', note: '友蔵遺跡出土土偶など栃木県内の縄文埋蔵文化財を無料公開' },
      { id: '199', status: 'original', note: 'ひたちなか市内出土の縄文土偶・土器を無料展示' },
      { id: '198', status: 'original', note: 'いせきぴあ茨城で茨城県内の土偶・貝塚資料を無料公開' },
    ],
  },
  {
    id: 'jinmen_doban_domen',
    name: '人面付土版・土面',
    era: '縄文後期〜晩期（約3,500〜2,500年前）',
    regionLabel: '千葉県・長野県・岩手県ほか',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_chiba_jinmen_doban_v3.png',
    tagline: '顔が刻まれたお守り「土版」と祭祀の仮面「土面」',
    description:
      '土偶と密接な関係にあるのが、粘土板に顔や幾何学文様を刻んだ「人面付土版」と、人の顔をかたどった「土面」です。千葉県の貝塚群や岩手県軽米町の大日向2遺跡の人面付土版、長野県の土面など、縄文人の祈りと護符文化を伝える重要な遺物群です。',
    whereToSeeReal:
      '「千葉市埋蔵文化財調査センター」（無料）、「長野県立歴史館」、岩手県の「かるまい文化交流センター 宇漢米館」などで関連資料を鑑賞できます。',
    highlights: ['土偶から派生した携帯用お守り（護符）とされる土版', '顔や眉・目の表現に地域ごとの個性が表れる', '関東・中部・東北と広域に広がる縄文後晩期の精神文化'],
    facilities: [
      { id: '203', status: 'original', note: '千葉市内出土の人面付土版や貝塚の縄文遺物を無料公開' },
      { id: '183', status: 'original', note: '長野県内の土面・土偶など中部高地の考古名品を展示' },
      { id: '283', status: 'original', note: '大日向2遺跡「人面付土版」（北いわて縄文カード題材）の拠点' },
    ],
  },
  {
    id: 'shagamu_pigu',
    name: 'しゃがむ土偶（ぴ〜ぐ〜）',
    era: '縄文後期（約3,500年前）',
    regionLabel: '福島県・福島市',
    areaGroup: 'hokkaido_tohoku',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_fukushima_shagamu_dogu_v4.png',
    tagline: '膝を立てて胸の前で腕を組む、福島県唯一の単独国重文土偶',
    description:
      '福島市の上岡遺跡から出土した高さ21.3cmの大型土偶。膝を立ててしゃがみ込み、胸の前で両腕を組む特異な姿勢と、横から見ると妊婦のように膨らんだ腹部が特徴です。愛称「ぴ〜ぐ〜」で親しまれ、座産や祈りの姿とも考えられています。',
    whereToSeeReal:
      '実物（国指定重要文化財）は「じょーもぴあ宮畑」（福島市）で常設展示されています。',
    highlights: ['国指定重要文化財（土偶単独で福島県唯一）', '高さ21.3cm・しゃがむ土偶として大型の完形接合品', 'ぷっくり愛らしい表情と妊婦のようなお腹の造形'],
    facilities: [
      { id: '032', status: 'original', note: '国重文「しゃがむ土偶（ぴ〜ぐ〜）」実物を常設展示' },
    ],
  },
  {
    id: 'kodakara_ravi',
    name: '子宝の女神 ラヴィ',
    era: '縄文中期（約5,000年前）',
    regionLabel: '山梨県・南アルプス市',
    areaGroup: 'kanto_koshin',
    isImportantCulturalProperty: true,
    icon: '/images/survivor-icons/unique_minamialps_ravi_dogu_v3.png',
    tagline: 'お腹をそっといたわる円錐形の妊婦像・国重文土偶',
    description:
      '山梨県南アルプス市の鋳物師屋遺跡から出土した高さ25.5cmの大型円錐形土偶。脚がなく裾広がりの円錐ボディで自立し、右手を腰に、左手を大きく膨らんだお腹にそっと添えた母性あふれるポーズが印象的です。',
    whereToSeeReal:
      '実物（国指定重要文化財）は「南アルプス市ふるさと文化伝承館」で常設展示されています。',
    highlights: ['国指定重要文化財・山梨県最大級（高さ25.5cm）', '脚のない円錐形ボディと「お腹をいたわる」手のしぐさ', '後頭部には縄文中期特有の豪華な結髪表現'],
    facilities: [
      { id: '357', status: 'original', note: '国重文「子宝の女神 ラヴィ」実物を常設展示' },
    ],
  },
  {
    id: 'tono_tasogare',
    name: 'たそがれ土偶',
    era: '縄文後期（約4,000年前）',
    regionLabel: '岩手県・遠野市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_tono_tasogare_dogu_v5.png',
    tagline: '体育座りで背中を丸めて物思いにふける、遠野の人気者',
    description:
      '岩手県遠野市の夫婦石袖高野遺跡から出土した高さ約4〜5cmの小ぶりな土偶。模様のないなめらかな粘土肌で、体育座りのように背中を丸め、右手を前へ差し出して首を少し傾げる哀愁たっぷりの姿から「たそがれ土偶」の愛称で大人気です。',
    whereToSeeReal:
      '実物は「遠野まちなか・ドキ・土器館」（遠野市）で360度鑑賞できる形で常設展示されています。',
    highlights: ['体育座りで背中を丸めた唯一無二の哀愁ポーズ', '差し出した右手の手のひらがスプーン状にくぼむ', '遠野のまちなかで気軽に実物に会える人気土偶'],
    facilities: [
      { id: '563', status: 'original', note: '「たそがれ土偶」実物を常設展示' },
    ],
  },
  {
    id: 'nirasaki_ura',
    name: '仮面土偶「ウーラ」',
    era: '縄文後期前半（約4,000〜3,500年前）',
    regionLabel: '山梨県・韮崎市',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_nirasaki_ura_dogu_v2.png',
    tagline: '黒く艶やかな肌と逆三角形の仮面をもつ「縄文の仮面小町」',
    description:
      '山梨県韮崎市の後田遺跡から出土し、大英博物館への貸出歴も誇る名品土偶。逆三角形のにこやかな仮面をつけ、黒みを帯びた滑らかな磨き肌に刺青のような襷状・渦巻き文様が全身に刻まれています。',
    whereToSeeReal:
      '実物は「韮崎市民俗資料館」（山梨県韮崎市）で常設展示されています。',
    highlights: ['大英博物館にも出展された全国的知名度の仮面土偶', '黒くて艶やかな磨き肌と繊細な渦巻き・襷文様', '日本遺産「星降る中部高地の縄文世界」の主要スポット'],
    facilities: [
      { id: '359', status: 'original', note: '「縄文の仮面小町 ウーラ」実物を常設展示' },
    ],
  },
  {
    id: 'fuefuki_misakappa',
    name: 'カッパ型土偶「みさかっぱ」',
    era: '縄文中期初頭（約5,000年前）',
    regionLabel: '山梨県・笛吹市',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_fuefuki_misakappa_dogu_v3.png',
    tagline: '平らな河童頭とやわらかな微笑みで自立する愛嬌土偶',
    description:
      '山梨県笛吹市の桂野遺跡から出土した甲府盆地周辺を代表するカッパ型土偶。河童のお皿のように平らな頭頂部とピアス孔のある耳、やさしい微笑みが特徴で、地元小学生の投票で「みさかっぱ」と名付けられました。',
    whereToSeeReal:
      '実物は「笛吹市春日居郷土館・小川正子記念館」（山梨県笛吹市）で常設展示されています。',
    highlights: ['河童のように平らな頭頂部と愛らしい微笑み', 'ほぼ完形で自立する縄文中期初頭の名品', '日本遺産「星降る中部高地の縄文世界」構成文化財'],
    facilities: [
      { id: '361', status: 'original', note: '「みさかっぱ」実物を常設展示' },
    ],
  },
  {
    id: 'tsuru_nakaya_earring',
    name: '耳飾りを付けた土偶（中谷遺跡）',
    era: '縄文晩期（約3,000〜2,500年前）',
    regionLabel: '山梨県・都留市',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_tsuru_nakaya_dogu_v4.png',
    tagline: '巨大な滑車形耳飾りと全身の赤彩が目を引く山梨県指定土偶',
    description:
      '山梨県都留市の中谷遺跡の配石遺構から出土した県指定有形文化財。横に張り出したハート形の顔の両脇に、全国的にも極めて珍しい大型の滑車形耳飾りが表現され、全身を赤い顔料が覆っています。',
    whereToSeeReal:
      '実物は「都留市博物館『ミュージアム都留』」（山梨県都留市）で常設展示されています。',
    highlights: ['山梨県指定有形文化財・大型滑車形耳飾りの希少例', 'ハート形の顔立ちと全身に残る赤色顔料', '配石遺構の中央部から出土した祭祀性の高い遺物'],
    facilities: [
      { id: '360', status: 'original', note: '中谷遺跡「耳飾りを付けた土偶」実物を常設展示' },
    ],
  },
  {
    id: 'odate_asphalt_dogu',
    name: 'アスファルト眼の土偶（塚ノ下遺跡）',
    era: '縄文後期前葉（約4,000年前）',
    regionLabel: '秋田県・大館市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_odate_asphalt_dogu_v3.png',
    tagline: '両眼に漆黒の天然アスファルトが輝く秋田県指定の大型立像',
    description:
      '秋田県大館市の塚ノ下遺跡から出土した身長約24cmの大型立像土偶。全国的にも極めてまれな「両眼への真っ黒な天然アスファルト充填」が施されており、シンプルな2本脚の立ち姿と鋭い目元のコントラストが忘れられない逸品です。',
    whereToSeeReal:
      '実物（秋田県指定有形文化財）は「大館郷土博物館」（秋田県大館市）で常設展示されています。',
    highlights: ['秋田県指定有形文化財・身長約24cmの大型立像', '両眼に天然の真っ黒なアスファルトを充填した希少例', '隆起した眉と眉間の鼻孔が印象的な顔立ち'],
    facilities: [
      { id: '272', status: 'original', note: '塚ノ下遺跡出土土偶（秋田県指定）実物を常設展示' },
    ],
  },
  {
    id: 'yuzawa_murakami_dogu',
    name: '3本指の板状土偶（東福寺村上遺跡）',
    era: '縄文中期後半（約4,500年前）',
    regionLabel: '秋田県・湯沢市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_yuzawa_murakami_dogu_v3.png',
    tagline: '眉間のしわと3本指の足先まで残る、ほぼ完形の秋田県指定土偶',
    description:
      '秋田県湯沢市の東福寺村上遺跡から出土した高さ19.6cmの薄手板状土偶。粘土貼り付けの眉・鼻・口と刺突の目で「眉間にしわが寄ったような」表情をつくり、足先には3本の指まで丁寧に刻まれています。',
    whereToSeeReal:
      '実物（秋田県指定有形文化財）は「湯沢市郷土学習資料展示施設」（ジオスタ☆ゆざわ）で無料公開されています。',
    highlights: ['秋田県指定有形文化財・ほぼ完全な保存状態', '口から臍へ走る2条の沈線と3本指の足表現', '長蓮寺遺跡内に建つ展示施設で無料鑑賞可能'],
    facilities: [
      { id: '567', status: 'original', note: '東福寺村上出土土偶（秋田県指定）実物を常設展示' },
    ],
  },
  {
    id: 'nemuro_hattaushi_dogu',
    name: '初田牛20遺跡の板状土偶',
    era: '縄文後期前葉（約4,000年前）',
    regionLabel: '北海道・根室市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_nemuro_hattaushi_dogu_v3.png',
    tagline: '日本本土最東端で見つかった、両手足が大きく反る北海道指定土偶',
    description:
      '北海道根室市の初田牛20遺跡の墓坑から出土した高さ20cm超の大型板状土偶。扁平な体から両手・両足が大きく外へ反り返るユーモラスなシルエットが特徴で、根室のキャラクター「初田しぅ」のモデルにもなっています。',
    whereToSeeReal:
      '実物（北海道指定有形文化財）は「根室市歴史と自然の資料館」で常設展示されています。',
    highlights: ['北海道指定有形文化財・日本本土最東端級の大型土偶', '両手・両足が外へ反り返るユニークなポーズ', '北東北との広域交流を物語る繊細な文様'],
    facilities: [
      { id: '265', status: 'original', note: '初田牛20遺跡出土「板状土偶」（北海道指定）実物を展示' },
    ],
  },
  {
    id: 'aitani_kumahara_dogu',
    name: '相谷熊原遺跡の土偶（国内最古級）',
    era: '縄文草創期（約13,000年前）',
    regionLabel: '滋賀県・東近江市',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_higashiomi_aitani_dogu.png',
    tagline: '約1万3千年前・高さ3.1cmの国内最古級トルソー土偶',
    description:
      '滋賀県東近江市の相谷熊原遺跡から出土した滋賀県指定文化財。顔や手足を持たず女性の胴体（トルソー）のみをきめ細かい粘土で丁寧に形作った高さ3.1cmの極小土偶で、日本列島の土偶文化の夜明けを告げる至宝です。',
    whereToSeeReal:
      '「東近江市埋蔵文化財センター」で精巧な複製を常設展示しています（実物は特別展等で公開）。',
    highlights: ['約13,000年前・滋賀県指定文化財の国内最古級土偶', '高さ3.1cm・無文の滑らかな自立型トルソー造形', '三重・粥見井尻遺跡と並ぶ日本土偶の起源資料'],
    facilities: [
      { id: '061', status: 'replica', note: '相谷熊原遺跡出土土偶の複製を常設展示（実物は特別展等で公開）' },
    ],
  },
  {
    id: 'kawakami_ultraman',
    name: '人面香炉形土器（ウルトラマン土器）',
    era: '縄文中期（約5,000年前）',
    regionLabel: '長野県・川上村',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_kawakami_ultraman_doki_v3.png',
    tagline: '透かし造形が神秘的な仮面にみえる、通称「ウルトラマン土器」',
    description:
      '長野県川上村の大深山遺跡から出土した高さ28.5cmの香炉形・釣手土器（長野県宝）。椀状の受け皿を覆うドーム状の透かし造形が、眉や大きな目をもつ神秘的な人面・仮面に見えることから「ウルトラマン土器」の愛称で大人気です。',
    whereToSeeReal:
      '実物（長野県宝）は「川上村文化センター（郷土資料展示室）」で常設展示されています。',
    highlights: ['長野県宝・日本遺産「星降る中部高地の縄文世界」構成文化財', 'ランプ・香炉として使われたとされる祭祀用灯火具', '一度見たら忘れられない「ウルトラマン」風の透かし仮面造形'],
    facilities: [
      { id: '369', status: 'original', note: '長野県宝「人面香炉形土器（ウルトラマン土器）」実物を展示' },
    ],
  },
  {
    id: 'hiraide_jinmen_doki',
    name: '顔面様装飾把手付土器（平出遺跡）',
    era: '縄文中期（約5,000年前）',
    regionLabel: '長野県・塩尻市',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_hiraide_jinmen_doki_v3.png',
    tagline: '渦巻目と耳状把手がつくる、平出遺跡の長野県宝・顔面様装飾把手付土器',
    description:
      '国史跡・平出遺跡から出土した長野県宝の顔面様装飾把手付深鉢形土器。深鉢の上半部いっぱいに大きな渦巻きの目・鼻・突き出た口が立体的に表され、両脇の環状耳把手とあわせて強烈な存在感を放つ中部高地の名品です。',
    whereToSeeReal:
      '実物（長野県宝）は「塩尻市立平出博物館」（長野県塩尻市）で常設展示されています。',
    highlights: ['長野県宝「顔面様装飾把手付土器」の名品', '大きな渦巻目・突き出た口・環状耳把手がつくる大胆な造形', '隣接する平出遺跡公園の復元集落とセットで楽しめる'],
    facilities: [
      { id: '366', status: 'original', note: '長野県宝「顔面様装飾把手付土器」実物を常設展示' },
      { id: '019', status: 'site_only', note: '出土元の国史跡・平出遺跡公園（ガイダンス棟は無料）' },
    ],
  },
  {
    id: 'miharu_nishikatamae',
    name: '西方前遺跡の微笑み土偶',
    era: '縄文後期（約3,500年前）',
    regionLabel: '福島県・三春町',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_miharu_nishikatamae_dogu_v3.png',
    tagline: 'カエル座りのしゃがみ姿と穏やかな微笑みが愛らしい三春の土偶',
    description:
      '福島県三春町の西方前（にしかたまえ）遺跡から出土した個性的なしゃがみ姿の土偶。頭頂の分かれた髪飾りや耳の貫通孔、穏やかな微笑みを浮かべる顔立ちと、無数の刺突文（点々模様）で飾られた丸く張り出した太ももが忘れられない愛嬌を放ちます。',
    whereToSeeReal:
      '実物は「三春町歴史民俗資料館」（福島県三春町）で展示・収蔵されています。',
    highlights: ['カエルのように大きく膝を広げた愛らしいしゃがみポーズ', '太もも一面に施された細やかな刺突文（点々模様）', '穏やかな微笑みと耳飾り孔が残る写実的な表情'],
    facilities: [
      { id: '583', status: 'original', note: '西方前遺跡出土「微笑み土偶」を展示・収蔵' },
    ],
  },
  {
    id: 'hachimantai_early_shakoki',
    name: '初期遮光器土偶（松尾遺跡ほか）',
    era: '縄文後期〜晩期初頭（約3,000年前）',
    regionLabel: '岩手県・八幡平市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_hachimantai_early_shakoki_v3.png',
    tagline: 'ずんぐり愛らしい体型に渦巻文が踊る、遮光器土偶の初期様式',
    description:
      '岩手県八幡平市で出土した、縄文晩期の大型遮光器土偶へと発展する過渡期・初期の遮光器土偶。大きな丸頭と横に広い目、ずんぐりとした豊かな腰回りに亀ヶ岡系へと繋がる繊細な曲線文様が刻まれています。',
    whereToSeeReal:
      '実物は「八幡平市博物館」（岩手県八幡平市）の常設展示室で鑑賞できます。',
    highlights: ['遮光器土偶の成立・発展過程を伝える貴重な初期様式', '大きな丸頭とずんぐりした下半身の愛嬌あるプロポーション', '北東北の亀ヶ岡文化圏ならではの流麗な文様表現'],
    facilities: [
      { id: '280', status: 'original', note: '初期遮光器土偶など八幡平市内の縄文出土品を展示' },
    ],
  },
  {
    id: 'kashima_kataoka_dogu',
    name: '片岡遺跡の土偶（鹿嶋）',
    era: '縄文後期（約3,500年前）',
    regionLabel: '茨城県・鹿嶋市',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_kashima_kataoka_dogu_v3.png',
    tagline: '額の渦巻文と少し傾いた面長顔がユニークな茨城の名品土偶',
    description:
      '茨城県鹿嶋市の片岡遺跡から出土した淡褐色の土偶上半身。少し傾いた非対称の面長顔、額に刻まれた印象的な渦巻き文様、ぽかんと開いた小さな口、そして背面いっぱいに広がる緻密な渦巻装飾が縄文人の豊かな造形感覚を伝えます。',
    whereToSeeReal:
      '実物は「鹿嶋市どきどきセンター」（茨城県鹿嶋市・入館無料）で常設公開されています。',
    highlights: ['額の渦巻文ととぼけた表情が親しみやすい造形', '背面にもびっしりと施された精巧な渦巻文様', '入館無料の鹿嶋市どきどきセンターで間近に鑑賞可能'],
    facilities: [
      { id: '306', status: 'original', note: '片岡遺跡出土土偶を無料展示' },
    ],
  },
  {
    id: 'itoku_giant_dogu',
    name: '居徳遺跡の大型土偶',
    era: '縄文晩期（約2,800年前）',
    regionLabel: '高知県・土佐市',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_itoku_giant_dogu_v4.png',
    tagline: '四国の低湿地遺跡から出土した、西日本屈指の個性派大型土偶',
    description:
      '高知県土佐市の居徳（いとく）遺跡群から出土した西日本最大級の大型土偶破片。切れ長の穏やかな目と高く通った鼻梁が淡い土肌の板状造形に浮かび上がり、四国における縄文晩期祭祀の広がりを今に伝えます。',
    whereToSeeReal:
      '出土品は高知県立埋蔵文化財センターや土佐市内の関連展示で公開されています。',
    highlights: ['四国・西日本でも極めて珍しい大型土偶の出土例', '穏やかな切れ長の目と立体的な鼻梁の表現', '縄文晩期の低湿地遺跡・居徳遺跡群を象徴する遺物'],
    facilities: [
      { id: '137', status: 'site_only', note: '出土元の居徳遺跡群（関連資料は高知県立埋蔵文化財センター等で公開）' },
    ],
  },
  {
    id: 'hirakawa_ishigo_dogu',
    name: '石郷遺跡の朱彩土偶',
    era: '縄文晩期前半（約2,800年前）',
    regionLabel: '青森県・平川市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_hirakawa_ishigo_dogu_v3.png',
    tagline: '四角い仮面顔の額に鮮やかな朱彩が残る、亀ヶ岡文化圏の個性派',
    description:
      '青森県平川市の石郷遺跡から出土したとされる縄文晩期の土偶。四角い仮面のような顔立ちの額に鮮やかな赤色顔料（朱彩）が帯状に残り、耳飾り孔や首元の珠文、点々模様で覆われた上半身など亀ヶ岡文化の多彩さを物語ります。',
    whereToSeeReal:
      '石郷遺跡の出土遺物群は「平川市郷土資料館」（青森県平川市）で紹介されています。',
    highlights: ['額にくっきり残る鮮やかな朱彩（赤色顔料）の帯', '四角い仮面顔・3つの頭頂突起・耳穴・首の珠文', '遮光器土偶からの様式変化を示す貴重な津軽の作例'],
    facilities: [
      { id: '275', status: 'related', note: '石郷遺跡の出土品や平川市の縄文文化を紹介・展示' },
    ],
  },
  {
    id: 'agano_dobashi_heart',
    name: '土橋遺跡のハート形土偶',
    era: '縄文後期初頭（約4,000年前）',
    regionLabel: '新潟県・阿賀野市',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_agano_dobashi_heart_dogu_v3.png',
    tagline: '令和2年発掘で出土した新潟県内最大級のハート形土偶頭部',
    description:
      '新潟県阿賀野市の土橋遺跡から2020年の発掘調査で見つかった、幅約9cmを測る新潟県内最大級のハート形土偶の頭部。群馬・郷原遺跡などの名品にも通じる端正なハート形の輪郭に、くっきりとした丸目とT字の鼻梁が刻まれています。',
    whereToSeeReal:
      '「阿賀野市歴史民俗資料館」（新潟県阿賀野市）で企画展・常設展示の目玉として公開されています。',
    highlights: ['2020年出土・新潟県内最大級のハート形土偶頭部', 'くっきり整ったハート形輪郭と愛らしい丸目・鼻孔', '関東・東北圏との広域な縄文文化交流を示す新発見'],
    facilities: [
      { id: '385', status: 'original', note: '土橋遺跡出土「ハート形土偶」を公開・収蔵' },
    ],
  },
  {
    id: 'nagaizumi_ganmen_totte',
    name: '桜畑上遺跡の人面把手',
    era: '縄文中期（約4,500年前）',
    regionLabel: '静岡県・長泉町',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_nagaizumi_ganmen_doki_v3.png',
    tagline: '富士山の麓から出土した、つり目とフード状隆帯がキュートな人面把手',
    description:
      '静岡県長泉町の桜畑上遺跡などから出土した縄文中期の人面把手（土器の縁を飾る人面パーツ）。丸い顔につり上がったアーモンド形の目と小さな鼻孔、幾重にも重なるフード状の粘土隆帯が独特の愛嬌を生み出しています。',
    whereToSeeReal:
      '長泉町内の顔面把手付土器などの出土品は「長泉町文化財展示館」（下土狩駅前・無料）で間近に鑑賞できます。',
    highlights: ['富士山麓・愛鷹山麓の豊かな縄文中期文化を象徴する人面把手', 'つり上がったアーモンド目と重なるフード状隆帯の造形', '駅前の長泉町文化財展示館で無料鑑賞できる'],
    facilities: [
      { id: '399', status: 'original', note: '長泉町内出土の顔面把手付土器・縄文土器を無料展示' },
    ],
  },
  {
    id: 'hanamaki_tateishi_crouching',
    name: '立石遺跡の屈折像土偶',
    era: '縄文後期（約3,500年前）',
    regionLabel: '岩手県・花巻市',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_hanamaki_tateishi_dogu_v3.png',
    tagline: '丸底でゆらりゆらり揺れる、腕組みしゃがみ姿のユニークな土偶',
    description:
      '300点以上の土偶が出土した岩手県花巻市・立石遺跡の代表作のひとつ。頭部を欠損しながらも、両腕で立てた膝を抱え込むポーズが大きな中抜きループを描き、丸い底面で「ゆらりゆらり」と揺れる姿が祈りやお産の表現として注目されています。',
    whereToSeeReal:
      '立石遺跡の出土品は「花巻市総合文化財センター」（岩手県花巻市）で収蔵・展示されています。',
    highlights: ['300点超の土偶が出土した立石遺跡の象徴的な屈折像土偶', '腕と膝がつくる大きな透かしループと丸底のシルエット', '祈りや出産のポーズを表現したとされる縄文後期の傑作'],
    facilities: [
      { id: '561', status: 'original', note: '立石遺跡出土の屈折像土偶や多数の土偶を収蔵・展示' },
    ],
  },
  {
    id: 'osaka_takashima_yamagata',
    name: '高島コレクションの山形土偶',
    era: '縄文後期（約3,500年前）',
    regionLabel: '大阪府・大阪市（茨城県出土）',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_osaka_yamagata_dogu_v4.png',
    tagline: '明治の蒐集家・高島唯峰が遺した、大阪歴史博物館の山形土偶',
    description:
      '明治期の歯科医にして考古蒐集家・高島唯峰（多米治）が関東の貝塚から収集し、現在は大阪歴史博物館が所蔵する「下郷コレクション」の名品山形土偶。広い三角山形の頭と首の円文、どっしりした体躯が縄文後期の造形美を伝えます。',
    whereToSeeReal:
      '「大阪歴史博物館」（大阪市中央区）が所蔵し、特集展示や常設関連企画で公開されています。',
    highlights: ['大阪歴史博物館が所蔵する東日本の名品山形土偶', '広い山形の頭部と首元の連点文が特徴的', '3Dアーカイブ（路上博物館）でも公開される人気資料'],
    facilities: [
      { id: '416', status: 'original', note: '高島コレクション（下郷コレクション）の山形土偶を所蔵' },
    ],
  },
];
