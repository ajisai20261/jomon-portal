export type DoguAreaGroup = 'hokkaido_tohoku' | 'kanto_koshin' | 'west_tokai';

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
  highlights: string[];
  facilityIds: string[];
}

export const DOGU_ENTRIES: DoguEntry[] = [
  {
    id: 'venus',
    name: '縄文のビーナス',
    era: '縄文中期（約5,000年前）',
    regionLabel: '長野県・八ヶ岳山麓',
    areaGroup: 'kanto_koshin',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_jomon_venus.png?v=2',
    tagline: '雲母がきらめく、日本初の国宝土偶',
    description:
      '長野県茅野市の棚畑遺跡からほぼ完全な形で出土した妊婦姿の土偶。胎土に雲母（うんも）が混ぜられており、光に当たるとほのかに輝きます。豊かな生命力と均整のとれた造形は縄文中期文化の象徴です。',
    highlights: ['国宝指定第1号の土偶', '高さ27cm・自立する安定した造形', '八ヶ岳の豊かな定住文化の象徴'],
    facilityIds: ['002', '005'],
  },
  {
    id: 'kamen',
    name: '仮面の女神',
    era: '縄文後期（約4,000年前）',
    regionLabel: '長野県・八ヶ岳山麓',
    areaGroup: 'kanto_koshin',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_kamen_megami.png',
    tagline: '逆三角形の仮面をつけた神秘的な大型国宝土偶',
    description:
      '長野県茅野市の中ッ原遺跡から出土した高さ34cmの大型土偶。顔に逆三角形の仮面を装着し、体全体には渦巻きや同心円などの抽象的な文様が刻まれています。墓穴（土坑）から丁寧に見つかった点も注目されています。',
    highlights: ['高さ34cmの堂々たる大型サイズ', '象徴的な逆三角形の仮面表現', '尖石縄文考古館でビーナスと同時鑑賞可能'],
    facilityIds: ['002'],
  },
  {
    id: 'gassho',
    name: '合掌土偶',
    era: '縄文後期（約3,500年前）',
    regionLabel: '青森県・八戸',
    areaGroup: 'hokkaido_tohoku',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_gassho_dogu.png?v=2',
    tagline: '膝を立てて手を合わせる、祈りの国宝土偶',
    description:
      '青森県八戸市の風張1遺跡から出土。体育座りのように膝を立て、胸の前で両手を合わせる姿は極めて珍しく、縄文人の深い祈りや出産・再生への願いが込められていると考えられています。',
    highlights: ['手を合わせる唯一無二のポーズ', 'アスファルトによる縄文時代の修復痕が残る', '是川縄文館のシンボル展示'],
    facilityIds: ['004'],
  },
  {
    id: 'chuku',
    name: '中空土偶（カックウ）',
    era: '縄文後期（約3,500年前）',
    regionLabel: '北海道・函館',
    areaGroup: 'hokkaido_tohoku',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_chuku_dogu.png?v=2',
    tagline: '国内最大級の中空構造を誇る北海道唯一の国宝',
    description:
      '北海道函館市の著保内野（ちょぼないの）遺跡から出土した高さ41.5cmの中空土偶。内部が空洞で薄く精巧に作られており、繊細な縄文と眉・鼻・口の優美な造形は高度な焼成技術の結晶です。',
    highlights: ['高さ41.5cm・中空土偶として国内最大級', '北海道唯一の国宝', '愛称「カックウ」で親しまれる'],
    facilityIds: ['031', '016'],
  },
  {
    id: 'megami',
    name: '縄文の女神',
    era: '縄文中期（約4,500年前）',
    regionLabel: '山形県・舟形町',
    areaGroup: 'hokkaido_tohoku',
    isNationalTreasure: true,
    icon: '/images/survivor-icons/unique_jomon_megami.png?v=2',
    tagline: '高さ45cm・日本最大の立像国宝土偶',
    description:
      '山形県舟形町の西ノ前遺跡から出土した高さ45cmの日本最大級の土偶。8頭身に近いすらりとしたプロポーションとデフォルメされた美しい曲線は、現代アートのような洗練さを感じさせます。',
    highlights: ['高さ45cmで国内最大級の土偶', '洗練された八頭身シルエット', '舟形町歴史民俗資料館で関連展示を紹介'],
    facilityIds: ['049', '103'],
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
      '北方民族の雪中サングラス（遮光器）に似た大きな目が特徴的な、縄文晩期・亀ヶ岡文化を代表する土偶。精巧な中空構造と全身の渦巻き文様は、縄文造形美の到達点といわれます。',
    highlights: ['亀ヶ岡石器時代遺跡が発祥の聖地', 'あえて脚などを欠損させて祭祀に使われた説', '東北各地の遺跡から広く出土'],
    facilityIds: ['014', '064', '032'],
  },
  {
    id: 'mimizuku',
    name: 'みみずく土偶',
    era: '縄文後期〜晩期（約3,500〜2,500年前）',
    regionLabel: '埼玉県・千葉県など関東',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_mimizuku_dogu.png',
    tagline: '丸い耳飾りとフクロウのような顔が愛らしい関東のスター',
    description:
      '埼玉県の真福寺貝塚や千葉県の余山貝塚など、関東地方の貝塚を中心に数多く出土する土偶。大きな円盤状の耳飾りと頭頂部の突起がミミズク（フクロウ）に似ていることから名付けられました。',
    highlights: ['大きな耳飾り・丸い目と口がトレードマーク', '関東の貝塚文化を象徴する土偶', '真福寺貝塚・堀之内貝塚・姥山貝塚などに関連'],
    facilityIds: ['065', '039', '028'],
  },
  {
    id: 'yamagata',
    name: '山形土偶',
    era: '縄文後期（約4,000〜3,000年前）',
    regionLabel: '千葉県・茨城県など関東',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_yamagata_dogu.png',
    tagline: '山の字のように尖った頭が特徴の関東後期土偶',
    description:
      '頭部が三角形の山のように尖り、切れ長の目と吊り上がった眉を持つ縄文後期の代表的な土偶。関東地方（千葉・茨城・埼玉など）の貝塚や集落遺跡から数多く見つかっています。',
    highlights: ['三角形の「山形」シルエットの頭部', 'みみずく土偶の前段階ともされる重要形式', '加曽利貝塚・上高津貝塚・陸平貝塚などで展開'],
    facilityIds: ['003', '058', '040', '035'],
  },
  {
    id: 'heart',
    name: 'ハート形土偶',
    era: '縄文後期（約3,500年前）',
    regionLabel: '群馬県・関東甲信',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/dogu_heart.png',
    tagline: 'ハート型の顔に癒やされる群馬発のユニークな土偶',
    description:
      '顔を正面から見ると愛らしいハート型に見えることから名付けられた縄文後期の土偶。群馬県東吾妻町の郷原遺跡出土品が特に有名で、関東甲信〜東北南部にかけて広く分布しました。',
    highlights: ['眉と鼻が連続した独特のハート型フェイス', '耳飾り文化と深く結びついた関東後期の造形', '群馬の縄文関連施設で文化背景を体感'],
    facilityIds: ['088', '117'],
  },
  {
    id: 'shakado',
    name: '釈迦堂の土偶群',
    era: '縄文中期（約5,000年前）',
    regionLabel: '山梨県・甲府盆地',
    areaGroup: 'kanto_koshin',
    icon: '/images/survivor-icons/unique_shakado_dogu.png',
    tagline: '1遺跡から1,116点が出土した日本屈指の土偶の聖地',
    description:
      '山梨県の釈迦堂遺跡からは実に1,116点もの土偶が出土しており、その大半が意図的に割られて集落内の離れた場所へ納められていました。豊饒や再生の儀礼の姿を今に伝えています。',
    highlights: ['1,116点という圧倒的な出土点数（重要文化財）', '個性豊かな顔立ちの土偶が勢揃い', '釈迦堂遺跡博物館で圧巻の一斉展示'],
    facilityIds: ['037', '009', '005'],
  },
  {
    id: 'banjo',
    name: '板状土偶',
    era: '縄文中期〜後期（約5,000〜3,500年前）',
    regionLabel: '青森県・秋田県など北東北',
    areaGroup: 'hokkaido_tohoku',
    icon: '/images/survivor-icons/unique_isedotai_dogu.png',
    tagline: '扁平な板状の体に十字や幾何学文を刻む北東北の土偶',
    description:
      '三内丸山遺跡の大型板状土偶や、伊勢堂岱遺跡のストーンサークル周辺から出土した板状土偶など、北東北で独自に発展した平たい造形の土偶。祭祀場や墓域から数多く発見されています。',
    highlights: ['三内丸山遺跡からは約2,000点以上の土偶が出土', '伊勢堂岱遺跡の環状列石の祈りとも連動', 'シンプルながら力強い幾何学デザイン'],
    facilityIds: ['001', '012'],
  },
  {
    id: 'kashihara',
    name: '橿原の土偶（近畿）',
    era: '縄文晩期（約3,000〜2,500年前）',
    regionLabel: '奈良県・三重県',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_kashihara_dogu.png',
    tagline: '東日本との交流を物語る近畿屈指の祭祀土偶',
    description:
      '土偶は東日本が中心ですが、奈良県の橿原遺跡や三重県の天白遺跡など近畿地方の拠点遺跡からも重要な土偶が多数出土しており、縄文晩期の広域ネットワークを証明しています。',
    highlights: ['橿原遺跡・天白遺跡は西日本屈指の祭祀拠点', '東北の亀ヶ岡系土器など遠隔地の遺物も伴出', '素朴でシャープな西日本独自の造形美'],
    facilityIds: ['093', '090'],
  },
  {
    id: 'ikawazu',
    name: '伊川津の土偶（東海）',
    era: '縄文晩期（約3,000〜2,400年前）',
    regionLabel: '愛知県・渥美半島',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_ikawazu_dogu.png',
    tagline: '東海の海辺貝塚から出土した特徴的な晩期土偶',
    description:
      '愛知県田原市の伊川津貝塚は、東海地方を代表する縄文晩期の大規模貝塚。埋葬儀礼や抜歯風習とともに土偶・土版が出土し、東西文化が交差する海辺の暮らしを今に伝えます。',
    highlights: ['東海地方を代表する大規模貝塚の出土品', '東日本と西日本の文化が交わる重要拠点', '豊かな海洋資源と精神文化の証'],
    facilityIds: ['131'],
  },
  {
    id: 'kamikuroiwa',
    name: '上黒岩の線刻礫ヴィーナス',
    era: '縄文草創期（約14,500年前）',
    regionLabel: '愛媛県・四国山地',
    areaGroup: 'west_tokai',
    icon: '/images/survivor-icons/unique_kamikuroiwa_venus.png',
    tagline: '土偶のルーツともいわれる日本最古級の女性像',
    description:
      '愛媛県久万高原町の上黒岩岩陰遺跡から出土した、小さな緑泥片岩（れき）に長い髪や乳房・腰蓑らしき線が刻まれた「線刻礫（せんこくれき）」。粘土製土偶の誕生以前から続く縄文の祈りの原点です。',
    highlights: ['約14,500年前・日本最古級の女性表現', '土偶文化の源流を感じさせる貴重な線刻礫', '四国・上黒岩岩陰遺跡＆居徳遺跡の精神文化'],
    facilityIds: ['025', '077', '137'],
  },
];
