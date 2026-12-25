// Find a Pro: the Building Supply Guy contractor directory.
//
// Public
//   GET  /api/directory/search?trade=&state=&city=&q=&page=   approved listings only
//   GET  /api/directory/cities?state=                          cities that have listings (for the city box)
//   GET  /api/directory/config                                 whether video uploads are set up
//   GET  /pros/<slug>                                          a listing's page (rendered into the /directory/listing shell)
//   GET  /directory/photo/<id>                                 a photo (approved ones only, unless admin or owner)
// Contractors
//   POST /api/directory/listings                               new listing -> pending, returns an upload key
//   POST /api/directory/listings/<id>/photos?kind=work|logo    upload one JPEG (body = image bytes)
//   DELETE /api/directory/listings/<id>/photos/<pid>
//   POST /api/directory/listings/<id>/video                    bunny.net upload credentials for the 60-second intro
//   POST /api/directory/listings/<id>/submitted                uploads done: emails Rick and the contractor
//   POST /api/directory/login {email}                          emails a sign-in link to edit an existing listing
//   GET  /api/directory/me, GET/PUT /api/directory/listings/<id>   edit your own listing (changes wait for approval)
// Admin (emails in DIRECTORY_ADMIN_EMAILS)
//   GET  /api/directory/admin/listings?tab=pending|changes|live|rejected|hidden
//   POST /api/directory/admin/listings/<id>/(approve|reject|hide|unhide), DELETE ..., DELETE /api/directory/admin/photos/<id>
//
// Nothing a contractor sends goes live until an admin approves it: new listings, edits, photos and videos.
//
// Settings (Cloudflare -> buildingsupplyguy-site -> Settings -> Variables and Secrets):
//   BUNNY_STREAM_API_KEY  (Secret) bunny.net Stream library API key, for the video intros
//   BUNNY_LIBRARY_ID      (Variable, set in wrangler.jsonc)
//   DIRECTORY_ADMIN_EMAILS (Variable, set in wrangler.jsonc) who can approve listings

import { TRADES, SERVICES, STATES, MAX_PHOTOS } from './directory-data.js';

const TRADE_KEYS = new Set(TRADES.map(([k]) => k));
const TRADE_NAME = Object.fromEntries(TRADES);
const STATE_NAME = Object.fromEntries(STATES);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DAY = 86400000;
const PAGE_SIZE = 24;
const MAX_PHOTO_BYTES = 900 * 1024;

const now = () => Date.now();
const rid = (p = '') => p + Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => (b % 36).toString(36)).join('');
const token = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').replace(/[ \t]+/g, ' ').trim().slice(0, n);
const oneLine = (v, n) => clean(v, n).replace(/\s+/g, ' ');

export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
});

