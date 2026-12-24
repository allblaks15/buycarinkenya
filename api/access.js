// Buyer access pass: KSh 350 gives 7 days of seller contacts (WhatsApp and phone) for every car for sale and for hire.
// The client pays M-Pesa Paybill and enters their phone and M-Pesa code; the admin confirms the payment from an email;
// the same phone + M-Pesa code then log the client in on any device. Listing pages and the listings API never carry
// seller phone numbers: they come from here, only with a valid pass (or a staff sign-in).
//
//   POST { action: 'unlock', phone, mpesa }  -> { status: 'active', expires_at } (sets the pass cookie) | { status: 'pending' } | { status: 'expired' }
//   POST { action: 'logout' }
//   GET  ?contact=<listing id>               -> { phone, display } with a pass, else 402 { error, need: 'pass' }
//   GET  ?confirm=<token>                    -> admin confirmation page;  POST (form) t=<token> -> activates the pass
import { createHmac, timingSafeEqual } from 'node:crypto';
import { route, db, body, json, fail, sql, sendMail, normPhone, currentUser, roleOf, SITE, PAYMENT } from './_lib.js';

export const PASS_FEE = 350;
const PASS_DAYS = 7;
const COOKIE = 'bcik_pass'; const FLAG = 'bcik_pass_on'; // FLAG is readable by the page so it knows to show contacts
const SECRET = () => process.env.SESSION_SECRET || '';
const sig = (v, k) => createHmac('sha256', `${SECRET()}:${k}`).update(v).digest('base64url');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const admins = () => (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);
const show = (p) => `+${p.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4')}`;
const until = (d) => new Date(d).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// ---------------------------------------------------------------- pass cookie (signed, no database needed to check it)
function passCookies(phone, expires) {
  const v = `${phone}.${new Date(expires).getTime()}`;
  const age = Math.max(0, Math.floor((new Date(expires) - Date.now()) / 1000));
  return [`${COOKIE}=${v}.${sig(v, 'pass')}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`, `${FLAG}=${new Date(expires).getTime()}; Path=/; Secure; SameSite=Lax; Max-Age=${age}`];
}
const clearPass = [`${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`, `${FLAG}=; Path=/; Secure; SameSite=Lax; Max-Age=0`];
function currentPass(req) {
  if (!SECRET()) return null;
  const raw = (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  const [phone, exp, s] = String(raw || '').split('.');
  if (!phone || !exp || !s || !same(s, sig(`${phone}.${exp}`, 'pass')) || Number(exp) < Date.now()) return null;
  return { phone, expires: Number(exp) };
}
const withCookies = (res, cookies) => { const h = new Headers(res.headers); for (const c of cookies) h.append('set-cookie', c); return new Response(res.body, { status: res.status, headers: h }); };

// ---------------------------------------------------------------- admin confirm link
const token = (id) => `${id}.${sig(String(id), 'confirm')}`;
const fromToken = (t) => { const [id, s] = String(t || '').split('.'); return id && s && /^\d+$/.test(id) && SECRET() && same(s, sig(id, 'confirm')) ? Number(id) : null; };
const page = (title, inner, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | ${SITE.name}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#f6f4ef;color:#13202a;margin:0;padding:24px}main{max-width:520px;margin:0 auto;background:#fff;border:1px solid #e4dfd4;border-radius:14px;padding:22px}h1{font-size:1.3rem;margin:0 0 12px}td{padding:6px 8px;border-top:1px solid #eee}td:first-child{color:#667}.btn{display:block;text-align:center;padding:13px 16px;border-radius:999px;border:0;font:600 1rem system-ui;cursor:pointer;text-decoration:none;margin:10px 0;width:100%;box-sizing:border-box}.ok{background:#c2410c;color:#fff}.wa{background:#1fa855;color:#fff}.muted{color:#667;font-size:.9rem}</style></head>
<body><main><h1>${esc(title)}</h1>${inner}</main></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const passTable = (p) => `<table><tr><td>Phone</td><td>${esc(show(p.phone))}</td></tr><tr><td>M-Pesa code</td><td><b>${esc(p.mpesa_code)}</b></td></tr><tr><td>Amount</td><td>KSh ${PASS_FEE}</td></tr><tr><td>Sent</td><td>${esc(until(p.created_at))}</td></tr><tr><td>Status</td><td>${esc(p.status)}${p.expires_at ? ` until ${esc(until(p.expires_at))}` : ''}</td></tr></table>`;

export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;

  if (q.has('confirm')) {
    const id = fromToken(q.get('confirm'));
    if (id) await db();
    const [p] = id ? await sql`SELECT * FROM passes WHERE id = ${id}` : [];
    if (!p) return page('Link not valid', '<p>This confirm link is not valid.</p>', 400);
    if (p.status === 'active') return page('Already confirmed', `${passTable(p)}<p class="muted">This pass is already active.</p>`);
    return page('Confirm buyer access payment', `<p>Check that M-Pesa received <b>KSh ${PASS_FEE}</b> with code <b>${esc(p.mpesa_code)}</b>.</p>${passTable(p)}
<form method="post"><input type="hidden" name="t" value="${esc(q.get('confirm'))}"><button class="btn ok" type="submit">Payment received: give ${PASS_DAYS} days access</button></form><p class="muted">Not paid? Just close this page.</p>`);
  }

  if (q.has('contact')) {
    const id = Number(q.get('contact'));
    if (!Number.isInteger(id) || id <= 0) return fail(400, 'Unknown car');
    const pass = currentPass(req);
    const user = pass ? null : currentUser(req);
    if (!pass && !(user && await roleOf(user.email))) return json({ error: `Get ${PASS_DAYS} days access for KSh ${PASS_FEE} to see sellers' WhatsApp and phone numbers.`, need: 'pass' }, 402);
    await db();
    const [l] = await sql`SELECT phone FROM listings WHERE id = ${id} AND status = 'active' AND (expires_at IS NULL OR expires_at > now())`;
    if (!l) return fail(404, 'This car is no longer listed.');
    return json({ phone: l.phone, display: show(l.phone), expires: pass?.expires || null });
  }
  return fail(400, 'Unknown request');
}, { db: false });

