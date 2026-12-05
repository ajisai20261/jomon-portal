# 🏺 X（Twitter）× Apify イベント自動収集セットアップガイド

縄文ポータル公式 X アカウントの「公開リスト」から、遺跡・博物館のイベント情報だけを自動収集し、`events.json` → ConoHa 本番へ自動反映するための手順書です。

---

## 全体の仕組み

1. **X 公開リスト**: 縄文ポータル公式 X アカウントで、各遺跡・博物館の公式アカウントをまとめた公開リストを作成
2. **Apify**: X リストの最新投稿を JSON 取得（毎月 $5 の無料枠あり）
3. **Gemini API**: 日常投稿を除き、開催日がある「企画展・体験会・講演会」だけを構造化抽出
4. **GitHub Actions**: [collect-events.yml](.github/workflows/collect-events.yml) が `app/data/events.json` を自動更新してプッシュ → `auto-deploy.yml` が ConoHa 本番へ自動デプロイ

---

## セットアップ手順（全4ステップ）

### ステップ1：X（Twitter）公式アカウント＆公開リストを作成
1. 縄文ポータルの公式 X アカウントを作成します。
2. メニューの **「リスト」** → 新規リストを作成します：
   - **名前**: 例「全国の縄文遺跡・博物館」
   - **公開設定**: **「非公開にする」のチェックを外す（＝公開リスト）** ※Apify から読むために公開が必要です。
3. 全国の縄文遺跡・博物館・自治体文化財課の公式 X アカウントをリストに追加します。
4. リストのURLをコピーしておきます（例：`https://x.com/i/lists/1234567890123456789`）。

### ステップ2：Apify の無料アカウント作成＆APIトークン取得
1. https://apify.com/ にアクセスし、無料アカウント（Free プラン：毎月 $5 分の無料クレジット付き）を作成します。
2. 右上アイコン → **Settings** → **API & Integrations** を開きます。
3. **Personal API tokens** をコピーします（`apify_api_...`）。

### ステップ3：GitHub Secrets に2つ登録
リポジトリの **Settings → Secrets and variables → Actions**（`https://github.com/ajisai20261/jomon-portal/settings/secrets/actions`）を開き、以下の2つの Repository secret を追加します：

| Secret 名 | 値 |
| :--- | :--- |
| `APIFY_TOKEN` | ステップ2でコピーした Apify API トークン |
| `X_LIST_URL` | ステップ1でコピーした X 公開リストのURL |

（※ `GEMINI_API_KEY20261336` と `PAT_TOKEN` はすでに登録済みです）

### ステップ4：テスト実行＆定期実行をON
1. GitHub の **Actions** タブ → **「Collect Jomon Events from X (Apify + Gemini)」** を開きます。
   - もし `Disabled` になっていれば **「Enable workflow」** をクリック。
2. 右上の **「Run workflow」** をクリックし、最初は `dry_run` を **`true`** にして実行し、ログでイベントが綺麗に抽出されるか確認します。
3. 問題なければ `dry_run: false` で本番実行して、https://www.jomon-portal.jp/events に反映されるのを確認します。
4. 最後に `.github/workflows/collect-events.yml` の `schedule:` のコメントアウト（`#`）を外してプッシュすれば、**毎日朝7:00 JST に完全自動で更新** されるようになります！

---

## ローカルでのテスト方法

```bash
# サンプル投稿を使ったドライランテスト（Apify不要）
node scripts/collect-events-from-x.js --dry-run --sample
```
