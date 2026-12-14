// Builds a preview copy for GitHub Pages, which serves the site from a sub-folder.
// The preview is hidden from search engines. The real site (AWS) uses the normal `npm run build`.
//   npm run build:preview               build only
//   npm run build:preview -- --publish  build and put it online (replaces the gh-pages branch)
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const base = '/sheilamathilakath';
const out = 'dist-pages';
execSync(`npx astro build --outDir ${out}`, { stdio: 'inherit' });

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
for (const file of walk(out)) {
  if (!/\.(html|css)$/.test(file)) continue;
  let text = readFileSync(file, 'utf8')
    .replace(/\b(href|src|poster)="\/(?!\/)/g, `$1="${base}/`)
    .replace(/url\((["']?)\/(?!\/)/g, `url($1${base}/`);
  if (file.endsWith('.html')) {
    text = text.replace(/<link rel="sitemap"[^>]*>/g, '').replace(/<meta name="robots"[^>]*>/g, '').replace('<head>', '<head><meta name="robots" content="noindex, nofollow">');
  }
  writeFileSync(file, text);
}
for (const f of readdirSync(out)) if (f.startsWith('sitemap')) rmSync(join(out, f));
writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(out, '.nojekyll'), '');

// The gh-pages branch holds only this generated copy, so it is safe to overwrite each time.
if (process.argv.includes('--publish')) {
  const git = (args) => execSync(`git ${args}`, { cwd: out, stdio: 'inherit' });
  const remote = execSync('git remote get-url origin').toString().trim();
  git('init -q -b gh-pages');
  git('add -A');
  git('commit -q -m "Preview build"');
  git('config http.postBuffer 52428800');
  git(`push -q --force ${remote} gh-pages`);
  rmSync(join(out, '.git'), { recursive: true, force: true });
}
