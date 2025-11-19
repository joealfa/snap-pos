#!/usr/bin/env node
/*
  Performance budget check.
  - Runs vite build (if dist missing)
  - Calculates total uncompressed size and gzip sizes for assets
  - Enforces thresholds
*/

const { execSync } = require('node:child_process');
const { existsSync, readdirSync, statSync, readFileSync } = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const DIST_DIR = path.join(process.cwd(), 'dist');
const MAX_GZIP_TOTAL = 350 * 1024; // 350KB budget (adjust as needed)

function runBuildIfNeeded() {
  if (!existsSync(DIST_DIR) || readdirSync(DIST_DIR).length === 0) {
    console.log('dist/ missing or empty. Running vite build...');
    execSync('npm run build', { stdio: 'inherit' });
  } else {
    console.log('dist/ already exists. Using existing build artifacts.');
  }
}

function collectFiles() {
  return readdirSync(DIST_DIR)
    .flatMap((entry) => {
      const full = path.join(DIST_DIR, entry);
      const stats = statSync(full);
      if (stats.isDirectory()) {
        // shallow only; Vite typically outputs flat dist (assets folder optional)
        return readdirSync(full).map((child) => path.join(full, child));
      }
      return [full];
    })
    .filter((f) => /\.(js|css|html|svg|woff2?)$/.test(f));
}

function gzipSize(buffer) {
  return zlib.gzipSync(buffer, { level: 9 }).length;
}

function formatKB(bytes) {
  return (bytes / 1024).toFixed(2) + ' KB';
}

runBuildIfNeeded();

const files = collectFiles();
let totalGzip = 0;
let report = files.map((file) => {
  const raw = readFileSync(file);
  const gz = gzipSize(raw);
  totalGzip += gz;
  return { file: path.relative(process.cwd(), file), raw: raw.length, gz };
});

report.sort((a, b) => b.gz - a.gz);

console.log('\nAsset Size Report (sorted by gzip size):');
for (const r of report) {
  console.log(
    `${r.file.padEnd(50)} raw: ${formatKB(r.raw).padStart(10)} gzip: ${formatKB(r.gz).padStart(10)}`
  );
}
console.log(`\nTotal gzip size: ${formatKB(totalGzip)} (budget: ${formatKB(MAX_GZIP_TOTAL)})`);

if (totalGzip > MAX_GZIP_TOTAL) {
  console.error(`\n\u274c Performance budget exceeded by ${formatKB(totalGzip - MAX_GZIP_TOTAL)}.`);
  process.exit(1);
} else {
  console.log('\n\u2705 Performance budget OK');
}
