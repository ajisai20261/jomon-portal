'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './SiteHeader.module.css';

const PRIMARY_LINKS = [
  { href: '/guide', label: '🧭 楽しみ方' },
  { href: '/events', label: '📅 イベント' },
  { href: '/news', label: '📰 ニュース' },
  { href: '/stamps', label: '📒 スタンプ帳' },
  { href: '/survivor', label: '🎮 ゲーム', highlight: true },
];

const DRAWER_SECTIONS = [
  {
    title: 'メインメニュー',
    items: [
      { href: '/', label: '🏛 トップ（遺跡・博物館検索）' },
      { href: '/guide', label: '🧭 サイトの楽しみ方' },
      { href: '/events', label: '📅 イベント・企画展' },
      { href: '/news', label: '📰 縄文ニュース速報' },
      { href: '/survivor', label: '🎮 無料ゲーム『縄文サバイバー』' },
    ],
  },
  {
    title: '探す・巡る・知る',
    items: [
      { href: '/dogu', label: '🏺 土偶に会う（国宝・重文図鑑）' },
      { href: '/map', label: '🗺 日本列島 縄文遺跡マップ' },
      { href: '/list', label: '📋 全国 縄文遺跡・博物館一覧（全件）' },
      { href: '/pref', label: '🗾 47都道府県から探す' },
      { href: '/courses', label: '🚃 モデルコース・駅チカ特集' },
      { href: '/stamps', label: '📒 私の縄文スタンプ帳' },
      { href: '/history', label: '📚 縄文時代とは（6時期解説）' },
    ],
  },
  {
    title: 'その他・公式SNS',
    items: [
      { href: '/survivor/guide', label: '🎬 ゲームガイド・遊び方' },
      { href: '/about', label: 'ℹ️ このサイトについて' },
      { href: 'https://x.com/Jomon_Portal', label: '𝕏 公式X（Twitter）', external: true },
      { href: 'https://note.com/jomon_portal', label: '📝 公式note', external: true },
    ],
  },
];

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);

  // ゲーム本編画面や管理画面ではヘッダーを非表示にする
  const hidden = pathname === '/survivor' || pathname.startsWith('/admin');

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (hidden) return null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link href="/" className={styles.brand} aria-label="JOMON PORTAL トップページへ">
            <img
              src="/images/jomon_portal_logo_rect_v2.png"
              alt="JOMON PORTAL"
              width={136}
              height={42}
              className={styles.brandLogo}
            />
          </Link>

          <nav className={styles.desktopNav} aria-label="主要メニュー">
            {PRIMARY_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink} ${item.highlight ? styles.navLinkGame : ''} ${
                    active ? styles.navLinkActive : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setOpen(true)}
              aria-label="全メニューを開く"
              aria-expanded={open}
            >
              <span className={styles.hamburger} aria-hidden="true">☰</span>
              <span className={styles.menuLabel}>メニュー</span>
            </button>
          </nav>

          <button
            type="button"
            className={`${styles.menuBtn} ${styles.mobileMenuBtn}`}
            onClick={() => setOpen(true)}
            aria-label="メニューを開く"
            aria-expanded={open}
          >
            <span className={styles.hamburger} aria-hidden="true">☰</span>
            <span className={styles.menuLabel}>メニュー</span>
          </button>
        </div>
      </header>

      {open && (
        <div className={styles.backdrop} onClick={() => setOpen(false)} role="presentation">
          <aside
            className={styles.drawer}
            onClick={(e) => e.stopPropagation()}
            aria-label="サイトメニュー"
          >
            <div className={styles.drawerHeader}>
              <img
                src="/images/jomon_portal_logo_rect_v2.png"
                alt="JOMON PORTAL"
                width={132}
                height={41}
                className={styles.drawerLogo}
              />
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setOpen(false)}
                aria-label="メニューを閉じる"
              >
                ×
              </button>
            </div>

            <div className={styles.drawerBody}>
              {DRAWER_SECTIONS.map((sec) => (
                <div key={sec.title} className={styles.drawerSection}>
                  <div className={styles.drawerSectionTitle}>{sec.title}</div>
                  <ul className={styles.drawerList}>
                    {sec.items.map((item) => (
                      <li key={item.href}>
                        {item.external ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.drawerLink}
                            onClick={() => setOpen(false)}
                          >
                            <span>{item.label}</span>
                            <span className={styles.extMark}>↗</span>
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            className={`${styles.drawerLink} ${
                              pathname === item.href ? styles.drawerLinkActive : ''
                            }`}
                            onClick={() => setOpen(false)}
                          >
                            <span>{item.label}</span>
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
