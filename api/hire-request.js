// Car hire requests (leads). Each request carries a one-off fee paid by M-Pesa Paybill.
//   POST (JSON) { car, place, destination, from, days, budget, driver, name, phone, mpesa }
//        -> emails the admin (ADMIN_EMAILS) the request, the M-Pesa code and a "Confirm payment" link
//   GET  ?t=<token>            -> confirmation page for the admin (shows the request and a Confirm button)
//   POST (form) t=<token>      -> admin confirmed: the request is emailed to every editor, and the page gives
//                                 a one-tap WhatsApp to the editors' number with the full message
// The request travels inside a signed token, so nothing is stored and the database stays idle for visitors.
// The confirm step is a button (POST), so email link scanners that open links cannot confirm a payment.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { route, body, json, fail, sendMail, sql, SITE, PAYMENT } from './_lib.js';

export const LEAD_FEE = 350;
const EDITOR_WA = '254768196962';
const MSG = 'Hi Buy Car in Kenya, can I get a car hire for ';
const TTL = 30 * 864e5; // confirm links work for 30 days

const FIELDS = [['name', 'Name'], ['phone', 'Phone'], ['car', 'Car'], ['place', 'Pick-up'], ['destination', 'Going to'], ['from', 'From'], ['days', 'Days'], ['budget', 'Budget'], ['driver', 'Hire type'], ['mpesa', 'M-Pesa code'], ['page', 'Page']];
const clean = (v, n = 160) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const admins = () => (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);

// ---------------------------------------------------------------- signed token holding the request
const sig = (v) => createHmac('sha256', `${process.env.SESSION_SECRET || ''}:hire-lead`).update(v).digest('base64url');
const pack = (d) => { const v = Buffer.from(JSON.stringify({ ...d, ts: Date.now() })).toString('base64url'); return `${v}.${sig(v)}`; };
function unpack(t) {
  const [v, s] = String(t || '').split('.');
  if (!v || !s || !process.env.SESSION_SECRET) return null;
  const a = Buffer.from(sig(v)); const b = Buffer.from(s);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try { const d = JSON.parse(Buffer.from(v, 'base64url').toString()); return Date.now() - d.ts < TTL ? d : null; } catch { return null; }
}

// ---------------------------------------------------------------- message text
const lines = (d) => FIELDS.filter(([k]) => d[k]).map(([k, l]) => `${l}: ${d[k]}`).join('\n');
const waPhone = (p) => { const n = String(p).replace(/\D/g, ''); return n.startsWith('0') ? `254${n.slice(1)}` : n.startsWith('7') || n.startsWith('1') ? `254${n}` : n; };
const leadMsg = (d) => [`${MSG}${d.car === 'Any car' || !d.car ? 'a car' : d.car}${d.days ? ` for ${d.days}` : ''}?`, '',
  `📍 Pick-up: ${d.place}`, d.destination ? `🗺️ Going to: ${d.destination}` : null, d.from ? `📅 From: ${d.from}` : null, d.days ? `⏱️ Days: ${d.days}` : null,
  d.budget && d.budget !== 'Not sure' ? `💰 Budget: ${d.budget}` : null, d.driver && !/ or /.test(d.driver) ? `🚗 Hire type: ${d.driver}` : null, '',
  `👤 Customer: ${d.name}`, `📞 Phone: ${d.phone}`, `💬 WhatsApp the customer: https://wa.me/${waPhone(d.phone)}`, `✅ Request fee KSh ${LEAD_FEE} paid (M-Pesa ${d.mpesa})`]
  .filter((x) => x !== null).join('\n');

