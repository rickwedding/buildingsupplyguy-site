// Cloudflare Worker: serves the static site from ./dist and handles newsletter signups.
// POST /api/subscribe  { email, project, timeline, first_name?, company? }  -> adds the person to
//   Resend Contacts (properties: project, timeline, source) and sends a welcome email built for
//   their project: a game plan if they're planning, a care checklist if it's already built.
// POST /api/estimate   { email, tool, path, inputs, results, subscribe? } -> emails someone the
//   numbers they ran in a calculator, and adds them to the list if they ticked the box.
// Email content lives in worker/projects.js.
//
// Settings (Cloudflare -> Workers & Pages -> buildingsupplyguy-site -> Settings -> Variables and Secrets):
//   RESEND_API_KEY     (Secret, required)  Resend API key with Full access
//   RESEND_SEGMENT_ID  (optional)          Resend segment to add new subscribers to
//   WELCOME_FROM       (optional)          default: Rick Wedding <rick@buildingsupplyguy.com>
//   WELCOME_REPLY_TO   (optional)          where replies to the welcome email go

import { PROJECTS, TIMELINES, QUESTIONS } from './projects.js';
import { handleDirectory } from './directory.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

async function resend(env, path, body) {
  return fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// Unsubscribe links carry a signed token so nobody can unsubscribe someone else.
async function unsubscribeToken(env, email) {
  const secret = env.UNSUBSCRIBE_SECRET || env.RESEND_API_KEY || '';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`unsubscribe:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(email));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 32);
}

async function unsubscribeUrl(env, origin, email) {
  const t = await unsubscribeToken(env, email);
  return `${origin}/unsubscribe?e=${encodeURIComponent(email)}&t=${t}`;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function page(title, body) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${escapeHtml(title)} | Building Supply Guy</title>
<style>body{margin:0;background:#383e42;color:#fff;font:18px/1.6 Arial,Helvetica,sans-serif}
main{max-width:560px;margin:12vh auto;padding:0 24px}h1{font-size:30px;line-height:1.25;margin:0 0 16px}
p{color:#e6e8ea}button{background:#e30613;color:#fff;border:0;border-radius:3px;padding:14px 26px;font:700 20px Arial,Helvetica,sans-serif;cursor:pointer}
a{color:#fff}</style></head><body><main>${body}</main></body></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

async function unsubscribe(request, env) {
  const url = new URL(request.url);
  const email = String(url.searchParams.get('e') || '').trim().toLowerCase();
  const token = String(url.searchParams.get('t') || '');
  const valid = EMAIL_RE.test(email) && env.RESEND_API_KEY && token === (await unsubscribeToken(env, email));
  if (!valid) {
    return page('Link not valid', `<h1>This unsubscribe link isn't valid.</h1>
<p>It may have been cut off. To be removed from the list, just reply to any email from Rick and say "unsubscribe."</p>
<p><a href="/">Back to buildingsupplyguy.com</a></p>`);
  }
  if (request.method === 'POST') {
    const res = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ unsubscribed: true }),
    });
    if (!res.ok && res.status !== 404) {
      console.log('Resend unsubscribe error', res.status, await res.text());
      return page('Something went wrong', `<h1>Something went wrong.</h1>
<p>Please try again in a minute, or reply to any email from Rick and say "unsubscribe."</p>`);
    }
    return page('Unsubscribed', `<h1>You're unsubscribed.</h1>
<p>${escapeHtml(email)} won't get the Building Supply Guy newsletter anymore. Sorry to see you go.</p>
<p><a href="/">Back to buildingsupplyguy.com</a></p>`);
  }
  return page('Unsubscribe', `<h1>Unsubscribe from the Building Supply Guy newsletter?</h1>
<p>${escapeHtml(email)} will stop getting these emails.</p>
<form method="post"><button type="submit">Unsubscribe</button></form>
<p><a href="/">Never mind, take me to the site</a></p>`);
}

const SITE = 'https://buildingsupplyguy.com';
const ADDRESS = 'Building Supply Guy · 2621 Autumn Harvest Dr, Loveland, OH 45140';
const C = { dark: '#383E42', red: '#FA121A', gray: '#5D666C', light: '#F4F5F6', line: '#DDE1E4', text: '#1f2124' };
const F = 'font-family:Arial,Helvetica,sans-serif';

const track = (path, campaign) =>
  `${SITE}${path.split('#')[0]}${path.includes('?') ? '&' : '?'}utm_source=newsletter&utm_medium=email&utm_campaign=${campaign}${path.includes('#') ? '#' + path.split('#')[1] : ''}`;

function button(href, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 20px"><tr><td style="background:${C.red};border-radius:3px">
<a href="${href}" style="display:inline-block;padding:13px 22px;${F};font-size:16px;font-weight:700;color:#fff;text-decoration:none">${escapeHtml(label)}</a></td></tr></table>`;
}

function para(html) {
  return `<p style="margin:0 0 16px;${F};font-size:16px;line-height:1.6;color:${C.text}">${html}</p>`;
}

function box(kicker, inner) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 22px;background:${C.light};border-top:5px solid ${C.red}"><tr><td style="padding:20px 22px">
<div style="${F};font-size:12px;font-weight:700;letter-spacing:2px;color:${C.red};margin:0 0 12px">${escapeHtml(kicker)}</div>${inner}</td></tr></table>`;
}

function steps(list) {
  return list.map(([t, d], i) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr>
<td valign="top" style="width:34px"><div style="width:26px;height:26px;border-radius:13px;background:${C.dark};color:#fff;${F};font-size:14px;font-weight:700;text-align:center;line-height:26px">${i + 1}</div></td>
<td valign="top" style="${F};font-size:15px;line-height:1.5;color:${C.text}"><strong>${escapeHtml(t)}</strong><br>${escapeHtml(d)}</td></tr></table>`).join('');
}

