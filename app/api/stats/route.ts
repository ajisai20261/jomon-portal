import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getJstDateString, loadAnalytics } from "../../lib/analytics";

export const dynamic = "force-dynamic";

function resolveDataFile(filename: string): string {
  const prodPath = `/root/jomon-portal/app/data/${filename}`;
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), "app", "data", filename);
}

function loadJsonArray(filename: string): any[] {
  try {
    const filePath = resolveDataFile(filename);
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getDateDaysAgo(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return getJstDateString(d);
}

/**
 * 自社アクセス解析＆サイト統計 API
 * GET /api/stats
 */
export async function GET() {
  try {
    const store = loadAnalytics();
    const facilities = loadJsonArray("facilities.json");
    const events = loadJsonArray("events.json");
    const ranking = loadJsonArray("survivor-ranking.json");

    const facilityNameMap = new Map<string, string>(
      facilities.map((f: any) => [`/facility/${f.id}`, `${f.name}（${f.prefecture}）`])
    );

    const todayStr = getJstDateString();
    const last14Dates: string[] = [];
    for (let i = 13; i >= 0; i--) {
      last14Dates.push(getDateDaysAgo(i));
    }
    const last7Set = new Set(last14Dates.slice(-7));
    const last30Dates: string[] = [];
    for (let i = 29; i >= 0; i--) {
      last30Dates.push(getDateDaysAgo(i));
    }
    const last30Set = new Set(last30Dates);

    let todayPv = 0;
    let todayUu = 0;
    let pv7d = 0;
    let uu7d = 0;
    let pv30d = 0;
    let uu30d = 0;
    let totalPv = 0;

    const devices30d = { mobile: 0, desktop: 0 };
    const referrers30d = { google: 0, x: 0, yahoo: 0, direct: 0, other: 0 };
    const pathCounts30d = new Map<string, number>();

    for (const [dateStr, day] of Object.entries(store.daily)) {
      totalPv += day.pv || 0;
      if (dateStr === todayStr) {
        todayPv = day.pv || 0;
        todayUu = day.uu || 0;
      }
      if (last7Set.has(dateStr)) {
        pv7d += day.pv || 0;
        uu7d += day.uu || 0;
      }
      if (last30Set.has(dateStr)) {
        pv30d += day.pv || 0;
        uu30d += day.uu || 0;
        devices30d.mobile += day.devices?.mobile || 0;
        devices30d.desktop += day.devices?.desktop || 0;
        referrers30d.google += day.referrers?.google || 0;
        referrers30d.x += day.referrers?.x || 0;
        referrers30d.yahoo += day.referrers?.yahoo || 0;
        referrers30d.direct += day.referrers?.direct || 0;
        referrers30d.other += day.referrers?.other || 0;

        for (const [p, cnt] of Object.entries(day.paths || {})) {
          pathCounts30d.set(p, (pathCounts30d.get(p) || 0) + cnt);
        }
      }
    }

    const daily14 = last14Dates.map((date) => {
      const d = store.daily[date];
      return {
        date,
        label: date.slice(5).replace("-", "/"),
        pv: d?.pv || 0,
        uu: d?.uu || 0,
      };
    });

    const STATIC_LABELS: Record<string, string> = {
      "/": "トップページ",
      "/events": "イベント情報",
      "/survivor": "縄文サバイバー（ゲーム）",
      "/about": "このサイトについて",
      "/privacy-policy": "プライバシーポリシー",
    };

    const topPages = Array.from(pathCounts30d.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([p, views]) => ({
        path: p,
        label: STATIC_LABELS[p] || facilityNameMap.get(p) || p,
        views,
      }));

    // 今後のイベント件数
    const activeEventsCount = events.filter((e: any) => {
      const end = e.date_end || e.date_start || "";
      return end >= todayStr;
    }).length;

    const topScore =
      ranking.length > 0
        ? Math.max(...ranking.map((r: any) => Number(r.score) || 0))
        : 0;

    return NextResponse.json({
      updatedAt: store.updatedAt,
      summary: {
        todayPv,
        todayUu,
        pv7d,
        uu7d,
        pv30d,
        uu30d,
        totalPv,
      },
      daily14,
      topPages,
      devices30d,
      referrers30d,
      siteMetrics: {
        facilitiesCount: facilities.length,
        activeEventsCount,
        totalEventsCount: events.length,
        survivorPlayersCount: ranking.length,
        survivorTopScore: topScore,
      },
    });
  } catch (error) {
    console.error("[STATS] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load stats" },
      { status: 500 }
    );
  }
}
