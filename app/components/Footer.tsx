import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <nav className={styles.links} aria-label="フッターナビゲーション">
          <Link href="/pref" className={styles.linkBtn}>
            47都道府県から探す
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/dogu" className={styles.linkBtn}>
            国宝・重要文化財の土偶図鑑
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/map" className={styles.linkBtn}>
            縄文遺跡マップ
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/courses" className={styles.linkBtn}>
            縄文モデルコース特集
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/stamps" className={styles.linkBtn}>
            縄文スタンプ帳
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/history" className={styles.linkBtn}>
            縄文時代とは（6時期・地域差解説）
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/events" className={styles.linkBtn}>
            縄文イベント・企画展情報
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/news" className={styles.linkBtn}>
            縄文ニュース速報
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/survivor" className={styles.linkBtn}>
            無料ゲーム『縄文サバイバー』
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/survivor/guide" className={styles.linkBtn}>
            ゲームガイド
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/guide" className={styles.linkBtn}>
            サイトの楽しみ方
          </Link>
          <span className={styles.sep}>|</span>
          <Link href="/about" className={styles.linkBtn}>
            このサイトについて
          </Link>
          <span className={styles.sep}>|</span>
          <a
            href="https://x.com/Jomon_Portal"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.linkBtn}
          >
            𝕏 公式X
          </a>
          <span className={styles.sep}>|</span>
          <a
            href="https://note.com/jomon_portal"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.linkBtn}
          >
            📝 公式note
          </a>
          <span className={styles.sep}>|</span>
          <Link href="/privacy-policy" className={styles.linkBtn}>
            プライバシーポリシー
          </Link>
          <span className={styles.sep}>|</span>
          <a
            href="https://forms.gle/tU9VMU4mLtGBstrf7"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.linkBtn}
          >
            お問い合わせ
          </a>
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
