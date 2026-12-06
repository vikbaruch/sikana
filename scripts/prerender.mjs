// After the client + SSR builds: writes static HTML for every public route (so crawlers and AI engines get real
// content), the SPA shell, sitemap.xml and robots.txt. Reads VITE_SITE_URL from .env.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), 'VITE_');
const site = (env.VITE_SITE_URL || 'http://localhost:4173').replace(/\/$/, '');
const { render, routes, metaFor } = await import(pathToFileURL(join(process.cwd(), 'dist-ssr', 'entry-server.js')).href);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let tpl = readFileSync('dist/index.html', 'utf8')
  .replace(/__SITE_URL__/g, site)
  .replace(/<meta name="google-site-verification" content="__GSC__" \/>/, env.VITE_GSC_VERIFICATION ? `<meta name="google-site-verification" content="${env.VITE_GSC_VERIFICATION}" />` : '')
  .replace(/<meta name="msvalidate\.01" content="__BING__" \/>/, env.VITE_BING_VERIFICATION ? `<meta name="msvalidate.01" content="${env.VITE_BING_VERIFICATION}" />` : '');
if (/__(SITE_URL|GSC|BING)__/.test(tpl)) console.warn('Warning: unreplaced placeholders remain in index.html');

const seoBlock = (m) => [
  `<title>${esc(m.title)}</title>`,
  `<meta name="description" content="${esc(m.description)}" />`,
  `<link rel="canonical" href="${esc(m.canonical)}" />`,
  `<meta property="og:site_name" content="SIKANA" /><meta property="og:type" content="website" />`,
  `<meta property="og:title" content="${esc(m.title)}" /><meta property="og:description" content="${esc(m.description)}" />`,
  `<meta property="og:url" content="${esc(m.canonical)}" /><meta property="og:image" content="${site}/icons/icon-512.png" />`,
  `<meta name="twitter:card" content="summary" />`,
  ...m.jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
].join('\n    ');

const out = (path, html) => { const f = path === '/' ? 'dist/index.html' : join('dist', path, 'index.html'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };

// SPA shell for /app/*, /login etc. and for 404s: empty root, client renders.
writeFileSync('dist/shell.html', tpl.replace('<!--app-->', ''));
writeFileSync('dist/404.html', tpl.replace('<!--app-->', ''));

for (const path of routes) {
  const html = tpl.replace('<!--app-->', render(path)).replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, seoBlock(metaFor(path)));
  out(path, html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((p) => `  <url><loc>${site}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `# Public pages are open to search engines and AI search crawlers. The signed-in app is not.\nUser-agent: *\nAllow: /\nDisallow: /app\nDisallow: /login\nDisallow: /signup\nDisallow: /reset\n\nSitemap: ${site}/sitemap.xml\n`);
rmSync('dist-ssr', { recursive: true, force: true });
console.log(`Prerendered ${routes.length} pages, sitemap.xml, robots.txt, shell.html for ${site}`);
