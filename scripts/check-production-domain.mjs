import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const origin = 'https://missdood.ir';
const read = (file) => readFileSync(join(root, file), 'utf8');

assert.match(read('src/lib/seo.ts'), /export const SITE_ORIGIN = "https:\/\/missdood\.ir"/);
assert.match(read('src/app/robots.ts'), /sitemap: `\$\{SITE_ORIGIN\}\/sitemap\.xml`/);
assert.match(read('src/app/sitemap.ts'), /url: `\$\{SITE_ORIGIN\}\//);
assert.match(read('src/app/layout.tsx'), /metadataBase: new URL\(SITE_ORIGIN\)/);
const configured = process.env.NEXT_PUBLIC_SITE_URL;
if (configured && configured.replace(/\/$/, '') !== origin) {
  console.error(`Wrong NEXT_PUBLIC_SITE_URL: ${configured}; expected ${origin}`);
  process.exitCode = 1;
} else {
  console.log(`Production SEO domain OK: ${origin}`);
  console.log(`Expected robots: ${origin}/robots.txt`);
  console.log(`Expected sitemap: ${origin}/sitemap.xml`);
}
