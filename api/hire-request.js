// Car hire request from the "Request a car on WhatsApp" form.
// The browser opens WhatsApp to the editors' number itself; this emails a copy to the admin (ADMIN_EMAILS).
// No database: requests from visitors never wake it.
//   POST { car, place, destination, from, days, budget, driver, name, phone, page }
import { route, body, json, fail, sendMail, SITE } from './_lib.js';

const FIELDS = [['name', 'Name'], ['phone', 'Phone'], ['car', 'Car'], ['place', 'Pick-up'], ['destination', 'Going to'], ['from', 'From'], ['days', 'Days'], ['budget', 'Budget'], ['driver', 'Hire type'], ['page', 'Page']];
const clean = (v, n = 160) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);

export const POST = route(async (req) => {
  const b = await body(req);
  if (b.website) return json({ ok: true }); // honeypot: bots fill every field
  const d = Object.fromEntries(FIELDS.map(([k]) => [k, clean(b[k], k === 'page' ? 300 : 160)]));
  if (!d.phone && !d.name) return fail(400, 'Add your name or phone number');
  if (d.page && !d.page.startsWith(SITE.url) && !d.page.startsWith('https://www.' + SITE.domain)) d.page = '';
  const to = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!to.length) return json({ ok: true, mailed: false });
  const text = `New car hire request (sent to the editors on WhatsApp):\n\n${FIELDS.filter(([k]) => d[k]).map(([k, l]) => `${l}: ${d[k]}`).join('\n')}\n\n${SITE.name}`;
  await sendMail({ to: to.join(','), subject: `Car hire request: ${d.car || 'a car'}${d.place ? ` in ${d.place}` : ''}${d.name ? ` (${d.name})` : ''}`, text });
  return json({ ok: true, mailed: true });
}, { db: false });
