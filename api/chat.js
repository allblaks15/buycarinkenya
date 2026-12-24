// Live chat: "Chat with us" on every page. Visitors chat with staff; the admin and editors answer from /admin/chat/.
// The database is only used when someone opens the chat or staff open the inbox: page views never call this.
//
// Visitor (the chat id is a long random secret kept in the visitor's browser):
//   POST { action: 'start', name, phone, message, page }  -> { id, messages }
//   POST { action: 'send', id, message }                   -> { messages }
//   GET  ?id=<chat>&after=<message id>                     -> { messages, closed }
// Staff (signed in as admin or editor):
//   GET  ?inbox=1                                          -> { chats }
//   GET  ?chat=<chat>&after=<message id>                   -> { chat, messages }
//   POST { action: 'reply', chat, message } | { action: 'close' | 'reopen', chat }
import { randomBytes } from 'node:crypto';
import { route, body, json, fail, sql, requireStaff, notifyStaff, SITE } from './_lib.js';

const MAX_LEN = 1000;
const MAX_MSGS = 300; // per chat
const clean = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').trim().slice(0, n);
const validId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{20,40}$/.test(id);
const msgs = (chat, after = 0) => sql`SELECT id::int AS id, sender, body, created_at FROM chat_messages WHERE chat_id = ${chat} AND id > ${Number(after) || 0} ORDER BY id LIMIT 200`;
const inboxUrl = (id) => `${SITE.url}/admin/chat/#${id}`;
const alert = (c, text, first) => notifyStaff(`${first ? 'New chat' : 'New chat message'} from ${c.name} on ${SITE.name}`,
  `${c.name}${c.phone ? ` (${c.phone})` : ''} wrote:\n\n${text}\n\nReply here: ${inboxUrl(c.id)}${c.page ? `\nPage: ${c.page}` : ''}\n\n${SITE.name}`).catch((e) => console.error('chat alert', e.message));

export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  if (q.get('inbox')) {
    await requireStaff(req);
    const chats = await sql`SELECT c.id, c.name, c.phone, c.page, c.created_at, c.updated_at, c.last_sender, c.closed,
        (c.last_sender = 'visitor' AND (c.staff_seen_at IS NULL OR c.staff_seen_at < c.updated_at)) AS unread,
        (SELECT body FROM chat_messages m WHERE m.chat_id = c.id ORDER BY id DESC LIMIT 1) AS last
      FROM chats c ORDER BY c.closed, c.updated_at DESC LIMIT 100`;
    return json({ chats });
  }
  if (q.get('chat')) {
    await requireStaff(req);
    const id = q.get('chat'); if (!validId(id)) return fail(400, 'Unknown chat');
    const [chat] = await sql`UPDATE chats SET staff_seen_at = now() WHERE id = ${id} RETURNING id, name, phone, page, created_at, closed`;
    if (!chat) return fail(404, 'Chat not found');
    return json({ chat, messages: await msgs(id, q.get('after')) });
  }
  const id = q.get('id'); if (!validId(id)) return fail(400, 'Unknown chat');
  const [chat] = await sql`SELECT closed FROM chats WHERE id = ${id}`;
  if (!chat) return fail(404, 'This chat has ended. Start a new one.');
  return json({ messages: await msgs(id, q.get('after')), closed: chat.closed });
});

export const POST = route(async (req) => {
  const b = await body(req);
  const message = clean(b.message, MAX_LEN);

  if (b.action === 'start') {
    if (b.website) return json({ id: null, messages: [] }); // honeypot
    const name = clean(b.name, 60); const phone = clean(b.phone, 20); const page = /^https:\/\/(www\.)?buycarinkenya\.co\.ke\//.test(b.page || '') ? clean(b.page, 300) : '';
    if (!name) return fail(400, 'Please add your name');
    if (!message) return fail(400, 'Please type a message');
    const id = randomBytes(18).toString('base64url');
    await sql`INSERT INTO chats (id, name, phone, page) VALUES (${id}, ${name}, ${phone || null}, ${page || null})`;
    await sql`INSERT INTO chat_messages (chat_id, sender, body) VALUES (${id}, 'visitor', ${message})`;
    await alert({ id, name, phone, page }, message, true);
    return json({ id, messages: await msgs(id) });
  }

  if (b.action === 'send') {
    if (!validId(b.id)) return fail(400, 'Unknown chat');
    if (!message) return fail(400, 'Please type a message');
    const [c] = await sql`SELECT id, name, phone, page, closed, updated_at, last_sender, (SELECT count(*)::int FROM chat_messages WHERE chat_id = chats.id) AS n FROM chats WHERE id = ${b.id}`;
    if (!c) return fail(404, 'This chat has ended. Start a new one.');
    if (c.n >= MAX_MSGS) return fail(429, 'This chat is full. Please start a new chat.');
    await sql`INSERT INTO chat_messages (chat_id, sender, body) VALUES (${c.id}, 'visitor', ${message})`;
    await sql`UPDATE chats SET updated_at = now(), last_sender = 'visitor', closed = false WHERE id = ${c.id}`;
    // Email staff again when a quiet chat comes back to life (not for every message)
    if (c.closed || Date.now() - new Date(c.updated_at) > 30 * 60e3) await alert(c, message, false);
    return json({ messages: await msgs(c.id, b.after) });
  }

  const staff = await requireStaff(req);
  if (!validId(b.chat)) return fail(400, 'Unknown chat');
  if (b.action === 'reply') {
    if (!message) return fail(400, 'Please type a message');
    const [c] = await sql`UPDATE chats SET updated_at = now(), last_sender = 'staff', staff_seen_at = now(), closed = false WHERE id = ${b.chat} RETURNING id`;
    if (!c) return fail(404, 'Chat not found');
    await sql`INSERT INTO chat_messages (chat_id, sender, staff_email, body) VALUES (${c.id}, 'staff', ${staff.email}, ${message})`;
    return json({ messages: await msgs(c.id, b.after) });
  }
  if (b.action === 'close' || b.action === 'reopen') {
    await sql`UPDATE chats SET closed = ${b.action === 'close'} WHERE id = ${b.chat}`;
    return json({ ok: true });
  }
  return fail(400, 'Unknown action');
});
