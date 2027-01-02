// Titles, descriptions and structured data of every public page. The build writes them into the pages for search engines and AI readers.
// %SITE% becomes the address of the website on the server.
import site from '../../../backend/site_meta.json';
import { company } from '../data/company';
import { general } from '../data/faq';
import { guideOrder, guides } from '../data/guides';
import { packages, services } from '../data/offers';
import { software } from '../data/software';
import { tools } from '../data/tools';

const S = '%SITE%'; const ORG = { '@id': `${S}/#company` };
const org = { '@type': 'ProfessionalService', ...ORG, name: company.name, url: `${S}/`, logo: `${S}/icon.png`, image: `${S}/og.jpg`, telephone: company.phone.replace(/ /g, ''), email: company.email, foundingDate: '2024-03', description: 'Business software and websites for companies in India, made in Agra.', priceRange: '₹₹', openingHours: 'Mo-Fr 09:00-18:00', areaServed: { '@type': 'Country', name: 'India' }, knowsLanguage: ['en', 'hi'], address: { '@type': 'PostalAddress', addressLocality: 'Agra', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' }, founder: { '@type': 'Person', '@id': `${S}/about#founder`, name: company.founder.name, jobTitle: company.founder.role, sameAs: [company.founder.linkedin, company.founder.github] } };
const web = { '@type': 'WebSite', '@id': `${S}/#website`, name: company.name, url: `${S}/`, inLanguage: 'en-IN', publisher: ORG };
const faq = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbs = (...l) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...l].map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${S}${to}` })) });
const rupee = (n) => ({ '@type': 'Offer', priceCurrency: 'INR', price: n, priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'INR', minPrice: n }, seller: ORG });

export const homeFaq = general.slice(0, 7);
/** { title, description, updated?, ld: [] } for a public address, or null */
export function head(path) {
  const m = site[path]; const [, kind, slug] = path.split('/');
  if (kind === 'products' && software[slug]) {
    const s = software[slug];
    return { title: s.title, description: s.meta, ld: [{ '@type': 'SoftwareApplication', '@id': `${S}${path}#software`, name: s.name, description: s.answer, url: `${S}${path}`, image: `${S}/products/${slug}.webp`, applicationCategory: 'BusinessApplication', operatingSystem: 'Windows, web browser', inLanguage: ['en', 'hi'], featureList: s.parts.map((p) => p[0]), audience: { '@type': 'BusinessAudience', audienceType: s.fit }, publisher: ORG, ...(s.from && { offers: rupee(s.from) }) }, faq(s.faq), crumbs(['Products', '/products'], [s.nav, path])] };
  }
  if (kind === 'demos' && software[slug]) { const s = software[slug]; return { title: `${s.nav}: live demo | ${company.name}`, description: `Open ${s.name} with sample data, without signing up. ${s.parts.slice(0, 3).map((p) => p[0]).join(', ')} and more.`, ld: [crumbs(['Products', '/products'], [s.nav, `/products/${slug}`], ['Live demo', path])] }; }
  if (kind === 'guides' && guides[slug]) { const g = guides[slug]; return { title: g.seo, description: g.meta, updated: g.updated, ld: [{ '@type': 'Article', headline: g.title, description: g.meta, datePublished: g.updated, dateModified: g.updated, inLanguage: 'en-IN', mainEntityOfPage: `${S}${path}`, image: `${S}/og.jpg`, author: ORG, publisher: ORG, ...(g.sources.length && { citation: g.sources.map((x) => x[1]) }) }, faq(g.faq), crumbs(['Guides', '/guides'], [g.title, path])] }; }
  if (!m) return null;
  const out = { ...m, ld: [] };
  if (path === '/') out.ld = [org, web, faq(homeFaq)];
  else if (kind === 'services' && services[slug]) { const s = services[slug]; const n = Number(s.from.replace(/\D/g, '')); out.ld = [{ '@type': 'Service', name: s.nav, description: s.intro, url: `${S}${path}`, provider: ORG, areaServed: { '@type': 'Country', name: 'India' }, ...(n && { offers: rupee(n) }) }, faq(s.faq), crumbs([s.nav, path])]; }
  else if (kind === 'tools' && slug) { const t = tools.find((x) => x.id === slug); if (t) out.ld = [{ '@type': 'WebApplication', name: t.name, description: m.description, url: `${S}${path}`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any, in the browser', offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' }, publisher: ORG }, crumbs(['Free tools', '/tools'], [t.name, path])]; }
  else if (path === '/faq') out.ld = [faq(allFaq().flatMap((g) => g.items)), crumbs(['Questions', path])];
  else if (path === '/about') out.ld = [{ '@type': 'AboutPage', url: `${S}${path}`, mainEntity: ORG }, org, crumbs(['About', path])];
  else if (path === '/guides') out.ld = [{ '@type': 'ItemList', itemListElement: guideOrder.map((k, i) => ({ '@type': 'ListItem', position: i + 1, url: `${S}/guides/${k}`, name: guides[k].title })) }, crumbs(['Guides', path])];
  else if (path === '/products') out.ld = [{ '@type': 'ItemList', itemListElement: Object.entries(software).map(([k, s], i) => ({ '@type': 'ListItem', position: i + 1, url: `${S}/products/${k}`, name: s.name })) }, crumbs(['Products', path])];
  else if (path === '/pricing') out.ld = [{ '@type': 'OfferCatalog', name: 'Website packages', itemListElement: packages.map((p) => ({ ...rupee(Number(p.price.replace(/\D/g, ''))), name: p.name, description: p.fit })) }, crumbs(['Prices', path])];
  else out.ld = [crumbs([m.title.split(' | ')[0], path])];
  return out;
}
export const allFaq = () => [{ h: 'Working with us', items: general }, ...Object.entries(software).map(([k, s]) => ({ h: s.nav, to: `/products/${k}`, items: s.faq }))];
export const publicPaths = () => [...Object.keys(site), ...guideOrder.map((g) => `/guides/${g}`), ...Object.keys(software).flatMap((k) => [`/products/${k}`, `/demos/${k}`])];
