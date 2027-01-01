import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://ratri-silk.vercel.app').replace(/\/+$/, '');

const errors = [];
const warnings = [];
const titles = new Map();
const descs = new Map();
const validPaths = new Set(['/']);

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name === 'index.html') out.push(full);
  }
  return out;
}

const htmlFiles = walkHtml(distDir);
for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const routePath = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '')}`;
  validPaths.add(routePath);
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const routePath = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '')}`;

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) errors.push(`${routePath}: missing <title>`);
  else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) errors.push(`${routePath}: duplicate <title> with ${titles.get(t)}`);
    titles.set(t, routePath);
  }

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
  if (!descMatch) errors.push(`${routePath}: missing meta description`);
  else {
    const d = descMatch[1].trim();
    if (descs.has(d)) errors.push(`${routePath}: duplicate meta description with ${descs.get(d)}`);
    descs.set(d, routePath);
    if (d.length < 50 || d.length > 175) warnings.push(`${routePath}: description length ${d.length} (ideal 110–160)`);
  }

  const canonMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  const expectedCanon = routePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${routePath}`;
  if (!canonMatch) errors.push(`${routePath}: missing canonical link`);
  else if (canonMatch[1] !== expectedCanon) errors.push(`${routePath}: canonical mismatch (${canonMatch[1]} !== ${expectedCanon})`);

  for (const tag of ['og:title', 'og:description', 'og:url', 'og:image']) {
    if (!new RegExp(`property=["']${tag}["']`, 'i').test(html)) {
      errors.push(`${routePath}: missing ${tag}`);
    }
  }
  for (const tag of ['twitter:card', 'twitter:title', 'twitter:description']) {
    if (!new RegExp(`name=["']${tag}["']`, 'i').test(html)) {
      errors.push(`${routePath}: missing ${tag}`);
    }
  }

  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) errors.push(`${routePath}: expected exactly 1 <h1>, found ${h1Count}`);

  // Parse all JSON-LD blocks
  const ldBlocks = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  if (ldBlocks.length === 0) errors.push(`${routePath}: missing JSON-LD structured data`);
  for (const block of ldBlocks) {
    try {
      const parsed = JSON.parse(block[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (!item['@context']) errors.push(`${routePath}: JSON-LD item missing @context`);
        if (!item['@type'] && !item['@graph']) errors.push(`${routePath}: JSON-LD item missing @type`);
      }
    } catch (e) {
      errors.push(`${routePath}: invalid JSON-LD (${e.message})`);
    }
  }

  // Check internal links inside prerendered body
  const rootMatch = html.match(/<div id=["']root["']>([\s\S]*?)<\/div>/i);
  if (rootMatch) {
    const hrefs = [...rootMatch[1].matchAll(/href=["'](\/[^"'#?]*)["']/gi)].map((m) => m[1]);
    for (const h of hrefs) {
      if (!validPaths.has(h)) errors.push(`${routePath}: broken internal link "${h}"`);
    }
    const imgs = [...rootMatch[1].matchAll(/<img\b[^>]*>/gi)];
    for (const img of imgs) {
      if (!/\balt=/.test(img[0])) errors.push(`${routePath}: <img> missing alt attribute`);
    }
  }
}

// Validate sitemap.xml
const sitemapPath = path.join(distDir, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  errors.push('sitemap.xml missing in dist/');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
  if (locs.length === 0) errors.push('sitemap.xml has zero <loc> entries');
  for (const loc of locs) {
    const p = loc.replace(SITE_URL, '') || '/';
    if (p.startsWith('/r/') || p.startsWith('/admin')) errors.push(`sitemap.xml contains private route: ${loc}`);
    if (!validPaths.has(p)) errors.push(`sitemap.xml URL missing built HTML: ${loc}`);
  }
}

// Validate robots.txt
const robotsPath = path.join(distDir, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  errors.push('robots.txt missing in dist/');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!/Disallow:\s*\/r\//i.test(robots)) errors.push('robots.txt must disallow /r/');
  if (!/Disallow:\s*\/admin\//i.test(robots)) errors.push('robots.txt must disallow /admin/');
  if (!new RegExp(`Sitemap:\\s*${SITE_URL}/sitemap\\.xml`, 'i').test(robots)) {
    errors.push('robots.txt missing matching Sitemap URL');
  }
}

// Validate site.webmanifest
const manifestPath = path.join(distDir, 'site.webmanifest');
if (!fs.existsSync(manifestPath)) {
  errors.push('site.webmanifest missing in dist/');
} else {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!manifest.name || !manifest.short_name) errors.push('site.webmanifest missing name/short_name');
  } catch (e) {
    errors.push(`site.webmanifest invalid JSON (${e.message})`);
  }
}

// Validate brand entity consistency on homepage
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
if (/dashspandan\/Ratri/i.test(homeHtml)) {
  errors.push('/: references unrelated repository dashspandan/Ratri');
}
if (/silk\s+saree|textile\s+retailer/i.test(homeHtml)) {
  errors.push('/: contains unrelated textile/silk wording');
}
if (!homeHtml.includes('https://github.com/Akashcodev001/Ratri')) {
  errors.push('/: missing canonical GitHub repository link https://github.com/Akashcodev001/Ratri');
}
if (!homeHtml.includes('"SocialNetworkingApplication"')) {
  errors.push('/: SoftwareApplication schema missing SocialNetworkingApplication category');
}

// Validate llms.txt URLs
const llmsPath = path.join(distDir, 'llms.txt');
if (fs.existsSync(llmsPath)) {
  const llms = fs.readFileSync(llmsPath, 'utf8');
  const urls = [...llms.matchAll(new RegExp(`${SITE_URL.replace(/\./g, '\\.')}(\\/[^\\s)\\]]*)`, 'g'))].map((m) => m[1]);
  for (const u of urls) {
    if (!validPaths.has(u)) errors.push(`llms.txt links to non-existent route: ${u}`);
  }
}

console.log(`[validate-seo] Checked ${htmlFiles.length} prerendered HTML routes, sitemap.xml, robots.txt, and llms.txt`);
if (warnings.length > 0) {
  console.log(`[validate-seo] Warnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  WARN: ${w}`);
}
if (errors.length > 0) {
  console.error(`[validate-seo] FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error(`  ERROR: ${e}`);
  process.exit(1);
}
console.log('[validate-seo] PASS — 0 errors!');