/* ---------------- database ---------------- */
let schemaReady = false;
export async function ensureSchema(env) {
  if (schemaReady) return;
  if (!env.DB) throw new HttpError(503, 'The directory database is not connected yet.');
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS dir_listings (
      id TEXT PRIMARY KEY, slug TEXT UNIQUE, status TEXT NOT NULL, owner_email TEXT NOT NULL,
      data TEXT, pending TEXT, name TEXT, trades TEXT, city TEXT, city_key TEXT, state TEXT, service_area TEXT,
      video_id TEXT, pending_video_id TEXT, upload_key TEXT, upload_key_exp INTEGER, reject_note TEXT,
      created_at INTEGER, updated_at INTEGER, approved_at INTEGER, submitted_at INTEGER)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS dir_listings_search ON dir_listings (status, state, city_key)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS dir_listings_owner ON dir_listings (owner_email)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS dir_photos (
      id TEXT PRIMARY KEY, listing_id TEXT NOT NULL, kind TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0, mime TEXT, bytes BLOB, created_at INTEGER)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS dir_photos_listing ON dir_photos (listing_id, kind, approved, position)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS dir_tokens (
      hash TEXT PRIMARY KEY, kind TEXT NOT NULL, email TEXT NOT NULL, role TEXT NOT NULL, redirect TEXT, expires INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS dir_hits (key TEXT NOT NULL, created_at INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS dir_hits_key ON dir_hits (key, created_at)`),
  ]);
  schemaReady = true;
}

// Simple rate limit: at most `max` actions per key in the window.
async function limit(env, key, max, windowMs) {
  const since = now() - windowMs;
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM dir_hits WHERE key=? AND created_at>?`).bind(key, since).first();
  if (r.n >= max) throw new HttpError(429, 'Too many tries. Please wait a while and try again.');
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO dir_hits (key, created_at) VALUES (?,?)`).bind(key, now()),
    env.DB.prepare(`DELETE FROM dir_hits WHERE created_at<?`).bind(now() - 2 * DAY),
  ]);
}

/* ---------------- listing data ---------------- */
function url(v) {
  let s = oneLine(v, 300);
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.toString() : ''; } catch { return ''; }
}
const LICENSE_STATUS = ['licensed', 'registered', 'not_required'];
const licenseStatus = (d) => d.license_status || (d.licensed ? 'licensed' : '');
const LICENSE_BADGE = { licensed: 'Licensed', registered: 'State registered' };
const yes = (v) => v === true || v === 'on' || v === 'true' || v === 1 || v === '1';

// Checks and tidies what a contractor sent. Returns { data, errors }.
function normalize(b) {
  const errors = [];
  const trades = (Array.isArray(b.trades) ? b.trades : [b.trades]).filter((t) => TRADE_KEYS.has(t));
  const state = String(b.state || '').toUpperCase();
  const phone = oneLine(b.phone, 30);
  const data = {
    name: oneLine(b.name, 100),
    trades: [...new Set(trades)],
    contact_name: oneLine(b.contact_name, 80),
    email: oneLine(b.email, 200).toLowerCase(),
    phone,
    show_phone: b.show_phone === undefined ? true : yes(b.show_phone),
    show_email: yes(b.show_email),
    website: url(b.website),
    address: oneLine(b.address, 150),
    show_address: yes(b.show_address),
    city: oneLine(b.city, 80),
    state: STATE_NAME[state] ? state : '',
    zip: oneLine(b.zip, 10),
    service_area: clean(b.service_area, 400),
    year_started: /^(19|20)\d\d$/.test(String(b.year_started || '')) ? Number(b.year_started) : null,
    // licensed | registered | not_required | '' (older listings only sent licensed: true/false)
    license_status: LICENSE_STATUS.includes(b.license_status) ? b.license_status : (yes(b.licensed) ? 'licensed' : ''),
    license_number: oneLine(b.license_number, 80),
    insured: yes(b.insured),
    bonded: yes(b.bonded),
    free_estimates: yes(b.free_estimates),
    financing: yes(b.financing),
    warranty: oneLine(b.warranty, 150),
    services: (Array.isArray(b.services) ? b.services : []).filter((s) => SERVICES.includes(s)),
    brands: oneLine(b.brands, 300),
    about: clean(b.about, 1500),
    hours: oneLine(b.hours, 150),
    facebook: url(b.facebook),
    instagram: url(b.instagram),
    youtube: url(b.youtube),
    google: url(b.google),
  };
  data.licensed = data.license_status === 'licensed';
  if (!['licensed', 'registered'].includes(data.license_status)) data.license_number = '';
  if (data.name.length < 2) errors.push('Business name');
  if (!data.trades.length) errors.push('At least one trade');
  if (!data.contact_name) errors.push('Contact name');
  if (!EMAIL_RE.test(data.email)) errors.push('A valid email');
  if (phone.replace(/\D/g, '').length < 10) errors.push('A phone number with area code');
  if (!data.city) errors.push('City');
  if (!data.state) errors.push('State');
  if (!/^\d{5}(-\d{4})?$/.test(data.zip)) errors.push('5-digit ZIP code');
  if (data.about.length < 40) errors.push('About your business (a few sentences)');
  return { data, errors };
}

const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'pro';

async function uniqueSlug(env, d, id) {
  const base = slugify(`${d.name} ${d.city} ${d.state}`);
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const hit = await env.DB.prepare(`SELECT id FROM dir_listings WHERE slug=? AND id<>?`).bind(slug, id).first();
    if (!hit) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${id.slice(-6)}`;
}

const embedUrl = (env, vid) => vid && env.BUNNY_LIBRARY_ID
  ? `https://iframe.mediadelivery.net/embed/${env.BUNNY_LIBRARY_ID}/${vid}?autoplay=false&preload=true&responsive=true` : '';

async function photosFor(env, listingId, { approvedOnly }) {
  const { results } = await env.DB.prepare(`SELECT id, kind, approved, position FROM dir_photos WHERE listing_id=? ${approvedOnly ? 'AND approved=1' : ''} ORDER BY kind, position, created_at`).bind(listingId).all();
  return results.map((p) => ({ id: p.id, kind: p.kind, approved: !!p.approved, url: `/directory/photo/${p.id}` }));
}

// What the public sees for an approved listing.
function publicView(env, row, photos) {
  const d = JSON.parse(row.data);
  return {
    slug: row.slug, url: `/pros/${row.slug}`, name: d.name, trades: d.trades.map((t) => TRADE_NAME[t]).filter(Boolean),
    trade_keys: d.trades, contact_name: d.contact_name, phone: d.show_phone ? d.phone : '', email: d.show_email ? d.email : '',
    website: d.website, address: d.show_address ? d.address : '', city: d.city, state: d.state, state_name: STATE_NAME[d.state],
    zip: d.show_address ? d.zip : '', service_area: d.service_area, year_started: d.year_started, licensed: d.licensed, license_status: licenseStatus(d),
    license_number: d.license_number, insured: d.insured, bonded: d.bonded, free_estimates: d.free_estimates, financing: d.financing,
    warranty: d.warranty, services: d.services, brands: d.brands, about: d.about, hours: d.hours,
    social: { facebook: d.facebook, instagram: d.instagram, youtube: d.youtube, google: d.google },
    logo: photos.find((p) => p.kind === 'logo')?.url || '',
    photos: photos.filter((p) => p.kind === 'work').map((p) => p.url),
    video: embedUrl(env, row.video_id),
  };
}

/* ---------------- auth (magic links, no passwords) ---------------- */
export const admins = (env) => String(env.DIRECTORY_ADMIN_EMAILS || 'rick@buildingsupplyguy.com').toLowerCase().split(/[,\s]+/).filter(Boolean);
const COOKIE = 'bsg_dir';

async function currentUser(request, env) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)bsg_dir=([^;]+)/);
  if (!m) return null;
  const t = await env.DB.prepare(`SELECT * FROM dir_tokens WHERE hash=? AND kind='session' AND expires>?`).bind(await sha256(m[1]), now()).first();
  if (!t) return null;
  return { email: t.email, admin: t.role === 'admin' && admins(env).includes(t.email) };
}

async function sendMail(env, ctx, to, subject, text, html) {
  if (!env.RESEND_API_KEY) { console.log('No RESEND_API_KEY: would send', to, subject); return; }
  const p = fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.DIRECTORY_FROM || env.WELCOME_FROM || 'Rick Wedding <rick@buildingsupplyguy.com>', to: [to], subject, text, html }),
  }).then(async (r) => { if (!r.ok) console.log('Resend error', r.status, await r.text()); });
  ctx.waitUntil(p);
}

const mailHtml = (lines, button) => `<!doctype html><html><body style="margin:0;background:#E9ECEE;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff">
<tr><td style="background:#383E42;padding:16px 24px;color:#fff;font-weight:700;letter-spacing:2px">BUILDING SUPPLY GUY · FIND A PRO</td></tr>
<tr><td style="padding:24px;font-size:16px;line-height:1.6;color:#1f2124">${lines.map((l) => `<p style="margin:0 0 14px">${l}</p>`).join('')}
${button ? `<p style="margin:20px 0"><a href="${esc(button[1])}" style="background:#FA121A;color:#fff;padding:12px 20px;font-weight:700;text-decoration:none;border-radius:3px;display:inline-block">${esc(button[0])}</a></p>` : ''}
<p style="margin:0">Rick Wedding<br>The Building Supply Guy</p></td></tr></table></body></html>`;

