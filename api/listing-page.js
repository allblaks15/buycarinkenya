// Server-rendered page for one car for sale (/used-cars/<slug>/) or for hire (/car-hire/<slug>/), rewritten here by vercel.json.
// The page chrome comes from /_shell/listing.html, which the static build generates with %%TOKENS%%.
import { sql, db, esc, kes, listingTitle, listingUrl, listingPath, statusOf, SITE } from './_lib.js';

let shell;
const getShell = async (origin) => (shell ||= fetch(`${origin}/_shell/listing.html`).then((r) => { if (!r.ok) throw new Error('shell ' + r.status); return r.text(); }).catch((e) => { shell = null; throw e; }));
const html = (s, status = 200, cache = 'public, s-maxage=3600, stale-while-revalidate=86400') => new Response(s, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': cache } });

const waIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 12.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1a8 8 0 0 1-4.1-3.6c-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-.6-.4z"/></svg>';
const phoneIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';

export async function GET(req) {
  const url = new URL(req.url);
  const slug = (url.searchParams.get('slug') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const want = url.searchParams.get('kind') === 'hire' ? 'hire' : 'sale';
  let l;
  try {
    await db();
    [l] = slug ? await sql`SELECT * FROM listings WHERE slug = ${slug} AND kind = ${want} AND status IN ('active', 'sold')` : [];
  } catch (e) { console.error(e); return html('<h1>Temporarily unavailable</h1><p>Please try again in a minute.</p>', 503, 'no-store'); }
  if (!l) {
    const nf = await fetch(`${url.origin}/404.html`).then((r) => r.text()).catch(() => '<h1>Not found</h1>');
    return html(nf, 404, 'public, s-maxage=300');
  }
  await sql`UPDATE listings SET views = views + 1 WHERE id = ${l.id}`.catch(() => {});

  const hire = l.kind === 'hire';
  const title = listingTitle(l);
  const place = [l.estate, l.location, l.county && l.county + " County"].filter(Boolean).join(", ");
  const st = statusOf(l);
  const sold = st === 'sold';
  const ended = sold || st === 'expired'; // no longer contactable
  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const extras = l.extras || [];
  const pageUrl = listingUrl(l);
  const photos = l.photos || [];
  // WhatsApp opens with the car, its link and its photo so the owner knows exactly which car is meant
  const msg = hire
    ? `Hi, I saw your car ${title} on ${SITE.domain}\n${pageUrl}\n${photos[0] ? `Car image: ${photos[0].url}\n` : ''}I would like to hire it.`
    : `Hi, I saw your vehicle ${title} on ${SITE.domain}\n${pageUrl}\nIs it still available?`;
  const days = l.available_days || [];
  const price = hire ? `${kes(l.price)} / day` : kes(l.price);
  const facts = hire
    ? [['Price per day', kes(l.price)], ['Available', days.length === 7 ? 'Every day' : days.join(', ')], ['Hire type', l.driver], ['Minimum hire', l.min_days ? `${l.min_days} day${l.min_days > 1 ? 's' : ''}` : null],
      ['Year', l.year], ['Fuel', l.fuel], ['Transmission', l.transmission], ['Body type', l.body], ['Colour', l.colour], ['Listed by', l.seller_type], ['Location', place]].filter(([, v]) => v)
    : [['Year', l.year], ['Mileage', l.mileage != null ? `${Number(l.mileage).toLocaleString('en-KE')} km` : null], ['Fuel', l.fuel], ['Transmission', l.transmission],
      ['Engine', l.engine_cc ? `${Number(l.engine_cc).toLocaleString('en-KE')} cc` : null], ['Body type', l.body], ['Colour', l.colour], ['Condition', l.condition], ['Accident history', l.accident], ['Seller', l.seller_type || 'Private seller'], ['Location', place]].filter(([, v]) => v);
  const what = hire ? 'for hire' : 'for sale';
  const alt = (i) => `${title} ${what} in ${l.location}, Kenya${i ? ` – photo ${i + 1}` : ''}`;
  const list = hire ? ['/car-hire/', 'Car hire'] : ['/used-cars/', 'Cars for sale'];
  const owner = hire ? `${esc(l.seller_type || 'Car hire owner')}${l.seller_name ? `: ${esc(l.seller_name)}` : ''}` : l.seller_type === 'Dealer' ? `Dealer: ${esc(l.seller_name || 'car dealer')}` : `Private seller${l.seller_name ? `: ${esc(l.seller_name)}` : ''}`;

  const body = `<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="${list[0]}">${list[1]}</a><span aria-hidden="true">›</span><span aria-current="page">${esc(title)}</span></nav>
<div class="detail">
  <div class="d-gallery">
    <figure class="gallery" style="margin:0">
      <div class="main" style="position:relative">${ended ? `<span class="badge sold-badge">${sold ? 'Sold' : 'No longer listed'}</span>` : hire ? '<span class="badge">For hire</span>' : ''}<img src="${esc(photos[0]?.url || '/assets/img/placeholder-car.svg')}" alt="${esc(alt(0))}" title="${esc(title)}" width="1200" height="800" fetchpriority="high" data-gallery-main></div>
      ${photos.length > 1 ? `<div class="thumbs" role="list">${photos.map((p, i) => `<button type="button" role="listitem" aria-label="Show photo ${i + 1}" aria-current="${i === 0}" data-src="${esc(p.url)}" data-alt="${esc(alt(i))}"><img src="${esc(p.thumb)}" alt="${esc(alt(i))}" width="120" height="80" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}
    </figure>
    ${extras.length ? `<section style="margin-top:24px"><h2 style="font-size:1.3rem">Features & extras</h2><ul class="feature-list extras-list">${extras.map((x) => `<li>${check}<span>${esc(x)}</span></li>`).join('')}</ul></section>` : ''}
    ${l.description ? `<section class="prose" style="margin-top:24px"><h2 style="font-size:1.3rem">About this car</h2>${esc(l.description).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')}</section>` : ''}
  </div>
  <aside class="side">
    <div class="detail-head">
      <span class="make">${esc(l.make)}${l.body ? ` · ${esc(l.body)}` : ''}${hire ? ' · For hire' : l.condition ? ` · ${esc(l.condition)}` : ''}</span>
      <h1>${esc(title)}${hire ? '<span class="h1-sub">Car for hire</span>' : ''}</h1>
      <p class="listing-price num">${price}</p>
      ${hire && days.length ? `<div class="day-chips" aria-label="Available days">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span class="${days.includes(d) ? 'on' : ''}">${d}</span>`).join('')}</div>` : ''}
      <p class="muted" style="margin:0">📍 ${esc(place)} · ${owner}</p>
    </div>
    <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="order-box">
      ${ended ? `<h2 style="font-size:1.15rem;margin:0">${sold ? 'This car has been sold' : 'This listing has ended'}</h2><p class="muted" style="margin:0">${sold ? 'The seller marked it as sold.' : 'This listing period has ended.'} Browse other cars or list yours with us.</p>
      <a class="btn btn-primary btn-block" href="${list[0]}">See ${hire ? 'cars for hire' : 'cars for sale'}</a>`
    : `<h2 style="font-size:1.15rem;margin:0">${hire ? 'Hire this car' : 'Contact the seller'}</h2>
      <p class="muted small" style="margin:0">${hire ? 'Agree dates, price and pick-up directly with the owner. No middleman.' : `${l.seller_type === 'Dealer' ? 'Deal directly with the dealer.' : 'Deal directly with the owner.'} No middleman, no commission.`}</p>
      <!-- Seller contacts need a buyer access pass: market.js asks /api/access for the number (the page itself never carries it) -->
      <div class="contact-box" data-contact="${l.id}" data-wa-text="${esc(msg)}">
        <button class="btn btn-wa btn-block" type="button" data-contact-wa>${waIcon} ${hire ? 'WhatsApp to hire' : 'WhatsApp seller'}</button>
        <button class="btn btn-ghost btn-block" type="button" data-contact-call>${phoneIcon} <span data-contact-num>Call ${hire ? 'the owner' : 'the seller'}</span></button>
        <p class="small muted" style="margin:0" data-contact-lock>🔒 Seller contacts need buyer access: <b>KSh 350 for 7 days</b>, for every car for sale and for hire. <a href="/access/">Get access or log in</a></p>
      </div>
      <div class="note small"><b>Stay safe:</b> ${hire ? 'meet at a safe place, inspect the car and its insurance, and get a written hire agreement before paying a deposit.' : 'view the car in person, check the logbook matches the seller\'s ID and run an NTSA search before paying any money.'}</div>`}
    </div>
    <div class="sell-promo">${hire ? '<b>Own a car?</b> Make money from it. <a href="/hire-out-your-car/">List it for hire from KSh 450 →</a>' : '<b>Selling a car?</b> List yours from KSh 450. <a href="/sell-your-car/">Sell with us →</a>'}</div>
  </aside>
</div>
</div>`;

  const offer = hire
    ? { '@type': 'Offer', priceSpecification: { '@type': 'UnitPriceSpecification', price: Number(l.price), priceCurrency: 'KES', unitCode: 'DAY', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'DAY' } }, businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut', availability: ended ? 'https://schema.org/Discontinued' : 'https://schema.org/InStock', url: pageUrl, areaServed: { '@type': 'Place', name: `${place}, Kenya` } }
    : { '@type': 'Offer', price: Number(l.price), priceCurrency: 'KES', availability: sold ? 'https://schema.org/SoldOut' : ended ? 'https://schema.org/Discontinued' : 'https://schema.org/InStock', url: pageUrl, itemCondition: l.condition === 'Brand new' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition', areaServed: { '@type': 'Place', name: `${place}, Kenya` } };
  const ld = {
    '@context': 'https://schema.org', '@type': 'Car', name: title, brand: { '@type': 'Brand', name: l.make }, model: l.model, vehicleModelDate: String(l.year), url: pageUrl,
    image: photos.map((p) => p.url), description: (l.description || `${title} ${what} in ${l.location}, Kenya`).slice(0, 500),
    ...(!hire && l.mileage != null && { mileageFromOdometer: { '@type': 'QuantitativeValue', value: l.mileage, unitCode: 'KMT' } }),
    ...(l.fuel && { fuelType: l.fuel }), ...(l.transmission && { vehicleTransmission: l.transmission }), ...(l.colour && { color: l.colour }), ...(!hire && l.accident && { knownVehicleDamages: l.accident }), ...(l.body && { bodyType: l.body }),
    offers: offer,
  };
  const crumbsLd = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [list[1], list[0]], [title, listingPath(l)]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + p })) };
  const ldTags = [ld, crumbsLd].map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('');

  const t = hire
    ? `${ended ? 'ENDED: ' : ''}${title} for Hire in ${l.location} – ${kes(l.price)}/day | ${SITE.name}`
    : `${sold ? 'SOLD: ' : ended ? 'ENDED: ' : ''}${title} for sale in ${l.location} – ${kes(l.price)} | ${SITE.name}`;
  const d = hire
    ? `${title} for hire in ${l.location}, Kenya at ${kes(l.price)} per day. ${l.driver || ''}. Available ${days.length === 7 ? 'every day' : days.join(', ')}. WhatsApp the owner to book.`
    : `${title} for sale in ${l.location}, Kenya at ${kes(l.price)}.${l.mileage != null ? ` ${Number(l.mileage).toLocaleString('en-KE')} km.` : ''}${l.fuel ? ` ${l.fuel}` : ''}${l.transmission ? `, ${l.transmission.toLowerCase()}` : ''}. Contact the seller directly on WhatsApp or phone.`;
  let page;
  try { page = await getShell(url.origin); } catch (e) { console.error(e); return html('<h1>Temporarily unavailable</h1>', 503, 'no-store'); }
  page = page.replaceAll('/used-cars/%%SLUG%%/', listingPath(l)).replaceAll('%%TITLE%%', esc(t)).replaceAll('%%DESC%%', esc(d.slice(0, 300))).replaceAll('%%SLUG%%', l.slug)
    .replaceAll(`${SITE.url}/%%IMG%%`, esc(photos[0]?.url || `${SITE.url}/assets/img/logo.png`))
    .replace('%%BODY%%', () => body + ldTags);
  if (ended) page = page.replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">');
  return html(page);
}
