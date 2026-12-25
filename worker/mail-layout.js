// Shared email pieces: used by worker/index.js (newsletter) and worker/crm.js (contractor emails).
export const SITE = 'https://buildingsupplyguy.com';
export const ADDRESS = 'Building Supply Guy · 2621 Autumn Harvest Dr, Loveland, OH 45140';
export const C = { dark: '#383E42', red: '#FA121A', gray: '#5D666C', light: '#F4F5F6', line: '#DDE1E4', text: '#1f2124' };
export const F = 'font-family:Arial,Helvetica,sans-serif';

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function para(html) {
  return `<p style="margin:0 0 16px;${F};font-size:16px;line-height:1.6;color:${C.text}">${html}</p>`;
}

export function layout(preheader, body, footerNote, unsubUrl) {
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
