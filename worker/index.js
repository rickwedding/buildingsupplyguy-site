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

function welcomeEmail(firstName) {
  const hi = firstName ? `Hi ${firstName},` : 'Hi there,';
  const text = `${hi}

Thanks for signing up for the Building Supply Guy newsletter.

A quick hello: I'm Rick Wedding. I've spent more than 30 years in building supply, from whole-house material packages to decks and outdoor living. I see the same costly mistakes over and over, and most of them happen before the first nail goes in.

Each week I'll send you one short email: what to buy, what to skip, what things really cost, and how to pick a contractor you can trust.

One favor: hit reply and tell me the next project on your list. I read every reply, and your questions shape what I write about.

Rick
The Building Supply Guy
https://buildingsupplyguy.com

You're getting this because you signed up at buildingsupplyguy.com.`;
  const html = text
    .split('\n\n')
    .map((p) => `<p style="margin:0 0 16px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#1f2124">${p
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`)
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

  const contact = { email, unsubscribed: false, properties: { source: 'website' } };
  if (firstName) contact.first_name = firstName;
  if (env.RESEND_SEGMENT_ID) contact.segments = [{ id: env.RESEND_SEGMENT_ID }];

  const res = await resend(env, '/contacts', contact);
  let alreadyOnList = false;
  if (!res.ok) {
    const detail = await res.text();
    if (/already exists|duplicate/i.test(detail)) {
      alreadyOnList = true;
    } else {
      console.log('Resend contact error', res.status, detail);
      return json({ ok: false, message: 'Something went wrong. Please try again in a minute.' }, 502);
    }
  }

  if (!alreadyOnList) {
    const { text, html } = welcomeEmail(firstName);
    const send = {
      from: env.WELCOME_FROM || 'Rick Wedding <rick@buildingsupplyguy.com>',
      to: [email],
      subject: 'Welcome to the Building Supply Guy newsletter',
      text,
      html,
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
    return env.ASSETS.fetch(request);
  },
};