async function sendLoginLink(env, ctx, origin, email, role, redirect) {
  const t = token();
  await env.DB.prepare(`INSERT INTO dir_tokens (hash, kind, email, role, redirect, expires) VALUES (?,?,?,?,?,?)`)
    .bind(await sha256(t), 'login', email, role, redirect, now() + 30 * 60000).run();
  const link = `${origin}/api/directory/auth?t=${t}`;
  const what = role === 'admin' ? 'review directory listings' : 'edit your Find a Pro listing';
  await sendMail(env, ctx, email, 'Your sign-in link',
    `Use this link to ${what}. It works once and expires in 30 minutes:\n${link}\n\nIf you didn't ask for this, ignore this email.`,
    mailHtml([`Tap the button to ${what}. The link works once and expires in 30 minutes.`, `If you didn't ask for this, you can ignore this email.`], ['Sign in', link]));
}

/* ---------------- notifications ---------------- */
async function notifySubmitted(env, ctx, origin, row, isEdit) {
  const d = JSON.parse(row.pending || row.data || '{}');
  const where = `${d.city || ''}, ${d.state || ''}`;
  for (const a of admins(env)) {
    await sendMail(env, ctx, a, `${isEdit ? 'Listing changes' : 'New listing'} to approve: ${d.name}`,
      `${d.name} (${where}) ${isEdit ? 'changed their listing' : 'asked to join Find a Pro'}.\nReview it: ${origin}/directory/admin`,
      mailHtml([`<strong>${esc(d.name)}</strong> (${esc(where)}) ${isEdit ? 'changed their listing' : 'asked to join Find a Pro'}.`,
        `Nothing goes live until you approve it.`], ['Review listings', `${origin}/directory/admin`]));
  }
  const member = await isToolBeltMember(env, row.owner_email);
  const name = d.contact_name || 'there';
  const review = `I review every listing personally before it goes live on buildingsupplyguy.com, ${isEdit ? 'including changes' : 'so nothing shows yet'}. You'll get an email as soon as it's approved, usually within 24 hours.`;
  const text = [`Thanks, ${name}.`, review];
  const html = [`Thanks, ${esc(name)}.`, review];
  if (member === true) {
    const t = `And thank you for being an AI Tool Belt member. It means a lot to have you in the group. See you on the Thursday night calls.`;
    text.push(t); html.push(`<strong>${t}</strong>`);
  } else if (member === false) {
    text.push(TOOLBELT_PLUG_TEXT); html.push(...TOOLBELT_PLUG_HTML);
  }
  text.push(`To make changes later: ${origin}/directory/manage`);
  html.push(`Need to fix something? You can edit your listing any time.`);
  await sendMail(env, ctx, row.owner_email, isEdit ? 'We got your listing changes' : 'We got your Find a Pro listing',
    text.join('\n\n'), mailHtml(html, ['Edit my listing', `${origin}/directory/manage`]));
}

/* ---------------- AI Tool Belt ---------------- */
const TOOLBELT_URL = 'https://aitoolbelt.buildingsupplyguy.com/';
const TOOLBELT_PLUG_TEXT = `One shameless plug while you wait: I run the AI Tool Belt, a training group and community for outdoor-living pros. Members learn to use AI for quotes, follow-ups and marketing, get comfortable on camera, and join a live call with me every Thursday at 8 pm Eastern (Replay Available). Founding members pay $365 a year, and that price is locked in for life. Take a look: ${TOOLBELT_URL}`;
const TOOLBELT_PLUG_HTML = [
  `<span style="display:block;border-top:1px solid #E9ECEE;padding-top:14px"><strong>One shameless plug while you wait.</strong> I run the <strong>AI Tool Belt</strong>, a training group and community for outdoor-living pros. Members learn to use AI for quotes, follow-ups and marketing, get comfortable on camera, and join a live call with me every Thursday at 8 pm Eastern (Replay Available).</span>`,
  `Founding members pay $365 a year, and that price is locked in for life. <a href="${TOOLBELT_URL}" style="color:#FA121A;font-weight:700">See what's inside the AI Tool Belt &rarr;</a>`,
];

// true = member, false = not a member, null = couldn't check (then the email has neither the thank-you nor the plug).
async function isToolBeltMember(env, email) {
  if (!env.TOOLBELT || !email) return null;
  try { return !!(await env.TOOLBELT.isMember(email)); }
  catch (e) { console.log('AI Tool Belt member check failed', e.message); return null; }
}

