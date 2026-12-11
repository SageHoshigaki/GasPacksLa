import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { handler } from '../netlify/functions/retailer-inquiry.js';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
afterEach(() => { globalThis.fetch = originalFetch; process.env = { ...originalEnv }; });
const data = { firstname: 'Sam', lastname: 'Lee', email: 'sam@example.com', company: 'Test Retail', city: 'Boston', state: 'MA', message: 'A partnership inquiry', consent: true };
function setup(overrides = {}) {
  Object.assign(process.env, { SITE_URL: 'https://pack.example', HUBSPOT_PRIVATE_APP_TOKEN: 'test-secret', HUBSPOT_PORTAL_ID: '123', HUBSPOT_RETAILER_FORM_ID: '12345678-1234-1234-1234-123456789abc' });
  Object.assign(process.env, { CLERK_JWT_PUBLIC_KEY: publicKey.export({ type: 'spki', format: 'pem' }), CLERK_ISSUER: 'https://clerk.example' });
  const signed = jwt.sign({ sub: 'user_test', azp: 'https://pack.example' }, privateKey, { algorithm: 'RS256', issuer: process.env.CLERK_ISSUER, expiresIn: '1h' });
  return { httpMethod: 'POST', headers: { origin: 'https://pack.example', 'content-type': 'application/json', authorization: `Bearer ${signed}` }, body: JSON.stringify(data), ...overrides };
}
test('valid inquiry forwards only approved fields and server credentials', async () => {
  const event = setup({ body: JSON.stringify({ ...data, arbitrary: 'not forwarded' }) });
  let calls = 0;
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.match(url, /^https:\/\/api.hsforms.com\/submissions\/v3\/integration\/secure\/submit\//);
    assert.equal(options.headers.Authorization, 'Bearer test-secret');
    const sent = JSON.parse(options.body);
    assert.equal(sent.fields.length, 7);
    assert.equal(sent.legalConsentOptions.consent.consentToProcess, true);
    assert.ok(!options.body.includes('arbitrary'));
    return { ok: true };
  };
  const result = await handler(event);
  assert.equal(result.statusCode, 200);
  assert.equal(calls, 1);
  assert.ok(!result.body.includes('test-secret'));
});
for (const [name, change, expected] of [
  ['method', { httpMethod: 'GET' }, 405],
  ['origin', { headers: { origin: 'https://other.example', 'content-type': 'application/json' } }, 403],
  ['content type', { headers: { origin: 'https://pack.example', 'content-type': 'text/plain' } }, 415],
  ['malformed JSON', { body: '{' }, 400],
  ['null JSON', { body: 'null' }, 400],
  ['array JSON', { body: '[]' }, 400],
  ['oversize', { body: 'x'.repeat(10001) }, 413],
  ['missing consent', { body: JSON.stringify({ ...data, consent: false }) }, 400],
  ['invalid email', { body: JSON.stringify({ ...data, email: 'invalid' }) }, 400],
  ['empty business', { body: JSON.stringify({ ...data, company: ' ' }) }, 400],
  ['honeypot', { body: JSON.stringify({ ...data, website_confirm: 'spam' }) }, 200],
]) test(`rejects or discards ${name} without contacting HubSpot`, async () => {
  const event = setup(change);
  globalThis.fetch = () => { assert.fail('Unexpected network request'); };
  assert.equal((await handler(event)).statusCode, expected);
});
test('missing configuration fails closed', async () => {
  const event = setup();
  delete process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  assert.equal((await handler(event)).statusCode, 503);
});
for (const upstream of [400, 401, 429, 500]) test(`upstream ${upstream} does not leak details`, async () => {
  const event = setup();
  globalThis.fetch = async () => ({ ok: false, status: upstream, json: () => ({ secret: 'sensitive' }) });
  const result = await handler(event);
  assert.equal(result.statusCode, upstream === 429 ? 429 : 502);
  assert.ok(!result.body.includes('sensitive'));
});
test('network timeout produces a retryable error', async () => {
  const event = setup();
  globalThis.fetch = async () => { throw new Error('secret upstream info'); };
  const result = await handler(event);
  assert.equal(result.statusCode, 502);
  assert.ok(!result.body.includes('secret'));
});

test('unsigned retailer inquiry cannot reach HubSpot', async () => {
  const event = setup();
  delete event.headers.authorization;
  globalThis.fetch = () => { assert.fail('Unexpected CRM request'); };
  assert.equal((await handler(event)).statusCode, 401);
});
