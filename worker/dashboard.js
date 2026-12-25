// Rick's dashboard (/dashboard). Admin only, same sign-in as /crm and /directory/admin.
// Reads a summary from each tool over private service bindings. If one tool doesn't answer, the rest still show.
//
//   GET    /api/dashboard
//   POST   /api/dashboard/todos          { text, due: 'YYYY-MM-DD' | '' }
//   POST   /api/dashboard/todos/<id>     { done: true|false }
//   DELETE /api/dashboard/todos/<id>
//
// To add a tool, add it to TOOLS below. The list is only sent after sign-in.

import { HttpError, json, ensureSchema, requireAdmin } from './directory.js';
import { crmSummary } from './crm.js';

const SOCIAL = 'https://social.buildingsupplyguy.com';
const BELT = 'https://aitoolbelt.buildingsupplyguy.com';
const POD = 'https://podcast.buildingsupplyguy.com';
const DAY = 86400000;
const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;

const TOOLS = (d) => [
  { name: 'BSG Social', what: 'Posts, pictures, inbox and results', url: `${SOCIAL}/`, stat: d.social && `${n(d.social.counts.scheduled || 0, 'post', 'posts')} scheduled`,
    more: [['Calendar', `${SOCIAL}/#/calendar`], ['Inbox', `${SOCIAL}/#/inbox`], ['Results', `${SOCIAL}/#/results`]] },
  { name: 'AI Tool Belt', what: 'Your paid community and live calls', url: `${BELT}/feed`, stat: d.belt && n(d.belt.members, 'member', 'members'),
    more: [['Members', `${BELT}/admin/members`], ['Sales page', `${BELT}/`]] },
  { name: 'Contractor CRM', what: 'Contractors who aren\'t members yet, and emailing them', url: '/crm', stat: d.crm && `${n(d.crm.people, 'contractor', 'contractors')}${d.crm.fresh ? `, ${d.crm.fresh} new this week` : ''}` },
  { name: 'Find a Pro', what: 'Approve and manage directory listings', url: '/directory/admin', stat: d.listings && `${n(d.listings.live, 'listing', 'listings')} live`, more: [['Public directory', '/directory']] },
  { name: 'Deck Designer', what: 'Deck plans, materials, quotes and permit sheets', url: 'https://deckplan.buildingsupplyguy.com/' },
  { name: 'Podcast studio', what: 'Record interviews, run webinars, publish episodes', url: `${POD}/admin`, stat: d.podcast && `${n(d.podcast.live, 'episode', 'episodes')} published` },
  { name: 'Walkthrough', what: 'Record your screen and send the link', url: 'https://watch.buildingsupplyguy.com/' },
  { name: 'Plainspoke', what: 'Talk, and get finished text', url: 'https://plainspoke.rick-e19.workers.dev/' },
];
const SHARE = [
  ['Get listed on Find a Pro', 'https://buildingsupplyguy.com/directory/join'], ['Show us your work', `${SOCIAL}/show-your-work`],
  ['AI Tool Belt sales page', `${BELT}/`], ['Links page for your bio', `${SOCIAL}/links`],
];

