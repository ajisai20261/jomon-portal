import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { unstable_noStore as noStore } from "next/cache";
// ⚠️ Google Fonts removed for Cloudflare Pages compatibility (Turbopack issue)
// System fonts fallback used in globals.css
import Footer from "./components/Footer";
import PageViewTracker from "./components/PageViewTracker";
import "./globals.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const SITE_URL = "https://www.jomon-portal.jp";
const SITE_NAME = "JOMON PORTAL（縄文ポータル）";
const DEFAULT_DESC =
  "全国150カ所の縄文遺跡・博物館・資料館の見どころ・アクセス情報、最新の縄文企画展・イベント情報、無料ブラウザゲーム『縄文サバイバー』を網羅する縄文文化ポータルサイト。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "JOMON PORTAL｜全国150カ所の縄文遺跡・博物館・イベント情報",
    template: "%s | JOMON PORTAL",
  },
  description: DEFAULT_DESC,
  keywords: [
    "縄文",
    "縄文遺跡",
    "縄文時代",
    "博物館",
    "土偶",
    "貝塚",
    "環状列石",
    "世界遺産",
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
    title: "JOMON PORTAL｜全国150カ所の縄文遺跡・博物館・イベント情報",
    description: DEFAULT_DESC,
    images: [
      {
        url: "/images/ogp_jomon_portal.jpg",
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
    title: "JOMON PORTAL｜全国150カ所の縄文遺跡・博物館・イベント情報",
    description: DEFAULT_DESC,
    images: ["/images/ogp_jomon_portal.jpg"],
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
      description: DEFAULT_DESC,
      inLanguage: "ja",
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
  noStore();
  const _h = headers();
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
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA4_ID}`}
            ></script>
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID}');
                `,
              }}
            ></script>
          </>
        ) : null}
      </head>
      <body>
        <PageViewTracker />
        {children}
        <Footer />
      </body>
    </html>
  );
}
