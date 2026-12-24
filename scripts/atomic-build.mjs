import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const cwd = process.cwd();
const liveDir = path.join(cwd, '.next');
const buildDir = path.join(cwd, '.next-build');
const oldDir = path.join(cwd, '.next-old');
const backupStaticDir = path.join(cwd, '.next-prev-static');
const tsconfigPath = path.join(cwd, 'tsconfig.json');

function copyDirNoClobber(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirNoClobber(s, d);
    } else if (!fs.existsSync(d)) {
      fs.copyFileSync(s, d);
    }
  }
}

const origTsconfig = fs.existsSync(tsconfigPath)
  ? fs.readFileSync(tsconfigPath, 'utf-8')
  : null;

// 1. Clean any stale temp build directories
fs.rmSync(buildDir, { recursive: true, force: true });
fs.rmSync(oldDir, { recursive: true, force: true });
fs.rmSync(backupStaticDir, { recursive: true, force: true });

// 2. Save live static chunks/css so clients on the previous bundle don't get 404s after swap
if (fs.existsSync(path.join(liveDir, 'static'))) {
  for (const sub of ['chunks', 'css']) {
    copyDirNoClobber(
      path.join(liveDir, 'static', sub),
      path.join(backupStaticDir, sub)
    );
  }
}

// 3. Build into .next-build while live .next stays completely untouched
const nextBin = path.join(cwd, 'node_modules', 'next', 'dist', 'bin', 'next');
const res = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd,
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_DIST_DIR: '.next-build',
  },
});

// Restore tsconfig.json if Next.js auto-added .next-build/types
if (origTsconfig !== null && fs.existsSync(tsconfigPath)) {
  const afterTsconfig = fs.readFileSync(tsconfigPath, 'utf-8');
  if (afterTsconfig !== origTsconfig) {
    fs.writeFileSync(tsconfigPath, origTsconfig, 'utf-8');
  }
}

if (res.status !== 0) {
  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.rmSync(backupStaticDir, { recursive: true, force: true });
  process.exit(res.status ?? 1);
}

// 4. Restore previous static chunks/css into .next-build/static before swapping
if (fs.existsSync(backupStaticDir)) {
  for (const sub of ['chunks', 'css']) {
    copyDirNoClobber(
      path.join(backupStaticDir, sub),
      path.join(buildDir, 'static', sub)
    );
  }
  fs.rmSync(backupStaticDir, { recursive: true, force: true });
}

// 5. Swap .next-build -> .next atomically
if (fs.existsSync(liveDir)) {
  fs.renameSync(liveDir, oldDir);
}
fs.renameSync(buildDir, liveDir);
fs.rmSync(oldDir, { recursive: true, force: true });

console.log('[atomic-build] ✅ Swapped .next-build -> .next successfully');
