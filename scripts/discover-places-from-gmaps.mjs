/**
 * Jomon Portal - Google Maps Places API (New) Unregistered Jomon Spot Discoverer
 *
 * Google Maps Platform の Places API (New) Text Search (Pro) を使用し、
 * 無料枠（月 5,000 回まで0円）の範囲内で、Googleマップに実在する縄文スポット
 * （貝塚・縄文遺跡・史跡碑・説明板）を抽出し、既存 facilities.json と自動名寄せします。
 *
 * 安全設計:
 *   - X-Goog-FieldMask を Pro 枠の最小フィールドのみに厳格制限（Enterprise課金なし）
 *   - ハード上限 --max-calls（デフォルト 120回）を超えたら即停止
 *
 * 使い方:
 *   node scripts/discover-places-from-gmaps.mjs --pref 神奈川県 --dry-run
 *   node scripts/discover-places-from-gmaps.mjs --pref 神奈川県 --max-calls 100
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const FAC_PATH = path.join(ROOT, 'app', 'data', 'facilities.json');
const ENV_LOCAL_PATH = path.join(ROOT, '.env.local');

function loadEnvKey() {
  if (process.env.GOOGLE_MAPS_API_KEY) return process.env.GOOGLE_MAPS_API_KEY.trim();
  if (fs.existsSync(ENV_LOCAL_PATH)) {
    const lines = fs.readFileSync(ENV_LOCAL_PATH, 'utf8').split(/\r?\n/);
    for (const l of lines) {
      const m = l.match(/^GOOGLE_MAPS_API_KEY=(.+)$/);
      if (m) return m[1].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return '';
}

function getArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const PREF = getArg('--pref', '神奈川県');
const MAX_CALLS = Math.min(300, Math.max(1, parseInt(getArg('--max-calls', '120'), 10)));
const IS_DRY_RUN = process.argv.includes('--dry-run');
const OUT_DIR = getArg('--out-dir', path.join(ROOT, 'data'));

// 神奈川県の市・エリア単位クエリ（約78コール＝無料枠5,000回の約1.5%）
const PREF_AREAS = {
  神奈川県: [
    '横浜市鶴見区', '横浜市神奈川区', '横浜市西区・中区', '横浜市南区・港南区',
    '横浜市保土ケ谷区・旭区', '横浜市磯子区・金沢区', '横浜市港北区', '横浜市緑区・青葉区',
    '横浜市都筑区', '横浜市戸塚区・栄区・泉区・瀬谷区',
    '川崎市川崎区・幸区・中原区', '川崎市高津区・宮前区', '川崎市多摩区・麻生区',
    '横須賀市', '鎌倉市・逗子市・葉山町', '三浦市',
    '相模原市緑区', '相模原市中央区・南区',
    '藤沢市', '茅ヶ崎市・寒川町', '平塚市・大磯町・二宮町',
    '秦野市・伊勢原市', '厚木市・愛川町・清川村', '大和市・座間市・海老名市・綾瀬市',
    '小田原市・南足柄市・箱根町・湯河原町・山北町',
  ],
  東京都: [
    '大田区・品川区', '目黒区・世田谷区', '渋谷区・港区・千代田区・中央区',
    '新宿区・文京区・台東区', '豊島区・北区', '板橋区', '練馬区',
    '杉並区・中野区', '荒川区・足立区・葛飾区・江戸川区・墨田区・江東区',
    '武蔵野市・三鷹市・調布市・狛江市', '府中市・小金井市・国分寺市・国立市',
    '西東京市・小平市・東久留米市・清瀬市・東村山市',
    '立川市・昭島市・東大和市・武蔵村山市',
    '八王子市', '町田市', '日野市・多摩市・稲城市',
    '青梅市・福生市・羽村市・あきる野市・瑞穂町・日の出町・檜原村・奥多摩町',
    '伊豆大島・新島・神津島・三宅島・八丈島',
  ],
  埼玉県: [
    'さいたま市大宮区・北区・西区・見沼区',
    'さいたま市浦和区・中央区・桜区・南区',
    'さいたま市緑区・岩槻区',
    '川口市・戸田市・蕨市',
    '蓮田市・白岡市・伊奈町',
    '春日部市・越谷市・草加市・八潮市・三郷市・吉川市・松伏町',
    '久喜市・幸手市・杉戸町・宮代町・加須市・羽生市',
    '上尾市・桶川市・北本市・鴻巣市',
    '富士見市・ふじみ野市・三芳町',
    '朝霞市・志木市・和光市・新座市',
    '所沢市・狭山市・入間市',
    '川越市・鶴ヶ島市・坂戸市',
    '飯能市・日高市・毛呂山町・越生町',
    '東松山市・滑川町・嵐山町・小川町・川島町・吉見町・鳩山町・ときがわ町',
    '熊谷市・行田市',
    '深谷市・寄居町',
    '本庄市・美里町・神川町・上里町',
    '秩父市',
    '横瀬町・皆野町・長瀞町・小鹿野町・東秩父村',
  ],
  千葉県: [
    '千葉市中央区・稲毛区・美浜区',
    '千葉市花見川区・若葉区・緑区',
    '市川市',
    '船橋市',
    '松戸市',
    '柏市・我孫子市',
    '流山市・野田市',
    '鎌ケ谷市・白井市・印西市',
    '習志野市・八千代市',
    '佐倉市・四街道市・酒々井町',
    '成田市・富里市・栄町・神崎町',
    '香取市・多古町・東庄町',
    '銚子市・旭市・匝瑳市',
    '山武市・東金市・大網白里市・横芝光町・芝山町・九十九里町',
    '市原市',
    '袖ケ浦市・木更津市',
    '君津市・富津市',
    '茂原市・長柄町・長南町・一宮町・睦沢町・長生村・白子町',
    'いすみ市・勝浦市・大多喜町・御宿町',
    '館山市・南房総市・鴨川市・鋸南町',
  ],
  茨城県: [
    '水戸市・ひたちなか市・那珂市・東海村',
    '日立市・高萩市・北茨城市',
    '常陸太田市・常陸大宮市・大子町',
    '笠間市・城里町・茨城町・大洗町',
    '鹿嶋市・潮来市・神栖市・行方市・鉾田市',
    '土浦市',
    'かすみがうら市・石岡市・小美玉市',
    '稲敷市・美浦村・阿見町・河内町',
    '牛久市・龍ケ崎市・利根町',
    '取手市・守谷市・つくばみらい市',
    'つくば市',
    '桜川市・筑西市・下妻市・八千代町',
    '常総市・坂東市・古河市・結城市・境町・五霞町',
  ],
  栃木県: [
    '宇都宮市',
    '鹿沼市・日光市',
    '栃木市・壬生町',
    '小山市・下野市・野木町',
    '佐野市・足利市',
    '真岡市・益子町・茂木町・市貝町・芳賀町',
    'さくら市・高根沢町・矢板市・塩谷町',
    '那須烏山市・那珂川町',
    '大田原市・那須塩原市・那須町',
  ],
  群馬県: [
    '前橋市',
    '高崎市',
    '渋川市・榛東村・吉岡町',
    '沼田市・みなかみ町・片品村・川場村・昭和村',
    '中之条町・東吾妻町・長野原町・嬬恋村・草津町・高山村',
    '藤岡市・富岡市・安中市・甘楽町・下仁田町・南牧村・上野村・神流町',
    '伊勢崎市・玉村町',
    '桐生市・みどり市',
    '太田市・館林市・板倉町・明和町・千代田町・大泉町・邑楽町',
  ],
  山梨県: [
    '北杜市大泉町・長坂町・小淵沢町・高根町',
    '北杜市須玉町・明野町・白州町・武川町',
    '韮崎市・甲斐市',
    '甲府市',
    '笛吹市一宮町・御坂町・八代町',
    '笛吹市石和町・春日居町・境川町・芦川町',
    '山梨市・甲州市',
    '南アルプス市・中央市・昭和町',
    '市川三郷町・富士川町・早川町・身延町・南部町',
    '富士吉田市・富士河口湖町・山中湖村・忍野村・鳴沢村・西桂町',
    '都留市・大月市・上野原市・道志村・小菅村・丹波山村',
  ],
  福島県: [
    '福島市・伊達市・桑折町・国見町・川俣町',
    '二本松市・本宮市・大玉村',
    '郡山市・三春町・田村市・小野町',
    '須賀川市・鏡石町・天栄村・石川町・玉川村・平田村・浅川町・古殿町',
    '白河市・西郷村・泉崎村・中島村・矢吹町・棚倉町・矢祭町・塙町・鮫川村',
    '会津若松市・磐梯町・猪苗代町・会津美里町・湯川村',
    '喜多方市・北塩原村・西会津町・会津坂下町・柳津町・三島町・金山町・昭和村',
    '南会津町・下郷町・檜枝岐村・只見町',
    '相馬市・南相馬市・新地町・飯舘村',
    '双葉町・浪江町・大熊町・富岡町・楢葉町・広野町・葛尾村・川内村',
    'いわき市平・小名浜・常磐・内郷・好間',
    'いわき市勿来・四倉・久之浜・遠野・田人・三和・川前',
  ],
  山形県: [
    '山形市・上山市・山辺町・中山町',
    '天童市・東根市・村山市・尾花沢市・大石田町',
    '寒河江市・河北町・西川町・朝日町・大江町',
    '新庄市・舟形町・最上町・金山町・真室川町・大蔵村・鮭川村・戸沢村',
    '米沢市・南陽市・高畠町・川西町',
    '長井市・白鷹町・飯豊町・小国町',
    '鶴岡市・三川町・庄内町',
    '酒田市・遊佐町',
  ],
  長野県: [
    '長野市・須坂市・千曲市・坂城町・小布施町・高山村',
    '中野市・飯山市・山ノ内町・信濃町・飯綱町・小川村・野沢温泉村・栄村',
    '上田市・東御市・長和町・青木村',
    '佐久市・小諸市・軽井沢町・御代田町・立科町・佐久穂町・川上村・南牧村・北相木村・南相木村',
    '茅野市・諏訪市・岡谷市・下諏訪町・富士見町・原村',
    '松本市・塩尻市・山形村・朝日村・麻績村・筑北村',
    '安曇野市・大町市・池田町・松川村・白馬村・小谷村',
    '伊那市・駒ヶ根市・辰野町・箕輪町・飯島町・南箕輪村・中川村・宮田村',
    '飯田市・松川町・高森町・阿南町・阿智村・平谷村・根羽村・下條村・売木村・天龍村・泰阜村・喬木村・豊丘村・大鹿村',
    '木曽町・上松町・南木曽町・木祖村・王滝村・大桑村',
  ],
  宮城県: [
    '仙台市青葉区・宮城野区・若林区・太白区・泉区',
    '塩竈市・多賀城市・松島町・七ヶ浜町・利府町・富谷市・大和町・大郷町・大衡村',
    '名取市・岩沼市・亘理町・山元町',
    '白石市・角田市・蔵王町・七ヶ宿町・大河原町・村田町・柴田町・川崎町・丸森町',
    '大崎市・色麻町・加美町・涌谷町・美里町',
    '栗原市・登米市',
    '石巻市・東松島市・女川町',
    '気仙沼市・南三陸町',
  ],
  新潟県: [
    '村上市・関川村・粟島浦村・胎内市・新発田市・聖籠町',
    '新潟市・阿賀野市・五泉市・阿賀町',
    '三条市・燕市・加茂市・田上町・弥彦村・見附市',
    '長岡市・小千谷市・出雲崎町',
    '魚沼市・南魚沼市・湯沢町',
    '十日町市・津南町',
    '柏崎市・刈羽村・上越市・妙高市',
    '糸魚川市・佐渡市',
  ],
  秋田県: [
    '鹿角市・小坂町',
    '大館市・北秋田市・上小阿仁村',
    '能代市・藤里町・三種町・八峰町',
    '男鹿市・潟上市・五城目町・八郎潟町・井川町・大潟村',
    '秋田市',
    '由利本荘市・にかほ市',
    '大仙市・仙北市・美郷町',
    '横手市・湯沢市・羽後町・東成瀬村',
  ],
  岩手県: [
    '盛岡市・滝沢市・雫石町・矢巾町・紫波町',
    '八幡平市・岩手町・葛巻町',
    '二戸市・一戸町・軽米町・九戸村',
    '久慈市・洋野町・野田村・普代村',
    '宮古市・岩泉町・田野畑村・山田町',
    '花巻市・北上市・遠野市・西和賀町',
    '釜石市・大槌町・大船渡市・陸前高田市・住田町',
    '奥州市・金ケ崎町・一関市・平泉町',
  ],
  青森県: [
    '青森市・平内町・今別町・蓬田村・外ヶ浜町',
    '弘前市・黒石市・平川市・藤崎町・大鰐町・田舎館村・西目屋村',
    '五所川原市・つがる市・鰺ヶ沢町・深浦町・板柳町・鶴田町・中泊町',
    'むつ市・大間町・東通村・風間浦村・佐井村',
    '十和田市・三沢市・六戸町・おいらせ町',
    '野辺地町・七戸町・横浜町・東北町・六ヶ所村',
    '八戸市・階上町',
    '三戸町・五戸町・田子町・南部町・新郷村',
  ],
  北海道: [
    '函館市・北斗市・七飯町・森町・鹿部町・木古内町・知内町・松前町・江差町・八雲町・長万部町',
    '室蘭市・登別市・伊達市・洞爺湖町・豊浦町・壮瞥町・白老町・苫小牧市・安平町・厚真町・むかわ町',
    '日高町・平取町・新冠町・新ひだか町・浦河町・様似町・えりも町',
    '札幌市・江別市・千歳市・恵庭市・北広島市・石狩市・当別町',
    '小樽市・余市町・岩内町・倶知安町・ニセコ町・寿都町',
    '岩見沢市・美唄市・三笠市・滝川市・砂川市・深川市・芦別市・栗山町・長沼町',
    '旭川市・士別市・名寄市・富良野市・美瑛町・留萌市・稚内市・利尻・礼文',
    '北見市・網走市・紋別市・遠軽町・湧別町・斜里町・置戸町・美幌町',
    '帯広市・音更町・幕別町・芽室町・鹿追町・足寄町・本別町・浦幌町・大樹町',
    '釧路市・厚岸町・浜中町・標茶町・弟子屈町・根室市・別海町・標津町・羅臼町',
  ],
  静岡県: [
    '下田市・東伊豆町・河津町・南伊豆町・松崎町・西伊豆町・伊東市・熱海市',
    '伊豆市・伊豆の国市・函南町・三島市',
    '沼津市・清水町・長泉町・裾野市・御殿場市・小山町',
    '富士市・富士宮市',
    '静岡市葵区・静岡市駿河区・静岡市清水区',
    '焼津市・藤枝市・島田市・牧之原市・吉田町・川根本町',
    '掛川市・菊川市・御前崎市・袋井市・磐田市・森町',
    '浜松市中央区・浜松市浜名区・浜松市天竜区・湖西市',
  ],
  愛知県: [
    '名古屋市千種区・名東区・守山区・北区・東区・中区・昭和区・瑞穂区',
    '名古屋市南区・緑区・天白区・熱田区・港区・中川区・中村区・西区',
    '一宮市・稲沢市・津島市・愛西市・弥富市・あま市・江南市・岩倉市・清須市・北名古屋市',
    '犬山市・小牧市・春日井市・瀬戸市・尾張旭市・長久手市・日進市・東郷町・豊明市',
    '東海市・大府市・知多市・東浦町・阿久比町・半田市・常滑市・武豊町・美浜町・南知多町',
    '豊田市・みよし市・岡崎市・幸田町・安城市・刈谷市・知立市・高浜市・碧南市・西尾市',
    '豊橋市・豊川市・蒲郡市・田原市',
    '新城市・設楽町・東栄町・豊根村',
  ],
  岐阜県: [
    '岐阜市・各務原市・羽島市・瑞穂市・本巣市・山県市・岐南町・笠松町・北方町',
    '大垣市・海津市・養老町・垂井町・関ケ原町・神戸町・輪之内町・安八町・揖斐川町・大野町・池田町',
    '関市・美濃市・美濃加茂市・可児市・坂祝町・富加町・川辺町・七宗町・八百津町・白川町・東白川村・御嵩町',
    '郡上市',
    '多治見市・土岐市・瑞浪市',
    '恵那市・中津川市',
    '下呂市',
    '高山市・飛騨市・白川村',
  ],
  三重県: [
    '桑名市・いなべ市・木曽岬町・東員町・菰野町・朝日町・川越町',
    '四日市市・鈴鹿市・亀山市',
    '津市',
    '松阪市',
    '多気町・明和町・大台町・玉城町・度会町・大紀町・南伊勢町',
    '伊勢市・鳥羽市・志摩市',
    '伊賀市・名張市',
    '尾鷲市・熊野市・紀北町・御浜町・紀宝町',
  ],
  富山県: [
    '富山市',
    '高岡市・射水市',
    '氷見市',
    '砺波市・小矢部市・南砺市',
    '魚津市・黒部市・滑川市',
    '入善町・朝日町・上市町・立山町・舟橋村',
  ],
  石川県: [
    '金沢市',
    '野々市市・白山市',
    '小松市・加賀市・能美市・川北町',
    'かほく市・津幡町・内灘町・宝達志水町・羽咋市',
    '七尾市・中能登町・志賀町',
    '輪島市・珠洲市・穴水町・能登町',
  ],
  福井県: [
    '福井市',
    '坂井市・あわら市・永平寺町',
    '大野市・勝山市',
    '鯖江市・越前市・越前町・池田町・南越前町',
    '敦賀市・美浜町・若狭町',
    '小浜市・おおい町・高浜町',
  ],
  和歌山県: [
    '和歌山市',
    '海南市・紀美野町・岩出市・紀の川市',
    '橋本市・かつらぎ町・九度山町・高野町',
    '有田市・有田川町・湯浅町・広川町・御坊市・由良町・日高町・美浜町・日高川町・印南町・みなべ町',
    '田辺市・白浜町・上富田町・すさみ町',
    '新宮市・那智勝浦町・太地町・古座川町・串本町・北山村',
  ],
  奈良県: [
    '奈良市・生駒市・大和郡山市',
    '天理市・桜井市・田原本町・川西町・三宅町',
    '橿原市・明日香村・高取町・大和高田市',
    '香芝市・葛城市・御所市・広陵町・王寺町・斑鳩町・三郷町・平群町・上牧町・河合町・安堵町',
    '宇陀市・山添村・曽爾村・御杖村',
    '五條市・吉野町・大淀町・下市町・黒滝村・天川村・十津川村・川上村・東吉野村・上北山村・下北山村',
  ],
  大阪府: [
    '大阪市',
    '豊中市・吹田市・池田市・箕面市・豊能町・能勢町',
    '茨木市・高槻市・摂津市・島本町',
    '枚方市・寝屋川市・交野市・守口市・門真市・大東市・四條畷市',
    '東大阪市・八尾市・柏原市',
    '藤井寺市・羽曳野市・松原市・富田林市・河内長野市・大阪狭山市・太子町・河南町・千早赤阪村',
    '堺市',
    '高石市・泉大津市・和泉市・忠岡町・岸和田市・貝塚市・熊取町・泉佐野市・田尻町・泉南市・阪南市・岬町',
  ],
  京都府: [
    '京都市左京区・北区・上京区・中京区・東山区・山科区',
    '京都市右京区・西京区・下京区・南区・伏見区',
    '向日市・長岡京市・大山崎町',
    '宇治市・城陽市・八幡市・京田辺市・久御山町・宇治田原町・井手町',
    '木津川市・精華町・笠置町・和束町・南山城村',
    '亀岡市・南丹市・京丹波町',
    '福知山市・綾部市',
    '舞鶴市',
    '宮津市・京丹後市・伊根町・与謝野町',
  ],
  滋賀県: [
    '大津市',
    '草津市・守山市・栗東市・野洲市',
    '甲賀市・湖南市',
    '近江八幡市・東近江市・日野町・竜王町',
    '彦根市・愛荘町・豊郷町・甲良町・多賀町',
    '米原市・長浜市',
    '高島市',
  ],
  兵庫県: [
    '神戸市',
    '尼崎市・西宮市・芦屋市・伊丹市・宝塚市・川西市・三田市・猪名川町',
    '明石市・加古川市・高砂市・稲美町・播磨町・三木市・小野市・加西市・加東市・西脇市・多可町',
    '姫路市・神河町・市川町・福崎町',
    '相生市・たつの市・赤穂市・宍粟市・太子町・上郡町・佐用町',
    '丹波篠山市・丹波市',
    '豊岡市・養父市・朝来市・香美町・新温泉町',
    '洲本市・南あわじ市・淡路市',
  ],
  岡山県: [
    '岡山市北区・中区',
    '岡山市東区・南区',
    '倉敷市',
    '瀬戸内市・備前市・玉野市',
    '総社市・赤磐市・和気町・吉備中央町',
    '笠岡市・浅口市・里庄町・井原市・矢掛町・早島町',
    '高梁市・新見市・真庭市・新庄村',
    '津山市・美作市・鏡野町・勝央町・奈義町・西粟倉村・久米南町・美咲町',
  ],
};

const KEYWORDS = ['貝塚', '縄文 遺跡', '石器時代 遺跡'];

// Pro 枠（月5,000回まで無料）に収まる最小フィールドのみ指定
const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.types',
  'places.googleMapsUri',
].join(',');

function normName(s) {
  return String(s || '')
    .replace(/（[^）]*）|\([^)]*\)/g, '')
    .replace(/^(?:国指定史跡|国史跡|県指定史跡|市指定史跡|町指定史跡|神奈川県指定史跡|横浜市指定史跡|横浜市登録地域史跡|川崎市指定史跡|横須賀市指定史跡|三浦市指定史跡|藤沢市指定史跡|伊勢原市指定史跡|史跡)[\s　]*/g, '')
    .replace(/[\s　・\-ー―]/g, '')
    .toLowerCase();
}

