import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createHmac } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { verifySession } from '../netlify/lib/auth.js';
import { verifyWebhook } from '../netlify/lib/webhook.js';
import { handler as identity } from '../netlify/functions/saveIdentity.js';
import { handler as dispensaries } from '../netlify/functions/add-dispensaries.js';
import { handler as webhook } from '../netlify/functions/clerk-webhook.js';
const originalEnv = { ...process.env };
afterEach(() => { process.env = { ...originalEnv }; });
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
function token(overrides = {}, options = {}) {
  process.env.CLERK_JWT_PUBLIC_KEY = publicKey.export({ type: 'spki', format: 'pem' });
  process.env.CLERK_ISSUER = 'https://clerk.example';
  process.env.SITE_URL = 'https://pack.example';
  return jwt.sign({ sub: 'user_test', azp: 'https://pack.example', ...overrides }, privateKey, { algorithm: 'RS256', issuer: 'https://clerk.example', expiresIn: '1h', ...options });
}
test('verified identity derives from signed claims', () => {
  assert.equal(verifySession({ headers: { authorization: `Bearer ${token()}` } }).sub, 'user_test');
});
for (const [name, claims, options] of [['wrong origin', { azp: 'https://evil.example' }, {}], ['expired', {}, { expiresIn: -1 }], ['wrong issuer', {}, { issuer: 'https://evil.example' }]]) {
  test(`rejects ${name}`, () => assert.throws(() => verifySession({ headers: { authorization: `Bearer ${token(claims, options)}` } })));
}
test('unsigned identity and anonymous admin writes cannot reach database', async () => {
  token();
  const forged = jwt.sign({ sub: 'user_admin' }, '', { algorithm: 'none' });
  assert.equal((await identity({ httpMethod: 'POST', headers: { authorization: `Bearer ${forged}` } })).statusCode, 401);
  assert.equal((await dispensaries({ httpMethod: 'POST', headers: {} })).statusCode, 401);
});
test('signed non-admin cannot import dispensaries', async () => {
  const signed = token();
  process.env.ADMIN_CLERK_USER_IDS = 'user_admin';
  assert.equal((await dispensaries({ httpMethod: 'POST', headers: { authorization: `Bearer ${signed}` } })).statusCode, 403);
});
const secret = `whsec_${Buffer.from('test-only-webhook-secret').toString('base64')}`;
function signedEvent(age = 0) {
  const body = JSON.stringify({ type: 'user.created', data: { id: 'user_test' } });
  const timestamp = String(Math.floor(Date.now() / 1000) - age);
  const signature = createHmac('sha256', Buffer.from(secret.slice(6), 'base64')).update(`msg_test.${timestamp}.${body}`).digest('base64');
  return { httpMethod: 'POST', body, headers: { 'svix-id': 'msg_test', 'svix-timestamp': timestamp, 'svix-signature': `v1,${signature}` } };
}
test('accepts correctly signed webhook and rejects tampering and stale events', () => {
  assert.equal(verifyWebhook(signedEvent(), secret).type, 'user.created');
  assert.throws(() => verifyWebhook({ ...signedEvent(), body: '{}' }, secret));
  assert.throws(() => verifyWebhook(signedEvent(400), secret));
});
test('unconfigured webhook fails safely before database initialization', async () => {
  delete process.env.CLERK_WEBHOOK_SIGNING_SECRET;
  assert.equal((await webhook(signedEvent())).statusCode, 503);
});