/* ---------------- bunny.net ---------------- */
async function bunny(env, method, path, body) {
  if (!env.BUNNY_STREAM_API_KEY || !env.BUNNY_LIBRARY_ID) throw new HttpError(503, 'Video uploads are not set up yet.');
  const res = await fetch(`https://video.bunnycdn.com/library/${env.BUNNY_LIBRARY_ID}${path}`, {
    method, headers: { AccessKey: env.BUNNY_STREAM_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpError(502, data?.Message || `bunny.net error ${res.status}`);
  return data;
}
const bunnyDelete = (env, ctx, vid) => vid && ctx.waitUntil(bunny(env, 'DELETE', `/videos/${vid}`).catch((e) => console.log('bunny delete', e.message)));

/* ---------------- access to one listing ---------------- */
async function getListing(env, id) {
  const row = await env.DB.prepare(`SELECT * FROM dir_listings WHERE id=?`).bind(id).first();
  if (!row) throw new HttpError(404, 'Listing not found.');
  return row;
}

// The contractor can change their listing with the upload key (just after submitting) or by signing in.
async function canEdit(request, env, row, url) {
  const key = url.searchParams.get('key') || request.headers.get('x-upload-key');
  if (key && row.upload_key && row.upload_key_exp > now() && (await sha256(key)) === row.upload_key) return true;
  const u = await currentUser(request, env);
  return !!u && (u.admin || u.email === row.owner_email);
}

/* ---------------- handlers ---------------- */
async function search(env, url) {
  const p = url.searchParams;
  const where = [`status='approved'`];
  const args = [];
  const trade = p.get('trade');
  if (TRADE_KEYS.has(trade)) { where.push(`trades LIKE ?`); args.push(`%|${trade}|%`); }
  const state = String(p.get('state') || '').toUpperCase();
  if (STATE_NAME[state]) { where.push(`state=?`); args.push(state); }
  const city = oneLine(p.get('city'), 80).toLowerCase();
  if (city) { where.push(`(city_key=? OR lower(service_area) LIKE ?)`); args.push(city, `%${city}%`); }
  const q = oneLine(p.get('q'), 80).toLowerCase();
  if (q) { where.push(`(lower(name) LIKE ? OR lower(data) LIKE ?)`); args.push(`%${q}%`, `%${q}%`); }
  const page = Math.max(1, Math.min(100, Number(p.get('page')) || 1));
  const sql = `FROM dir_listings WHERE ${where.join(' AND ')}`;
  const [count, rows] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n ${sql}`).bind(...args).first(),
    env.DB.prepare(`SELECT id, slug, data, video_id, city_key ${sql}
      ORDER BY ${city ? `(city_key=?) DESC,` : ''} (video_id IS NOT NULL) DESC, approved_at DESC LIMIT ? OFFSET ?`)
      .bind(...args, ...(city ? [city] : []), PAGE_SIZE, (page - 1) * PAGE_SIZE).all(),
  ]);
  const ids = rows.results.map((r) => r.id);
  const pics = {};
  if (ids.length) {
    const { results } = await env.DB.prepare(`SELECT id, listing_id, kind FROM dir_photos WHERE approved=1 AND listing_id IN (${ids.map(() => '?').join(',')}) ORDER BY position, created_at`).bind(...ids).all();
    for (const ph of results) (pics[ph.listing_id] ||= []).push({ id: ph.id, kind: ph.kind });
  }
  const results = rows.results.map((r) => {
    const d = JSON.parse(r.data);
    const ph = pics[r.id] || [];
    const cover = ph.find((x) => x.kind === 'work');
    const logo = ph.find((x) => x.kind === 'logo');
    return {
      url: `/pros/${r.slug}`, name: d.name, trades: d.trades.map((t) => TRADE_NAME[t]).filter(Boolean), city: d.city, state: d.state,
      phone: d.show_phone ? d.phone : '', about: d.about.slice(0, 160), has_video: !!r.video_id,
      photo: cover ? `/directory/photo/${cover.id}` : '', logo: logo ? `/directory/photo/${logo.id}` : '',
      photo_count: ph.filter((x) => x.kind === 'work').length,
      badges: [LICENSE_BADGE[licenseStatus(d)], d.insured && 'Insured', d.free_estimates && 'Free estimates'].filter(Boolean),
    };
  });
  return json({ total: count.n, page, pages: Math.max(1, Math.ceil(count.n / PAGE_SIZE)), results }, 200);
}

async function cities(env, url) {
  const state = String(url.searchParams.get('state') || '').toUpperCase();
  const { results } = await env.DB.prepare(`SELECT city, state, COUNT(*) AS n FROM dir_listings WHERE status='approved' ${STATE_NAME[state] ? 'AND state=?' : ''} GROUP BY city_key, state ORDER BY n DESC, city LIMIT 300`)
    .bind(...(STATE_NAME[state] ? [state] : [])).all();
  return json({ cities: results });
}

async function create(request, env, ctx, url) {
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const b = await request.json().catch(() => ({}));
  if (b.company_website) return json({ ok: true, id: 'x', key: 'x' }); // honeypot: people never see this box
  if (!yes(b.agree)) throw new HttpError(400, 'Please check the box to confirm your information and media are yours to share.');
  const { data, errors } = normalize(b);
  if (errors.length) throw new HttpError(400, `Please fill in: ${errors.join(', ')}.`);
  await limit(env, `submit:${ip}`, 5, DAY);
  const id = rid('l_');
  const key = token();
  await env.DB.prepare(`INSERT INTO dir_listings (id, status, owner_email, pending, name, created_at, updated_at, upload_key, upload_key_exp)
    VALUES (?,?,?,?,?,?,?,?,?)`).bind(id, 'pending', data.email, JSON.stringify(data), data.name, now(), now(), await sha256(key), now() + 3 * 3600000).run();
  return json({ ok: true, id, key });
}

async function update(request, env, url, id) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  const b = await request.json().catch(() => ({}));
  const { data, errors } = normalize({ ...b, email: b.email || row.owner_email });
  if (errors.length) throw new HttpError(400, `Please fill in: ${errors.join(', ')}.`);
  const key = token();
  await env.DB.prepare(`UPDATE dir_listings SET pending=?, owner_email=?, status=CASE WHEN status='rejected' THEN 'pending' ELSE status END,
    updated_at=?, upload_key=?, upload_key_exp=? WHERE id=?`).bind(JSON.stringify(data), data.email, now(), await sha256(key), now() + 3 * 3600000, id).run();
  return json({ ok: true, id, key });
}

async function editView(request, env, url, id) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  const photos = await photosFor(env, id, { approvedOnly: false });
  return json({
    id, status: row.status, data: JSON.parse(row.pending || row.data), waiting: !!row.pending || row.status === 'pending',
    photos, video: embedUrl(env, row.pending_video_id || row.video_id), video_pending: !!row.pending_video_id, url: row.slug && row.status === 'approved' ? `/pros/${row.slug}` : '',
  });
}

async function uploadPhoto(request, env, url, id) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  const kind = url.searchParams.get('kind') === 'logo' ? 'logo' : 'work';
  const type = request.headers.get('content-type') || '';
  if (!/^image\/(jpeg|png|webp)$/.test(type)) throw new HttpError(400, 'Photos must be JPEG, PNG or WebP.');
  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > MAX_PHOTO_BYTES) throw new HttpError(400, 'That photo is too large.');
  if (kind === 'work') {
    const c = await env.DB.prepare(`SELECT COUNT(*) AS n FROM dir_photos WHERE listing_id=? AND kind='work'`).bind(id).first();
    if (c.n >= MAX_PHOTOS) throw new HttpError(400, `You can have up to ${MAX_PHOTOS} work photos. Remove one first.`);
  }
  const pid = rid('ph_');
  const stmts = [];
  // A new logo replaces any logo that hasn't been approved yet.
  if (kind === 'logo') stmts.push(env.DB.prepare(`DELETE FROM dir_photos WHERE listing_id=? AND kind='logo' AND approved=0`).bind(id));
  const pos = await env.DB.prepare(`SELECT COALESCE(MAX(position),0)+1 AS p FROM dir_photos WHERE listing_id=?`).bind(id).first();
  stmts.push(env.DB.prepare(`INSERT INTO dir_photos (id, listing_id, kind, approved, position, mime, bytes, created_at) VALUES (?,?,?,?,?,?,?,?)`)
    .bind(pid, id, kind, 0, pos.p, type, bytes, now()));
  await env.DB.batch(stmts);
  return json({ ok: true, id: pid, url: `/directory/photo/${pid}` });
}

async function deletePhoto(request, env, url, id, pid) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  await env.DB.prepare(`DELETE FROM dir_photos WHERE id=? AND listing_id=?`).bind(pid, id).run();
  return json({ ok: true });
}

async function servePhoto(request, env, pid) {
  const ph = await env.DB.prepare(`SELECT p.*, l.owner_email FROM dir_photos p JOIN dir_listings l ON l.id=p.listing_id WHERE p.id=?`).bind(pid).first();
  if (!ph) return new Response('Not found', { status: 404 });
  if (!ph.approved) {
    const u = await currentUser(request, env);
    if (!u || !(u.admin || u.email === ph.owner_email)) return new Response('Not found', { status: 404 });
  }
  const bytes = ph.bytes instanceof ArrayBuffer ? ph.bytes : new Uint8Array(ph.bytes);
  return new Response(bytes, {
    headers: { 'content-type': ph.mime || 'image/jpeg', 'cache-control': ph.approved ? 'public, max-age=86400' : 'private, no-store' },
  });
}

async function startVideo(request, env, ctx, url, id) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  const d = JSON.parse(row.pending || row.data);
  const video = await bunny(env, 'POST', '/videos', { title: `Find a Pro: ${d.name} (${d.city}, ${d.state}) ${id}` });
  bunnyDelete(env, ctx, row.pending_video_id); // only one video waits for approval at a time
  await env.DB.prepare(`UPDATE dir_listings SET pending_video_id=?, updated_at=? WHERE id=?`).bind(video.guid, now(), id).run();
  const expire = Math.floor(now() / 1000) + 6 * 3600;
  const signature = await sha256(`${env.BUNNY_LIBRARY_ID}${env.BUNNY_STREAM_API_KEY}${expire}${video.guid}`);
  return json({ videoId: video.guid, libraryId: env.BUNNY_LIBRARY_ID, expire, signature, endpoint: 'https://video.bunnycdn.com/tusupload' });
}

async function removePendingVideo(request, env, ctx, url, id) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  bunnyDelete(env, ctx, row.pending_video_id);
  await env.DB.prepare(`UPDATE dir_listings SET pending_video_id=NULL WHERE id=?`).bind(id).run();
  return json({ ok: true });
}

async function submitted(request, env, ctx, url, id) {
  const row = await getListing(env, id);
  if (!(await canEdit(request, env, row, url))) throw new HttpError(401, 'Please sign in to edit this listing.');
  // One notification per few minutes per listing, however many times the button is pressed.
  if (row.submitted_at && now() - row.submitted_at < 5 * 60000) return json({ ok: true });
  await env.DB.prepare(`UPDATE dir_listings SET submitted_at=? WHERE id=?`).bind(now(), id).run();
  await notifySubmitted(env, ctx, url.origin, row, row.status !== 'pending');
  return json({ ok: true });
}

async function login(request, env, ctx, url) {
  const b = await request.json().catch(() => ({}));
  const email = oneLine(b.email, 200).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Please enter a valid email.');
  await limit(env, `login:${email}`, 5, 3600000);
  const isAdmin = admins(env).includes(email);
  if (b.admin && isAdmin) {
    await sendLoginLink(env, ctx, url.origin, email, 'admin', { crm: '/crm', dashboard: '/dashboard' }[b.next] || '/directory/admin');
  } else {
    const has = await env.DB.prepare(`SELECT id FROM dir_listings WHERE owner_email=? LIMIT 1`).bind(email).first();
    if (has || isAdmin) await sendLoginLink(env, ctx, url.origin, email, isAdmin ? 'admin' : 'owner', '/directory/manage');
  }
  // Same answer either way, so nobody can check which emails have listings.
  return json({ ok: true, message: 'If that email has a listing, a sign-in link is on its way. Check your inbox.' });
}

async function auth(env, url) {
  const t = url.searchParams.get('t') || '';
  const h = await sha256(t);
  const row = await env.DB.prepare(`SELECT * FROM dir_tokens WHERE hash=? AND kind='login' AND expires>?`).bind(h, now()).first();
  if (!row) return Response.redirect(`${url.origin}/directory/manage?expired=1`, 302);
  const s = token();
  const days = 30;
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM dir_tokens WHERE hash=?`).bind(h),
    env.DB.prepare(`DELETE FROM dir_tokens WHERE expires<?`).bind(now()),
    env.DB.prepare(`INSERT INTO dir_tokens (hash, kind, email, role, redirect, expires) VALUES (?,?,?,?,?,?)`)
      .bind(await sha256(s), 'session', row.email, row.role, null, now() + days * DAY),
  ]);
  return new Response(null, {
    status: 302,
    headers: { Location: row.redirect || '/directory/manage', 'Set-Cookie': `${COOKIE}=${s}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${days * 86400}` },
  });
}

