import { verifySession } from '../lib/auth.js';

const reply = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

// Enforced by Netlify across function instances, rather than an in-memory counter.
export const config = { rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };

export async function handler(event) {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed.' });
  const env = process.env;
  let origin;
  try { origin = new URL(env.SITE_URL).origin; } catch { return reply(503, { error: 'Retailer inquiries are temporarily unavailable.' }); }
  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  if (headers.origin !== origin) return reply(403, { error: 'Request origin is not allowed.' });
  if (!/^application\/json(?:;|$)/i.test(headers['content-type'] || '')) return reply(415, { error: 'Expected JSON.' });
  if (event.isBase64Encoded || Buffer.byteLength(event.body || '') > 10000) return reply(413, { error: 'Request is too large.' });
  let body;
  try { body = JSON.parse(event.body); } catch { return reply(400, { error: 'Invalid request.' }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(400, { error: 'Invalid request.' });
  if (body.website_confirm) return reply(200, { success: true }); // Honeypot; never forward to CRM.
  const limits = { firstname: 100, lastname: 100, email: 254, company: 200, city: 100, state: 100, message: 2000 };
  const fields = [];
  for (const [name, limit] of Object.entries(limits)) {
    if (typeof body[name] !== 'string' || !body[name].trim() || body[name].trim().length > limit) {
      return reply(400, { error: 'Please complete all fields within their length limits.' });
    }
    fields.push({ objectTypeId: '0-1', name, value: body[name].trim() });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) || body.consent !== true) {
    return reply(400, { error: 'A valid email and consent are required.' });
  }
  try { verifySession(event); } catch { return reply(401, { error: 'Please sign in to send a retailer inquiry.' }); }
  if (!env.HUBSPOT_PRIVATE_APP_TOKEN || !/^\d+$/.test(env.HUBSPOT_PORTAL_ID || '') || !/^[a-f0-9-]{36}$/i.test(env.HUBSPOT_RETAILER_FORM_ID || '')) {
    return reply(503, { error: 'Retailer inquiries are temporarily unavailable. Please try again later.' });
  }
  try {
    const response = await fetch(`https://api.hsforms.com/submissions/v3/integration/secure/submit/${env.HUBSPOT_PORTAL_ID}/${env.HUBSPOT_RETAILER_FORM_ID}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.HUBSPOT_PRIVATE_APP_TOKEN}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        fields,
        context: { pageName: 'Pack Haus retailer inquiry', pageUri: `${origin}/retailers/account` },
        legalConsentOptions: { consent: { consentToProcess: true, text: 'I agree that Pack Haus may store and process these details to respond to my retailer inquiry.' } },
      }),
    });
    if (!response.ok) return reply(response.status === 429 ? 429 : 502, { error: 'We could not submit your inquiry. Please try again later.' });
    return reply(200, { success: true });
  } catch {
    return reply(502, { error: 'We could not reach our inquiry service. Please try again later.' });
  }
}
