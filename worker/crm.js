// Contractor CRM (/crm). Admin only: the same sign-in as the directory's approval screen.
//
// Who's in it: every contractor with a Find a Pro listing (this site's database) and everyone who sent photos
// on "Show us your work" (worker social-studio, service binding SOCIAL). AI Tool Belt members (service binding
// TOOLBELT) are taken off. Both are read again each time the CRM opens and right before an email goes out,
// so nothing has to be typed in or kept in step by hand.
//
//   GET    /api/crm/people                  brings in new people, checks membership, returns everyone
//   GET    /api/crm/people/<id>             notes and emails for one person
//   POST   /api/crm/people/<id>             { stage } | { off: ''|'joined'|'removed' } | { mail_ok: true|false }
//   POST   /api/crm/people/<id>/notes       { body }
//   DELETE /api/crm/notes/<id>
//   GET    /api/crm/emails, /api/crm/emails/<id>
//   POST   /api/crm/emails/test             { subject, body }   goes only to the admin who asked
//   POST   /api/crm/emails                  { key, subject, body, ids }
//   POST   /api/crm/emails/<id>/retry       sends to the ones that didn't go
//   GET/POST /contractor-unsubscribe?c=     public, linked in every CRM email

import { HttpError, json, ensureSchema, requireAdmin } from './directory.js';
import { SITE, ADDRESS, C, escapeHtml, para, layout } from './mail-layout.js';

const STAGES = ['new', 'contacted', 'interested', 'not_now'];
const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;
const WORK_TRADE = { Decks: 'deck', Railing: 'railing', Fencing: 'fence', Patios: 'concrete', 'Outdoor kitchens': 'kitchen', Shade: 'pergola' };
const CHUNK = 100; // Resend's limit for one batch
const MAX_PEOPLE = 2000;
const now = () => Date.now();
const uid = () => crypto.randomUUID().replace(/-/g, '');
const lower = (v) => String(v || '').trim().toLowerCase();
const text = (v, n) => String(v ?? '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const all = async (env, sql, ...args) => (await env.DB.prepare(sql).bind(...args).all()).results;
async function run(env, stmts) { for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80)); }
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/* ---------------- database (same D1 as the directory) ---------------- */
let ready = false;
async function schema(env) {
  await ensureSchema(env);
  if (ready) return;
  await env.DB.batch([
    // off: '' on the list, 'joined' marked by hand as a member, 'removed' taken off by hand. member: found in AI Tool Belt.
    // mail_ok: 1 when the admin says someone agreed to emails that their form didn't cover.
    `CREATE TABLE IF NOT EXISTS crm_people (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, stage TEXT NOT NULL DEFAULT 'new', off TEXT NOT NULL DEFAULT '',
      member INTEGER NOT NULL DEFAULT 0, mail_ok INTEGER NOT NULL DEFAULT 0, unsub INTEGER, token TEXT UNIQUE NOT NULL, created INTEGER NOT NULL)`,
    // One row per listing or photo entry. ok: whether that form told them about emails.
    `CREATE TABLE IF NOT EXISTS crm_sources (ref TEXT PRIMARY KEY, person_id TEXT NOT NULL, kind TEXT NOT NULL, ok INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL)`,
    `CREATE INDEX IF NOT EXISTS crm_sources_person ON crm_sources (person_id)`,
    `CREATE TABLE IF NOT EXISTS crm_notes (id TEXT PRIMARY KEY, person_id TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL)`,
    `CREATE INDEX IF NOT EXISTS crm_notes_person ON crm_notes (person_id)`,
    `CREATE TABLE IF NOT EXISTS crm_emails (id TEXT PRIMARY KEY, subject TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS crm_sends (email_id TEXT NOT NULL, person_id TEXT NOT NULL, email TEXT NOT NULL, part INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'waiting', resend_id TEXT, sent INTEGER, PRIMARY KEY (email_id, person_id))`,
    `CREATE INDEX IF NOT EXISTS crm_sends_person ON crm_sends (person_id)`,
  ].map((s) => env.DB.prepare(s)));
  ready = true;
}

