import type { NextConfig } from "next";

// v1.0.1 - Cloudflare Pages optimized
const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true,
  turbopack: {},
  images: {
    localPatterns: [
      {
        pathname: '/images/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'image.pollinations.ai',
      },
    ],
    dangerouslyAllowSVG: true,
    unoptimized: true,
  },
  // 静的画像・ゲームアセットをブラウザで積極キャッシュして表示を高速化
  async redirects() {
    return [
      {
        source: '/facility/076',
        destination: '/facility/015/',
        permanent: true,
      },
      {
        source: '/facility/338',
        destination: '/facility/337/',
        permanent: true,
      },
      {
        source: '/facility/455',
        destination: '/facility/052/',
        permanent: true,
      },
      {
        source: '/facility/456',
        destination: '/facility/030/',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/survivor-game/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
    ];
  },
  // Cloudflare Pages compatibility: use Edge Runtime where possible
  experimental: {
    serverMinification: true,
  },
  // CSS プリロード最適化：未使用スタイルシートの事前読み込み警告を削減
  onDemandEntries: {
    maxInactiveAge: 25000,
    pagesBufferLength: 5,
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/app/data/**',
          '**/public/images/**',
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