function bullets(list) {
  return list.map((q) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 9px"><tr>
<td valign="top" style="width:26px;${F};font-size:16px;line-height:1.5;color:${C.red}">&#9744;</td>
<td style="${F};font-size:15px;line-height:1.5;color:${C.text}">${escapeHtml(q)}</td></tr></table>`).join('');
}

function rows(list) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${list.map(([a, b]) => `<tr>
<td valign="top" style="padding:8px 12px 8px 0;border-bottom:1px solid ${C.line};${F};font-size:15px;font-weight:700;color:${C.dark};width:30%">${escapeHtml(a)}</td>
<td valign="top" style="padding:8px 0;border-bottom:1px solid ${C.line};${F};font-size:15px;line-height:1.5;color:${C.text}">${escapeHtml(b)}</td></tr>`).join('')}</table>`;
}

function layout(preheader, body, footerNote, unsubUrl) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#E9ECEE">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E9ECEE"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td style="background:${C.dark};padding:18px 28px"><a href="${SITE}" style="${F};font-size:18px;font-weight:700;letter-spacing:2px;color:#fff;text-decoration:none">BUILDING SUPPLY GUY</a></td></tr>
<tr><td style="padding:28px 28px 8px">${body}</td></tr>
<tr><td style="padding:18px 28px 26px;border-top:1px solid ${C.line};${F};font-size:12px;line-height:1.6;color:${C.gray}">
${escapeHtml(footerNote)}<br>${escapeHtml(ADDRESS)}${unsubUrl ? `<br><a href="${unsubUrl}" style="color:${C.gray}">Unsubscribe</a>` : ''}</td></tr>
</table></td></tr></table></body></html>`;
}

const signoff = () => para(`Rick Wedding<br>The Building Supply Guy<br><em>The Trusted Voice in Outdoor Living</em><br><a href="${SITE}" style="color:${C.text}">buildingsupplyguy.com</a>`);

const quoteOffer = () => para(`<strong>Got a quote you're not sure about?</strong> Hit reply and send it to me (a photo or PDF is fine). I'll tell you what I'd ask about before you sign. I read every reply.`);

function welcomeEmail(firstName, projectKey, timeline, unsubUrl) {
  const p = PROJECTS[projectKey] || PROJECTS.other;
  const hi = firstName ? `Hi ${escapeHtml(firstName)},` : 'Hi there,';
  const camp = `welcome_${projectKey}`;
  let subject, preheader, body, text;

  if (timeline === 'done') {
    subject = `Your ${p.name} care checklist`;
    preheader = `Four seasons, a few minutes each, and your ${p.name} keeps looking new.`;
    body = para(hi)
      + para(`Thanks for signing up. You've already got your ${p.name}, so here's the part most people never hear about: the few minutes a season that keep it looking good and catch problems while they're cheap to fix. Save this one.`)
      + box(`YOUR ${p.name.toUpperCase()} CARE CHECKLIST`, rows(p.care))
      + (p.careLink ? button(track(p.careLink[1], camp), p.careLink[0]) : '')
      + para(`<strong>Thinking about what's next?</strong> Most backyards get built in phases: lighting, shade, a patio, landscaping. Every guide on my site has a calculator so you can price it before you call anyone. <a href="${track('/guides', camp)}" style="color:${C.text}">See all the guides</a>.`)
      + quoteOffer()
      + para(`From here on, you'll get one short email every week or two: what to buy, what to skip, and what things really cost.`)
      + signoff();
    text = `${firstName ? `Hi ${firstName},` : 'Hi there,'}\n\nThanks for signing up. Here's your ${p.name} care checklist:\n\n${p.care.map(([a, b]) => `${a}: ${b}`).join('\n')}\n\nAll my guides and calculators: ${SITE}/guides\n\nGot a quote you're not sure about? Hit reply and send it to me. I'll tell you what I'd ask about before you sign.\n\nRick Wedding\nThe Building Supply Guy\nThe Trusted Voice in Outdoor Living\n${SITE}`;
  } else {
    const when = { now: `this season`, soon: `in the next 6 to 12 months`, dreaming: `someday` }[timeline] || 'soon';
    const pace = timeline === 'now'
      ? `Since you're building this season, the order matters. Get the rules and the budget settled before you call contractors, so you're comparing apples to apples.`
      : timeline === 'dreaming'
        ? `No pressure and no rush. Dreaming is the cheapest part, and the best time to learn what things really cost.`
        : `You've got time, and that's an advantage: the best contractors book up early, so start talking to them a few months ahead.`;
    subject = p === PROJECTS.other ? 'Your backyard game plan' : `Your ${p.name} game plan`;
    preheader = `Five steps, the questions to ask every contractor, and the calculator for your ${p.name}.`;
    body = para(hi)
      + para(`Thanks for signing up. You told me you're planning a ${escapeHtml(p.name)} ${when}. Here's the game plan I'd give you if you walked up to my counter. ${pace}`)
      + box(p === PROJECTS.other ? 'YOUR BACKYARD GAME PLAN' : `YOUR ${p.name.toUpperCase()} GAME PLAN`, steps(p.plan))
      + button(track(p.tool, camp), p === PROJECTS.other ? 'See the guides and calculators' : `Run the numbers: ${p.toolName}`)
      + (p.extra ? para(`Also worth a look: <a href="${track(p.extra[1], camp)}" style="color:${C.text}">${escapeHtml(p.extra[0])}</a>.`) : '')
      + (p === PROJECTS.other ? '' : para(`The full guide: <a href="${track(p.guide, camp)}" style="color:${C.text}">${escapeHtml(p.title)}</a>`))
      + box('5 QUESTIONS TO ASK EVERY CONTRACTOR BEFORE YOU SIGN', bullets(QUESTIONS))
      + quoteOffer()
      + para(`From here on, you'll get one short email every week or two: what to buy, what to skip, and what things really cost.`)
      + signoff();
    text = `${firstName ? `Hi ${firstName},` : 'Hi there,'}\n\nThanks for signing up. Here's your ${p.name} game plan:\n\n${p.plan.map(([a, b], i) => `${i + 1}. ${a}: ${b}`).join('\n')}\n\nRun the numbers: ${SITE}${p.tool}\n\n5 questions to ask every contractor before you sign:\n${QUESTIONS.map((q) => `- ${q}`).join('\n')}\n\nGot a quote you're not sure about? Hit reply and send it to me. I'll tell you what I'd ask about before you sign.\n\nRick Wedding\nThe Building Supply Guy\nThe Trusted Voice in Outdoor Living\n${SITE}`;
  }
  text += `\n\nYou're getting this because you signed up at buildingsupplyguy.com.\n${ADDRESS}\nUnsubscribe: ${unsubUrl}`;
  const html = layout(preheader, body, "You're getting this because you signed up at buildingsupplyguy.com.", unsubUrl);
  return { subject, text, html };
}

function estimateEmail(data, projectKey, unsubUrl) {
  const p = PROJECTS[projectKey] || PROJECTS.other;
  const camp = `estimate_${projectKey}`;
  const back = track(data.path + (data.toolId ? `#${data.toolId}` : ''), camp);
  const body = para(data.firstName ? `Hi ${escapeHtml(data.firstName)},` : 'Hi there,')
    + para(`Here are the numbers you ran on my site, so you have them when you start talking to contractors.`)
    + box(data.tool.toUpperCase(), (data.results.length ? rows(data.results) : '') + (data.verdict ? `<div style="${F};font-size:15px;line-height:1.5;color:${C.text};margin-top:10px">${escapeHtml(data.verdict)}</div>` : ''))
    + (data.inputs.length ? `<div style="${F};font-size:13px;font-weight:700;letter-spacing:1px;color:${C.gray};margin:0 0 6px">WHAT YOU ENTERED</div>` + rows(data.inputs) + '<div style="height:18px"></div>' : '')
    + button(back, 'Change the numbers')
    + para(`These are ballparks. Your real number comes from written quotes, and the best way to compare them is to ask every contractor the same questions:`)
    + box('5 QUESTIONS TO ASK EVERY CONTRACTOR BEFORE YOU SIGN', bullets(QUESTIONS))
    + (p !== PROJECTS.other ? para(`Step-by-step help: <a href="${track(p.guide, camp)}" style="color:${C.text}">${escapeHtml(p.title)}</a>`) : '')
    + quoteOffer()
    + signoff();
  const note = unsubUrl
    ? "You asked for this estimate at buildingsupplyguy.com and joined Rick's email list."
    : "You asked for this estimate at buildingsupplyguy.com. You're not on the email list.";
  const text = `Your ${data.tool} results:\n\n${data.results.map(([a, b]) => `${a}: ${b}`).join('\n')}${data.verdict ? `\n${data.verdict}` : ''}\n\nWhat you entered:\n${data.inputs.map(([a, b]) => `${a}: ${b}`).join('\n')}\n\nChange the numbers: ${back}\n\n5 questions to ask every contractor before you sign:\n${QUESTIONS.map((q) => `- ${q}`).join('\n')}\n\nGot a quote you're not sure about? Hit reply and send it to me.\n\nRick Wedding\nThe Building Supply Guy\nThe Trusted Voice in Outdoor Living\n${SITE}\n\n${note}\n${ADDRESS}${unsubUrl ? `\nUnsubscribe: ${unsubUrl}` : ''}`;
  return { subject: p === PROJECTS.other ? 'Your numbers from Building Supply Guy' : `Your ${p.name} numbers`, text, html: layout(`Your numbers, plus the 5 questions to ask every contractor.`, body, note, unsubUrl) };
}

async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  return type.includes('application/json') ? request.json() : Object.fromEntries(await request.formData());
}