async function me(request, env) {
  const u = await currentUser(request, env);
  if (!u) return json({ signed_in: false });
  const { results } = await env.DB.prepare(`SELECT id, slug, status, name, pending IS NOT NULL AS has_changes FROM dir_listings WHERE owner_email=? ORDER BY created_at`).bind(u.email).all();
  return json({ signed_in: true, email: u.email, admin: u.admin, listings: results });
}

async function logout(request, env) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)bsg_dir=([^;]+)/);
  if (m) await env.DB.prepare(`DELETE FROM dir_tokens WHERE hash=?`).bind(await sha256(m[1])).run();
  return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
}

/* ---------------- admin ---------------- */
export async function requireAdmin(request, env) {
  const u = await currentUser(request, env);
  if (!u?.admin) throw new HttpError(401, 'Admins only. Please sign in.');
  return u;
}

async function adminList(env, url) {
  const tab = url.searchParams.get('tab') || 'pending';
  const where = {
    pending: `status='pending'`,
    changes: `status IN ('approved','hidden') AND (pending IS NOT NULL OR pending_video_id IS NOT NULL OR EXISTS (SELECT 1 FROM dir_photos p WHERE p.listing_id=dir_listings.id AND p.approved=0))`,
    live: `status='approved'`, rejected: `status='rejected'`, hidden: `status='hidden'`,
  }[tab] || `status='pending'`;
  const { results } = await env.DB.prepare(`SELECT * FROM dir_listings WHERE ${where} ORDER BY updated_at DESC LIMIT 100`).all();
  const counts = await env.DB.prepare(`SELECT
    SUM(status='pending') AS pending, SUM(status='approved') AS live, SUM(status='rejected') AS rejected, SUM(status='hidden') AS hidden,
    SUM(status IN ('approved','hidden') AND (pending IS NOT NULL OR pending_video_id IS NOT NULL OR EXISTS (SELECT 1 FROM dir_photos p WHERE p.listing_id=dir_listings.id AND p.approved=0))) AS changes
    FROM dir_listings`).first();
  const listings = [];
  for (const r of results) {
    listings.push({
      id: r.id, status: r.status, slug: r.slug, owner_email: r.owner_email, created_at: r.created_at, updated_at: r.updated_at,
      live: r.data ? JSON.parse(r.data) : null, pending: r.pending ? JSON.parse(r.pending) : null, reject_note: r.reject_note,
      photos: await photosFor(env, r.id, { approvedOnly: false }),
      video: embedUrl(env, r.video_id), pending_video: embedUrl(env, r.pending_video_id),
    });
  }
  return json({ tab, counts, listings, trades: Object.fromEntries(TRADES), video_ready: !!(env.BUNNY_STREAM_API_KEY && env.BUNNY_LIBRARY_ID) });
}

