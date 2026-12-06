# JOMON PORTAL（縄文ポータル）

日本全国106カ所の縄文遺跡・博物館・資料館の見どころ・アクセス情報、毎日自動更新される全国の縄文イベント情報、および完全無料の縄文ブラウザゲーム『縄文サバイバー』を提供するポータルサイトです。

- **公式サイト**: https://www.jomon-portal.jp/
- **全国イベント情報**: https://www.jomon-portal.jp/events
- **縄文サバイバー（プレイ）**: https://www.jomon-portal.jp/survivor
- **縄文サバイバー公式ガイド**: https://www.jomon-portal.jp/survivor/guide
- **公式X**: https://x.com/Jomon_Portal
- **AI向け案内（llms.txt）**: https://www.jomon-portal.jp/llms.txt

## 主な特徴

1. **全国106カ所の縄文遺跡・博物館を横断検索**
   - 北海道から九州・沖縄まで、世界遺産・国宝土偶・貝塚・環状列石・博物館をエリア別・タグ別・現在地からの距離順で探せます。
   - 各施設ページに一次公式情報に基づく解説・住所・緯度経度・公共交通/車アクセス・公式サイトリンクを掲載しています。
2. **全国の縄文イベントを毎日自動収集**
   - 全106施設の公式サイトおよびニュースRSSから、企画展・特別展・講演会・体験ワークショップを毎朝自動更新しています。
3. **無料ブラウザゲーム『縄文サバイバー』**
   - 登録不要・完全無料でスマホ・PCからそのまま遊べる縄文時代サバイバルアクションゲーム。
   - 全国112カ所の縄文ムラが登場し、発見したムラは「縄文図鑑」から JOMON PORTAL の実地ガイドページへ直接アクセスできます。

## 技術スタック

- **Framework**: Next.js (App Router / TypeScript)
- **SEO / LLMO**: Dynamic Sitemap (`sitemap.xml`), `robots.txt`, `llms.txt`, JSON-LD (`WebSite`, `Museum`, `TouristAttraction`, `BreadcrumbList`, `Event`, `VideoGame`), OGP / Twitter Cards
- **Automation**: GitHub Actions（自動デプロイ・毎日イベント自動収集・URL健全性検証）
