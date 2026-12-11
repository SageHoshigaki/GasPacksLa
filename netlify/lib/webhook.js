import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyWebhook(event, secret) {
  if (!secret?.startsWith('whsec_')) throw new Error('Webhook secret missing');
  const headers = event.headers || {};
  const id = headers['svix-id'];
  const timestamp = headers['svix-timestamp'];
  if (!id || !/^\d+$/.test(timestamp || '') || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) throw new Error('Invalid timestamp');
  const body = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  const expected = createHmac('sha256', Buffer.from(secret.slice(6), 'base64')).update(`${id}.${timestamp}.${body}`).digest();
  const valid = (headers['svix-signature'] || '').split(' ').some(signature => {
    const [version, value] = signature.split(',');
    const actual = Buffer.from(value || '', 'base64');
    return version === 'v1' && actual.length === expected.length && timingSafeEqual(actual, expected);
  });
  if (!valid) throw new Error('Invalid signature');
  return JSON.parse(body);
}
