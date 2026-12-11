import { createClient } from '@supabase/supabase-js';
import { verifyWebhook } from '../lib/webhook.js';

export async function handler(event) {
  const reply = (statusCode, body) => ({ statusCode, body: JSON.stringify(body) });
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' });
  if (!process.env.CLERK_WEBHOOK_SIGNING_SECRET || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return reply(503, { error: 'Webhook is not configured' });
  let payload;
  try { payload = verifyWebhook(event, process.env.CLERK_WEBHOOK_SIGNING_SECRET); } catch { return reply(400, { error: 'Invalid webhook' }); }
  if (!['user.created', 'user.updated'].includes(payload.type)) return reply(200, { ignored: true });
  const user = payload.data;
  const email = user?.email_addresses?.find(address => address.id === user.primary_email_address_id)?.email_address;
  if (!user?.id || !email) return reply(400, { error: 'Missing user details' });
  try {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    // A replayed creation event must not reset an approved user's status.
    if (payload.type === 'user.created') {
      const { error } = await supabase.from('users').upsert({ id: user.id, email, full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(), status: 'pending' }, { onConflict: 'id', ignoreDuplicates: true });
      if (error) throw error;
    } else {
      const { error } = await supabase.from('users').update({ email, full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() }).eq('id', user.id);
      if (error) throw error;
    }
    return reply(200, { success: true });
  } catch { return reply(500, { error: 'Unable to sync user' }); }
}
