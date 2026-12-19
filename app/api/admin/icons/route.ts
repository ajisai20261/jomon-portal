import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const EXCLUDED_PREFIXES = ['story_', 'bg_', 'hero_', 'player_', 'enemy_', 'boss_'];
const EXCLUDED_FILES = new Set(['title_logo.png']);

export async function GET() {
  try {
    const prodDir = '/root/jomon-portal/public/images/survivor-icons';
    const localDir = path.join(process.cwd(), 'public', 'images', 'survivor-icons');
    const dir = fs.existsSync(prodDir) ? prodDir : localDir;

    if (!fs.existsSync(dir)) {
      return NextResponse.json({ icons: [] });
    }

    const files = fs
      .readdirSync(dir)
      .filter((f) => {
        if (!/\.(png|jpg|jpeg|webp)$/i.test(f)) return false;
        if (EXCLUDED_FILES.has(f)) return false;
        if (EXCLUDED_PREFIXES.some((p) => f.startsWith(p))) return false;
        return true;
      })
      .sort((a, b) => a.localeCompare(b));

    const icons = files.map((file) => ({
      file,
      path: `/images/survivor-icons/${file}`,
    }));

    return NextResponse.json({ icons });
  } catch (err) {
    console.error('[api/admin/icons] Error:', err);
    return NextResponse.json({ icons: [] }, { status: 500 });
  }
}