/* ---------------- bringing people in ---------------- */
async function sync(env) {
  const problems = [];
  const items = (await all(env, `SELECT id, slug, status, owner_email, COALESCE(pending, data) AS d, created_at FROM dir_listings`)).map((r) => {
    const d = JSON.parse(r.d || '{}');
    return {
      ref: `listing:${r.id}`, kind: 'listing', email: lower(r.owner_email), ok: 1, created: r.created_at,
      data: { name: d.contact_name, business: d.name, phone: d.phone, city: d.city, state: d.state, website: d.website, trades: d.trades || [],
        status: r.status, url: r.status === 'approved' && r.slug ? `/pros/${r.slug}` : '', created: r.created_at },
    };
  });
  try {
    if (!env.SOCIAL) throw new Error('not connected');
    for (const r of await env.SOCIAL.list()) {
      items.push({
        ref: `work:${r.id}`, kind: 'work', email: lower(r.email), ok: r.list ? 1 : 0, created: r.created,
        data: { name: r.name, business: r.business, city: r.city, state: r.state, website: r.website, trades: [WORK_TRADE[r.topic]].filter(Boolean),
          instagram: r.instagram, facebook: r.facebook, status: r.status, created: r.created },
      });
    }
  } catch (e) {
    console.log('CRM: photo entries', e.message);
    problems.push("Couldn't read the Show Us Your Work entries just now. People already here are still listed.");
  }

  const people = new Map((await all(env, `SELECT * FROM crm_people`)).map((p) => [p.id, p]));
  const byEmail = new Map([...people.values()].map((p) => [p.email, p]));
  const sources = new Map((await all(env, `SELECT * FROM crm_sources`)).map((s) => [s.ref, s]));
  const uses = {};
  for (const s of sources.values()) uses[s.person_id] = (uses[s.person_id] || 0) + 1;
  const q = [];
  const sql = (s, ...a) => q.push(env.DB.prepare(s).bind(...a));

  for (const it of items) {
    if (!EMAIL_RE.test(it.email)) continue;
    const data = JSON.stringify(it.data);
    const src = sources.get(it.ref);
    const old = src && people.get(src.person_id);
    let p = byEmail.get(it.email);
    if (!p && old && uses[old.id] === 1) {
      // They changed the email on their listing: same person, so notes and any unsubscribe stay with them.
      byEmail.delete(old.email); old.email = it.email; byEmail.set(it.email, old); p = old;
      sql(`UPDATE OR IGNORE crm_people SET email=? WHERE id=?`, it.email, old.id);
    }
    if (!p) {
      // The id comes from the email, so two screens opening at once can't add someone twice.
      p = { id: (await sha(it.email)).slice(0, 24), email: it.email, unsub: null };
      if (people.has(p.id)) p.id = uid();
      people.set(p.id, p); byEmail.set(it.email, p);
      sql(`INSERT OR IGNORE INTO crm_people (id, email, token, created) VALUES (?,?,?,?)`, p.id, it.email, uid() + uid(), it.created || now());
    }
    if (src && src.person_id === p.id && src.data === data && src.ok === it.ok) continue;
    sql(`INSERT INTO crm_sources (ref, person_id, kind, ok, data) VALUES (?,?,?,?,?)
      ON CONFLICT(ref) DO UPDATE SET person_id=excluded.person_id, ok=excluded.ok, data=excluded.data`, it.ref, p.id, it.kind, it.ok, data);
    if (old && old.id !== p.id) {
      // Their listing moved to an email that's already here. An unsubscribe follows the person; so do their notes.
      if (old.unsub && !p.unsub) { p.unsub = old.unsub; sql(`UPDATE crm_people SET unsub=? WHERE id=?`, old.unsub, p.id); }
      uses[old.id] -= 1; uses[p.id] = (uses[p.id] || 0) + 1;
      if (!uses[old.id]) sql(`UPDATE crm_notes SET person_id=? WHERE person_id=?`, p.id, old.id);
    }
  }
  if (q.length) await run(env, q);
  if (!(await checkMembers(env))) problems.push("Couldn't check AI Tool Belt memberships just now. Emails are paused until that works, so no member gets one by mistake.");
  return problems;
}

