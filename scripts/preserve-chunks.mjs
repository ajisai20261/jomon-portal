import fs from 'fs';
import path from 'path';

const mode = process.argv[2];
const liveStatic = path.join(process.cwd(), '.next', 'static');
const targetDistDir = process.env.NEXT_DIST_DIR || '.next';
const targetStatic = path.join(process.cwd(), targetDistDir, 'static');
const backupDir = path.join(process.cwd(), '.next-prev-static');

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

if (mode === 'save') {
  fs.rmSync(backupDir, { recursive: true, force: true });
  for (const sub of ['chunks', 'css']) {
    copyDirNoClobber(path.join(liveStatic, sub), path.join(backupDir, sub));
  }
} else if (mode === 'restore') {
  if (fs.existsSync(backupDir)) {
    for (const sub of ['chunks', 'css']) {
      copyDirNoClobber(path.join(backupDir, sub), path.join(targetStatic, sub));
    }
    fs.rmSync(backupDir, { recursive: true, force: true });
  }
}
