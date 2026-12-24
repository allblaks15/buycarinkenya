// Buy Car in Kenya static site generator.  Run: npm run build  →  outputs ./dist (upload its contents to public_html)
import { mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { site } from './config.js';
import { cars, slugify } from './data/cars.js';
import { makeRenderCar } from './render-car.js';
import { blogPosts, CLUSTERS } from './data/blog/index.js';
import { marketPages, homeMarket } from './market-pages.js';
import { seoPages, seoLinks } from './seo-pages.js';
import { keywordPages, kwLinks, BUY_SAFE } from './keyword-pages.js';
import { readdir, rename } from 'node:fs/promises';

const SRC = import.meta.dirname;
const OUT = join(SRC, '..', 'dist');
const credits = existsSync(join(SRC, 'data', 'image-credits.json')) ? JSON.parse(await readFile(join(SRC, 'data', 'image-credits.json'), 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const YEAR = new Date().getFullYear();
const MIN_YEAR = YEAR - 7; // KEBS 8-year rule

// ---------------------------------------------------------------- helpers
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const M = (n) => 'KES ' + (n >= 10 ? n.toFixed(1) : n.toFixed(2)).replace(/\.?0+$/, '') + 'M';
const range = (a, b) => `${M(a)} – ${M(b).replace('KES ', '')}`;
const abs = (p) => site.url + p;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const listJoin = (arr) => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr.at(-1);
const fit = (...opts) => opts.find((t) => t.length <= 65) || opts.at(-1);
const clip = (d, n = 160) => d.length <= n ? d : d.slice(0, d.lastIndexOf(' ', n - 1)).replace(/[,.:;]$/, '') + '…';
const waLink = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
const imgs = (slug) => (credits[slug] || []).filter((c) => existsSync(join(SRC, 'assets', 'img', 'cars', c.file)));
// Published image names carry keywords, e.g. toyota-land-cruiser-prado-for-sale-kenya-1.webp
const pub = (file) => file.replace(/-(\d+)(-sm)?\.webp$/, '-for-sale-kenya-$1$2.webp');
const mainImg = (slug, sm = false) => { const i = imgs(slug)[0]; return i ? `/assets/img/cars/${pub(sm ? i.file.replace('.webp', '-sm.webp') : i.file)}` : '/assets/img/placeholder-car.svg'; };
const cc = (v) => v.cc ? `${(v.cc / 1000).toFixed(1)}L (${v.cc.toLocaleString('en')} cc)` : 'Electric motor';
const kmL = (v) => parseFloat(v.economy) * (v.economy.includes('km/L') ? 1 : 0);

const BODIES = {
  SUV: { slug: 'suv', plural: 'SUVs', desc: 'High ground clearance, space and 4WD options, ideal for Kenyan roads, murram and upcountry trips.' },
  Sedan: { slug: 'sedan', plural: 'Sedans', desc: 'Comfortable, economical saloons for daily commuting and executive use.' },
  Hatchback: { slug: 'hatchback', plural: 'Hatchbacks', desc: 'Affordable, fuel-efficient compact cars that are perfect for town and a first car.' },
  'Station Wagon': { slug: 'station-wagon', plural: 'Station Wagons', desc: 'Big boots and sedan comfort for families, farmers and small businesses.' },
  MPV: { slug: 'mpv', plural: 'MPVs & 7–8 Seaters', desc: 'People carriers with sliding doors and 7–8 seats for families, schools and shuttles.' },
  Pickup: { slug: 'pickup', plural: 'Pickups & Double Cabs', desc: 'Tough bakkies for work, farm and adventure, from single cabs to luxury double cabs.' },
  Van: { slug: 'van', plural: 'Vans & Commercial', desc: 'Workhorses for deliveries, matatu, tours and staff transport.' },
  Truck: { slug: 'truck', plural: 'Light Trucks', desc: 'Light trucks for transport, distribution and agribusiness.' },
  Bus: { slug: 'bus', plural: 'Buses & Minibuses', desc: 'Minibuses for schools, churches, tours and staff transport.' },
  'Sports Car': { slug: 'sports-car', plural: 'Sports Cars & Coupes', desc: 'Coupes, convertibles and performance cars, from the Toyota GR86 to the Porsche 911.' },
};
const FUELS = {
  Petrol: { slug: 'petrol', desc: 'Petrol cars are simple, smooth and cheaper to buy. Mechanics and parts are available everywhere in Kenya.' },
  Diesel: { slug: 'diesel', desc: 'Diesel engines give strong torque and long range, making them ideal for heavy SUVs, pickups and long-distance driving.' },
  Hybrid: { slug: 'hybrid', desc: 'Hybrids combine petrol and electric power for 25–35 km/L fuel economy, the smartest choice with today\'s fuel prices.' },
  Electric: { slug: 'electric', desc: 'Fully electric cars mean zero fuel costs and very low maintenance. Charge at home overnight.' },
};
const ORIGINS = {
  Japan: { slug: 'japan', code: 'JP', port: 'Yokohama / Nagoya / Kobe', transit: '4–6 weeks', title: 'Import Cars from Japan to Kenya',
    intro: 'Japan is Kenya\'s number one source of used cars. Japanese cars are right-hand drive, well maintained, low mileage and sold through transparent auctions with graded inspection sheets.',
    points: ['Access to major auctions and exporters, with thousands of cars every week', 'Auction sheet grades (4, 4.5, 5) show the true condition before you buy', 'Low average mileage and strict Japanese maintenance culture', 'KEBS-appointed pre-shipment inspection in Japan', 'Roll-on/roll-off shipping direct to Mombasa'] },
  UK: { slug: 'uk', code: 'UK', port: 'Southampton / Bristol', transit: '5–7 weeks', title: 'Import Cars from the UK to Kenya',
    intro: 'The UK is the best source for right-hand-drive European cars such as Range Rover, Mercedes-Benz, BMW, Audi and Volkswagen. UK cars come with full service history and MOT records.',
    points: ['Right-hand drive, just like Kenya', 'Full dealer service history and MOT records you can verify', 'Best source for Land Rover, Mercedes, BMW, Audi and VW', 'UK spec cars often come with higher trim levels', 'Pre-shipment inspection before loading'] },
  'South Africa': { slug: 'south-africa', code: 'ZA', port: 'Durban', transit: '2–4 weeks', title: 'Import Cars from South Africa to Kenya',
    intro: 'South Africa is the quickest route for tough, African-spec vehicles, especially pickups (bakkies) and SUVs such as the Hilux, Ranger, Fortuner and Pajero Sport, built for our roads and fuel.',
    points: ['Fastest shipping to Mombasa of all our source markets', 'African-spec vehicles with suspension and fuel systems suited to local conditions', 'Excellent source for Hilux, Ranger, Fortuner, D-Max and Amarok', 'Right-hand drive', 'Pre-shipment inspection before loading'] },
};
const MAKES = [...new Set(cars.map((c) => c.make))];
const posts = blogPosts({ cars, site, YEAR, MIN_YEAR, M, range, esc }).sort((a, b) => b.published.localeCompare(a.published));

// ---------------------------------------------------------------- icons
const I = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 0 1 2.2 12C2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2A11.8 11.8 0 0 0 12 0C5.5 0 .2 5.3.2 11.9c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7c1.7.9 3.7 1.4 5.7 1.4 6.5 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.4z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17H3v-5l2-5h14l2 5v5h-2M7 17h10"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 7v7m-3-3 3 3 3-3M10.5 18.5h3"/></svg>',
  logo: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#0e2a3a"/><path d="M13 11h14M13 20h10M13 29h14M13 11v18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="20" r="3" fill="#e0561a"/></svg>',
};
const BODY_PATH = {
  Hatchback: 'M5 22v-5l10-2 9-7h14l9 8 11 2v4z', Sedan: 'M3 22v-4l10-2 9-7h16l10 7 13 2v4z', SUV: 'M4 22V12l6-1 6-6h28l8 6 8 2v9z',
  'Station Wagon': 'M3 22v-5l10-2 8-7h28l10 7 2 3v4z', Pickup: 'M3 22V13l7-1 5-6h16v7h29v9z', MPV: 'M4 22V11l10-6h36l8 7 3 4v6z',
  Van: 'M4 22V7l3-3h40l9 9 4 2v7z', Truck: 'M4 22V6h32v16M36 11h14l8 7v4H36', Bus: 'M3 22V5h54l4 6v11zM9 9h8v5H9zM21 9h8v5h-8zM33 9h8v5h-8z', 'Sports Car': 'M3 22v-3l12-3 10-6h14l12 7 10 2v3z',
};
const bodyIcon = (b) => `<svg viewBox="0 0 64 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${BODY_PATH[b]}"/><circle cx="16" cy="23" r="4.5" fill="#fff"/><circle cx="48" cy="23" r="4.5" fill="#fff"/></svg>`;

// ---------------------------------------------------------------- layout
const sitemap = [];
// Main menu: each item opens a panel of grouped links (desktop) or an expandable section (mobile drawer)
const pick = (list, ...urls) => urls.map((u) => list.find(([, x]) => x === u)).filter(Boolean);
const hireTown = (n) => [n, n === 'Nairobi' ? '/car-hire/' : `/car-hire/${slugify(n)}/`]; const saleTown = (n) => [n, `/cars-for-sale/${slugify(n)}/`];
const MENU = [
  ['Cars for Sale', '/used-cars/', [
    ['By type', [['SUVs', '/used-cars/type/suv/'], ['Pickups', '/used-cars/type/pickup/'], ['Saloon cars', '/used-cars/type/saloon/'], ['Station wagons', '/used-cars/type/station-wagon/'], ['Hybrid cars', '/used-cars/type/hybrid/'], ['7 seater cars', '/used-cars/type/7-seater/'], ['Luxury cars', '/used-cars/type/luxury/'], ['Commercial vehicles', '/used-cars/type/commercial/'], ['Trucks & lorries', '/used-cars/type/trucks-lorries/'], ['Matatus & buses', '/used-cars/type/matatus-buses/']]],
    ['By budget', [['Under 300k', '/cars-under/300k/'], ['Under 500k', '/cars-under/500k/'], ['Under 700k', '/cars-under/700k/'], ['Under 1 million', '/cars-under/1-million/'], ['Under 1.5 million', '/cars-under/1-5-million/'], ['Under 2 million', '/cars-under/2-million/'], ['Under 3 million', '/cars-under/3-million/'], ['300k to 500k', '/cars-under/300k-to-500k/'], ['500k to 800k', '/cars-under/500k-to-800k/'], ['1m to 1.5m', '/cars-under/1-million-to-1-5-million/']]],
    ['Popular searches', [['Locally used cars', '/used-cars/type/locally-used/'], ['Foreign used & ex-Japan', '/used-cars/type/foreign-used/'], ['Accident free cars', '/used-cars/type/accident-free/'], ['Direct from owners', '/used-cars/type/direct-owner/'], ['Dealers & car yards', '/used-cars/type/dealers/'], ['First & student cars', '/used-cars/type/first-car/'], ['Uber & Bolt cars', '/used-cars/type/uber-bolt/'], ['Manual cars', '/used-cars/type/manual/'], ['Repossessed & auction', '/used-cars/repossessed-auction-cars-kenya/']]],
    ['By town', [...['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Kiambu', 'Ruiru', 'Rongai'].map(saleTown), ['All towns', '/sitemap/#towns']]],
  ]],
  ['Car Hire', '/car-hire/', [
    ['Type of hire', [['Self drive', '/car-hire/self-drive/'], ['With driver / chauffeur', '/car-hire/with-driver/'], ['Cheap car hire', '/car-hire/cheap/'], ['Monthly & long term', '/car-hire/long-term/'], ['Car hire prices', '/car-hire/prices/'], ['Requirements', '/car-hire/requirements/']]],
    ['Occasions', [['Airport transfers', '/car-hire/airport-transfers/'], ['Wedding cars', '/car-hire/wedding-cars/'], ['Luxury & executive', '/car-hire/luxury/'], ['4x4 & safari', '/car-hire/4x4-safari/'], ['Corporate & events', '/car-hire/corporate-events/'], ['For Uber & Bolt', '/car-hire/uber-bolt/']]],
    ['Vans & trucks', [['Vans, minibuses & buses', '/car-hire/vans-and-buses/'], ['Pickups & lorries', '/car-hire/pickups-trucks/'], ['Toyota Hiace for hire', '/car-hire/model/toyota-hiace/'], ['Toyota Noah for hire', '/car-hire/model/toyota-noah/'], ['Toyota Alphard for hire', '/car-hire/model/toyota-alphard/']]],
    ['Popular cars', [['Toyota Vitz', '/car-hire/model/toyota-vitz/'], ['Mazda Demio', '/car-hire/model/mazda-demio/'], ['Toyota Axio', '/car-hire/model/toyota-corolla-axio/'], ['Toyota Fielder', '/car-hire/model/toyota-corolla-fielder/'], ['Toyota Harrier', '/car-hire/model/toyota-harrier/'], ['Toyota Prado', '/car-hire/model/toyota-land-cruiser-prado/'], ['Land Cruiser V8', '/car-hire/model/toyota-land-cruiser-200/'], ['Range Rover Sport', '/car-hire/model/land-rover-range-rover-sport/'], ['All cars for hire', '/sitemap/#hire-models']]],
    ['By town', [...['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Naivasha', 'Nanyuki', 'Diani'].map(hireTown), ['All towns', '/sitemap/#hire-towns']]],
  ]],
  ['Sell', '/sell-your-car/', [
    ['Sell or hire out', [['Sell your car', '/sell-your-car/'], ['Sell my car fast', '/sell-your-car/sell-my-car-fast/'], ['Trade in your car', '/sell-your-car/trade-in/'], ['Damaged & accident cars', '/sell-your-car/damaged-accident-cars/'], ['Sell a car with a loan', '/sell-your-car/sell-car-with-loan/'], ['Hire out your car', '/hire-out-your-car/']]],
    ['Paperwork & safety', [['Car valuation', '/sell-your-car/car-valuation-kenya/'], ['How to sell a car', '/sell-your-car/how-to-sell-a-car-in-kenya/'], ['Car sale agreement', '/sell-your-car/car-sale-agreement-kenya/'], ['NTSA logbook transfer', '/sell-your-car/ntsa-logbook-transfer/'], ['Sell your car safely', '/sell-your-car/sell-car-safely/']]],
  ]],
  ['Guides', '/blog/', [
    ['Buying', [['How to buy a used car', '/used-cars/buying-guide/'], ['Pre-purchase inspection', '/used-cars/car-inspection-kenya/'], ['Best cars for Kenya', '/used-cars/best-cars-for-kenya/'], ['Car comparisons', '/used-cars/car-comparisons-kenya/'], ['Best cars for Uber & Bolt', '/used-cars/best-cars-for-uber-bolt-kenya/']]],
    ['Money', [['Car financing', '/used-cars/car-financing-kenya/'], ['Bank car loans', '/used-cars/bank-car-loans-kenya/'], ['Lipa pole pole', '/used-cars/lipa-pole-pole-cars-kenya/'], ['Logbook loans', '/used-cars/logbook-loans-kenya/'], ['Car insurance', '/used-cars/car-insurance-kenya/']]],
    ['Importing', [['Import from Japan', '/blog/import-cars-from-japan-to-kenya/'], ['Import from the UK', '/blog/import-cars-from-uk-to-kenya/'], ['8 year rule', '/blog/kenya-8-year-rule-car-import/'], ['KRA duty calculator', '/blog/kra-import-duty-calculator-kenya/'], ['Mombasa port clearing', '/blog/mombasa-port-car-clearing-guide/'], ['All guides', '/blog/']]],
  ]],
  ['Car Prices', '/cars/', null],
];

function layout({ path, title, description, body, jsonld = [], image, bar = 'global', noindex = false, priority = 0.6, preload, images = [] }) {
  if (!noindex) sitemap.push({ path, priority, images });
  const ogImg = abs(image || mainImg('toyota-land-cruiser-prado'));
  const org = { '@context': 'https://schema.org', '@type': 'AutoDealer', '@id': abs('/#dealer'), name: site.name, url: site.url, slogan: site.tagline,
    description: `${site.name} is a car marketplace in Kenya: private sellers and dealers list cars for sale, and car owners and car hire companies list cars for hire.`,
    knowsAbout: ['Buying a used car in Kenya', 'Selling a car in Kenya', 'Car hire in Kenya', 'Car prices in Kenya'], logo: abs('/assets/img/logo.png'), image: ogImg, email: site.email, priceRange: 'KES 1M – 30M',
    address: { '@type': 'PostalAddress', addressLocality: 'Nairobi', addressCountry: 'KE' }, areaServed: { '@type': 'Country', name: 'Kenya' }, openingHours: 'Mo-Sa 08:00-18:00', sameAs: Object.values(site.social).filter(Boolean) };
  const ld = [org, ...jsonld].map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  const cur = (p) => (path === p || (p !== '/' && path.startsWith(p)) ? ' aria-current="page"' : '');
  return `<!doctype html>
<html lang="en-KE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description = clip(description))}">
<link rel="canonical" href="${abs(path)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0e2a3a">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : ''}${site.bingVerification ? `<meta name="msvalidate.01" content="${esc(site.bingVerification)}">` : ''}
<meta name="geo.region" content="KE"><meta name="geo.placename" content="Nairobi">
<link rel="alternate" hreflang="en-KE" href="${abs(path)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}"><meta property="og:locale" content="en_KE">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}"><meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
${preload ? `<link rel="preload" as="image" href="${preload}" fetchpriority="high">` : ''}
<link rel="stylesheet" href="/assets/css/style.css?v=${BUILD}">
${ld}
</head>
<body class="has-bar bar-${bar}">
<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap"><span>Buy, sell or hire a car in Kenya <span class="hide-sm">· Private sellers, dealers & car hire</span></span><span>${path.startsWith('/admin') ? '' : `<button class="topbar-chat" type="button" data-open-chat>${I.chat} Chat with us</button>`}</span></div></div>
<header class="site"><div class="wrap">
  <a class="logo" href="/" aria-label="${site.name} home">${I.logo}<span>${site.name}<small>Buy · Sell · Hire</small></span></a>
  <nav class="main" aria-label="Main">${MENU.map(([t, h, groups]) => groups
    ? `<div class="nav-item"><a href="${h}"${cur(h)} aria-haspopup="true">${t}<svg class="caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a><div class="mega" style="--cols:${groups.length}">${groups.map(([g, links]) => `<div class="mega-col"><h5>${g}</h5>${links.map(([lt, lu]) => `<a href="${lu}">${esc(lt)}</a>`).join('')}</div>`).join('')}</div></div>`
    : `<div class="nav-item"><a href="${h}"${cur(h)}>${t}</a></div>`).join('')}</nav>
  <a class="btn btn-primary header-cta" href="/sell-your-car/">Sell Your Car</a>
  <button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer" data-open-drawer>${I.menu}</button>
</div></header>
<div class="drawer" id="drawer" aria-hidden="true"><div class="drawer-bg" data-close-drawer></div><nav class="drawer-panel" aria-label="Mobile">
  <button class="icon-btn drawer-close" type="button" aria-label="Close menu" data-close-drawer>${I.close}</button>
  <a href="/">Home</a>${MENU.map(([t, h, groups]) => groups
    ? `<details class="drawer-group"><summary>${t}</summary><a class="drawer-all" href="${h}">All ${t === 'Sell' ? 'selling' : t.toLowerCase()} →</a>${groups.map(([g, links]) => `<div class="label">${g}</div>${links.map(([lt, lu]) => `<a href="${lu}">${esc(lt)}</a>`).join('')}`).join('')}</details>`
    : `<a href="${h}">${t}</a>`).join('')}<a href="/hire-out-your-car/">Hire Out Your Car</a><a href="/account/">My Account</a><a href="/access/">Buyer Access (log in)</a><a href="/app/">Download the App</a>
  <div class="label">Help</div><a href="/contact/">Contact Us</a><a href="/about/">About Buy Car in Kenya</a>
  <button class="btn btn-wa" type="button" data-open-chat style="margin-top:14px">${I.chat} Chat with us</button>
</nav></div>
<main id="main">
${body}
</main>
<footer class="site"><div class="wrap">
  <div class="foot-grid">
    <div class="foot-brand"><a class="logo" href="/">${I.logo}<span>${site.name}<small>Buy · Sell · Hire</small></span></a>
      <p>Buy, sell or hire a car in Kenya, all in one place. Browse <a href="/used-cars/">cars for sale</a> from private sellers and dealers, <a href="/car-hire/">hire a car</a> by the day, <a href="/sell-your-car/">sell your car</a> or <a href="/hire-out-your-car/">list your car for hire</a> and earn from it. No commission.</p>
      <p><a class="btn btn-primary app-dl" href="/app/" data-install-app>${I.phone} Download the app</a></p>
      <p>💬 <button class="link-btn" type="button" data-open-chat>Chat with us</button><br>✉️ <a href="mailto:${site.email}">${site.email}</a><br>📍 ${site.address}<br>🕘 ${site.hours}</p></div>
    <div><h4>Car prices in Kenya</h4><ul>${cars.filter((c) => c.popular).slice(0, 8).map((c) => `<li><a href="/cars/${c.slug}/">${c.name}</a></li>`).join('')}</ul>
      <h4 class="foot-sub">By fuel</h4><ul>${Object.values(FUELS).map((f) => `<li><a href="/fuel/${f.slug}/">${f.slug[0].toUpperCase() + f.slug.slice(1)} cars</a></li>`).join('')}</ul></div>
    <div><h4>Body types</h4><ul>${Object.values(BODIES).map((b) => `<li><a href="/body-type/${b.slug}/">${b.plural}</a></li>`).join('')}</ul></div>
    <div><h4>Marketplace</h4><ul><li><a href="/used-cars/">Cars for sale</a></li><li><a href="/car-hire/">Car hire</a></li><li><a href="/access/">Buyer access (log in)</a></li><li><a href="/sell-your-car/">Sell your car</a></li><li><a href="/hire-out-your-car/">Hire out your car</a></li><li><a href="/cars/">Car price guide</a></li><li><a href="/account/">My account</a></li><li><a href="/app/">Download the app</a></li><li><a href="/admin/" rel="nofollow">Staff login</a></li></ul></div>
    <div><h4>Company</h4><ul><li><a href="/about/">About us</a></li><li><a href="/contact/">Contact</a></li><li><a href="/blog/">Blog & guides</a></li><li><a href="/privacy/">Privacy</a></li><li><a href="/credits/">Image credits</a></li><li><a href="/sitemap/">Sitemap</a></li></ul></div>
  </div>
  <div class="foot-legal"><span>© ${YEAR} ${site.name}. All rights reserved.</span><span>Price guide figures are indicative. Sellers and car hire owners set their own prices.</span></div>
</div></footer>
${bar === 'global' ? `<div class="action-bar global"><a class="btn btn-primary" href="/sell-your-car/">${I.car} Sell with Us Faster</a></div>` : ''}
<a class="import-float" href="/sell-your-car/">${I.car} Sell with Us Faster</a>
${path.startsWith('/admin') ? '' : `<button class="chat-fab" type="button" data-open-chat aria-controls="chat-panel">${I.chat}<span>Chat with us</span></button>
<section class="chat-panel" id="chat-panel" role="dialog" aria-label="Chat with us" hidden>
  <header class="chat-head"><div><b>Chat with us</b><small>${site.name} team · ${site.hours}</small></div><button class="icon-btn" type="button" data-close-chat aria-label="Close chat">${I.close}</button></header>
  <div class="chat-log" data-chat-log aria-live="polite"><div class="chat-msg staff"><p>Hi 👋 How can we help you buy, sell or hire a car?</p></div></div>
  <form class="chat-form" data-chat-start novalidate>
    <input name="name" maxlength="60" placeholder="Your name" autocomplete="name" required>
    <input name="phone" type="tel" maxlength="20" placeholder="Phone (optional)" autocomplete="tel">
    <textarea name="message" rows="2" maxlength="1000" placeholder="Type your message…" required></textarea>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn btn-primary btn-block" type="submit">Start chat</button>
  </form>
  <form class="chat-form chat-send" data-chat-send hidden><textarea name="message" rows="1" maxlength="1000" placeholder="Type your message…" required></textarea><button class="btn btn-primary" type="submit" aria-label="Send">Send</button></form>
  <p class="error-msg small" data-chat-error hidden></p>
</section>`}
<script>window.EM=${JSON.stringify({ wa: site.whatsapp, name: site.name, url: site.url })}</script>
<script src="/assets/js/app.js?v=${BUILD}" defer></script>
</body>
</html>`;
}
const BUILD = Date.now().toString(36);

const crumbs = (items) => {
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) };
  const html = `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([n, p], i) => i < items.length - 1 ? `<a href="${p}">${esc(n)}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${esc(n)}</span>`).join('')}</nav>`;
  return { html, ld };
};
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const faqHtml = (qa) => `<div class="faq">${qa.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><div>${a}</div></details>`).join('')}</div>`;

// ---------------------------------------------------------------- components
function card(c, { eager = false } = {}) {
  const fuelTxt = c.fuels.join(' / ');
  return `<article class="car-card" data-make="${esc(c.make)}" data-body="${esc(c.body)}" data-fuel="${esc(c.fuels.join('|'))}" data-origin="${esc(c.origin.join('|'))}" data-price="${c.priceFrom}" data-seats="${c.seats}" data-drive="${esc(c.drives.join('|'))}" data-name="${esc(c.name.toLowerCase())}" data-pop="${c.popular ? 1 : 0}">
  ${c.popular ? '<span class="badge">Popular in Kenya</span>' : ''}
  <div class="ph"><img src="${mainImg(c.slug, true)}" alt="${esc(`${c.name} ${c.body.toLowerCase()} price in Kenya`)}" title="${esc(`${c.name} price in Kenya`)}" width="600" height="400" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>
  <div class="body">
    <span class="make">${esc(c.make)} · ${esc(c.body)}</span>
    <h3><a href="/cars/${c.slug}/" title="${esc(`${c.name} price & specs in Kenya`)}">${esc(c.name)}</a></h3>
    <div class="specs-mini"><span>${esc(fuelTxt)}</span><span>${c.seats} seats</span><span>${plural(c.variants.length, 'version')}</span><span>${esc(c.years)}</span></div>
    <div class="foot"><div class="price-from"><small>Price guide from</small><b class="num">${M(c.priceFrom)}</b></div><div class="flags">${esc(c.years)}</div></div>
  </div>
</article>`;
}
const grid = (list, opts) => `<div class="car-grid">${list.map((c, i) => card(c, { eager: opts?.eager && i < 2 })).join('')}</div>`;
const wordCount = (html) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const readMin = (p) => Math.ceil(wordCount(p.html) / 220);
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const postCard = (p) => `<article class="car-card post-card">
  <div class="ph"><img src="${mainImg(p.cars[0], true)}" alt="${esc(p.crumb)}: ${esc(site.name)} guide" title="${esc(p.title)}" width="600" height="400" loading="lazy" decoding="async"></div>
  <div class="body"><span class="make">${esc(p.tag)} · ${readMin(p)} min read</span><h3><a href="/blog/${p.slug}/">${esc(p.crumb)}</a></h3><p class="small muted" style="margin:0">${esc(p.excerpt)}</p></div>
</article>`;
const postGrid = (list) => `<div class="car-grid">${list.map(postCard).join('')}</div>`;

const ctaBand = (h = 'Looking for a car?', p = 'Browse cars for sale from private sellers and dealers, hire a car by the day, or list your own car for sale or hire from KSh 450.') => `
<section class="block"><div class="wrap"><div class="cta-band"><div><h2>${h}</h2><p>${p}</p></div>
<div class="btns"><a class="btn btn-light" href="/used-cars/">Cars for sale</a><a class="btn btn-light" href="/car-hire/">Car hire</a><a class="btn btn-dark" href="/sell-your-car/">Sell your car</a></div></div></div></section>`;

const stepsList = [
  ['Browse or list', 'Buyers browse cars for sale and cars for hire. Sellers and car hire owners add their car with photos and their price.'],
  ['Choose a package', 'Sellers list from KSh 450 (2 weeks) to KSh 1,350 (until sold); cars for hire from KSh 450 (1 week) to KSh 950 (1 month).'],
  ['Pay by M-Pesa', `Paybill ${'880100'}, account 747328, or pay online. We confirm and the car goes live.`],
  ['Get contacted directly', 'Buyers and people who want to hire WhatsApp or call the owner. No middleman, no commission.'],
  ['Done', 'Mark the car as sold, or renew your hire listing when the package ends.'],
];
const stepsHtml = `<ol class="steps">${stepsList.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;

const generalFaq = [
  ['How do I buy a car on Buy Car in Kenya?', 'Browse cars for sale, open a car to see its photos, mileage, accident history and price, then WhatsApp or call the seller. View the car, run an NTSA search and sign a sale agreement before paying.'],
  ['Do I pay to contact sellers?', 'Browsing cars, photos and prices is free. To WhatsApp or call sellers and car hire owners, get <a href="/access/">buyer access</a>: KSh 350 by M-Pesa for 7 days, for every car on the site.'],
  ['How do I hire a car?', 'Browse car hire, compare prices per day, available days and self-drive or with-driver options, then tap WhatsApp to hire. Agree dates, deposit and pick-up directly with the owner.'],
  ['How much does it cost to list a car?', 'Cars for sale: 2 weeks KSh 450, 1 month KSh 950 or unlimited until sold KSh 1,350. Cars for hire: 1 week KSh 450, 2 weeks KSh 750 or 1 month KSh 950. Pay by M-Pesa.'],
  ['Do you charge commission?', 'No. You pay for your listing only and deal with buyers or customers directly.'],
  ['Can dealers and car hire companies list cars?', 'Yes. Private sellers, dealers, car owners and car hire companies can all list. Each car is its own listing, managed from one account.'],
  ['What are the prices in the car price guide?', 'Indicative prices in Kenya for recent units of popular models. Real prices depend on year, mileage and condition, and sellers set their own prices.'],
];

const orderModal = () => ''; // car pages no longer take orders

// ---------------------------------------------------------------- pages
const pages = [];
const add = (path, html) => pages.push({ path, html });

// HOME
{
  const popular = cars.filter((c) => c.popular);
  const bodyCounts = Object.keys(BODIES).map((b) => [b, cars.filter((c) => c.body === b).length]);
  const heroImg = mainImg('toyota-land-cruiser-prado');
  const homeUpdated = new Date().toISOString().slice(0, 10);
  const homeUpdatedText = new Date(homeUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const priceRows = ['nissan-note', 'mazda-demio', 'toyota-vitz', 'honda-fit', 'toyota-aqua', 'toyota-probox', 'toyota-corolla-axio', 'toyota-corolla-fielder', 'toyota-premio', 'honda-vezel', 'nissan-x-trail', 'toyota-noah', 'mazda-cx-5', 'toyota-hilux', 'subaru-forester', 'toyota-rav4', 'toyota-harrier', 'toyota-land-cruiser-prado'].map((sl) => cars.find((c) => c.slug === sl)).filter(Boolean).map((c) => `<tr><td><a href="/used-cars/${c.slug}/">${esc(c.name)}</a></td><td>${esc(c.body)}</td><td>${M(c.priceFrom)}</td></tr>`).join('');
  const townChips = `<ul class="chips link-chips">${seoLinks.towns.slice(0, 12).map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t.replace('Cars for sale in ', ''))}</a></li>`).join('')}</ul>`;
  const homeArticle = `
<p>Want to <b>buy a car in Kenya</b>? ${site.name} lists <b>cars for sale in Kenya</b> from private sellers and dealers in Nairobi, Mombasa, Kisumu, Nakuru, Eldoret and every county. Each listing shows the photos, year, mileage, accident history, location and asking price, and you WhatsApp or call the seller directly. There are no brokers between you and the seller and no commission on the sale.</p>
<h3>How to buy a car in Kenya on ${site.name}</h3>
<ol><li><b>Search.</b> Filter <a href="/used-cars/">cars for sale</a> by make, model, body type, budget, year, fuel, transmission and county.</li>
<li><b>Compare.</b> Open a few cars and compare price, mileage and condition. Our <a href="/cars/">car price guide</a> shows what recent units usually cost.</li>
<li><b>Contact the seller.</b> Tap WhatsApp or Call. With <a href="/access/">buyer access</a> (KSh 350 for 7 days) you can contact every seller; the message already names the car.</li>
<li><b>Inspect and verify.</b> See the car, test drive it, have a mechanic check it and run an NTSA logbook search on eCitizen.</li>
<li><b>Pay and transfer.</b> Sign a sale agreement, pay by bank transfer or banker's cheque, and transfer the logbook on NTSA. See <a href="/sell-your-car/ntsa-logbook-transfer/">NTSA logbook transfer</a>.</li></ol>
<h3>Car prices in Kenya: popular cars for sale</h3>
<p>Sample prices for recent units of the cars Kenyans buy most. Older years and higher mileage cost less; open a car to see cars for sale now.</p>
<div class="spec-table-wrap"><table class="spec-table"><thead><tr><th>Car</th><th>Body</th><th>Recent units from</th></tr></thead><tbody>${priceRows}</tbody></table></div>
<p class="small muted">Indicative prices in Kenya. Sellers set their own prices; see the full <a href="/cars/">car price guide</a>.</p>
<h3>Locally used vs foreign used (ex-Japan) cars</h3>
<p><b>Locally used</b> cars have already been registered and driven in Kenya. They usually cost less, you can see the car before you pay and you drive it away the same day, but check the service history and mileage carefully. <b>Foreign used</b> cars, mostly ex-Japan and sometimes from the UK, UAE or Thailand, are fresh imports with low mileage, cleared through KRA and sold by dealers. Kenya only allows imported cars under 8 years old from the year of first registration. See <a href="/used-cars/type/locally-used/">locally used cars</a> and <a href="/used-cars/type/foreign-used/">foreign used cars for sale</a>.</p>
<h3>Cars for sale in Kenya by budget</h3>
<ul><li><b>Under KES 500,000:</b> older Toyota Vitz, Nissan March, Mazda Demio and Toyota Probox. See <a href="/cars-under/500k/">cars under 500k</a>.</li>
<li><b>KES 500,000 to 1 million:</b> Vitz, Demio, Honda Fit, Axio, Fielder, Nissan Note and Wingroad. See <a href="/cars-under/1-million/">cars under 1 million</a>.</li>
<li><b>KES 1 to 2 million:</b> newer Axio, Premio, Allion, Mazda Axela, Nissan X-Trail, Honda Vezel and Toyota Sienta. See <a href="/cars-under/2-million/">cars under 2 million</a>.</li>
<li><b>KES 2 to 3.5 million:</b> Harrier, RAV4, Mazda CX-5, Subaru Forester and Outback, Toyota Noah and Voxy.</li>
<li><b>Over KES 4 million:</b> Prado, Land Cruiser, Range Rover, Mercedes-Benz, BMW and Lexus. See <a href="/used-cars/type/luxury/">luxury cars for sale</a>.</li></ul>
<h3>The best cars to buy in Kenya</h3>
<p>Toyota is the most popular make in Kenya because spare parts are cheap and every mechanic knows the cars. The Vitz, Axio, Fielder, Premio, Probox and Harrier are easy to sell again later. Mazda, Nissan, Honda and Subaru are good value, and hybrids such as the Aqua, Prius and Note e-Power save fuel in Nairobi traffic. For upcountry roads choose an SUV with good ground clearance. Read <a href="/used-cars/best-cars-for-kenya/">best cars for Kenya</a> and <a href="/used-cars/car-comparisons-kenya/">car comparisons</a>.</p>
<h3>Where to buy a car in Kenya</h3>
<p>Most cars for sale are in Nairobi, from car yards on Ngong Road, Mombasa Road, Kiambu Road and Jamhuri, and from owners across the city. There are also many cars for sale in <a href="/cars-for-sale/mombasa/">Mombasa</a>, <a href="/cars-for-sale/nakuru/">Nakuru</a>, <a href="/cars-for-sale/kisumu/">Kisumu</a>, <a href="/cars-for-sale/eldoret/">Eldoret</a> and <a href="/cars-for-sale/thika/">Thika</a>. Buy from a <a href="/used-cars/type/direct-owner/">direct owner</a> for a lower price, or from a <a href="/used-cars/type/dealers/">dealer</a> for more choice and help with financing.</p>
<h3>Paying for a car: cash, bank loan or financing</h3>
<p>You can pay cash, take a <a href="/used-cars/bank-car-loans-kenya/">bank car loan</a> (usually a 10 to 30% deposit), use <a href="/used-cars/logbook-loans-kenya/">logbook financing</a>, or buy on <a href="/used-cars/lipa-pole-pole-cars-kenya/">lipa pole pole</a> from some dealers. Compare the total cost, not just the deposit. See <a href="/used-cars/car-financing-kenya/">car financing in Kenya</a>.</p>
<h3>Buying a car in Kenya safely</h3>
${BUY_SAFE}
<p>Never send a deposit for a car you have not seen, and be careful with prices far below the market. Get the car <a href="/used-cars/car-inspection-kenya/">inspected</a>, and add <a href="/used-cars/car-insurance-kenya/">insurance</a> before you drive it away. Our full <a href="/used-cars/buying-guide/">used car buying guide</a> has a checklist.</p>
<h3>Selling or hiring?</h3>
<p>Selling a car in Kenya? <a href="/sell-your-car/">List it from KSh 450</a>, set your own price and get calls from buyers. Need a car for a few days instead? See <a href="/car-hire/">car hire in Nairobi and Kenya</a>.</p>`;
  const homeRead = Math.max(1, Math.round(homeArticle.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));
  const homeFaq = [['Where can I buy a car in Kenya?', `On ${site.name} you can buy cars from private sellers and dealers across Kenya, with most cars for sale in Nairobi, Mombasa, Nakuru, Kisumu and Eldoret. Browse <a href="/used-cars/">cars for sale in Kenya</a>, filter by budget and town, then WhatsApp the seller.`],
    ['How much is a used car in Kenya?', 'Small cars such as the Vitz, Demio and Fit start from about KES 500,000 for older units, saloons such as the Axio and Premio from about KES 1 million, and SUVs such as the X-Trail, CX-5 and Harrier from about KES 2 million for older units. Recent units cost more. See the <a href="/cars/">car price guide</a> and <a href="/cars-under/1-million/">cars under 1 million</a>.'],
    ['What is the best car to buy in Kenya?', 'Toyota models such as the Vitz, Axio, Fielder, Premio and Harrier are the easiest to maintain and resell. Mazda, Nissan, Honda and Subaru are good value. See <a href="/used-cars/best-cars-for-kenya/">best cars for Kenya</a>.'],
    [`How do I buy a car in Kenya with ${site.name}?`, `Browse <a href="/used-cars/">cars for sale</a> from private sellers and dealers across Kenya, open any car to see photos, mileage, accident history and price, then WhatsApp or call the seller directly.`],
    [`Can I sell my car on ${site.name}?`, `Yes. Add your car with photos and your own price, choose a package (2 weeks KSh 450, 1 month KSh 950 or unlimited until sold KSh 1,350) and pay by M-Pesa. Buyers WhatsApp or call you directly. There are no brokers and no commission. <a href="/sell-your-car/">Sell your car</a>.`],
    [`Can I hire a car on ${site.name}?`, `Yes. <a href="/car-hire/">Car hire</a> lists cars from owners and car hire companies with prices per day, available days and self-drive or with-driver options. Tap WhatsApp to hire.`],
    [`Can I make money from my car?`, `Yes. <a href="/hire-out-your-car/">List your car for hire</a> from KSh 450 with your price per day and available days, and customers contact you directly.`],
    ...generalFaq];
  const body = `
<section class="hero">
  <img class="hero-img" src="${heroImg}" alt="Buy cars in Kenya: Toyota Land Cruiser Prado for sale in Kenya" title="Buy cars in Kenya: cars for sale in Kenya" width="1200" height="800" fetchpriority="high">
  <div class="wrap">
    <span class="eyebrow">Buy · Sell · Hire</span>
    <h1>Buy Cars in Kenya: Cars for Sale from Owners &amp; Dealers</h1>
    <p class="lede">Browse cars for sale in Kenya from private sellers and dealers in Nairobi, Mombasa and every county. Locally used and ex-Japan cars with photos, mileage and prices: WhatsApp the seller directly. You can also sell your car or hire one by the day.</p>
    <div class="hero-actions"><a class="btn btn-light" href="/used-cars/">Buy a car</a><a class="btn btn-primary" href="/sell-your-car/">Sell your car</a><a class="btn btn-ghost-light" href="/car-hire/">Hire a car</a></div>
    <form class="search-card" action="/used-cars/" method="get" role="search">
      <div class="search-row">
        <div><label for="s-make">Make</label><select id="s-make" name="make"><option value="">Any make</option>${MAKES.map((m) => `<option>${m}</option>`).join('')}</select></div>
        <div><label for="s-body">Body type</label><select id="s-body" name="body"><option value="">Any type</option>${Object.keys(BODIES).map((b) => `<option>${b}</option>`).join('')}</select></div>
      </div>
      <div><label for="s-budget">Budget</label><select id="s-budget" name="price"><option value="">Any budget</option><option value="0-500000">Under KES 500K</option><option value="500000-1000000">KES 500K – 1M</option><option value="1000000-2000000">KES 1M – 2M</option><option value="2000000-3500000">KES 2M – 3.5M</option><option value="3500000-6000000">KES 3.5M – 6M</option><option value="6000000-0">Above KES 6M</option></select></div>
      <button class="btn btn-primary" type="submit">${I.car} Find cars for sale</button>
    </form>
    <div class="trust">
      ${['Private sellers & dealers', 'Car hire by the day', 'WhatsApp owners directly', 'No commission'].map((t) => `<div>${I.check}<span>${t}</span></div>`).join('')}
    </div>
  </div>
</section>

${homeMarket({ I, esc })}

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Cars for sale by body type</h2><p>From fuel-saving hatchbacks to 4x4 SUVs and double cabs.</p></div></div>
  <div class="tiles">${bodyCounts.map(([b, n]) => `<a class="tile" href="/used-cars/?body=${encodeURIComponent(b)}">${bodyIcon(b)}<b>${BODIES[b].plural.split(' &')[0]}</b><span>For sale</span></a>`).join('')}</div>
</div></section>

<section class="block alt"><div class="wrap">
  <div class="section-head"><div><h2>Car prices in Kenya</h2><p>Sample prices for recent units of the most popular models. Tap any car for versions, specs and prices.</p></div><a class="link-arrow" href="/cars/">Full price guide →</a></div>
  ${grid(popular.slice(0, 12))}
</div></section>

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Car prices by make</h2></div></div>
  <div class="chips">${MAKES.map((m) => `<a class="chip" href="/make/${slugify(m)}/">${m} <span class="count">${cars.filter((c) => c.make === m).length}</span></a>`).join('')}</div>
  <div class="section-head" style="margin-top:28px"><div><h2 style="font-size:1.3rem">Car prices by fuel</h2></div></div>
  <div class="chips">${Object.entries(FUELS).map(([f, o]) => `<a class="chip" href="/fuel/${o.slug}/">${f} <span class="count">${cars.filter((c) => c.fuels.includes(f)).length}</span></a>`).join('')}</div>
</div></section>

<section class="block alt"><div class="wrap">
  <div class="section-head"><div><h2>How Buy Car in Kenya works</h2><p>For buyers, sellers, car hire owners and people who want to hire.</p></div><a class="link-arrow" href="/sell-your-car/">Start selling →</a></div>
  ${stepsHtml}
</div></section>

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Car price guides & tips</h2><p>Up-to-date car prices in Kenya and practical buying advice.</p></div><a class="link-arrow" href="/blog/">All guides →</a></div>
  ${postGrid(posts.filter((p) => !/import|landed/i.test(p.excerpt + p.tag + p.title)).slice(0, 3))}
</div></section>

<section class="block"><div class="wrap">
  <header class="page-head post-head" style="padding-top:0"><span class="eyebrow">Buyer's guide</span><h2 style="font-size:clamp(1.5rem,3.6vw,2.1rem);margin:0">Buy cars in Kenya: a guide to cars for sale in Kenya</h2>
  <p class="post-meta">By the ${site.name} team · Updated <time datetime="${homeUpdated}">${homeUpdatedText}</time> · ${homeRead} min read</p></header>
  <div class="two-col post-layout">
    <article class="prose post-body">${homeArticle}</article>
    <aside class="post-aside">
      <div class="order-box"><h3 style="margin:0">Find a car</h3><p class="muted small" style="margin:0">Cars for sale in Kenya from private sellers and dealers.</p>
        <a class="btn btn-primary btn-block" href="/used-cars/">All cars for sale</a><a class="btn btn-ghost btn-block" href="/used-cars/type/locally-used/">Locally used cars</a><a class="btn btn-ghost btn-block" href="/used-cars/type/foreign-used/">Ex-Japan (foreign used)</a><a class="btn btn-ghost btn-block" href="/cars-under/1-million/">Cars under 1 million</a></div>
      <div class="order-box"><h3 style="margin:0">Selling a car?</h3><p class="muted small" style="margin:0">List it from KSh 450. Buyers WhatsApp or call you directly, no commission.</p><a class="btn btn-primary btn-block" href="/sell-your-car/">Sell your car</a></div>
      <div class="order-box"><h3 style="margin:0">Cars for sale by town</h3>${townChips}</div>
    </aside>
  </div>
</div></section>

${ctaBand()}

<section class="block alt"><div class="wrap">
  <div class="section-head"><div><h2>Find cars for sale in Kenya</h2><p>By budget, type and town, from private sellers and dealers.</p></div><a class="link-arrow" href="/used-cars/">All cars for sale →</a></div>
  <h3>By budget</h3><ul class="chips link-chips">${seoLinks.budgets.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul>
  <h3 style="margin-top:18px">By type</h3><ul class="chips link-chips">${seoLinks.types.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul>
  <h3 style="margin-top:18px">By town</h3><ul class="chips link-chips">${seoLinks.towns.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul>
  <h3 style="margin-top:18px">Guides</h3><ul class="chips link-chips">${seoLinks.guides.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul>
</div></section>

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Buy Car in Kenya FAQs</h2></div></div>
  ${faqHtml(homeFaq)}
</div></section>
<script src="/assets/js/market.js?v=${BUILD}" defer></script>`;
  add('/', layout({ path: '/', title: `Buy Cars in Kenya: Cars for Sale in Kenya | ${site.name}`, description: 'Buy cars in Kenya from private sellers and dealers. Cars for sale in Kenya: Toyota, Mazda, Subaru, Nissan and more in Nairobi, Mombasa and beyond. WhatsApp the seller.', body, priority: 1.0, preload: heroImg,
    jsonld: [faqLd(homeFaq), { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, alternateName: ['BuyCarInKenya', 'buycarinkenya.co.ke'], description: `Buy, sell or hire a car in Kenya: cars for sale from private sellers and dealers, and cars for hire from owners and car hire companies.`, inLanguage: 'en-KE', url: site.url, potentialAction: { '@type': 'SearchAction', target: abs('/cars/?q={search_term_string}'), 'query-input': 'required name=search_term_string' } }] }));
}

