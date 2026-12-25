#!/usr/bin/env node
/* Idempotent sitewide UI/UX + performance transform (2026-12-25).
   - Versions shared JS/CSS URLs (?v=27) so deploys bust caches.
   - Removes blog JS (~560KB) from every page: app.js lazy-loads it on demand.
   - Keeps faq/formulas only on calculator pages; lazy elsewhere.
   - Lazy-loads images. Safe to re-run. Bump VER with sw.js CACHE_VER + app.js ASSET_VER. */
const fs = require('fs'); const path = require('path');
const VER = '27'; const root = path.join(__dirname, '..');
function htmlFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules' || e.name === 'store' || e.name === 'public') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) htmlFiles(p, out); else if (e.name.endsWith('.html')) out.push(p);
  } return out;
}
let changed = 0;
for (const file of htmlFiles(root)) {
  const rel = path.relative(root, file);
  const isCalc = /-calculator\.html$/.test(rel) && !rel.includes(path.sep);
  let s = fs.readFileSync(file, 'utf8'); const orig = s;
  s = s.replace(/[ \t]*<script defer src="(?:\.\.\/|\/)?assets\/js\/blog-(?:posts|content-[a-z]+)\.js(?:\?v=\d+)?"><\/script>\n?/g, '');
  if (!isCalc) s = s.replace(/[ \t]*<script defer src="(?:\.\.\/|\/)?assets\/js\/(?:faq-data|formulas)\.js(?:\?v=\d+)?"><\/script>\n?/g, '');
  s = s.replace(/((?:\.\.\/|\/)?assets\/(?:js|css)\/[a-z0-9-]+\.(?:js|css))(?:\?v=\d+)?/g, `$1?v=${VER}`);
  s = s.replace(/and 268 more/g, 'and more (268 total)').replace(/268 additional calculators/g, '268 calculators');
  s = s.replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"');
  if (s !== orig) { fs.writeFileSync(file, s); changed++; }
}
console.log(`apply-uiux: ${changed} files updated (asset v${VER})`);