const PROPS = ['project', 'timeline', 'source'];

// Adds or updates the contact in Resend. Custom properties (project, timeline, source)
// are created in Resend the first time they're needed. Returns { ok, existed }.
async function upsertContact(env, email, firstName, props) {
  const auth = { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' };
  const base = { email, unsubscribed: false };
  if (firstName) base.first_name = firstName;
  if (env.RESEND_SEGMENT_ID) base.segments = [{ id: env.RESEND_SEGMENT_ID }];
  const attempt = (withProps) => resend(env, '/contacts', withProps ? { ...base, properties: props } : base);

  let res = await attempt(true);
  let detail = res.ok ? '' : await res.text();
  if (!res.ok && !/already exists|duplicate/i.test(detail) && /propert/i.test(detail)) {
    // The properties probably don't exist yet: create them, then try again.
    await Promise.all(PROPS.map((key) => resend(env, '/contact-properties', { key, type: 'string', fallback_value: '' }).catch(() => null)));
    res = await attempt(true);
    detail = res.ok ? '' : await res.text();
    if (!res.ok && !/already exists|duplicate/i.test(detail)) {
      console.log('Resend contact error with properties, retrying without', res.status, detail);
      res = await attempt(false);
      detail = res.ok ? '' : await res.text();
    }
  }
  if (res.ok) return { ok: true, existed: false };
  if (/already exists|duplicate/i.test(detail)) {
    // Already on the list: resubscribe them and record what they're working on now.
    const upd = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
      method: 'PATCH', headers: auth, body: JSON.stringify({ unsubscribed: false, properties: props }),
    });
    if (!upd.ok) {
      console.log('Resend contact update error', upd.status, await upd.text());
      await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
        method: 'PATCH', headers: auth, body: JSON.stringify({ unsubscribed: false }),
      });
    }
    return { ok: true, existed: true };
  }
  console.log('Resend contact error', res.status, detail);
  return { ok: false };
}