const page = (title, inner, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | ${SITE.name}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#f6f4ef;color:#13202a;margin:0;padding:24px}main{max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4dfd4;border-radius:14px;padding:22px}h1{font-size:1.35rem;margin:0 0 12px}table{width:100%;border-collapse:collapse;margin:12px 0}td{padding:6px 8px;border-top:1px solid #eee;vertical-align:top}td:first-child{color:#667;width:38%}.btn{display:block;text-align:center;padding:13px 16px;border-radius:999px;border:0;font:600 1rem system-ui;cursor:pointer;text-decoration:none;margin:10px 0;width:100%;box-sizing:border-box}.ok{background:#c2410c;color:#fff}.wa{background:#1fa855;color:#fff}.muted{color:#667;font-size:.9rem}</style></head>
<body><main><h1>${esc(title)}</h1>${inner}</main></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const table = (d) => `<table>${FIELDS.filter(([k]) => d[k] && k !== 'page').map(([k, l]) => `<tr><td>${l}</td><td>${esc(d[k])}</td></tr>`).join('')}</table>`;

// ---------------------------------------------------------------- customer sends a request
async function create(req) {
  const b = await body(req);
  if (b.website) return json({ ok: true }); // honeypot: bots fill every field
  const d = Object.fromEntries(FIELDS.map(([k]) => [k, clean(b[k], k === 'page' ? 300 : 160)]));
  d.mpesa = d.mpesa.toUpperCase().replace(/\s/g, '');
  if (!d.name) return fail(400, 'Add your name');
  if (!/^\+?\d[\d\s-]{8,}$/.test(d.phone)) return fail(400, 'Add a valid phone number');
  if (!d.place) return fail(400, 'Add the pick-up location');
  if (!/^[A-Z0-9]{10}$/.test(d.mpesa)) return fail(400, `Pay KSh ${LEAD_FEE} to Paybill ${PAYMENT.paybill}, account ${PAYMENT.account}, then enter the 10-character M-Pesa code`);
  if (d.page && !/^https:\/\/(www\.)?buycarinkenya\.co\.ke\//.test(d.page)) d.page = '';
  const to = admins();
  if (!to.length) return fail(503, 'Requests are not available right now. Please try again later.');
  const link = `${SITE.url}/api/hire-request?t=${pack(d)}`;
  await sendMail({ to: to.join(','), subject: `Confirm KSh ${LEAD_FEE} payment: car hire request from ${d.name} (M-Pesa ${d.mpesa})`,
    text: `New car hire request. Check M-Pesa for KSh ${LEAD_FEE} with code ${d.mpesa}, then confirm to send it to the editors:\n\n${link}\n\n${lines(d)}\n\n${SITE.name}`,
    html: `<p>New car hire request. Check M-Pesa for <b>KSh ${LEAD_FEE}</b> with code <b>${esc(d.mpesa)}</b>, then confirm to send it to the editors.</p>
<p><a href="${link}" style="display:inline-block;background:#c2410c;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Confirm payment &amp; send to editors</a></p>${table(d)}<p style="color:#667">${SITE.name}</p>` });
  return json({ ok: true });
}

// ---------------------------------------------------------------- admin opens the confirm link
export const GET = route(async (req) => {
  const t = new URL(req.url).searchParams.get('t');
  const d = unpack(t);
  if (!d) return page('Link not valid', '<p>This confirm link is not valid or has expired (links last 30 days).</p>', 400);
  return page('Confirm car hire request', `<p>Check that M-Pesa received <b>KSh ${LEAD_FEE}</b> with code <b>${esc(d.mpesa)}</b>.</p>${table(d)}
<form method="post"><input type="hidden" name="t" value="${esc(t)}"><button class="btn ok" type="submit">Payment received: send to editors</button></form>
<p class="muted">Not paid? Just close this page. The request will not be sent.</p>`);
}, { db: false });

// ---------------------------------------------------------------- admin confirms: send to the editors
async function confirm(req) {
  const t = (await req.formData()).get('t');
  const d = unpack(t);
  if (!d) return page('Link not valid', '<p>This confirm link is not valid or has expired.</p>', 400);
  const msg = leadMsg(d);
  let editors = [];
  try { editors = (await sql`SELECT email FROM editors`).map((r) => r.email); } catch (e) { console.error('editors', e.message); }
  const sent = (await Promise.all(editors.map((to) => sendMail({ to, subject: `Paid car hire request: ${d.car || 'a car'} in ${d.place} (${d.name})`, text: `${msg}\n\n${SITE.name}` }).then(() => 1, (e) => { console.error('editor mail', e.message); return 0; })))).reduce((a, b) => a + b, 0);
  const wa = `https://wa.me/${EDITOR_WA}?text=${encodeURIComponent(msg)}`;
  return page('Payment confirmed', `<p>${sent ? `The request was emailed to ${sent} editor${sent === 1 ? '' : 's'}.` : 'No editors are set up to receive email, so send it on WhatsApp below.'}</p>
<a class="btn wa" href="${wa}">Send to the editor on WhatsApp (+254 768 196 962)</a>
<a class="btn ok" href="https://wa.me/${waPhone(d.phone)}?text=${encodeURIComponent(`Hi ${d.name}, thank you. We have received your KSh ${LEAD_FEE} payment (M-Pesa ${d.mpesa}). Our car hire team will contact you shortly with available cars.`)}">Tell the customer it is confirmed</a>
${table(d)}<p class="muted">Confirm each request once: opening this link again sends it again.</p>`);
}

export const POST = route(async (req) => ((req.headers.get('content-type') || '').includes('application/json') ? create(req) : confirm(req)), { db: false });
