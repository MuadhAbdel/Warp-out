import { createClient } from 'npm:@supabase/supabase-js@2';
import twilio from 'npm:twilio@5';
import { jsonResponse, requirePost } from '../_shared/http.ts';

Deno.serve(async (request) => {
  const methodResponse = requirePost(request);
  if (methodResponse) return methodResponse;

  const { loadId, phone } = await request.json();
  if (!loadId || !phone) {
    return jsonResponse({ error: 'loadId and phone are required.' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const appUrl = Deno.env.get('APP_ORIGIN');
  const twilioSid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const twilioToken = Deno.env.get('TWILIO_AUTH_TOKEN');
  const twilioFrom = Deno.env.get('TWILIO_FROM_PHONE');

  if (!supabaseUrl || !anonKey || !serviceRoleKey || !appUrl || !twilioSid || !twilioToken || !twilioFrom) {
    return jsonResponse({ error: 'Missing server configuration.' }, 500);
  }

  const authHeader = request.headers.get('Authorization');
  if (!authHeader) return jsonResponse({ error: 'Authorization required.' }, 401);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } }
  });

  const { data: accessAllowed, error: accessError } = await userClient.rpc('user_can_access_load', {
    target_load_id: loadId
  });

  if (accessError || !accessAllowed) {
    return jsonResponse({ error: 'You do not have access to this load.' }, 403);
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey);
  const token = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');

  const { data: link, error } = await serviceClient
    .from('driver_check_in_links')
    .insert({
      load_id: loadId,
      phone,
      token,
      sent_at: new Date().toISOString()
    })
    .select('token')
    .single();

  if (error) return jsonResponse({ error: error.message }, 500);

  const checkInUrl = `${appUrl}/?checkin=${link.token}`;
  const client = twilio(twilioSid, twilioToken);

  await client.messages.create({
    to: phone,
    from: twilioFrom,
    body: `Warp-Out check-in link: ${checkInUrl}`
  });

  return jsonResponse({ ok: true, checkInUrl });
});
