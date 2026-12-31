import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "このサイトについて | JOMON PORTAL",
  description:
    "Jomon Portalは、日本全国の縄文遺跡・博物館・資料館を横断的に探せるポータルサイトです。公式サイトへの正確なリンクやアクセス情報、オリジナルゲーム『縄文サバイバー』やイベント情報をお届けします。",
};

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.backLink}>← トップへ戻る</Link>
        <h1 className={styles.title}>このサイトについて</h1>
        <p className={styles.domain}>jomon-portal.jp</p>
      </header>

      <main className={styles.main}>
        <article className={styles.article}>

          <section className={styles.section}>
            <p>
              日本列島に1万年以上続いた「縄文文化」。その豊かな足跡を現代に掘り起こし、全国の縄文遺跡や博物館・資料館を横断的に探せるポータルサイトです。
            </p>
            <p style={{ marginTop: "12px" }}>
              <Link
                href="/guide"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 16px",
                  borderRadius: "999px",
                  background: "#b8401a",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "13.5px",
                  textDecoration: "none",
                }}
              >
                🧭 Jomon Portal の楽しみ方・全9機能ガイドを見る →
              </Link>
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>サイト設立の背景</h2>
            <p>
              日本各地には素晴らしい縄文遺跡や資料館が点在していますが、地域ごとに情報が分散しており、「全国の遺跡を横断的に見比べながら次の旅先を探す」ための総合的な場所がなかなかありませんでした。
            </p>
            <p>
              一人の縄文ファンとして「もっと気軽に全国の縄文スポットへ出会える場所を作りたい」という想いから、本サイトを立ち上げました。
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>「現地」へのリスペクト</h2>
            <p>
              当サイトの最終目的は、皆様が「実際に現地へ足を運ぶこと」です。そのため、各自治体や博物館の公式サイトへの正確なリンクとアクセス情報の掲載を最も大切にしています。週末のお出かけや縄文めぐりの計画表としてご活用ください。
            </p>
            <p className={styles.note}>
              ※ご注意：当サイトはあくまで個人の縄文ファンが公的機関の公開資料などをもとに調べ、親しみやすくまとめた入門ポータルです（専門研究者による監修は受けておりません）。より専門的・学術的な内容や最新の研究知見については、各自治体・博物館の公式資料や専門書籍・学術論文等をご参照ください。また、開館時間や休館日、公共交通機関の時刻表などは変更される場合がありますので、ご訪問の際は必ずリンク先の公式サイト等で最新情報をご確認ください。
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>遺跡アイコンとビジュアルについて</h2>
            <p>
              各遺跡ページには、当サイト内で公開しているオリジナルゲーム『縄文サバイバー』と共通の遺跡アイコンイラストを採用しています。
            </p>
            <p>
              実写写真の利用に伴う著作権や許諾の問題を避けつつ、実在の景観と異なる架空のAI風景写真ではなく「遺跡の特徴を象徴するアイコン」として表現することで、図鑑のように見やすく親しみやすいポータルを目指しています。
            </p>
            <p className={styles.note}>
              ※関係機関の皆様へ：掲載内容の修正や追加、取り下げ、公式画像のご提供等のご要望がございましたら、
              <a href="https://forms.gle/tU9VMU4mLtGBstrf7" target="_blank" rel="noopener noreferrer">
                お問い合わせフォーム
              </a>
              よりご連絡ください。真摯に対応させていただきます。
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>ゲームとイベントで楽しむ縄文</h2>
            <p>
              遺跡データだけでなく、縄文時代1万年を生き抜くオリジナルブラウザゲーム
              <Link href="/survivor" style={{ textDecoration: "underline", margin: "0 4px", fontWeight: 700 }}>
                『縄文サバイバー』
              </Link>
              をサイト内でそのまま遊べるほか、全国の博物館・遺跡で開催される企画展や体験イベントの
              <Link href="/events" style={{ textDecoration: "underline", margin: "0 4px", fontWeight: 700 }}>
                イベント情報
              </Link>
              も発信しています。最新の更新や遺跡・博物館のイベント情報は
              <a
                href="https://x.com/Jomon_Portal"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: "underline", margin: "0 4px", fontWeight: 700 }}
              >
                公式X（@Jomon_Portal）
              </a>
              でもお届けしています。
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>データの出典・クレジットとご利用上の注意</h2>
            <p>
              当サイトに掲載している遺跡・博物館・文化財に関する情報は、以下の公的データベースおよび公式公開資料をもとに、運営者が独自に整理・要約したものです。
            </p>
            <ul style={{ margin: "10px 0 14px 1.2em", lineHeight: 1.8 }}>
              <li>文化庁「国指定文化財等データベース」「文化遺産オンライン」</li>
              <li>独立行政法人国立文化財機構 奈良文化財研究所「全国文化財総覧」「文化財総覧WebGIS」</li>
              <li>各都道府県・市区町村の教育委員会、埋蔵文化財センター、博物館・資料館の公式サイトおよび発掘調査報告書</li>
              <li>地図表示：OpenStreetMap（&copy; OpenStreetMap contributors）ほか</li>
            </ul>
            <p>
              <strong>現地見学・駐車マナーについて：</strong>
              お車で見学される際は、<strong>必ず所定の駐車場（または近隣のコインパーキング等）に停めてください</strong>。路上駐車や近隣店舗・私有地への無断駐車は地域のご迷惑となります。特に<strong>史跡現地（案内板・標柱のみのスポット）</strong>は専用駐車場がない場合も多いため、事前に駐車場所をご確認のうえご注意ください。
            </p>
            <p>
              <strong>アーカイブ（記録保存）遺跡と立ち入りについて：</strong>
              「アーカイブ（現地見学不可）」区分として掲載している遺跡の多くは、発掘調査後に埋め戻し・開発が行われており、現地に遺構や案内板は残っていません。地図上のピンは公的資料に基づく概略の代表点を示すものであり、周辺が住宅地・農地・私有地・学校敷地等になっている場合があります。無断での立ち入りや撮影はお控えいただき、出土品の見学は各ページの「収蔵・展示施設」をご利用ください。
            </p>
            <p className={styles.note}>
              ※権利・掲載内容に関するお問い合わせ：当サイトでは著作権・肖像権に配慮し、施設サムネイルにはすべてオリジナルの遺跡アイコンイラストを使用し、ニュース・イベント情報も事実情報の整理と公式リンク紹介に留めています。万が一、掲載内容の誤りや権利・表記上の問題、掲載取り下げ等のご要望がございましたら、
              <a href="https://forms.gle/tU9VMU4mLtGBstrf7" target="_blank" rel="noopener noreferrer">
                お問い合わせフォーム
              </a>
              よりご連絡ください。速やかに確認・対応いたします。
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>管理人より</h2>
            <p>
              縄文の風を、図鑑とゲームを通じて身近に感じていただき、実際に現地へ足を運ぶきっかけになれば幸いです。
            </p>
          </section>

          <footer className={styles.meta}>
            <p>運営者：Jomon Portal 運営事務局</p>
          </footer>

        </article>
      </main>
    </div>
  );
}
