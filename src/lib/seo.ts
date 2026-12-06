import { ENV } from './env';
import { ARTICLES, FAQS, TOOL_PAGES } from './content';

export interface Meta { path: string; title: string; description: string; canonical: string; noindex?: boolean; jsonld: any[] }
const S = ENV.siteUrl;
const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'SIKANA', url: S, logo: `${S}/icons/icon-512.png`, description: 'Everyday scanning and code utility: scan QR codes and barcodes, create codes, share and track them.' };
const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'SIKANA', url: S };
const crumbs = (items: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: S + p })) });
const app = (name: string, description: string, path: string) => ({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name, description, url: S + path, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } });
const faqLd = (idx: number[]) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: idx.map((i) => ({ '@type': 'Question', name: FAQS[i].q, acceptedAnswer: { '@type': 'Answer', text: FAQS[i].a } })) });
const mk = (path: string, title: string, description: string, jsonld: any[] = []): Meta => ({ path, title, description, canonical: S + (path === '/' ? '/' : path), jsonld });

export const PUBLIC_META: Meta[] = [
  mk('/', 'SIKANA: QR Code Scanner, Generator and Barcode Tools', 'Scan QR codes and barcodes, create your own with logos and colors, and track them. Free, private, no account needed to scan.', [org, site, app('SIKANA', 'Scan QR codes and barcodes, create QR codes and barcodes, and track dynamic codes.', '/')]),
  ...TOOL_PAGES.map((t) => mk(t.path, t.title, t.description, [app('SIKANA ' + t.h1, t.description, t.path), faqLd(t.faq), crumbs([['Home', '/'], [t.h1, t.path]])])),
  mk('/business', 'QR Codes for Business: Menus, WhatsApp, Reviews and Scan Analytics', 'Ready-made QR kits for restaurants, shops and events, plus editable dynamic codes with scan analytics and reports.', [crumbs([['Home', '/'], ['Business', '/business']])]),
  mk('/learn', 'QR Code and Barcode Guides', 'Plain guides to QR codes and barcodes: how they work, how to scan and create them, and how to stay safe.', [crumbs([['Home', '/'], ['Learn', '/learn']])]),
  ...ARTICLES.map((a) => mk('/learn/' + a.slug, a.title + ' | SIKANA', a.description, [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description, dateModified: a.updated, datePublished: a.updated, author: { '@type': 'Organization', name: 'SIKANA' }, publisher: { '@type': 'Organization', name: 'SIKANA', logo: { '@type': 'ImageObject', url: `${S}/icons/icon-512.png` } }, mainEntityOfPage: `${S}/learn/${a.slug}` },
    crumbs([['Home', '/'], ['Learn', '/learn'], [a.title, '/learn/' + a.slug]]),
  ])),
  mk('/faq', 'SIKANA FAQ: QR Codes, Barcodes, Privacy and Accounts', 'Answers about scanning, creating, static and dynamic QR codes, barcodes, safety and privacy.', [faqLd(FAQS.map((_, i) => i))]),
  mk('/about', 'About SIKANA', 'SIKANA is an everyday scanning and code utility built with Rwanda in mind and designed for everyone.', [org]),
  mk('/privacy', 'Privacy at SIKANA', 'What SIKANA does and does not collect. Scans stay on your device; dynamic code analytics never store IP addresses.'),
  mk('/badge', 'Link to SIKANA: Badges and Link Text', 'Copy-and-paste badges and link text if you recommend SIKANA on your website or in your documents.'),
];

export const routes = PUBLIC_META.map((m) => m.path);
export const metaFor = (path: string) => PUBLIC_META.find((m) => m.path === path);