// ALL CARS (filterable)
function listingPage({ path, h1, intro, list, crumbsArr, title, description, extra = '', filters = true, faq }) {
  const cr = crumbs(crumbsArr);
  const count = (key, val) => list.filter((c) => (Array.isArray(c[key]) ? c[key].includes(val) : c[key] === val)).length;
  const fset = (legend, name, values, key) => {
    const vals = values.filter((v) => count(key, v) > 0);
    if (vals.length < 2) return '';
    return `<fieldset><legend>${legend}</legend><div class="chips">${vals.map((v) => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(v)}">${esc(v)} <span class="count">${count(key, v)}</span></label>`).join('')}</div></fieldset>`;
  };
  const filterHtml = filters ? `
  <div class="filter-toggle"><button class="btn btn-dark" type="button" data-toggle-filters aria-expanded="false" aria-controls="filters">${I.filter} Filter & sort <span data-active-count></span></button></div>
  <form class="filters" id="filters" data-filters>
    <label class="field"><span>Search</span><input type="search" name="q" placeholder="e.g. Prado, Fielder, hybrid…" autocomplete="off"></label>
    ${fset('Make', 'make', MAKES, 'make')}
    ${fset('Body type', 'body', Object.keys(BODIES), 'body')}
    ${fset('Fuel', 'fuel', Object.keys(FUELS), 'fuels')}
    <fieldset><legend>Price guide</legend><select name="budget"><option value="">Any budget</option><option value="0-1.5">Under KES 1.5M</option><option value="1.5-3">KES 1.5M – 3M</option><option value="3-5">KES 3M – 5M</option><option value="5-10">KES 5M – 10M</option><option value="10-99">Above KES 10M</option></select></fieldset>
    <fieldset><legend>More</legend><div class="chips"><label class="chip"><input type="checkbox" name="seven" value="1">7+ seats</label><label class="chip"><input type="checkbox" name="awd" value="1">4WD / AWD</label></div></fieldset>
    <button class="btn btn-ghost" type="reset">Clear filters</button>
  </form>` : '';
  const body = `<div class="wrap">${cr.html}
  <header class="page-head"><h1>${h1}</h1>${intro}</header>
  <div class="${filters ? 'listing' : ''}">
    ${filterHtml}
    <div>
      ${filters ? `<div class="results-bar"><span class="muted"><b class="num" data-result-count>${list.length}</b> models</span><label><span class="sr-only">Sort</span><select data-sort><option value="pop">Most popular</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name A–Z</option></select></label></div>` : ''}
      ${grid(list, { eager: true })}
      <div class="empty" data-empty hidden><h3>No cars match those filters</h3><p class="muted">Try other filters, or browse cars for sale from private sellers and dealers.</p><a class="btn btn-primary" href="/used-cars/">Cars for sale</a></div>
    </div>
  </div>
  ${extra}
  ${faq ? `<section class="block" style="padding-top:8px"><h2>Frequently asked questions</h2>${faqHtml(faq)}</section>` : ''}
  </div>${ctaBand()}`;
  const itemList = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/cars/${c.slug}/`), name: c.name })) };
  add(path, layout({ path, title, description, body, jsonld: [cr.ld, itemList, ...(faq ? [faqLd(faq)] : [])], priority: 0.8 }));
}

