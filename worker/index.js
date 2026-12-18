// Cloudflare Worker: serves the static site from ./dist and handles newsletter signups.
// POST /api/subscribe  { email, first_name?, company? }  -> adds the person to Resend Contacts
// and sends a welcome email.
//
// Settings (Cloudflare -> Workers & Pages -> buildingsupplyguy-site -> Settings -> Variables and Secrets):
//   RESEND_API_KEY     (Secret, required)  Resend API key with Full access
//   RESEND_SEGMENT_ID  (optional)          Resend segment to add new subscribers to
//   WELCOME_FROM       (optional)          default: Rick Wedding <rick@buildingsupplyguy.com>
//   WELCOME_REPLY_TO   (optional)          where replies to the welcome email go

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

function welcomeEmail(firstName, unsubUrl) {
  const hi = firstName ? `Hi ${firstName},` : 'Hi there,';
  const text = `${hi}

Thanks for signing up for the Building Supply Guy newsletter, a weekly email for homeowners around Greater Cincinnati and Northern Kentucky.

A quick hello: I'm Rick Wedding. I've spent more than 30 years in building supply, from whole-house material packages to decks and outdoor living. I see the same costly mistakes over and over, and most of them happen before the first nail goes in.

Each week I'll send you one short email: what to buy, what to skip, what things really cost, and how to pick a contractor you can trust.

One favor: hit reply and tell me the next project on your list. I read every reply, and your questions shape what I write about.

Rick
The Building Supply Guy
Serving Greater Cincinnati & Northern Kentucky
https://buildingsupplyguy.com

You're getting this because you signed up at buildingsupplyguy.com.
Building Supply Guy · 2621 Autumn Harvest Dr, Loveland, OH 45140
Don't want these emails? Unsubscribe: ${unsubUrl}`;
  const html = text
    .split('\n\n')
    .map((p) => `<p style="margin:0 0 16px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#1f2124">${p
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')
      .replace(/Unsubscribe: (\S+)/, (_, u) => `<a href="${u}" style="color:#1f2124">Unsubscribe</a>`)}</p>`)
    .join('');
  return { text, html };
}

async function subscribe(request, env, ctx) {
  let data;
  try {
    const type = request.headers.get('content-type') || '';
    data = type.includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, message: 'Something went wrong. Please try again.' }, 400);
  }

  // Hidden "company" field: people never see it, bots fill it in.
  if (data.company) return json({ ok: true });

  const email = String(data.email || '').trim().toLowerCase();
  const firstName = String(data.first_name || '').trim().slice(0, 80);
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  }
  if (!env.RESEND_API_KEY) {
    return json({ ok: false, message: 'Signups open very soon. Please check back in a day or two.' }, 503);
  }

  const contact = { email, unsubscribed: false };
  if (firstName) contact.first_name = firstName;
  if (env.RESEND_SEGMENT_ID) contact.segments = [{ id: env.RESEND_SEGMENT_ID }];

  const res = await resend(env, '/contacts', contact);
  let alreadyOnList = false;
  if (!res.ok) {
    const detail = await res.text();
    if (/already exists|duplicate/i.test(detail)) {
      alreadyOnList = true;
      // They signed up again, so put them back on the list if they had unsubscribed.
      await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ unsubscribed: false }),
      });
    } else {
      console.log('Resend contact error', res.status, detail);
      return json({ ok: false, message: 'Something went wrong. Please try again in a minute.' }, 502);
    }
  }

  if (!alreadyOnList) {
    const unsubUrl = await unsubscribeUrl(env, new URL(request.url).origin, email);
    const { text, html } = welcomeEmail(firstName, unsubUrl);
    const send = {
      from: env.WELCOME_FROM || 'Rick Wedding <rick@buildingsupplyguy.com>',
      to: [email],
      subject: 'Welcome to the Building Supply Guy newsletter',
      text,
      html,
      headers: {
        'List-Unsubscribe': `<${unsubUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    };
    if (env.WELCOME_REPLY_TO) send.reply_to = env.WELCOME_REPLY_TO;
    ctx.waitUntil(
      resend(env, '/emails', send).then(async (r) => {
        if (!r.ok) console.log('Resend welcome email error', r.status, await r.text());
      }),
    );
  }

  return json({
    ok: true,
    message: alreadyOnList
      ? "You're already on the list. Thanks!"
      : "You're in! Check your inbox for a welcome email from Rick.",
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') return json({ ok: false, message: 'Method not allowed' }, 405);
      return subscribe(request, env, ctx);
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