function isLikelyJomonPlace(place) {
  const name = place.displayName?.text || '';
  const addr = place.formattedAddress || '';
  if (!addr.includes(PREF)) return false;
  // 飲食店・店舗・駅・学校単体・古墳単体・城跡等のノイズを除外
  const strongJomon = /貝塚|縄文|石器時代|環状列石|ストーンサークル|竪穴住居|敷石住居|土偶|土器/.test(name);
  const weakSite = /遺跡|史跡|洞窟|洞穴|岩陰|博物館|資料館|考古館|埋蔵文化財/.test(name);
  const noise = /古墳|城跡|城址|駅$|バス停|小学校|中学校|高等学校|大学$|神社$|寺$|食堂|ラーメン|カフェ|喫茶|居酒屋|ホテル|旅館|マンション|ハイツ|コーポ|駐車場|コインパーキング|コンビニ|スーパー|病院|クリニック|薬局|美容室|郵便局|銀行|自治会館|公民館|保育園|幼稚園/.test(name);
  if (noise && !strongJomon) return false;
  return strongJomon || weakSite;
}

async function searchTextPlaces(query, apiKey) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': FIELD_MASK,
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: 'ja',
      regionCode: 'JP',
      maxResultCount: 20,
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${errText.slice(0, 240)}`);
  }
  const data = await res.json();
  return data.places || [];
}

async function main() {
  const areas = PREF_AREAS[PREF] || [PREF];
  const queries = [];
  for (const area of areas) {
    for (const kw of KEYWORDS) {
      queries.push(`${PREF} ${area} ${kw}`);
    }
  }

  console.log(`[GMAPS] Target: ${PREF} | Planned queries: ${queries.length} | Hard cap: ${MAX_CALLS}`);
  if (IS_DRY_RUN) {
    console.log('[GMAPS] Dry-run mode (0 API calls). Sample queries:');
    queries.slice(0, 10).forEach((q, i) => console.log(`  ${i + 1}. ${q}`));
    return;
  }

  const apiKey = loadEnvKey();
  if (!apiKey) {
    console.error('[GMAPS] GOOGLE_MAPS_API_KEY が .env.local または環境変数に設定されていません。');
    process.exit(1);
  }

  const facilities = JSON.parse(fs.readFileSync(FAC_PATH, 'utf8'));
  const prefFacs = facilities.filter((f) => f.prefecture === PREF);
  const existingNorms = new Set(prefFacs.map((f) => normName(f.name)));

  const placeMap = new Map();
  let calls = 0;

  for (const q of queries) {
    if (calls >= MAX_CALLS) {
      console.log(`[GMAPS] Hard cap (${MAX_CALLS}) reached. Stopping.`);
      break;
    }
    calls++;
    try {
      const places = await searchTextPlaces(q, apiKey);
      for (const p of places) {
        if (!p.id || placeMap.has(p.id)) continue;
        if (!isLikelyJomonPlace(p)) continue;
        placeMap.set(p.id, { ...p, matchedQuery: q });
      }
      process.stdout.write(`  [${calls}/${Math.min(queries.length, MAX_CALLS)}] ${q} -> ${places.length} raw (unique kept: ${placeMap.size})\n`);
    } catch (err) {
      console.error(`  [ERR] ${q} -> ${err.message}`);
      if (String(err.message).includes('HTTP 403') || String(err.message).includes('HTTP 400')) {
        console.error('[GMAPS] API認証または権限エラーのため中断します。');
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  // 既存施設と名寄せ（名称一致 or 座標250m以内）
  const unregistered = [];
  const alreadyRegistered = [];

  for (const p of placeMap.values()) {
    const name = p.displayName?.text || '';
    const nn = normName(name);
    const lat = p.location?.latitude ?? null;
    const lng = p.location?.longitude ?? null;

    const hit = prefFacs.find((f) => {
      const fn = normName(f.name);
      if (fn === nn || (nn.length >= 4 && fn.includes(nn)) || (fn.length >= 4 && nn.includes(fn))) return true;
      if (lat && lng && typeof f.lat === 'number' && typeof f.lng === 'number') {
        const dLat = (lat - f.lat) * 111000;
        const dLng = (lng - f.lng) * 91000;
        if (Math.hypot(dLat, dLng) < 250) return true;
      }
      return false;
    });

    const record = {
      name,
      address: (p.formattedAddress || '').replace(/^日本、〒\d{3}-\d{4}\s*/, ''),
      lat: lat ? Number(lat.toFixed(5)) : null,
      lng: lng ? Number(lng.toFixed(5)) : null,
      googleMapsUri: p.googleMapsUri || '',
      types: p.types || [],
      matchedQuery: p.matchedQuery,
    };

    if (hit) {
      alreadyRegistered.push({ ...record, matchedId: hit.id, matchedName: hit.name });
    } else {
      unregistered.push(record);
    }
  }

  unregistered.sort((a, b) => a.address.localeCompare(b.address, 'ja') || a.name.localeCompare(b.name, 'ja'));

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const slugMap = { 神奈川県: 'kanagawa', 東京都: 'tokyo', 千葉県: 'chiba', 埼玉県: 'saitama', 長野県: 'nagano', 青森県: 'aomori', 北海道: 'hokkaido', 静岡県: 'shizuoka', 愛知県: 'aichi', 岐阜県: 'gifu', 三重県: 'mie', 富山県: 'toyama', 石川県: 'ishikawa', 福井県: 'fukui', 和歌山県: 'wakayama', 奈良県: 'nara' };
  const slug = slugMap[PREF] || 'pref';
  const outJson = path.join(OUT_DIR, `gmaps_${slug}_unregistered.json`);
  fs.writeFileSync(
    outJson,
    JSON.stringify(
      {
        prefecture: PREF,
        apiCallsUsed: calls,
        totalUniquePlaces: placeMap.size,
        alreadyRegisteredCount: alreadyRegistered.length,
        unregisteredCount: unregistered.length,
        unregistered,
        alreadyRegistered,
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`\n[GMAPS] DONE! API calls=${calls} | Unique Jomon candidates=${placeMap.size} | Already registered=${alreadyRegistered.length} | Unregistered NEW=${unregistered.length}`);
  console.log(`[GMAPS] Saved: ${outJson}`);
}

main().catch((err) => {
  console.error('[GMAPS] Fatal:', err);
  process.exit(1);
});