listingPage({
  path: '/cars/', h1: 'Car prices in Kenya', crumbsArr: [['Home', '/'], ['Car prices', '/cars/']],
  intro: `<p>Sample prices in Kenya for recent units of ${cars.length} popular models. Filter by make, body type, fuel and price, then open any car to compare versions and specs. Looking for a car today? See <a href="/used-cars/">cars for sale</a> or <a href="/car-hire/">car hire</a>.</p>`,
  list: [...cars].sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0)),
  title: `Car Prices in Kenya ${YEAR}: ${cars.length}+ Models & Specs | ${site.name}`,
  description: `Car prices in Kenya for ${cars.length}+ popular models: Toyota, Nissan, Mazda, Honda, Subaru, Mercedes, Land Rover and more. Compare versions, specs and sample prices.`,
});

// MAKE pages
for (const m of MAKES) {
  const list = cars.filter((c) => c.make === m);
  const s = slugify(m);
  listingPage({
    path: `/make/${s}/`, h1: `${m} prices in Kenya`, crumbsArr: [['Home', '/'], ['Car prices', '/cars/'], [m, `/make/${s}/`]], filters: list.length > 6,
    intro: `<p>Sample prices in Kenya for ${plural(list.length, `${m} model`)}, including the ${listJoin(list.slice(0, 4).map((c) => c.model))}. Prices are for recent units; see <a href="/used-cars/?make=${encodeURIComponent(m)}">${m} cars for sale</a> for real listings.</p>`,
    list, title: fit(`${m} Prices in Kenya: Models & Specs | ${site.name}`, `${m} Prices in Kenya | ${site.name}`),
    description: `${m} prices in Kenya: ${list.slice(0, 5).map((c) => c.model).join(', ')} and more. Compare versions, specs and sample prices for recent units.`,
  });
}
// BODY pages
for (const [b, info] of Object.entries(BODIES)) {
  const list = cars.filter((c) => c.body === b);
  listingPage({
    path: `/body-type/${info.slug}/`, h1: `${info.plural} prices in Kenya`, crumbsArr: [['Home', '/'], ['Car prices', '/cars/'], [info.plural, `/body-type/${info.slug}/`]], filters: list.length > 6,
    intro: `<p>${info.desc} Compare sample prices in Kenya for ${plural(list.length, 'model')}, or see <a href="/used-cars/?body=${encodeURIComponent(b)}">${info.plural.toLowerCase()} for sale</a>.</p>`,
    list, title: fit(`${info.plural} Prices in Kenya: Models & Specs | ${site.name}`, `${info.plural} Prices in Kenya | ${site.name}`),
    description: `${info.plural} prices in Kenya: ${list.slice(0, 5).map((c) => c.name).join(', ')} and more. Compare specs and sample prices for recent units.`,
  });
}
// FUEL pages
for (const [f, info] of Object.entries(FUELS)) {
  const list = cars.filter((c) => c.fuels.includes(f));
  listingPage({
    path: `/fuel/${info.slug}/`, h1: `${f} car prices in Kenya`, crumbsArr: [['Home', '/'], ['Car prices', '/cars/'], [`${f} cars`, `/fuel/${info.slug}/`]], filters: list.length > 6,
    intro: `<p>${info.desc} Compare sample prices in Kenya for ${plural(list.length, 'model')} with ${f.toLowerCase()} versions, from <b>${M(Math.min(...list.map((c) => c.priceFrom)))}</b> for recent units, or see <a href="/used-cars/?fuel=${encodeURIComponent(f)}">${f.toLowerCase()} cars for sale</a>.</p>`,
    list, title: fit(`${f} Car Prices in Kenya: Models & Specs | ${site.name}`, `${f} Car Prices in Kenya | ${site.name}`),
    description: `${f} car prices in Kenya: ${list.slice(0, 5).map((c) => c.name).join(', ')} and more. Compare fuel economy, specs and sample prices.`,
  });
}
// CAR DETAIL pages
const renderCar = makeRenderCar({ cars, site, ORIGINS, BODIES, I, YEAR, MIN_YEAR, esc, M, range, abs, plural, listJoin, fit, cc, kmL, slugify, imgs, mainImg, pub, waLink, crumbs, faqHtml, faqLd, grid, orderModal, layout, add });
for (const c of cars) {
  renderCar(c);
  if (c.variants.length > 1) c.variants.forEach((v) => renderCar(c, v));
}