async function adminAction(env, ctx, url, id, action, b) {
  const row = await getListing(env, id);
  const origin = url.origin;
  if (action === 'approve') {
    const d = JSON.parse(row.pending || row.data);
    const slug = row.slug || await uniqueSlug(env, d, id);
    if (row.pending_video_id) bunnyDelete(env, ctx, row.video_id);
    const firstTime = row.status !== 'approved' && row.status !== 'hidden';
    await env.DB.batch([
      env.DB.prepare(`UPDATE dir_listings SET status=CASE WHEN status='hidden' THEN 'hidden' ELSE 'approved' END, slug=?, data=?, pending=NULL,
        name=?, trades=?, city=?, city_key=?, state=?, service_area=?, video_id=COALESCE(pending_video_id, video_id), pending_video_id=NULL,
        reject_note=NULL, approved_at=COALESCE(approved_at, ?), updated_at=? WHERE id=?`)
        .bind(slug, JSON.stringify(d), d.name, `|${d.trades.join('|')}|`, d.city, d.city.toLowerCase(), d.state, d.service_area, now(), now(), id),
      // A newly approved logo replaces the old one.
      env.DB.prepare(`DELETE FROM dir_photos WHERE listing_id=? AND kind='logo' AND approved=1 AND EXISTS (SELECT 1 FROM dir_photos q WHERE q.listing_id=? AND q.kind='logo' AND q.approved=0)`).bind(id, id),
      env.DB.prepare(`UPDATE dir_photos SET approved=1 WHERE listing_id=?`).bind(id),
    ]);
    const link = `${origin}/pros/${slug}`;
    await sendMail(env, ctx, row.owner_email, firstTime ? `You're live on Building Supply Guy` : 'Your listing changes are live',
      `${firstTime ? 'Your listing is approved and live' : 'Your changes are approved and live'}: ${link}\n\nShare the link with customers. To make changes: ${origin}/directory/manage`,
      mailHtml([firstTime ? `Good news: your Find a Pro listing for <strong>${esc(d.name)}</strong> is approved and live.` : `Your changes to <strong>${esc(d.name)}</strong> are approved and live.`,
        `Share the link with customers, on your website, or in your email signature. Homeowners can find you by searching ${esc(d.city)}, ${esc(STATE_NAME[d.state] || d.state)}.`],
      ['See my listing', link]));
    return json({ ok: true, url: `/pros/${slug}` });
  }
  if (action === 'reject') {
    const note = clean(b.note, 1000);
    const d = JSON.parse(row.pending || row.data);
    if (row.status === 'pending' || row.status === 'rejected') {
      await env.DB.prepare(`UPDATE dir_listings SET status='rejected', reject_note=?, updated_at=? WHERE id=?`).bind(note, now(), id).run();
    } else {
      // Rejecting changes to a live listing: drop the changes, keep the live listing as it was.
      bunnyDelete(env, ctx, row.pending_video_id);
      await env.DB.batch([
        env.DB.prepare(`UPDATE dir_listings SET pending=NULL, pending_video_id=NULL, updated_at=? WHERE id=?`).bind(now(), id),
        env.DB.prepare(`DELETE FROM dir_photos WHERE listing_id=? AND approved=0`).bind(id),
      ]);
    }
    await sendMail(env, ctx, row.owner_email, 'About your Find a Pro listing',
      `Thanks for sending your listing for ${d.name}. I couldn't approve it as it is.${note ? `\n\n${note}` : ''}\n\nYou can fix it and send it again: ${origin}/directory/manage`,
      mailHtml([`Thanks for sending your listing for <strong>${esc(d.name)}</strong>. I couldn't approve it as it is.`,
        ...(note ? [`<em>${esc(note).replace(/\n/g, '<br>')}</em>`] : []), `You can fix it and send it again.`], ['Edit my listing', `${origin}/directory/manage`]));
    return json({ ok: true });
  }
  if (action === 'hide' || action === 'unhide') {
    if (!row.data) throw new HttpError(400, 'This listing was never approved.');
    await env.DB.prepare(`UPDATE dir_listings SET status=?, updated_at=? WHERE id=?`).bind(action === 'hide' ? 'hidden' : 'approved', now(), id).run();
    return json({ ok: true });
  }
  if (action === 'remove-video') {
    const which = b.which === 'live' ? 'video_id' : 'pending_video_id';
    bunnyDelete(env, ctx, row[which]);
    await env.DB.prepare(`UPDATE dir_listings SET ${which}=NULL WHERE id=?`).bind(id).run();
    return json({ ok: true });
  }
  throw new HttpError(404, 'Unknown action.');
}