export const POST = route(async (req) => {
  // Admin confirmation (form post from the confirm page)
  if (!(req.headers.get('content-type') || '').includes('application/json')) {
    const id = fromToken((await req.formData()).get('t'));
    if (!id) return page('Link not valid', '<p>This confirm link is not valid.</p>', 400);
    await db();
    const [p] = await sql`UPDATE passes SET status = 'active', confirmed_at = now(), expires_at = now() + make_interval(days => ${PASS_DAYS})
      WHERE id = ${id} AND status <> 'active' RETURNING *`;
    const [cur] = p ? [p] : await sql`SELECT * FROM passes WHERE id = ${id}`;
    if (!cur) return page('Not found', '<p>This payment was not found.</p>', 404);
    const msg = `Hi, your ${SITE.name} access is active until ${until(cur.expires_at)}. Open any car for sale or for hire and tap WhatsApp or Call to reach the seller. Log in with this phone number and your M-Pesa code ${cur.mpesa_code}: ${SITE.url}/access/`;
    return page(p ? 'Access confirmed' : 'Already confirmed', `${passTable(cur)}<a class="btn wa" href="https://wa.me/${cur.phone}?text=${encodeURIComponent(msg)}">Tell the client on WhatsApp</a><p class="muted">The client can now open seller contacts. If they keep the page open it unlocks by itself, or they log in again with their phone and M-Pesa code.</p>`);
  }

  const b = await body(req);
  if (b.action === 'logout') return withCookies(json({ ok: true }), clearPass);
  if (b.action !== 'unlock') return fail(400, 'Unknown action');
  const phone = normPhone(b.phone);
  const code = String(b.mpesa || '').toUpperCase().replace(/\s/g, '');
  if (!phone) return fail(400, 'Enter the phone number you paid with, e.g. 0712 345 678');
  if (!/^[A-Z0-9]{10}$/.test(code)) return fail(400, `Pay KSh ${PASS_FEE} to Paybill ${PAYMENT.paybill}, account ${PAYMENT.account}, then enter the 10-character M-Pesa code`);

  await db();
  let [p] = await sql`SELECT * FROM passes WHERE mpesa_code = ${code}`;
  if (p && p.phone !== phone) return fail(409, 'This M-Pesa code was used with a different phone number. Enter the phone number you paid with.');
  if (!p) {
    [p] = await sql`INSERT INTO passes (phone, mpesa_code) VALUES (${phone}, ${code}) ON CONFLICT (mpesa_code) DO NOTHING RETURNING *`;
    if (!p) return fail(409, 'This M-Pesa code was already used. Check the code and try again.');
    const to = admins();
    const link = `${SITE.url}/api/access?confirm=${token(p.id)}`;
    if (to.length) await sendMail({ to: to.join(','), subject: `Confirm KSh ${PASS_FEE} buyer access: ${show(phone)} (M-Pesa ${code})`,
      text: `A client paid for ${PASS_DAYS} days of buyer access. Check M-Pesa for KSh ${PASS_FEE} with code ${code} from ${show(phone)}, then confirm:\n\n${link}\n\n${SITE.name}`,
      html: `<p>A client paid for <b>${PASS_DAYS} days of buyer access</b>. Check M-Pesa for <b>KSh ${PASS_FEE}</b> with code <b>${esc(code)}</b> from <b>${esc(show(phone))}</b>.</p><p><a href="${link}" style="display:inline-block;background:#c2410c;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Confirm payment &amp; give access</a></p><p style="color:#667">${SITE.name}</p>` })
      .catch((e) => console.error('pass mail', e.message));
    return json({ status: 'pending' });
  }
  if (p.status === 'active' && new Date(p.expires_at) > new Date()) return withCookies(json({ status: 'active', expires_at: p.expires_at }), passCookies(phone, p.expires_at));
  if (p.status === 'active') return withCookies(json({ status: 'expired', expires_at: p.expires_at }), clearPass);
  return json({ status: 'pending' });
}, { db: false });