// BLOG
// Sidebar on every guide: the marketplace (the site no longer takes import orders)
const blogOrderForm = () => `<div class="order-box"><h3 style="margin:0">Buy, sell or hire a car</h3>
  <p class="muted small" style="margin:0">Cars from private sellers and dealers across Kenya, and cars for hire by the day.</p>
  <a class="btn btn-primary btn-block" href="/used-cars/">Cars for sale</a><a class="btn btn-ghost btn-block" href="/car-hire/">Car hire</a>
  <a class="btn btn-ghost btn-block" href="/sell-your-car/">Sell your car</a><a class="btn btn-ghost btn-block" href="/hire-out-your-car/">Hire out your car</a></div>`;
const guideNote = '<div class="note small" style="margin-bottom:18px"><b>Information guide.</b> Buy Car in Kenya does not import cars. Prices in this guide are indicative. To buy now, see <a href="/used-cars/">cars for sale in Kenya</a> or <a href="/car-hire/">car hire</a>.</div>';
{
  const cr = crumbs([['Home', '/'], ['Blog', '/blog/']]);
  const body = `<div class="wrap">${cr.html}
<header class="page-head"><h1>Car prices & guides for Kenya</h1><p>Up-to-date car prices in Kenya, model comparisons and practical guides on duty, the 8-year rule, clearing and registration, for information.</p></header>
<nav class="chips" aria-label="Blog topics" style="margin-bottom:8px">${CLUSTERS.map((cl) => `<a class="chip" href="#${slugify(cl)}">${esc(cl)} <span class="count">${posts.filter((p) => p.cluster === cl).length}</span></a>`).join('')}</nav>
${CLUSTERS.map((cl) => `<section class="block" id="${slugify(cl)}" style="padding-bottom:0"><h2>${esc(cl)}</h2>${postGrid(posts.filter((p) => p.cluster === cl))}</section>`).join('')}
</div>${ctaBand()}`;
  const itemList = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/blog/${p.slug}/`), name: p.h1 })) };
  add('/blog/', layout({ path: '/blog/', title: `Car Prices & Guides Kenya (${YEAR}) | ${site.name} Blog`, description: `Car prices in Kenya for Range Rover, Land Cruiser, Prado, Harrier, CX-5 and more, plus guides to duty, the 8-year rule, clearing and NTSA registration.`, body, priority: 0.8, jsonld: [cr.ld, itemList] }));
}
for (const p of posts) {
  const path = `/blog/${p.slug}/`;
  const cr = crumbs([['Home', '/'], ['Blog', '/blog/'], [p.crumb, path]]);
  const hero = mainImg(p.cars[0]);
  const featured = p.cars.map((s) => cars.find((c) => c.slug === s));
  const more = [...posts.filter((x) => x !== p && x.cluster === p.cluster), ...posts.filter((x) => x.cluster !== p.cluster)];
  const body = `<div class="wrap">${cr.html}
<header class="page-head post-head"><span class="eyebrow">${esc(p.tag)}</span><h1>${esc(p.h1)}</h1><p>${esc(p.excerpt)}</p>
  <p class="post-meta">By the ${site.name} team · Updated <time datetime="${p.updated}">${fmtDate(p.updated)}</time> · ${readMin(p)} min read</p></header>
<div class="two-col post-layout">
  <div>
    <img class="post-hero" src="${hero}" alt="${esc(`${p.keyword}: ${featured[0].name} price in Kenya`)}" title="${esc(p.title)}" width="1200" height="800" fetchpriority="high">
    <article class="prose post-body">${/import|landed|clear/i.test(p.html) ? guideNote : ''}${p.html}
      <h2>${esc(p.keyword)}: FAQs</h2>${faqHtml(p.faq)}
    </article>
  </div>
  <aside class="post-aside">${blogOrderForm(p)}
    <div class="order-box"><h3 style="margin:0">Contact us</h3><p class="muted small" style="margin:0">💬 <button class="link-btn" type="button" data-open-chat>Chat with us</button><br>✉️ <a href="mailto:${site.email}">${site.email}</a><br>🕘 ${site.hours}</p></div>
  </aside>
</div>
<section class="block"><div class="section-head"><div><h2>Cars in this guide</h2><p>Open any car for versions, specs and prices in Kenya.</p></div><a class="link-arrow" href="/cars/">Car price guide →</a></div>${grid(featured)}</section>
<section class="block" style="padding-top:0"><div class="section-head"><div><h2>More car guides</h2></div><a class="link-arrow" href="/blog/">All guides →</a></div>${postGrid(more.slice(0, 6))}</section>
</div>${ctaBand()}`;
  const article = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.h1.slice(0, 110), name: p.title, description: p.description, image: [abs(hero)], datePublished: p.published, dateModified: p.updated, inLanguage: 'en-KE', keywords: p.keyword, wordCount: wordCount(p.html),
    author: { '@type': 'Organization', name: site.name, url: site.url }, publisher: { '@id': abs('/#dealer') }, mainEntityOfPage: abs(path),
    about: featured.map((c) => ({ '@type': 'Car', name: c.name, url: abs(`/cars/${c.slug}/`) })), areaServed: { '@type': 'Country', name: 'Kenya' } };
  add(path, layout({ path, title: p.title, description: p.description, body, image: hero, preload: hero, priority: 0.8,
    images: [{ loc: abs(hero), title: p.title, caption: p.keyword }], jsonld: [cr.ld, article, faqLd(p.faq)] }));
}

// Simple content pages
function simplePage(path, h1, title, description, html, priority = 0.5, noindex = false) {
  const cr = crumbs([['Home', '/'], [h1, path]]);
  add(path, layout({ path, title, description, noindex, priority, jsonld: [cr.ld], body: `<div class="wrap">${cr.html}<header class="page-head"><h1>${h1}</h1></header><div class="prose" style="padding-bottom:48px">${html}</div></div>` }));
}
simplePage('/about/', `About ${site.name}`, `About ${site.name}: Buy, Sell or Hire a Car in Kenya`, `${site.name} is a car marketplace in Kenya: private sellers and dealers list cars for sale, and owners and car hire companies list cars for hire.`,
  `<p>${site.name} is a Kenyan car marketplace based in ${site.address}. Private sellers and dealers list <a href="/used-cars/">cars for sale</a>, car owners and car hire companies list <a href="/car-hire/">cars for hire</a>, and buyers and customers contact them directly.</p>
  <p>Our approach is simple: honest listings, the owner's own price and no commission. You deal with the seller or car owner directly.</p>
  <h2>What we do</h2><ul><li>Run a marketplace where private sellers and dealers list cars for sale</li><li>Help car owners and car hire companies earn by listing cars for hire</li><li>Publish a <a href="/cars/">car price guide</a> with sample prices in Kenya</li><li>Check and approve every paid listing before it goes live</li></ul>
  <p><a class="btn btn-primary" href="/used-cars/">Cars for sale</a> <a class="btn btn-ghost" href="/car-hire/">Car hire</a></p>`);
simplePage('/app/', `Download the ${site.name} app`, `Download the ${site.name} App (Android & iPhone)`, `Install the free ${site.name} app on your Android phone, iPhone or computer: browse cars for sale, car hire and sell your car in one tap.`,
  `<p>Get ${site.name} on your phone's home screen: open cars for sale, car hire and your listings in one tap, full screen, like any other app. It is free, takes no storage space worth mentioning and updates itself.</p>
  <p><button class="btn btn-primary" type="button" data-install-app hidden>📲 Install the app</button><span class="note small" data-app-installed hidden>✅ The app is installed. Open it from your home screen.</span></p>
  <h2>Android (Chrome)</h2><ol><li>Tap <b>Install the app</b> above, then <b>Install</b>.</li><li>No button? Tap the <b>⋮</b> menu at the top right, then <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>
  <h2>iPhone and iPad (Safari)</h2><ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow).</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
  <h2>Computer (Chrome or Edge)</h2><ol><li>Click <b>Install the app</b> above, or the install icon at the right of the address bar.</li></ol>
  <p><a class="btn btn-ghost" href="/used-cars/">Cars for sale</a> <a class="btn btn-ghost" href="/car-hire/">Car hire</a></p>`, 0.6);
simplePage('/access/', 'Buyer access', `Buyer Access: Seller Contacts for 7 Days, KSh 350 | ${site.name}`, `Get the WhatsApp and phone number of every car seller and car hire owner on ${site.name} for 7 days for KSh 350, paid by M-Pesa.`,
  `<p>Car photos, prices and details are free to browse. To <b>WhatsApp or call the seller</b> of any car for sale, or the owner of any car for hire, get buyer access: <b>KSh 350 for 7 days</b>, for every car on ${site.name}.</p>
  <div class="access-page" data-access-page><noscript>Please turn on JavaScript to get access.</noscript></div>
  <h2>How it works</h2><ol><li>Pay <b>KSh 350</b> by M-Pesa: Lipa na M-Pesa › Paybill <b>880100</b>, account <b>747328</b>.</li><li>Enter the phone number you paid with and the M-Pesa code from your payment message.</li><li>We confirm your payment, usually within minutes during business hours (${site.hours}). Your 7 days start then.</li><li>Open any car <a href="/used-cars/">for sale</a> or <a href="/car-hire/">for hire</a> and tap WhatsApp or Call.</li></ol>
  <h2>Log in on another phone or computer</h2><p>Enter the same phone number and M-Pesa code above. No password needed.</p>
  <h2>Questions?</h2><p><button class="link-btn" type="button" data-open-chat>Chat with us</button>.</p>`, 0.5);
simplePage('/contact/', 'Contact us', `Contact ${site.name}: Buy, Sell or Hire a Car`, `Chat with ${site.name} or email us about buying, selling or hiring a car in Kenya.`,
  `<p>Whether you want to buy, sell or hire a car, or need help with your listing, the fastest way to reach us is live chat. Tap Chat with us and our team replies here during business hours (${site.hours}).</p>
  <p><button class="btn btn-wa" type="button" data-open-chat>${I.chat} Chat with us</button></p>
  <table class="spec kv" style="background:#fff;border:1px solid var(--line);border-radius:12px"><tbody><tr><th>Chat</th><td><button class="link-btn" type="button" data-open-chat>Chat with us</button></td></tr><tr><th>Email</th><td><a href="mailto:${site.email}">${site.email}</a></td></tr><tr><th>Location</th><td>${site.address}</td></tr><tr><th>Hours</th><td>${site.hours}</td></tr></tbody></table>
  <p style="margin-top:20px">Ready to list? <a href="/sell-your-car/">Sell your car</a> or <a href="/hire-out-your-car/">list it for hire</a>.</p>`);
simplePage('/privacy/', 'Privacy policy', `Privacy Policy | ${site.name}`, `How ${site.name} uses the personal information you share when you list a car, sign in or contact us.`,
  `<p>When you list a car we collect your email address, name, phone number and the car details and photos you add. Your phone number is shown on your listing only while it is live, so buyers and customers can contact you. We use your email to send sign-in codes and updates about your listings.</p>
  <p>Payments are made through M-Pesa or Paystack. We do not sell or share your data with third parties except the services that run the website (hosting, email and payments).</p>
  <p>We handle personal data in line with the Kenya Data Protection Act, 2019. To access or delete your information, contact <a href="mailto:${site.email}">${site.email}</a>.</p>`, 0.2);
{
  const rows = cars.flatMap((c) => imgs(c.slug).map((g) => `<li><b>${esc(c.name)}</b>: <a href="${esc(g.source)}" target="_blank" rel="noopener nofollow">${esc(g.title)}</a> by ${esc(g.artist)}, ${esc(g.license)}</li>`)).join('');
  simplePage('/credits/', 'Image credits', `Image Credits | ${site.name}`, 'Credits and licences for vehicle photographs used on this website.',
    `<p>Vehicle photographs on this site are representative images sourced from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> under the free licences listed below. They were cropped, resized and watermarked ("Buy Car in Kenya") for this website; the watermark does not claim authorship of the original photographs. Photos in the price guide are representative; actual cars for sale and for hire are shown with their owners' own photos.</p><ul class="credits-list">${rows}</ul>`, 0.1);
}
{
  const sec = (h, links, id) => `<h2${id ? ` id="${id}"` : ''}>${h}</h2><ul class="sitemap-list">${links.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>`;
  const html = sec('Main pages', [['Home', '/'], ['Cars for sale', '/used-cars/'], ['Car hire', '/car-hire/'], ['Sell your car', '/sell-your-car/'], ['Hire out your car', '/hire-out-your-car/'], ['Car price guide', '/cars/'], ['About', '/about/'], ['Contact', '/contact/']])
    + sec('Cars for sale by budget', seoLinks.budgets) + sec('Cars for sale by type', seoLinks.types) + sec('Cars for sale by town', seoLinks.towns, 'towns') + sec('Buying & selling guides', seoLinks.guides)
    + sec('Cars for sale by model', cars.map((c) => [`${c.name} for sale in Kenya`, `/used-cars/${c.slug}/`]))
    + sec('Blog & price guides', [['All guides', '/blog/'], ...posts.map((p) => [p.crumb, `/blog/${p.slug}/`])])
    + sec('Car hire by town', seoLinks.hireTowns, 'hire-towns') + sec('Car hire services', kwLinks.hire) + sec('Cars for hire by model', kwLinks.hireModels(cars, true), 'hire-models')
    + sec('Selling your car', kwLinks.sell) + sec('Buying, finance & insurance guides', kwLinks.guides)
    + sec('Body types', Object.values(BODIES).map((b) => [b.plural, `/body-type/${b.slug}/`]))
    + sec('Fuel types', Object.entries(FUELS).map(([f, o]) => [`${f} cars`, `/fuel/${o.slug}/`]))
    + MAKES.map((m) => sec(`${m} models & versions`, cars.filter((c) => c.make === m).flatMap((c) => [[c.name, `/cars/${c.slug}/`], ...(c.variants.length > 1 ? c.variants.map((v) => [`${c.name} ${v.name}`, `/cars/${c.slug}/${v.id}/`]) : [])]))).join('');
  simplePage('/sitemap/', 'Sitemap', `Sitemap: All Cars & Pages | ${site.name}`, `Every page on ${site.name}: all ${cars.length} car models and their versions, makes, body types and import guides.`, html, 0.4);
}
add('/404.html', layout({ path: '/404.html', noindex: true, title: `Page not found | ${site.name}`, description: 'Page not found.', body: `<div class="wrap" style="padding:64px 16px;text-align:center"><h1>We couldn't find that page</h1><p class="muted">The car may have been sold or the listing ended. Browse cars for sale or car hire.</p><p><a class="btn btn-primary" href="/used-cars/">Cars for sale</a> <a class="btn btn-ghost" href="/car-hire/">Car hire</a></p></div>` }));

