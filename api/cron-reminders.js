// Daily invoice reminders for listings saved but not paid (Vercel Cron, see vercel.json).
// One email a day per unpaid listing, up to MAX_REMINDERS, each with a one-tap Paystack "Pay now" link.
// Runs once a day, so it wakes the database for a single short query.
import { sql, db, sendMail, invoiceMail, MAX_REMINDERS } from './_lib.js';

export async function GET(req) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new Response('unauthorized', { status: 401 });
  await db();
  const due = await sql`SELECT * FROM listings WHERE status = 'awaiting_payment' AND reminders_sent < ${MAX_REMINDERS}
    AND created_at < now() - interval '6 hours' AND (last_reminder_at IS NULL OR last_reminder_at < now() - interval '20 hours')
    ORDER BY created_at LIMIT 200`;
  let sent = 0;
  for (const l of due) {
    const n = l.reminders_sent + 1;
    try {
      await sendMail(invoiceMail(l, n));
      await sql`UPDATE listings SET reminders_sent = ${n}, last_reminder_at = now() WHERE id = ${l.id}`;
      sent++;
    } catch (e) { console.error('reminder', l.id, e.message); }
  }
  return Response.json({ due: due.length, sent });
}
