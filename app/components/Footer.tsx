import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <nav className={styles.grid} aria-label="フッターナビゲーション">
          <div className={styles.col}>
            <h2 className={styles.colTitle}>🔍 探す・巡る</h2>
            <ul className={styles.colList}>
              <li>
                <Link href="/list" className={styles.linkBtn}>
                  全国 縄文遺跡・博物館一覧
                </Link>
              </li>
              <li>
                <Link href="/pref" className={styles.linkBtn}>
                  47都道府県から探す
                </Link>
              </li>
              <li>
                <Link href="/map" className={styles.linkBtn}>
                  縄文遺跡マップ
                </Link>
              </li>
              <li>
                <Link href="/courses" className={styles.linkBtn}>
                  モデルコース・駅チカ特集
                </Link>
              </li>
              <li>
                <Link href="/stamps" className={styles.linkBtn}>
                  縄文スタンプ帳
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.col}>
            <h2 className={styles.colTitle}>📚 知る・最新情報</h2>
            <ul className={styles.colList}>
              <li>
                <Link href="/news" className={styles.linkBtn}>
                  縄文ニュース速報
                </Link>
              </li>
              <li>
                <Link href="/events" className={styles.linkBtn}>
                  縄文イベント・企画展
                </Link>
              </li>
              <li>
                <Link href="/dogu" className={styles.linkBtn}>
                  国宝・重文の土偶図鑑
                </Link>
              </li>
              <li>
                <Link href="/history" className={styles.linkBtn}>
                  縄文時代とは（6時期解説）
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.col}>
            <h2 className={styles.colTitle}>🎮 ゲーム・ガイド</h2>
            <ul className={styles.colList}>
              <li>
                <Link href="/survivor" className={styles.linkBtn}>
                  無料ゲーム『縄文サバイバー』
                </Link>
              </li>
              <li>
                <Link href="/survivor/guide" className={styles.linkBtn}>
                  ゲームガイド
                </Link>
              </li>
              <li>
                <Link href="/guide" className={styles.linkBtn}>
                  サイトの楽しみ方
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.col}>
            <h2 className={styles.colTitle}>ℹ️ サイト・SNS</h2>
            <ul className={styles.colList}>
              <li>
                <Link href="/about" className={styles.linkBtn}>
                  このサイトについて
                </Link>
              </li>
              <li>
                <a
                  href="https://x.com/Jomon_Portal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkBtn}
                >
                  𝕏 公式X
                </a>
              </li>
              <li>
                <a
                  href="https://note.com/jomon_portal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkBtn}
                >
                  📝 公式note
                </a>
              </li>
              <li>
                <Link href="/privacy-policy" className={styles.linkBtn}>
                  プライバシーポリシー
                </Link>
              </li>
              <li>
                <a
                  href="https://forms.gle/tU9VMU4mLtGBstrf7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkBtn}
                >
                  お問い合わせ
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <p className={styles.copyright}>
          &copy; 2026 JOMON PORTAL &nbsp;·&nbsp;{" "}
          <Link href="/" className={styles.linkBtn}>
            jomon-portal.jp
          </Link>
        </p>
      </div>
    </footer>
  );
}
