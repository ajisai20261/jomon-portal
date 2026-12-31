'use client';

import { useEffect, useState } from 'react';
import styles from './InAppBrowserBanner.module.css';

const DISMISS_KEY = 'jomon_inapp_banner_dismissed';

function detectInAppBrowser(ua: string): string | null {
  if (!ua) return null;
  if (/Twitter|X-App/i.test(ua)) return 'X（Twitter）';
  if (/Line\//i.test(ua)) return 'LINE';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/FBAN|FBAV|FBIOS/i.test(ua)) return 'Facebook';
  if (/Barcelona/i.test(ua)) return 'Threads';
  if (/YJApp/i.test(ua)) return 'Yahoo! JAPAN';
  if (/SmartNews/i.test(ua)) return 'SmartNews';
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return 'TikTok';
  if (/; wv\)/i.test(ua)) return 'アプリ内';
  // iOS WKWebView without Safari / third-party full browser token
  if (
    /iPhone|iPad|iPod/i.test(ua) &&
    /AppleWebKit/i.test(ua) &&
    !/Safari\//i.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)
  ) {
    return 'アプリ内';
  }
  return null;
}

export default function InAppBrowserBanner() {
  const [appName, setAppName] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === '1') {
        setDismissed(true);
        return;
      }
    } catch {
      // ignore
    }
    const detected = detectInAppBrowser(window.navigator.userAgent || '');
    if (detected) {
      setAppName(detected);
    }
  }, []);

  if (!appName || dismissed) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback: do nothing
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <aside className={styles.banner} role="status" aria-live="polite">
      <div className={styles.inner}>
        <p className={styles.text}>
          <strong>⚠️ {appName}のアプリ内ブラウザで閲覧中です。</strong>
          「行った！／行きたい！」の記録は閉じると消える場合があるため、メニューから
          <strong>「Safari / Chromeで開く」</strong>
          のご利用をおすすめします。
        </p>
        <div className={styles.actions}>
          <button type="button" onClick={handleCopyUrl} className={styles.copyBtn}>
            {copied ? '✓ コピー済み' : '📋 URLをコピー'}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className={styles.closeBtn}
            aria-label="このお知らせを閉じる"
          >
            ✕
          </button>
        </div>
      </div>
    </aside>
  );
}
