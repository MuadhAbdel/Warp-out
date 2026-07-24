import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@18';
import { jsonResponse, requirePost } from '../_shared/http.ts';

Deno.serve(async (request) => {
  const methodResponse = requirePost(request);
  if (methodResponse) return methodResponse;

  const { loadId, amountCents } = await request.json();
  if (!loadId || !amountCents || amountCents < 1) {
    return jsonResponse({ error: 'loadId and a positive amountCents are required.' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const appUrl = Deno.env.get('APP_ORIGIN');
  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

  if (!supabaseUrl || !anonKey || !serviceRoleKey || !appUrl || !stripeKey) {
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
  const stripe = new Stripe(stripeKey, { apiVersion: '2025-06-30.basil' });

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: `${appUrl}/?payment=success&load=${loadId}`,
    cancel_url: `${appUrl}/?payment=cancelled&load=${loadId}`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: amountCents,
          product_data: {
            name: 'Lumper fee',
            description: `Warp-Out load ${loadId}`
          }
        }
      }
    ],
    metadata: { loadId }
  });

  const { data: fee, error } = await serviceClient
    .from('lumper_fees')
    .insert({
      load_id: loadId,
      amount_cents: amountCents,
      status: 'payment_link_sent',
      stripe_checkout_session_id: session.id,
      payment_url: session.url
    })
    .select()
    .single();

  if (error) return jsonResponse({ error: error.message }, 500);

  return jsonResponse({ ok: true, fee, paymentUrl: session.url });
});
