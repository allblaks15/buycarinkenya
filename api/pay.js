// Online payment with Paystack (M-Pesa or card). A successful payment puts the listing live straight away.
//   POST { id, package }       -> { url }  Paystack checkout for the signed-in owner
//   GET  ?listing=ID&sig=...   -> 302 to Paystack checkout (the "Pay now" link in invoice emails; no sign-in needed)
//   GET  ?reference=...        -> { paid }  called when Paystack sends the seller back to /account/
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { route, body, json, fail, sql, db, requireUser, paystack, settlePayment, statusOf, payLinkSig, PACKAGES, SITE, listingTitle } from './_lib.js';

const unpaid = (l) => ['awaiting_payment', 'rejected', 'expired'].includes(statusOf(l));

// Create a Paystack checkout for a listing and remember the reference
async function checkout(l, wanted) {
  const kind = l.kind || 'sale';
  const pkg = PACKAGES[wanted]?.kind === kind ? wanted : (l.package || (kind === 'hire' ? 'h1m' : 'unlimited'));
  const p = PACKAGES[pkg];
  const reference = `bcik_${l.id}_${randomBytes(6).toString('hex')}`;
  await sql`INSERT INTO payments (reference, listing_id, user_email, package, amount) VALUES (${reference}, ${l.id}, ${l.user_email}, ${pkg}, ${p.price})`;
  const tx = await paystack('/transaction/initialize', { method: 'POST', body: JSON.stringify({
    email: l.user_email, amount: p.price * 100, currency: 'KES', reference, callback_url: `${SITE.url}/account/`,
    metadata: { listing_id: l.id, package: pkg, custom_fields: [{ display_name: 'Car', variable_name: 'car', value: listingTitle(l) }, { display_name: 'Package', variable_name: 'package', value: p.name }] },
  }) });
  return { url: tx.authorization_url, reference };
}

export const POST = route(async (req) => {
  const u = requireUser(req);
  const b = await body(req);
  const [l] = await sql`SELECT * FROM listings WHERE id = ${Number(b.id) || 0}`;
  if (!l || l.user_email !== u.email) return fail(404, 'Listing not found.');
  if (!unpaid(l)) return fail(400, 'This listing does not need a payment.');
  return json(await checkout(l, b.package));
});

export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  const go = (to) => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });

  // Invoice email link
  if (q.get('listing')) {
    const id = Number(q.get('listing')) || 0;
    const sig = String(q.get('sig') || ''); const good = payLinkSig(id);
    if (sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return go(`${SITE.url}/account/`);
    await db();
    const [l] = await sql`SELECT * FROM listings WHERE id = ${id}`;
    if (!l || !unpaid(l)) return go(`${SITE.url}/account/`); // already paid, deleted or under review
    return go((await checkout(l, l.package)).url);
  }

  requireUser(req);
  await db();
  const reference = (q.get('reference') || '').replace(/[^\w-]/g, '');
  const [pay] = reference ? await sql`SELECT * FROM payments WHERE reference = ${reference}` : [];
  if (!pay) return fail(404, 'Payment not found.');
  if (pay.status !== 'success') {
    const tx = await paystack(`/transaction/verify/${encodeURIComponent(reference)}`);
    await settlePayment(tx);
  }
  const [after] = await sql`SELECT status FROM payments WHERE reference = ${reference}`;
  return json({ paid: after.status === 'success', package: PACKAGES[pay.package].name, amount: pay.amount });
}, { db: false });
