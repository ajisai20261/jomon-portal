import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import type sharpType from "sharp";

// Turbopack(Windows)のsharpジャンクション生成バグを回避しつつESM/CJS両対応でロード
function getSharp(): typeof sharpType {
  const pkgPath = fs.existsSync("/root/jomon-portal/package.json")
    ? "/root/jomon-portal/package.json"
    : path.join(process.cwd(), "package.json");
  const req = createRequire(pkgPath);
  const pkgName = "sharp";
  return req(pkgName) as typeof sharpType;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Facility {
  id: string;
  name: string;
  region: string;
  prefecture: string;
  thumbnail?: string;
}

const REGION_THEMES: Record<
  string,
  { center: string; edge: string; accent: string }
> = {
  Hokkaido: { center: "#f4f9fc", edge: "#d4e6f2", accent: "#1A5276" },
  Tohoku: { center: "#f4faf3", edge: "#d5e8d1", accent: "#2E6B35" },
  Kanto: { center: "#f3f8fc", edge: "#d4e3f0", accent: "#1B6FA8" },
  Chubu: { center: "#fcf9ef", edge: "#ecdcba", accent: "#7A5C1E" },
  Kinki: { center: "#faf5fb", edge: "#e6d5e6", accent: "#6B3A6E" },
  ChugokuShikoku: { center: "#f2fafa", edge: "#d0e8e8", accent: "#1A7070" },
  KyushuOkinawa: { center: "#fdf6f3", edge: "#eed4cb", accent: "#9B2B2B" },
};

const DEFAULT_THEME = { center: "#fcf9ef", edge: "#ecdcba", accent: "#7A5C1E" };

function resolveDataPath(filename: string): string {
  const prodPath = `/root/jomon-portal/app/data/${filename}`;
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), "app", "data", filename);
}

function resolvePublicPath(relativeUrl: string): string | null {
  const cleaned = relativeUrl.replace(/^\/+/, "");
  const prodPath = path.join("/root/jomon-portal/public", cleaned);
  if (fs.existsSync(prodPath)) return prodPath;
  const localPath = path.join(process.cwd(), "public", cleaned);
  if (fs.existsSync(localPath)) return localPath;
  return null;
}

function loadFacilityById(id: string): Facility | undefined {
  try {
    const filePath = resolveDataPath("facilities.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    const list = JSON.parse(raw) as Facility[];
    return list.find((f) => f.id === id);
  } catch (err) {
    console.error("[api/og/facility] Failed to read facilities.json:", err);
    return undefined;
  }
}

function buildWallpaperSvg(theme: {
  center: string;
  edge: string;
  accent: string;
}): Buffer {
  const width = 1200;
  const height = 630;
  const cx = width / 2;
  const cy = height / 2;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="46%" r="68%">
      <stop offset="0%" stop-color="${theme.center}" />
      <stop offset="100%" stop-color="${theme.edge}" />
    </radialGradient>
    <radialGradient id="ringFill" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.82" />
      <stop offset="72%" stop-color="#ffffff" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3c280f" stop-opacity="0.24" />
      <stop offset="72%" stop-color="#3c280f" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#3c280f" stop-opacity="0" />
    </radialGradient>
    <pattern id="jomonWave" width="96" height="48" patternUnits="userSpaceOnUse">
      <path d="M0 24 C12 12 24 12 36 24 C48 36 60 36 72 24 C84 12 96 12 108 24" stroke="${theme.accent}" stroke-width="1.4" fill="none" opacity="0.09" />
      <path d="M0 24 C12 36 24 36 36 24 C48 12 60 12 72 24 C84 36 96 36 108 24" stroke="${theme.accent}" stroke-width="1.1" fill="none" opacity="0.06" />
    </pattern>
  </defs>

  <!-- 地方カラーの壁紙 -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
  <rect width="${width}" height="${height}" fill="url(#jomonWave)" />

  <!-- 上下のアクセントバー＆内側フレーム -->
  <rect x="0" y="0" width="${width}" height="12" fill="${theme.accent}" opacity="0.85" />
  <rect x="0" y="${height - 12}" width="${width}" height="12" fill="${theme.accent}" opacity="0.85" />
  <rect x="28" y="32" width="${width - 56}" height="${height - 64}" rx="24" fill="none" stroke="${theme.accent}" stroke-width="2" opacity="0.2" />

  <!-- 中央ステージリング（画面の .stageRing / .stageShadow を再現） -->
  <circle cx="${cx}" cy="${cy - 4}" r="228" fill="url(#ringFill)" />
  <circle cx="${cx}" cy="${cy - 4}" r="228" fill="none" stroke="${theme.accent}" stroke-width="2.5" stroke-dasharray="9 8" opacity="0.28" />
  <ellipse cx="${cx}" cy="508" rx="168" ry="24" fill="url(#groundShadow)" />
</svg>`;

  return Buffer.from(svg, "utf-8");
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const facility = loadFacilityById(id);

  if (!facility) {
    return NextResponse.json({ error: "Facility not found" }, { status: 404 });
  }

  const theme = REGION_THEMES[facility.region] ?? DEFAULT_THEME;
  const bgSvg = buildWallpaperSvg(theme);

  const iconRelPath =
    facility.thumbnail || "/images/survivor-icons/landmark_village.png";
  const iconAbsPath =
    resolvePublicPath(iconRelPath) ||
    resolvePublicPath("/images/survivor-icons/landmark_village.png");

  try {
    const sharp = getSharp();
    const composites: sharpType.OverlayOptions[] = [];

    if (iconAbsPath) {
      const iconSize = 396;
      const resizedIcon = await sharp(iconAbsPath)
        .resize(iconSize, iconSize, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer();

      composites.push({
        input: resizedIcon,
        left: Math.round((1200 - iconSize) / 2),
        top: Math.round((630 - iconSize) / 2) - 10,
      });
    }

    const outputBuffer = await sharp(bgSvg)
      .composite(composites)
      .png({ compressionLevel: 8 })
      .toBuffer();

    return new NextResponse(new Uint8Array(outputBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (err) {
    console.error("[api/og/facility] Failed to generate OGP image:", err);
    return NextResponse.json(
      { error: "Failed to generate OGP image" },
      { status: 500 }
    );
  }
}
