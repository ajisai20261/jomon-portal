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
    icon: '/images/survivor-icons/unique_chuku_dogu_v2.png',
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
    icon: '/images/survivor-icons/dogu_shakoki.png',
    tagline: '大きな目と華麗な装飾で最も有名な縄文土偶',
    description:
      '北方民族の雪中サングラス（遮光器）に似た大きな目が特徴的な、縄文晩期・亀ヶ岡文化を代表する土偶。大型品を中心に精巧な中空構造をもち、亀ヶ岡石器時代遺跡（高さ34.2cm）・岩手県手代森遺跡・宮城県恵比須田遺跡の出土品などが国の重要文化財に指定されています。',
    whereToSeeReal:
      '亀ヶ岡出土の代表作（重文・左脚欠損）や恵比須田出土品の実物は「東京国立博物館」所蔵（展示替えあり）。その他、手代森出土品（重文）は岩手県立博物館、亀ヶ岡出土の別個体は明治大学博物館が所蔵しています。地元つがる市の「カルコ」では精巧なレプリカを展示しています。',
    highlights: ['亀ヶ岡石器時代遺跡が代表的な出土地・聖地', 'あえて脚などを欠損させて祭祀に使われた説', '重要文化財を含む名品が東北各地から出土'],
    facilities: [
      { id: '170', status: 'original', note: '亀ヶ岡出土の遮光器土偶（重文）等を所蔵（※展示替えあり）' },
      { id: '174', status: 'original', note: '手代森遺跡出土の遮光器土偶（重文）を所蔵・展示' },
      { id: '182', status: 'original', note: '亀ヶ岡出土の遮光器土偶など重要考古資料を所蔵・展示' },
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
    icon: '/images/survivor-icons/unique_mimizuku_dogu.png',
    tagline: '丸い耳飾りとフクロウのような顔が愛らしい関東のスター',
    description:
      '埼玉県の真福寺貝塚（高さ20.5cm・重文）や千葉県の余山貝塚（高さ13.2cm・重文）など、関東平野の貝塚を中心に数多く出土する土偶。大きな円盤状の耳飾りと頭頂部の突起がミミズク（フクロウ）に似ていることから名付けられました。',
    whereToSeeReal:
      '真福寺貝塚出土の重要文化財は「東京国立博物館」所蔵（展示替えあり）、余山貝塚出土の重要文化財は「辰馬考古資料館」（兵庫県・常時展示ではない）所蔵です。関東の貝塚系資料館でも関連個体や資料を鑑賞できます。',
    highlights: ['真福寺貝塚・余山貝塚の出土品が国の重要文化財', '大きな円盤状耳飾りと丸い目・口がトレードマーク', '関東の貝塚文化を象徴する人気土偶'],
    facilities: [
      { id: '170', status: 'original', note: '真福寺貝塚出土のみみずく土偶（重文）を所蔵（※展示替えあり）' },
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
    icon: '/images/survivor-icons/dogu_heart_v2.png',
    tagline: 'ハート型の顔に癒やされる重要文化財のユニーク土偶',
    description:
      '顔を正面から見ると愛らしいハート型に見えることから名付けられた縄文後期前半の土偶。群馬県東吾妻町の郷原遺跡から出土した高さ約30.5cmの個体（国の重要文化財）が特に有名で、南関東〜北関東・東北南部にかけて広く作られました。',
    whereToSeeReal:
      '郷原遺跡出土の重要文化財「ハート形土偶」は「東京国立博物館」（東京都・個人蔵寄託）で保管・展示されています（展示替えあり）。',
    highlights: ['郷原遺跡出土品（高さ約30.5cm）が国の重要文化財', '眉と鼻が連続した独特のハート型フェイス', '実物は東京国立博物館で保管・展示'],
    facilities: [
      { id: '170', status: 'original', note: '郷原遺跡出土の重要文化財「ハート形土偶」を保管・展示（※展示替えあり）' },
      { id: '088', status: 'related', note: '群馬の縄文後期〜晩期文化（茅野遺跡の耳飾り・土偶等）を体感できる関連施設' },
    ],
  },
  {
    id: 'shakado',
    name: '釈迦堂の土偶群',
    era: '縄文中期主体（約5,000年前）',
    regionLabel: '山梨県・甲府盆地',
    areaGroup: 'kanto_koshin',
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
    regionLabel: '青森県・秋田県など北東北',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_isedotai_dogu.png',
    tagline: '十字形など扁平な板状の体を持つ北東北の土偶',
    description:
      '板状土偶は早期・前期には東日本各地に見られましたが、他地域が立体化した中期以降も、北東北では三内丸山遺跡の大型板状土偶（高さ約32cm・重文）や伊勢堂岱遺跡の板状土偶など、扁平な造形が独自に発展・継続しました。',
    whereToSeeReal:
      '三内丸山遺跡の大型板状土偶は「さんまるミュージアム」、伊勢堂岱遺跡の板状土偶は「伊勢堂岱縄文館」で実物が常設展示されています。',
    highlights: ['三内丸山遺跡からは2,000点以上の土偶が出土（日本最多）', '伊勢堂岱遺跡の環状列石周辺からも約200点が出土', '両腕を広げた十字形など扁平で力強いデザイン'],
    facilities: [
      { id: '001', status: 'original', note: 'さんまるミュージアムで大型板状土偶（重要文化財）の実物を常設展示' },
      { id: '012', status: 'original', note: '伊勢堂岱縄文館で完形復元品を含む板状土偶の実物を常設展示' },
      { id: '013', status: 'related', note: '北東北の環状列石と土偶祭祀の広がりを体感できる世界遺産' },
    ],
  },
  {
    id: 'kashihara',
    name: '橿原・天白の土偶（近畿）',
    era: '縄文後期中葉〜晩期（約3,500〜2,500年前）',
    regionLabel: '奈良県・三重県',
    areaGroup: 'west_tokai',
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
];