function sendEmail(env, ctx, email, { subject, text, html }, unsubUrl) {
  const send = {
    from: env.WELCOME_FROM || 'Rick Wedding <rick@buildingsupplyguy.com>',
    to: [email],
    subject,
    text,
    html,
  };
  if (unsubUrl) send.headers = { 'List-Unsubscribe': `<${unsubUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' };
  if (env.WELCOME_REPLY_TO) send.reply_to = env.WELCOME_REPLY_TO;
  ctx.waitUntil(
    resend(env, '/emails', send).then(async (r) => {
      if (!r.ok) console.log('Resend email error', r.status, await r.text());
    }),
  );
}

const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

async function subscribe(request, env, ctx) {
  let data;
  try {
    data = await readBody(request);
  } catch {
    return json({ ok: false, message: 'Something went wrong. Please try again.' }, 400);
  }
  // Hidden "company" field: people never see it, bots fill it in.
  if (data.company) return json({ ok: true });

  const email = String(data.email || '').trim().toLowerCase();
  const firstName = clean(data.first_name, 80);
  const project = PROJECTS[data.project] ? data.project : 'other';
  const timeline = TIMELINES[data.timeline] ? data.timeline : 'dreaming';
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  }
  if (!env.RESEND_API_KEY) {
    return json({ ok: false, message: 'Signups open very soon. Please check back in a day or two.' }, 503);
  }

  const c = await upsertContact(env, email, firstName, { project, timeline, source: 'signup' });
  if (!c.ok) return json({ ok: false, message: 'Something went wrong. Please try again in a minute.' }, 502);

  // Everyone who asks gets the game plan for the project they picked, even if they were already on the list.
  const unsubUrl = await unsubscribeUrl(env, new URL(request.url).origin, email);
  sendEmail(env, ctx, email, welcomeEmail(firstName, project, timeline, unsubUrl), unsubUrl);

  return json({
    ok: true,
    message: timeline === 'done'
      ? "You're in! Your care checklist is on its way. Check your inbox."
      : "You're in! Your game plan is on its way. Check your inbox.",
  });
}

// POST /api/estimate: emails someone the numbers they just ran in one of the calculators.
async function estimate(request, env, ctx) {
  const origin = new URL(request.url).origin;
  const from = request.headers.get('origin');
  if (from && from !== origin) return json({ ok: false, message: 'Not allowed.' }, 403);
  let data;
  try {
    data = await readBody(request);
  } catch {
    return json({ ok: false, message: 'Something went wrong. Please try again.' }, 400);
  }
  if (data.company) return json({ ok: true });
  const email = String(data.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  }
  if (!env.RESEND_API_KEY) return json({ ok: false, message: 'This is not working yet. Please try again tomorrow.' }, 503);

  const pairs = (list, max) => (Array.isArray(list) ? list : []).slice(0, max)
    .map((r) => [clean(r?.[0], 70), clean(r?.[1], 90)]).filter(([a, b]) => a && b);
  const path = /^\/[a-z0-9-]{1,120}$/.test(String(data.path || '')) ? data.path : '/guides';
  const project = PROJECTS[data.project] ? data.project : 'other';
  const est = {
    tool: clean(data.tool, 70) || 'Calculator',
    toolId: /^[a-z0-9-]{1,40}$/.test(String(data.toolId || '')) ? data.toolId : '',
    path,
    inputs: pairs(data.inputs, 16),
    results: pairs(data.results, 8),
    verdict: clean(data.verdict, 400),
    firstName: '',
  };
  if (!est.results.length && !est.verdict) return json({ ok: false, message: 'Run the calculator first.' }, 400);

  let unsubUrl = '';
  if (data.subscribe === true || data.subscribe === 'on' || data.subscribe === 'true') {
    // No timeline here, so a calculator visit doesn't overwrite what they told us at signup.
    const c = await upsertContact(env, email, '', { project, source: 'calculator' });
    if (c.ok) unsubUrl = await unsubscribeUrl(env, origin, email);
  }
  sendEmail(env, ctx, email, estimateEmail(est, project, unsubUrl), unsubUrl);
  return json({ ok: true, message: 'Sent! Check your inbox in a minute.' });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Find a Pro directory (worker/directory.js): its API, listing pages, photos and the sitemap.
    const dir = await handleDirectory(request, env, ctx);
    if (dir) return dir;
    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') return json({ ok: false, message: 'Method not allowed' }, 405);
      return subscribe(request, env, ctx);
    }
    if (url.pathname === '/api/estimate') {
      if (request.method !== 'POST') return json({ ok: false, message: 'Method not allowed' }, 405);
      return estimate(request, env, ctx);
    }
    // The old Insider signup page now lives on the homepage.
    if (url.pathname === '/insider' || url.pathname === '/insider/') {
      return Response.redirect(`${url.origin}/#signup-hero`, 301);
    }
    if (url.pathname === '/unsubscribe') {
      if (request.method !== 'GET' && request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
      return unsubscribe(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