marketPages({ layout, add, site, esc, I, crumbs, faqHtml, faqLd, MAKES, BODIES, FUELS, YEAR, BUILD, cars, mainImg });
seoPages({ layout, add, site, esc, I, crumbs, faqHtml, faqLd, grid, cars, BODIES, M, slugify, BUILD });
keywordPages({ layout, add, site, esc, crumbs, faqHtml, faqLd, cars, M, BUILD });

// ---------------------------------------------------------------- write
await rm(OUT, { recursive: true, force: true });
for (const p of pages) {
  const file = p.path.endsWith('.html') ? join(OUT, p.path) : join(OUT, p.path, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, p.html);
}
await cp(join(SRC, 'assets'), join(OUT, 'assets'), { recursive: true, filter: (f) => !f.includes('cars-wm') });
const carImgDir = join(OUT, 'assets', 'img', 'cars');
// Publish the watermarked copies (scripts/watermark.py) in place of the originals
const wmDir = join(SRC, 'assets', 'img', 'cars-wm');
if (existsSync(wmDir)) await cp(wmDir, carImgDir, { recursive: true });
else console.warn('No watermarked photos found. Run: python scripts/watermark.py');
for (const f of await readdir(carImgDir)) if (f.endsWith('.webp')) await rename(join(carImgDir, f), join(carImgDir, pub(f)));
await cp(join(SRC, 'static'), OUT, { recursive: true });