// Marks who is an AI Tool Belt member right now. Someone who cancels later comes back on the list. False = couldn't check.
async function checkMembers(env) {
  try {
    const rows = await all(env, `SELECT id, email, member FROM crm_people`);
    if (!rows.length) return true;
    const members = new Set(await env.TOOLBELT.members(rows.map((r) => r.email)));
    await run(env, rows.filter((r) => !!r.member !== members.has(r.email)).map((r) => env.DB.prepare(`UPDATE crm_people SET member=? WHERE id=?`).bind(members.has(r.email) ? 1 : 0, r.id)));
    return true;
  } catch (e) { console.log('CRM: AI Tool Belt check', e.message); return false; }
}

async function everyone(env) {
  const [people, sources, notes, sends] = await Promise.all([
    all(env, `SELECT * FROM crm_people ORDER BY created DESC`), all(env, `SELECT * FROM crm_sources`),
    all(env, `SELECT person_id, COUNT(*) AS n FROM crm_notes GROUP BY person_id`),
    all(env, `SELECT person_id, MAX(sent) AS at FROM crm_sends WHERE status='sent' GROUP BY person_id`),
  ]);
  const src = {};
  for (const s of sources) (src[s.person_id] ||= []).push({ kind: s.kind, ok: s.ok, ...JSON.parse(s.data) });
  const count = Object.fromEntries(notes.map((n) => [n.person_id, n.n]));
  const last = Object.fromEntries(sends.map((s) => [s.person_id, s.at]));
  // Someone whose listing moved to a new email leaves an empty row behind; it isn't shown.
  return people.filter((p) => src[p.id]).map((p) => {
    // The listing is the fuller record, so it wins; the newest entry of each kind comes first.
    const from = src[p.id].sort((a, b) => (a.kind > b.kind) - (a.kind < b.kind) || b.created - a.created);
    const pick = (k) => from.map((s) => s[k]).find(Boolean) || '';
    return {
      id: p.id, email: p.email, name: pick('name'), business: pick('business'), phone: pick('phone'), city: pick('city'), state: pick('state'),
      website: pick('website'), instagram: pick('instagram'), facebook: pick('facebook'), trades: [...new Set(from.flatMap((s) => s.trades))],
      sources: from.map((s) => ({ kind: s.kind, status: s.status, url: s.url || '', created: s.created })),
      stage: p.stage, notes: count[p.id] || 0, created: p.created, last_email: last[p.id] || null,
      off: p.off || (p.member ? 'member' : ''),
      // yes | unsub = they opted out | ask = their form said they wouldn't be added to a list
      mail: p.unsub ? 'unsub' : p.mail_ok || from.some((s) => s.ok) ? 'yes' : 'ask',
    };
  });
}

// For the dashboard: how many are on the list, and how many arrived this week.
export async function crmSummary(env) {
  await schema(env);
  await sync(env);
  const on = (await everyone(env)).filter((p) => !p.off);
  return { people: on.length, fresh: on.filter((p) => p.created > now() - 7 * 86400000).length };
}

