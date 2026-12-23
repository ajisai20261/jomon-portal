import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getJstDateString, loadAnalytics } from "../../lib/analytics";
import { PREFECTURES } from "../../data/prefectures";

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

function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function buildDateRange(startDate: string, endDate: string, maxDays = 400): string[] {
  const out: string[] = [];
  let cur = startDate;
  let guard = 0;
  while (cur <= endDate && guard < maxDays) {
    out.push(cur);
    cur = addDays(cur, 1);
    guard++;
  }
  return out;
}

const STATIC_LABELS: Record<string, string> = {
  "/": "トップページ",
  "/events": "イベント情報",
  "/news": "縄文ニュース",
  "/survivor": "縄文サバイバー（ゲーム）",
  "/survivor/guide": "縄文サバイバー攻略ガイド",
  "/dogu": "土偶アイコン図鑑",
  "/history": "縄文時代 総合解説",
  "/map": "縄文遺跡マップ",
  "/pref": "47都道府県一覧",
  "/courses": "縄文モデルコース特集",
  "/guide": "Jomon Portal 楽しみ方ガイド",
  "/stamps": "縄文スタンプ帳",
  "/about": "このサイトについて",
  "/privacy-policy": "プライバシーポリシー",
};

/**
 * 自社アクセス解析＆サイト統計 API
 * GET /api/stats?days=30 (default) | days=7 | days=90 | days=all | start=YYYY-MM-DD&end=YYYY-MM-DD
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const daysParam = searchParams.get("days");
    const startParam = searchParams.get("start");
    const endParam = searchParams.get("end");

    const store = loadAnalytics();
    const facilities = loadJsonArray("facilities.json");
    const events = loadJsonArray("events.json");
    const ranking = loadJsonArray("survivor-ranking.json");

    const facilityMap = new Map<string, { id: string; name: string; prefecture: string; region: string }>();
    for (const f of facilities) {
      facilityMap.set(`/facility/${f.id}`, {
        id: f.id,
        name: f.name,
        prefecture: f.prefecture,
        region: f.region,
      });
    }

    const prefSlugMap = new Map<string, string>(
      PREFECTURES.map((p) => [`/pref/${p.slug}`, p.name])
    );

    const todayStr = getJstDateString();
    const allRecordedDates = Object.keys(store.daily).sort();
    const earliestDate = allRecordedDates[0] || todayStr;

    // 選択期間の決定（デフォルト: 過去30日間）
    let periodStart = getDateDaysAgo(29);
    let periodEnd = todayStr;
    let periodLabel = "過去30日間";
    let isAllPeriod = false;

    const dateRe = /^\d{4}-\d{2}-\d{2}$/;
    if (startParam && endParam && dateRe.test(startParam) && dateRe.test(endParam) && startParam <= endParam) {
      periodStart = startParam;
      periodEnd = endParam;
      periodLabel = `${startParam} 〜 ${endParam}`;
    } else if (daysParam === "all") {
      periodStart = earliestDate;
      periodEnd = todayStr;
      periodLabel = "全期間";
      isAllPeriod = true;
    } else if (daysParam) {
      const n = Math.max(1, Math.min(365, parseInt(daysParam, 10) || 30));
      periodStart = getDateDaysAgo(n - 1);
      periodEnd = todayStr;
      periodLabel = n === 1 ? "本日" : `過去${n}日間`;
    }

    const periodDates = buildDateRange(periodStart, periodEnd, 400);
    const periodSet = new Set(periodDates);
    const periodDayCount = Math.max(1, periodDates.length);

    // 前期（直前の同日数期間）の比較用
    const prevEnd = addDays(periodStart, -1);
    const prevStart = addDays(prevEnd, -(periodDayCount - 1));
    const prevDates = isAllPeriod ? [] : buildDateRange(prevStart, prevEnd, 400);
    const prevSet = new Set(prevDates);

    const last7Set = new Set(buildDateRange(getDateDaysAgo(6), todayStr, 10));
    const last30Set = new Set(buildDateRange(getDateDaysAgo(29), todayStr, 35));

    let todayPv = 0;
    let todayUu = 0;
    let pv7d = 0;
    let uu7d = 0;
    let pv30d = 0;
    let uu30d = 0;
    let totalPv = 0;

    let periodPv = 0;
    let periodUu = 0;
    let prevPeriodPv = 0;
    let prevPeriodUu = 0;

    const devices = { mobile: 0, desktop: 0 };
    const referrers = { google: 0, x: 0, yahoo: 0, direct: 0, other: 0 };
    const referrerDomainCounts = new Map<string, number>();
    const pathCounts = new Map<string, number>();
    const prevPathCounts = new Map<string, number>();
    const prefCounts = new Map<string, number>();

    // 月別集計（monthlyArchive + daily を合算）
    const monthlyMap = new Map<string, { pv: number; uu: number }>();
    for (const [ym, m] of Object.entries(store.monthlyArchive || {})) {
      totalPv += m.pv || 0;
      monthlyMap.set(ym, { pv: m.pv || 0, uu: m.uu || 0 });
    }

    for (const [dateStr, day] of Object.entries(store.daily)) {
      const pv = day.pv || 0;
      const uu = day.uu || 0;
      totalPv += pv;

      const ym = dateStr.slice(0, 7);
      const curM = monthlyMap.get(ym) || { pv: 0, uu: 0 };
      curM.pv += pv;
      curM.uu += uu;
      monthlyMap.set(ym, curM);

      if (dateStr === todayStr) {
        todayPv = pv;
        todayUu = uu;
      }
      if (last7Set.has(dateStr)) {
        pv7d += pv;
        uu7d += uu;
      }
      if (last30Set.has(dateStr)) {
        pv30d += pv;
        uu30d += uu;
      }

      if (periodSet.has(dateStr)) {
        periodPv += pv;
        periodUu += uu;
        devices.mobile += day.devices?.mobile || 0;
        devices.desktop += day.devices?.desktop || 0;
        referrers.google += day.referrers?.google || 0;
        referrers.x += day.referrers?.x || 0;
        referrers.yahoo += day.referrers?.yahoo || 0;
        referrers.direct += day.referrers?.direct || 0;
        referrers.other += day.referrers?.other || 0;

        for (const [dom, cnt] of Object.entries(day.referrerDomains || {})) {
          referrerDomainCounts.set(dom, (referrerDomainCounts.get(dom) || 0) + cnt);
        }
        for (const [p, cnt] of Object.entries(day.paths || {})) {
          pathCounts.set(p, (pathCounts.get(p) || 0) + cnt);
          const fac = facilityMap.get(p);
          if (fac) {
            prefCounts.set(fac.prefecture, (prefCounts.get(fac.prefecture) || 0) + cnt);
          } else {
            const prefName = prefSlugMap.get(p);
            if (prefName) {
              prefCounts.set(prefName, (prefCounts.get(prefName) || 0) + cnt);
            }
          }
        }
      } else if (prevSet.has(dateStr)) {
        prevPeriodPv += pv;
        prevPeriodUu += uu;
        for (const [p, cnt] of Object.entries(day.paths || {})) {
          prevPathCounts.set(p, (prevPathCounts.get(p) || 0) + cnt);
        }
      }
    }

    // 日別推移（選択期間が60日超の場合は末尾60日を表示用に切り出しつつ月別推移と併用）
    const chartDates = periodDates.length > 60 ? periodDates.slice(-60) : periodDates;
    const dailySeries = chartDates.map((date) => {
      const d = store.daily[date];
      return {
        date,
        label: date.slice(5).replace("-", "/"),
        pv: d?.pv || 0,
        uu: d?.uu || 0,
      };
    });

    // 月間推移（昇順・前月比付き）
    const monthlySorted = Array.from(monthlyMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const monthlySeries = monthlySorted.map(([ym, vals], idx) => {
      const prevVals = idx > 0 ? monthlySorted[idx - 1][1] : null;
      const momPct =
        prevVals && prevVals.pv > 0
          ? Math.round(((vals.pv - prevVals.pv) / prevVals.pv) * 100)
          : null;
      return {
        month: ym,
        label: ym.replace("-", "/"),
        pv: vals.pv,
        uu: vals.uu,
        momPct,
      };
    });

    // 全ページランキング（最大200件、カテゴリ分類・構成比・前期比付き）
    const topPages = Array.from(pathCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 200)
      .map(([p, views]) => {
        const fac = facilityMap.get(p);
        const prefName = prefSlugMap.get(p);
        let category: "facility" | "pref" | "core" | "other" = "other";
        let label = p;
        if (fac) {
          category = "facility";
          label = `${fac.name}（${fac.prefecture}）`;
        } else if (prefName) {
          category = "pref";
          label = `${prefName}の縄文遺跡一覧`;
        } else if (STATIC_LABELS[p]) {
          category = "core";
          label = STATIC_LABELS[p];
        }
        const prevViews = prevPathCounts.get(p) || 0;
        const sharePct = periodPv > 0 ? Number(((views / periodPv) * 100).toFixed(1)) : 0;
        return {
          path: p,
          label,
          category,
          views,
          prevViews,
          sharePct,
        };
      });

    // 都道府県別アクセスランキング
    const prefRanking = Array.from(prefCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([prefecture, views]) => ({ prefecture, views }));

    // 外部流入ドメイン上位
    const topReferrerDomains = Array.from(referrerDomainCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([domain, count]) => ({ domain, count }));

    // 期間内 0 PV の施設リスト（数＋ピックアップ24件）
    const zeroViewFacilities = facilities.filter((f: any) => !pathCounts.has(`/facility/${f.id}`));
    const zeroViewSample = zeroViewFacilities.slice(0, 30).map((f: any) => ({
      id: f.id,
      name: f.name,
      prefecture: f.prefecture,
    }));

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
      period: {
        start: periodStart,
        end: periodEnd,
        days: periodDayCount,
        label: periodLabel,
        isAll: isAllPeriod,
      },
      summary: {
        todayPv,
        todayUu,
        pv7d,
        uu7d,
        pv30d,
        uu30d,
        periodPv,
        periodUu,
        prevPeriodPv,
        prevPeriodUu,
        totalPv,
      },
      dailySeries,
      monthlySeries,
      topPages,
      devices,
      referrers,
      topReferrerDomains,
      prefRanking,
      zeroView: {
        count: zeroViewFacilities.length,
        totalFacilities: facilities.length,
        ids: zeroViewFacilities.map((f: any) => f.id),
        sample: zeroViewSample,
      },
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