const uniq = [...new Map(sitemap.map((s) => [s.path, s])).values()];
const xmlEsc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
await writeFile(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${uniq.map((s) => `<url><loc>${abs(s.path)}</loc><lastmod>${today}</lastmod><priority>${s.priority.toFixed(1)}</priority>${(s.images || []).map((i) => `<image:image><image:loc>${xmlEsc(i.loc)}</image:loc><image:title>${xmlEsc(i.title)}</image:title><image:caption>${xmlEsc(i.caption)}</image:caption></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
// Scraper and AI-training bots add server and database load without bringing buyers; search engines stay allowed
const blockedBots = ['GPTBot', 'ChatGPT-User', 'CCBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'Bytespider', 'Amazonbot', 'PerplexityBot', 'meta-externalagent', 'Applebot-Extended', 'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'BLEXBot', 'DataForSeoBot', 'serpstatbot', 'Barkrowler'];
await writeFile(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /send-order.php\nDisallow: /account/\nDisallow: /admin/\nDisallow: /_shell/\n\n${blockedBots.map((b) => `User-agent: ${b}\nDisallow: /\n`).join('\n')}\nSitemap: ${abs('/sitemap.xml')}\nSitemap: ${abs('/sitemap-listings.xml')}\n`);
await writeFile(join(OUT, 'site.webmanifest'), JSON.stringify({
  id: '/', name: site.name, short_name: 'BuyCar KE', description: 'Buy, sell or hire a car in Kenya: cars for sale, car hire and car prices.',
  start_url: '/?source=app', scope: '/', display: 'standalone', orientation: 'portrait', background_color: '#faf8f4', theme_color: '#0e2a3a',
  categories: ['shopping', 'auto', 'business'], lang: 'en-KE',
  // Generated by scripts/make_icons.py: full-bleed so launchers don't add a white backdrop
  icons: [
    { src: '/assets/img/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/assets/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/assets/img/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/assets/img/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Cars for sale', url: '/used-cars/', icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192' }] },
    { name: 'Car hire', url: '/car-hire/', icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192' }] },
    { name: 'Sell your car', url: '/sell-your-car/', icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192' }] },
    { name: 'My account', url: '/account/', icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192' }] },
  ],
}));
// Offline page for the web app (shown by sw.js when there is no connection)
await writeFile(join(OUT, 'offline.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0e2a3a"><title>You are offline | ${site.name}</title>
<style>body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#faf8f4;color:#101820;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px}img{width:72px;height:72px}h1{font-size:1.4rem;margin:16px 0 8px}p{color:#5b6670;margin:0 0 20px}button{font:inherit;font-weight:700;background:#c8410b;color:#fff;border:0;border-radius:12px;padding:12px 22px;cursor:pointer}</style></head>
<body><main><img src="/assets/img/logo.png" alt=""><h1>You are offline</h1><p>Check your internet connection, then try again.</p><button onclick="location.reload()">Try again</button></main></body></html>`);
await writeFile(join(OUT, 'favicon.svg'), I.logo.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
const php = (await readFile(join(SRC, 'send-order.php'), 'utf8')).replace('{{TO}}', site.email).replace('{{FROM}}', site.mailFrom).replace(/{{NAME}}/g, site.name).replace('{{WA}}', site.whatsapp).replace('{{PHONE}}', site.phone);
await writeFile(join(OUT, 'send-order.php'), php);
console.log(`Built ${pages.length} pages, ${uniq.length} URLs in sitemap → dist/`);
