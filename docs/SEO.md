# SEO, AEO and GEO map

All public pages are prerendered to static HTML at build time (`npm run build`), so search and AI crawlers get real content without running JavaScript.
Keyword demand below is a hypothesis: confirm it in Google Search Console and a keyword tool before relying on it.

| Cluster | Page | Primary keywords | Supporting |
|---|---|---|---|
| QR scanner | `/qr-code-scanner` | qr code scanner, scan qr code online | qr reader, scan qr from image, qr scanner without app |
| QR generator | `/qr-code-generator` | qr code generator, create qr code | free qr code maker, custom qr code, qr code with logo |
| Wi-Fi | `/wifi-qr-code-generator` | wifi qr code generator | share wifi password qr |
| Barcode scanner | `/barcode-scanner` | barcode scanner online | barcode reader, ean-13 scanner, upc scanner |
| Barcode generator | `/barcode-generator` | barcode generator | code 128 generator, ean-13 generator |
| Business | `/business` | business qr code, qr code for restaurant | whatsapp qr, google review qr, dynamic qr code |
| Education | `/learn/*` | what is a qr code, are qr codes safe, static vs dynamic qr | qr vs barcode, how to scan a qr code |
| Answers | `/faq` + FAQ blocks on tool pages | question-style queries | |

## How the pages are built for answer engines (AEO/GEO)
- Each tool page opens with a one-paragraph direct answer, then the working tool, numbered steps and a short FAQ.
- JSON-LD: Organization, WebSite, SoftwareApplication, BreadcrumbList, Article, FAQPage. Google restricts FAQ rich results; the markup is there to describe real content, not to chase a feature.
- One consistent description of SIKANA is used on the home, about and structured data. Keep it identical anywhere else you list SIKANA.
- Crawlers: robots.txt allows public pages for all agents (including search crawlers such as Googlebot, Bingbot and OAI-SearchBot) and blocks `/app`, `/login`, `/signup`, `/reset`. To block AI *training* crawlers, add `User-agent: GPTBot` style rules in `scripts/prerender.mjs`.
- No `llms.txt` is generated: there is no evidence it affects rankings or citations.

## Backlinks (what the code can and cannot do)
Backlinks come from other sites choosing to link to you. The code supports it with: a `/badge` page (badge + link text for partners), free tools on crawlable URLs, and guides worth citing.
Do next, by hand: submit to startup directories and Product Hunt, ask Rwandan tech/business sites and communities to cover the launch, give local businesses a free starter kit with the badge, publish original data or tutorials. Do not buy links.

## After deploy
1. Set `VITE_SITE_URL` to the real domain and rebuild (canonicals, sitemap, robots, structured data all use it).
2. Add the site in Google Search Console and Bing Webmaster Tools. Put each verification token in `.env` (`VITE_GSC_VERIFICATION`, `VITE_BING_VERIFICATION`), rebuild, verify, then submit `/sitemap.xml`.
3. Optional: `VITE_GA_ID` / `VITE_CLARITY_ID`. They load only after a visitor accepts the banner.
4. Check Core Web Vitals in PageSpeed Insights after the first deploy (targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1).
5. Add Kinyarwanda and French pages only when you can write them well; then add hreflang.
