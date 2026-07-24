import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@18';

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!stripeKey || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return new Response('Missing server configuration', { status: 500 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: '2025-06-30.basil' });
  const signature = request.headers.get('stripe-signature');
  const body = await request.text();

  if (!signature) return new Response('Missing Stripe signature', { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
  } catch (_error) {
    return new Response('Invalid Stripe signature', { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    await supabase
      .from('lumper_fees')
      .update({
        status: 'paid',
        stripe_payment_intent_id: typeof session.payment_intent === 'string' ? session.payment_intent : null,
        updated_at: new Date().toISOString()
      })
      .eq('stripe_checkout_session_id', session.id);
  }

  return new Response('ok', { status: 200 });
});
