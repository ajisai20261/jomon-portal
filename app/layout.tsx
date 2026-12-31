import type { Metadata, Viewport } from "next";
// ⚠️ Google Fonts removed for Cloudflare Pages compatibility (Turbopack issue)
// System fonts fallback used in globals.css
import Footer from "./components/Footer";
import SiteHeader from "./components/SiteHeader";
import InAppBrowserBanner from "./components/InAppBrowserBanner";
import PageViewTracker from "./components/PageViewTracker";
import ChunkRecovery from "./components/ChunkRecovery";
import facilitiesRaw from "./data/facilities.json";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const SITE_URL = "https://www.jomon-portal.jp";
const SITE_NAME = "JOMON PORTAL（縄文ポータル）";
const FACILITY_COUNT = facilitiesRaw.length;
const DEFAULT_TITLE = `【全国${FACILITY_COUNT}カ所】縄文遺跡・博物館一覧｜JOMON PORTAL（縄文ポータル）`;
const DEFAULT_DESC =
  `全国${FACILITY_COUNT}カ所の縄文遺跡・考古博物館・埋蔵文化財センターを都道府県や「世界遺産・国宝・土偶・貝塚」から探せる縄文ポータル。毎朝更新の発掘ニュース・企画展情報、国宝土偶図鑑、モデルコース、無料ブラウザゲーム『縄文サバイバー』も公開中。`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | JOMON PORTAL",
  },
  description: DEFAULT_DESC,
  keywords: [
    "縄文",
    "縄文遺跡",
    "縄文時代",
    "博物館",
    "埋蔵文化財センター",
    "土偶",
    "国宝",
    "貝塚",
    "環状列石",
    "世界遺産",
    "縄文ニュース",
    "発掘調査",
    "縄文イベント",
    "縄文サバイバー",
    "JOMON PORTAL",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    images: [
      {
        url: `/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`,
        width: 1200,
        height: 630,
        alt: "JOMON PORTAL 縄文遺跡・博物館ポータル",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@Jomon_Portal",
    creator: "@Jomon_Portal",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    images: [`/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: "JOMON PORTAL",
      description: DEFAULT_DESC,
      inLanguage: "ja",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      sameAs: ["https://x.com/Jomon_Portal", "https://note.com/jomon_portal"],
      logo: `${SITE_URL}/favicon.svg`,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
        />
        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9282110631520988"
          crossOrigin="anonymous"
        ></script>
        {/* Google Analytics 4 */}
        {process.env.NEXT_PUBLIC_GA4_ID ? (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  (function(){
                    try {
                      var p = new URLSearchParams(window.location.search);
                      var ex = p.get('exclude_me');
                      if (ex === '1') window.localStorage.setItem('jomon_exclude_tracking', '1');
                      if (ex === '0') window.localStorage.removeItem('jomon_exclude_tracking');
                      if (window.localStorage.getItem('jomon_exclude_tracking') === '1') {
                        window['ga-disable-${process.env.NEXT_PUBLIC_GA4_ID}'] = true;
                      }
                    } catch (e) {}
                  })();
                `,
              }}
            />
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA4_ID}`}
            ></script>
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  if (!window['ga-disable-${process.env.NEXT_PUBLIC_GA4_ID}']) {
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID}');
                  }
                `,
              }}
            ></script>
          </>
        ) : null}
      </head>
      <body>
        <ChunkRecovery />
        <PageViewTracker />
        <SiteHeader />
        <InAppBrowserBanner />
        {children}
        <Footer />
      </body>
    </html>
  );
}