async function adminDelete(env, ctx, id) {
  const row = await getListing(env, id);
  bunnyDelete(env, ctx, row.video_id);
  bunnyDelete(env, ctx, row.pending_video_id);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM dir_photos WHERE listing_id=?`).bind(id),
    env.DB.prepare(`DELETE FROM dir_listings WHERE id=?`).bind(id),
  ]);
  return json({ ok: true });
}

/* ---------------- listing page (server-rendered for Google) ---------------- */
const icon = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  web: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.6 15.6 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3zm.8 2h3a15.6 15.6 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.4-3.6C8.9 5.5 8.4 6.7 8.1 8zM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h3a8 8 0 0 1-4.4 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
};
const telHref = (p) => `tel:${p.replace(/[^\d+]/g, '')}`;

function listingHtml(v) {
  const badges = [LICENSE_BADGE[v.license_status], v.insured && 'Insured', v.bonded && 'Bonded', v.free_estimates && 'Free estimates', v.financing && 'Financing available']
    .filter(Boolean).map((b) => `<span class="dir-badge">${icon.check}${esc(b)}</span>`).join('');
  const where = `${esc(v.city)}, ${esc(v.state)}`;
  const years = v.year_started ? new Date().getFullYear() - v.year_started : 0;
  const facts = [
    ['Based in', v.address ? `${esc(v.address)}, ${where} ${esc(v.zip)}` : where],
    v.service_area && ['Service area', esc(v.service_area)],
    v.year_started && ['In business since', `${v.year_started}${years > 0 ? ` (${years} year${years === 1 ? '' : 's'})` : ''}`],
    v.hours && ['Hours', esc(v.hours)],
    v.license_status && ['License', {
      licensed: `Licensed${v.license_number ? ` · #${esc(v.license_number)}` : ''}`,
      registered: `Registered with the state${v.license_number ? ` · #${esc(v.license_number)}` : ''}`,
      not_required: `Not required for this work where they're based (${esc(v.state_name || v.state)})`,
    }[v.license_status]],
    v.warranty && ['Warranty', esc(v.warranty)],
    v.brands && ['Brands &amp; materials', esc(v.brands)],
  ].filter(Boolean);
  const social = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['google', 'Google reviews']]
    .filter(([k]) => v.social[k]).map(([k, l]) => `<a href="${esc(v.social[k])}" rel="nofollow noopener" target="_blank">${l}</a>`).join('');
  const initials = v.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return `
<nav class="dir-crumbs" aria-label="Breadcrumb"><a href="/directory">Find a Pro</a> <span>›</span> <a href="/directory?state=${esc(v.state)}">${esc(v.state_name || v.state)}</a> <span>›</span> <a href="/directory?state=${esc(v.state)}&amp;city=${encodeURIComponent(v.city)}">${esc(v.city)}</a></nav>
<header class="dir-profile-head">
  ${v.logo ? `<img class="dir-logo" src="${esc(v.logo)}" alt="${esc(v.name)} logo" width="112" height="112">` : `<div class="dir-logo dir-logo-blank" aria-hidden="true">${esc(initials)}</div>`}
  <div class="dir-profile-title">
    <p class="dir-trades">${v.trades.map(esc).join(' · ')}</p>
    <h1>${esc(v.name)}</h1>
    <p class="dir-where">${icon.pin}${where}${v.contact_name ? ` · Ask for ${esc(v.contact_name)}` : ''}</p>
    ${badges ? `<div class="dir-badges">${badges}</div>` : ''}
  </div>
  <div class="dir-actions">
    ${v.phone ? `<a class="dir-btn dir-btn-red" href="${telHref(v.phone)}">${icon.phone}${esc(v.phone)}</a>` : ''}
    ${v.website ? `<a class="dir-btn" href="${esc(v.website)}" rel="nofollow noopener" target="_blank">${icon.web}Website</a>` : ''}
    ${v.email ? `<a class="dir-btn" href="mailto:${esc(v.email)}">${icon.mail}Email</a>` : ''}
  </div>
</header>
<div class="dir-profile-body">
  <div class="dir-main">
    ${v.video ? `<section class="dir-video"><h2>Meet ${esc(v.contact_name || v.name)}</h2><div class="dir-video-frame"><iframe src="${esc(v.video)}" loading="lazy" title="Video intro from ${esc(v.name)}" allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture" allowfullscreen></iframe></div></section>` : ''}
    <section><h2>About ${esc(v.name)}</h2>${v.about.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('')}</section>
    ${v.photos.length ? `<section><h2>Recent work</h2><div class="dir-gallery" data-n="${v.photos.length}">${v.photos.map((p, i) => `<a href="${esc(p)}" class="dir-shot" data-i="${i}"><img src="${esc(p)}" alt="Project by ${esc(v.name)}, photo ${i + 1}" loading="lazy"></a>`).join('')}</div></section>` : ''}
    ${v.services.length ? `<section><h2>Services</h2><ul class="dir-services">${v.services.map((s) => `<li>${icon.check}${esc(s)}</li>`).join('')}</ul></section>` : ''}
  </div>
  <aside class="dir-side">
    <div class="dir-card"><h2>Details</h2><dl>${facts.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${social ? `<div class="dir-social">${social}</div>` : ''}</div>
    <div class="dir-card dir-tip"><p class="dir-kicker">BEFORE YOU HIRE</p><p>Get it in writing, check the license and insurance yourself, and compare at least two quotes.</p><a href="/new-deck-where-do-i-even-start">Questions to ask every contractor →</a></div>
  </aside>
</div>
<p class="dir-fine">Listings are reviewed by Building Supply Guy before they go live. Building Supply Guy does not endorse or guarantee any contractor. Information is provided by the business. Is this your business? <a href="/directory/manage">Edit this listing</a>.</p>`;
}

async function listingPage(request, env, url, slug) {
  const row = await env.DB.prepare(`SELECT * FROM dir_listings WHERE slug=? AND status='approved'`).bind(slug).first();
  const shell = await env.ASSETS.fetch(new Request(`${url.origin}/directory/listing`));
  if (!row) {
    const nf = await env.ASSETS.fetch(new Request(`${url.origin}/404`));
    return new Response(nf.body, { status: 404, headers: nf.headers });
  }
  const v = publicView(env, row, await photosFor(env, row.id, { approvedOnly: true }));
  const title = `${v.name} | ${v.trades[0] || 'Outdoor Living Pro'} in ${v.city}, ${v.state} | Building Supply Guy`;
  const desc = `${v.name}: ${v.trades.join(', ')} serving ${v.city}, ${v.state_name || v.state}${v.service_area ? ' and nearby' : ''}. ${v.about}`.slice(0, 158);
  const canonical = `${url.origin}/pros/${v.slug}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: v.name, url: canonical,
    description: v.about.slice(0, 500), telephone: v.phone || undefined, sameAs: [v.website, ...Object.values(v.social)].filter(Boolean),
    address: { '@type': 'PostalAddress', addressLocality: v.city, addressRegion: v.state, streetAddress: v.address || undefined, postalCode: v.zip || undefined, addressCountry: 'US' },
    areaServed: v.service_area || `${v.city}, ${v.state}`, image: [v.logo, ...v.photos].filter(Boolean).map((p) => `${url.origin}${p}`),
    foundingDate: v.year_started ? String(v.year_started) : undefined,
  };
  const image = v.photos[0] || v.logo;
  const res = new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(title); } })
    .on('meta[name="description"]', { element(e) { e.setAttribute('content', desc); } })
    .on('meta[property="og:title"]', { element(e) { e.setAttribute('content', title); } })
    .on('meta[property="og:description"]', { element(e) { e.setAttribute('content', desc); } })
    .on('meta[property="og:url"]', { element(e) { e.setAttribute('content', canonical); } })
    .on('meta[property="og:image"]', { element(e) { if (image) e.setAttribute('content', `${url.origin}${image}`); } })
    .on('meta[name="robots"]', { element(e) { e.remove(); } })
    .on('head', { element(e) { e.append(`<link rel="canonical" href="${esc(canonical)}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`, { html: true }); } })
    .on('#listing-root', { element(e) { e.setInnerContent(listingHtml(v), { html: true }); } })
    .transform(shell);
  return new Response(res.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

// Adds every live listing to the sitemap.
async function sitemap(env, url) {
  const res = await env.ASSETS.fetch(new Request(`${url.origin}/sitemap.xml`));
  let xml = await res.text();
  try {
    await ensureSchema(env);
    const { results } = await env.DB.prepare(`SELECT slug FROM dir_listings WHERE status='approved' ORDER BY approved_at`).all();
    const extra = results.map((r) => `  <url><loc>https://buildingsupplyguy.com/pros/${r.slug}</loc></url>`).join('\n');
    if (extra) xml = xml.replace('</urlset>', `${extra}\n</urlset>`);
  } catch (e) { console.log('sitemap', e.message); }
  return new Response(xml, { headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=3600' } });
}

/* ---------------- router ---------------- */
async function route(request, env, ctx, url, path, m) {
    let r;
    if ((r = path.match(/^\/pros\/([a-z0-9-]{1,90})$/)) && m === 'GET') return listingPage(request, env, url, r[1]);
    if ((r = path.match(/^\/directory\/photo\/(ph_[a-z0-9]+)$/)) && m === 'GET') return servePhoto(request, env, r[1]);
    if (path === '/api/directory/search' && m === 'GET') return search(env, url);
    if (path === '/api/directory/cities' && m === 'GET') return cities(env, url);
    if (path === '/api/directory/config' && m === 'GET') return json({ video: !!(env.BUNNY_STREAM_API_KEY && env.BUNNY_LIBRARY_ID), max_photos: MAX_PHOTOS });
    if (path === '/api/directory/listings' && m === 'POST') return create(request, env, ctx, url);
    if (path === '/api/directory/login' && m === 'POST') return login(request, env, ctx, url);
    if (path === '/api/directory/auth' && m === 'GET') return auth(env, url);
    if (path === '/api/directory/me' && m === 'GET') return me(request, env);
    if (path === '/api/directory/logout' && m === 'POST') return logout(request, env);
    if ((r = path.match(/^\/api\/directory\/listings\/(l_[a-z0-9]+)$/))) {
      if (m === 'GET') return editView(request, env, url, r[1]);
      if (m === 'PUT') return update(request, env, url, r[1]);
    }
    if ((r = path.match(/^\/api\/directory\/listings\/(l_[a-z0-9]+)\/photos$/)) && m === 'POST') return uploadPhoto(request, env, url, r[1]);
    if ((r = path.match(/^\/api\/directory\/listings\/(l_[a-z0-9]+)\/photos\/(ph_[a-z0-9]+)$/)) && m === 'DELETE') return deletePhoto(request, env, url, r[1], r[2]);
    if ((r = path.match(/^\/api\/directory\/listings\/(l_[a-z0-9]+)\/video$/))) {
      if (m === 'POST') return startVideo(request, env, ctx, url, r[1]);
      if (m === 'DELETE') return removePendingVideo(request, env, ctx, url, r[1]);
    }
    if ((r = path.match(/^\/api\/directory\/listings\/(l_[a-z0-9]+)\/submitted$/)) && m === 'POST') return submitted(request, env, ctx, url, r[1]);
    if (path.startsWith('/api/directory/admin/')) {
      await requireAdmin(request, env);
      if (path === '/api/directory/admin/listings' && m === 'GET') return adminList(env, url);
      if ((r = path.match(/^\/api\/directory\/admin\/listings\/(l_[a-z0-9]+)\/([a-z-]+)$/)) && m === 'POST') {
        return adminAction(env, ctx, url, r[1], r[2], await request.json().catch(() => ({})));
      }
      if ((r = path.match(/^\/api\/directory\/admin\/listings\/(l_[a-z0-9]+)$/)) && m === 'DELETE') return adminDelete(env, ctx, r[1]);
      if ((r = path.match(/^\/api\/directory\/admin\/photos\/(ph_[a-z0-9]+)$/)) && m === 'DELETE') {
        await env.DB.prepare(`DELETE FROM dir_photos WHERE id=?`).bind(r[1]).run();
        return json({ ok: true });
      }
    }
    return json({ error: 'Not found' }, 404);
}

export async function handleDirectory(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const m = request.method;
  if (path === '/sitemap.xml') return sitemap(env, url);
  const isDir = path.startsWith('/api/directory/') || path.startsWith('/pros/') || path.startsWith('/directory/photo/');
  if (!isDir) return null;
  try {
    // Changes must come from this site's own pages.
    if (m !== 'GET' && m !== 'HEAD') {
      const from = request.headers.get('origin');
      if (from && from !== url.origin) throw new HttpError(403, 'Not allowed.');
    }
    await ensureSchema(env);
    return await route(request, env, ctx, url, path, m);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.log('directory error', e.stack || e.message);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
}