let ready = false;
async function schema(env) {
  await ensureSchema(env);
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS dash_todos (id TEXT PRIMARY KEY, text TEXT NOT NULL, due TEXT NOT NULL DEFAULT '', done INTEGER, created INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS dash_flags (k TEXT PRIMARY KEY)`),
  ]);
  // Two reminders to start with. They load once, so deleting them sticks.
  if ((await env.DB.prepare(`INSERT OR IGNORE INTO dash_flags (k) VALUES ('starter')`).run()).meta.changes) {
    const add = (text, due) => env.DB.prepare(`INSERT INTO dash_todos (id, text, due, created) VALUES (?,?,?,?)`).bind(crypto.randomUUID(), text, due, Date.now());
    await env.DB.batch([
      add('Check your bunny.net plan. The trial ends around Dec 28, and it holds your videos.', '2026-12-28'),
      add('Have Claude make the website code private on GitHub.', ''),
    ]);
  }
  ready = true;
}

async function listings(env) {
  return env.DB.prepare(`SELECT COALESCE(SUM(status='approved'),0) AS live, COALESCE(SUM(status='pending'),0) AS waiting,
    COALESCE(SUM(status IN ('approved','hidden') AND (pending IS NOT NULL OR pending_video_id IS NOT NULL OR EXISTS (SELECT 1 FROM dir_photos p WHERE p.listing_id=dir_listings.id AND p.approved=0))),0) AS changes
    FROM dir_listings`).first();
}

async function overview(env) {
  const missing = [];
  const ask = async (label, fn) => { try { return await fn(); } catch (e) { console.log('dashboard', label, e.message); missing.push(label); return null; } };
  const [social, belt, podcast, crm, dir, todos] = await Promise.all([
    ask('BSG Social', () => env.SOCIAL_VIEW.summary()), ask('AI Tool Belt', () => env.TOOLBELT_VIEW.summary()), ask('Podcast studio', () => env.PODCAST_VIEW.summary()),
    ask('Contractor CRM', () => crmSummary(env)), ask('Find a Pro', () => listings(env)),
    env.DB.prepare(`SELECT id, text, due, done FROM dash_todos WHERE done IS NULL OR done>? ORDER BY done IS NOT NULL, due='', due, created`).bind(Date.now() - DAY).all().then((r) => r.results),
  ]);
  const d = { social, belt, podcast, crm, listings: dir };
  const needs = [];
  const need = (count, one, many, url, button) => { if (count) needs.push({ text: n(count, one, many), url, button }); };
  if (social) {
    need((social.counts.failed || 0), 'post didn\'t go out', 'posts didn\'t go out', `${SOCIAL}/#/`, 'Fix it');
    need((social.counts.review || 0), 'social post needs your OK', 'social posts need your OK', `${SOCIAL}/#/`, 'Review posts');
    need(social.photos, 'contractor sent photos', 'contractors sent photos', `${SOCIAL}/#/crew`, 'Look at photos');
  }
  if (dir) {
    need(dir.waiting, 'new Find a Pro listing to approve', 'new Find a Pro listings to approve', '/directory/admin?tab=pending', 'Review listings');
    need(dir.changes, 'listing has changes to approve', 'listings have changes to approve', '/directory/admin?tab=changes', 'Review changes');
  }
  if (belt) need(belt.questions, 'member question for an upcoming call', 'member questions for upcoming calls', `${BELT}/events/${belt.question_call}`, 'Open the call');
  const coming = [
    ...(belt?.calls || []).map((c) => ({ at: c.starts_at, title: c.title, note: c.with_member ? `One-on-one with ${c.with_member}` : `AI Tool Belt call, ${c.going} signed up`, url: `${BELT}/events/${c.id}` })),
    ...(podcast?.rooms || []).map((r) => ({ at: r.starts_at, title: r.title, note: r.kind === 'webinar' ? `Webinar, ${r.signed_up} signed up` : 'Podcast interview', url: `${POD}/admin/room/${r.id}` })),
    ...(podcast?.episodes || []).map((e) => ({ at: e.publish_at, title: e.title, note: `Episode goes live${e.show ? ` on ${e.show}` : ''}`, url: `${POD}/admin` })),
  ].sort((a, b) => a.at - b.at).slice(0, 8);
  const post = (p) => ({ ...p, url: `${SOCIAL}/#/post/${p.id}` });
  return { needs, coming, posts: social ? { next: social.next.map(post), last: social.last.map(post) } : null, todos, tools: TOOLS(d), share: SHARE, missing };
}

export async function handleDashboard(request, env) {
  const url = new URL(request.url);
  const m = request.method;
  if (url.pathname !== '/api/dashboard' && !url.pathname.startsWith('/api/dashboard/')) return null;
  try {
    const from = request.headers.get('origin');
    if (m !== 'GET' && from && from !== url.origin) throw new HttpError(403, 'Not allowed.');
    await schema(env);
    await requireAdmin(request, env);
    if (url.pathname === '/api/dashboard' && m === 'GET') return json(await overview(env));
    const b = m === 'POST' ? await request.json().catch(() => ({})) : {};
    if (url.pathname === '/api/dashboard/todos' && m === 'POST') {
      const text = String(b.text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
      if (!text) throw new HttpError(400, 'Type a reminder first.');
      await env.DB.prepare(`INSERT INTO dash_todos (id, text, due, created) VALUES (?,?,?,?)`).bind(crypto.randomUUID(), text, /^\d{4}-\d\d-\d\d$/.test(b.due || '') ? b.due : '', Date.now()).run();
      return json({ ok: true });
    }
    const id = url.pathname.match(/^\/api\/dashboard\/todos\/([a-f0-9-]{36})$/)?.[1];
    if (id && m === 'POST') { await env.DB.prepare(`UPDATE dash_todos SET done=? WHERE id=?`).bind(b.done ? Date.now() : null, id).run(); return json({ ok: true }); }
    if (id && m === 'DELETE') { await env.DB.prepare(`DELETE FROM dash_todos WHERE id=?`).bind(id).run(); return json({ ok: true }); }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.log('dashboard error', e.stack || e.message);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
}