/* ---------------- emails ---------------- */
const firstName = (n) => (/^\p{L}[\p{L}'’-]{1,29}\.?$/u.test(String(n || '').trim().split(/\s+/)[0]) ? String(n).trim().split(/\s+/)[0] : 'there');
const fill = (s, p) => s.replace(/\[first name\]/gi, firstName(p.name));
// Web addresses become links; a full stop or bracket after one stays outside it.
const linkify = (s) => s.split(/(https?:\/\/[^\s<>"]+)/).map((part, i) => {
  if (!(i % 2)) return escapeHtml(part);
  const end = part.match(/[.,;:!?)\]]+$/)?.[0] || '';
  const url = escapeHtml(part.slice(0, part.length - end.length));
  return `<a href="${url}" style="color:${C.text}">${url}</a>${end}`;
}).join('');
const WHY = 'You\'re getting this because you listed your business or sent project photos to Building Supply Guy.';

function build(env, mail, person, stop) {
  const body = fill(mail.body, person);
  const send = {
    from: env.WELCOME_FROM || 'Rick Wedding <rick@buildingsupplyguy.com>', to: [person.email], subject: fill(mail.subject, person),
    html: layout(body.replace(/\s+/g, ' ').slice(0, 110), body.split(/\n{2,}/).filter((b) => b.trim()).map((b) => para(linkify(b.trim()).replace(/\n/g, '<br>'))).join(''), WHY, stop),
    text: `${body}\n\n${WHY}\n${ADDRESS}\nUnsubscribe: ${stop}`,
    headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
  if (env.WELCOME_REPLY_TO) send.reply_to = env.WELCOME_REPLY_TO;
  return send;
}

async function resend(env, path, body, key) {
  try {
    const r = await fetch(`${env.RESEND_URL || 'https://api.resend.com'}${path}`, {
      method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) console.log('CRM: Resend', r.status, d.message);
    return { ok: r.ok, status: r.status, data: d, message: d.message || `error ${r.status}` };
  } catch (e) { console.log('CRM: Resend', e.message); return { ok: false, status: 0, data: {}, message: 'no answer from the email service' }; }
}

function readMail(b) {
  const mail = { subject: text(b.subject, 150).replace(/\s+/g, ' '), body: text(b.body, 20000) };
  if (!mail.subject || !mail.body) throw new HttpError(400, 'Add a subject and a message first.');
  return mail;
}
const needKey = (env) => { if (!env.RESEND_API_KEY) throw new HttpError(503, 'Email isn\'t set up on this site (RESEND_API_KEY).'); };

// Sends to everyone on this email who hasn't got it yet. Membership, unsubscribes and removals are checked again first.
async function deliver(env, mail) {
  if (!(await checkMembers(env))) throw new HttpError(503, "Nothing was sent. I couldn't check who's in the AI Tool Belt, and members shouldn't get this. Try again in a few minutes.");
  const waiting = await all(env, `SELECT person_id, part FROM crm_sends WHERE email_id=? AND status<>'sent' ORDER BY part, person_id`, mail.id);
  const tokens = Object.fromEntries((await all(env, `SELECT id, token FROM crm_people`)).map((r) => [r.id, r.token]));
  const people = Object.fromEntries((await everyone(env)).map((p) => [p.id, p]));
  const skip = waiting.filter((w) => { const p = people[w.person_id]; return !p || p.off || p.mail !== 'yes'; });
  await run(env, skip.map((w) => env.DB.prepare(`DELETE FROM crm_sends WHERE email_id=? AND person_id=? AND status<>'sent'`).bind(mail.id, w.person_id)));
  const go = waiting.filter((w) => !skip.includes(w));
  const parts = [...new Set(go.map((w) => w.part))];
  let sent = 0; let problem = '';
  for (const [i, part] of parts.entries()) {
    const group = go.filter((w) => w.part === part).map((w) => people[w.person_id]);
    const batch = group.map((p) => build(env, mail, p, `${SITE}/contractor-unsubscribe?c=${tokens[p.id]}`));
    // The same group always carries the same key, so a retry after a dropped connection can't send twice.
    const key = `crm-${mail.id}-${(await sha(group.map((p) => p.email).join())).slice(0, 32)}`;
    if (i) await new Promise((r) => setTimeout(r, 600));
    let r = await resend(env, '/emails/batch', batch, key);
    if (r.status === 429 && !/quota/i.test(r.message)) { await new Promise((ok) => setTimeout(ok, 1500)); r = await resend(env, '/emails/batch', batch, key); }
    if (!r.ok) { problem = r.message; break; }
    await run(env, group.map((p, n) => env.DB.prepare(`UPDATE crm_sends SET status='sent', email=?, resend_id=?, sent=? WHERE email_id=? AND person_id=?`).bind(p.email, r.data?.data?.[n]?.id || null, now(), mail.id, p.id)));
    sent += group.length;
  }
  return { ok: !problem, sent, left: go.length - sent, skipped: skip.length, problem };
}

async function sendNew(env, b) {
  const mail = readMail(b);
  needKey(env);
  const key = String(b.key || '');
  if (!/^[a-z0-9-]{16,40}$/i.test(key)) throw new HttpError(400, 'Please reload the page and try again.');
  const ids = [...new Set(Array.isArray(b.ids) ? b.ids.map(String) : [])];
  if (!ids.length) throw new HttpError(400, 'Pick at least one person.');
  if (ids.length > MAX_PEOPLE) throw new HttpError(400, `Send to ${MAX_PEOPLE} people or fewer at a time.`);
  await sync(env);
  const want = new Set(ids);
  const people = (await everyone(env)).filter((p) => want.has(p.id) && !p.off && p.mail === 'yes');
  if (!people.length) throw new HttpError(400, 'None of those people can get this email right now.');
  // Pressing Send twice makes one email: the second press finds the first one's key.
  const made = await env.DB.prepare(`INSERT OR IGNORE INTO crm_emails (id, subject, body, created) VALUES (?,?,?,?)`).bind(key, mail.subject, mail.body, now()).run();
  if (!made.meta.changes) throw new HttpError(409, 'That email already went out. Look under Sent.');
  await run(env, people.map((p, i) => env.DB.prepare(`INSERT INTO crm_sends (email_id, person_id, email, part) VALUES (?,?,?,?)`).bind(key, p.id, p.email, Math.floor(i / CHUNK))));
  const r = await deliver(env, { id: key, ...mail });
  return { ...r, skipped: ids.length - r.sent - r.left };
}

const EMAIL_LIST = `SELECT e.id, e.subject, e.created, COUNT(s.person_id) AS total, SUM(s.status='sent') AS sent
  FROM crm_emails e LEFT JOIN crm_sends s ON s.email_id=e.id GROUP BY e.id ORDER BY e.created DESC LIMIT 200`;

/* ---------------- unsubscribe (public) ---------------- */
async function unsubscribe(request, env, url, page) {
  const token = url.searchParams.get('c') || '';
  if (token === 'test') return page('Test email', '<h1>This is the unsubscribe link from your test email.</h1><p>In the real one, it takes that contractor off your contractor emails.</p>');
  const p = await env.DB.prepare(`SELECT id, email FROM crm_people WHERE token=?`).bind(token).first();
  if (!p) return page('Link not valid', '<h1>This unsubscribe link isn\'t valid.</h1><p>It may have been cut off. Reply to the email and say "unsubscribe," and Rick will take care of it.</p>');
  if (request.method === 'POST') {
    await env.DB.prepare(`UPDATE crm_people SET unsub=COALESCE(unsub, ?) WHERE id=?`).bind(now(), p.id).run();
    return page('Unsubscribed', `<h1>You're unsubscribed.</h1><p>${escapeHtml(p.email)} won't get Rick's contractor emails anymore. You'll still get emails about your own listing or photos.</p><p><a href="/">Go to buildingsupplyguy.com</a></p>`);
  }
  return page('Unsubscribe', `<h1>Stop Rick's contractor emails?</h1><p>${escapeHtml(p.email)} will stop getting them. You'll still get emails about your own listing or photos.</p>
<form method="post"><button type="submit">Unsubscribe</button></form>`);
}

/* ---------------- router ---------------- */
async function route(request, env, url, path, m) {
  const me = await requireAdmin(request, env);
  const body = m === 'POST' ? await request.json().catch(() => ({})) : {};
  let r;
  if (path === '/api/crm/people' && m === 'GET') {
    const problems = await sync(env);
    return json({ people: await everyone(env), problems, me: me.email });
  }
  if ((r = path.match(/^\/api\/crm\/people\/([a-f0-9]+)(\/notes)?$/))) {
    const p = await env.DB.prepare(`SELECT * FROM crm_people WHERE id=?`).bind(r[1]).first();
    if (!p) throw new HttpError(404, 'That person isn\'t in the CRM.');
    if (m === 'GET' && !r[2]) {
      return json({
        notes: await all(env, `SELECT id, body, created FROM crm_notes WHERE person_id=? ORDER BY created DESC`, p.id),
        emails: await all(env, `SELECT e.subject, s.sent FROM crm_sends s JOIN crm_emails e ON e.id=s.email_id WHERE s.person_id=? AND s.status='sent' ORDER BY s.sent DESC`, p.id),
      });
    }
    if (m === 'POST' && r[2]) {
      const note = text(body.body, 4000);
      if (!note) throw new HttpError(400, 'Type a note first.');
      await env.DB.prepare(`INSERT INTO crm_notes (id, person_id, body, created) VALUES (?,?,?,?)`).bind(uid(), p.id, note, now()).run();
      return json({ ok: true });
    }
    if (m === 'POST') {
      if (STAGES.includes(body.stage)) await env.DB.prepare(`UPDATE crm_people SET stage=? WHERE id=?`).bind(body.stage, p.id).run();
      else if (['', 'joined', 'removed'].includes(body.off)) await env.DB.prepare(`UPDATE crm_people SET off=? WHERE id=?`).bind(body.off, p.id).run();
      else if (typeof body.mail_ok === 'boolean') await env.DB.prepare(`UPDATE crm_people SET mail_ok=? WHERE id=?`).bind(body.mail_ok ? 1 : 0, p.id).run();
      else throw new HttpError(400, 'Nothing to change.');
      return json({ ok: true });
    }
  }
  if ((r = path.match(/^\/api\/crm\/notes\/([a-f0-9]+)$/)) && m === 'DELETE') {
    await env.DB.prepare(`DELETE FROM crm_notes WHERE id=?`).bind(r[1]).run();
    return json({ ok: true });
  }
  if (path === '/api/crm/emails' && m === 'GET') return json({ emails: await all(env, EMAIL_LIST) });
  if (path === '/api/crm/emails/test' && m === 'POST') {
    const mail = readMail(body);
    needKey(env);
    const s = build(env, mail, { email: me.email, name: 'Rick' }, `${SITE}/contractor-unsubscribe?c=test`);
    s.subject = `[Test] ${s.subject}`;
    const x = await resend(env, '/emails', s, uid());
    if (!x.ok) throw new HttpError(502, `The test didn't send: ${x.message}`);
    return json({ ok: true, to: me.email });
  }
  if (path === '/api/crm/emails' && m === 'POST') return json(await sendNew(env, body));
  if ((r = path.match(/^\/api\/crm\/emails\/([a-zA-Z0-9-]+)(\/retry)?$/))) {
    const e = await env.DB.prepare(`SELECT * FROM crm_emails WHERE id=?`).bind(r[1]).first();
    if (!e) throw new HttpError(404, 'That email isn\'t here.');
    if (m === 'GET' && !r[2]) return json({ email: e, people: await all(env, `SELECT person_id, email, status, sent FROM crm_sends WHERE email_id=? ORDER BY status, email`, e.id) });
    if (m === 'POST' && r[2]) { needKey(env); return json(await deliver(env, e)); }
  }
  return json({ error: 'Not found' }, 404);
}

export async function handleCrm(request, env, page) {
  const url = new URL(request.url);
  const path = url.pathname;
  const pub = path === '/contractor-unsubscribe';
  if (!pub && !path.startsWith('/api/crm/')) return null;
  try {
    await schema(env);
    if (pub) return await unsubscribe(request, env, url, page);
    const from = request.headers.get('origin');
    if (request.method !== 'GET' && from && from !== url.origin) throw new HttpError(403, 'Not allowed.');
    return await route(request, env, url, path, request.method);
  } catch (e) {
    if (!(e instanceof HttpError)) console.log('CRM error', e.stack || e.message);
    const msg = e instanceof HttpError ? e.message : 'Something went wrong. Please try again.';
    return pub ? page('Something went wrong', '<h1>Something went wrong.</h1><p>Please try again in a minute.</p>') : json({ error: msg }, e.status || 500);
  }
}
