# Warp-Out Backend Setup

This project now has the backend foundation for Supabase/PostgreSQL, Twilio check-in links, Stripe lumper fees, and file storage.

## 1. Create Supabase Project

Create a Supabase project, then copy:

- Project URL into `VITE_SUPABASE_URL`
- Public anon key into `VITE_SUPABASE_ANON_KEY`
- Service role key into Supabase Edge Function secrets only

Run the migration:

```bash
supabase db push
```

Optional demo data:

```bash
supabase db seed
```

## 2. Required Secrets

Set these as Supabase Edge Function secrets:

```bash
supabase secrets set APP_ORIGIN=http://localhost:5173
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
supabase secrets set TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
supabase secrets set TWILIO_AUTH_TOKEN=your-twilio-auth-token
supabase secrets set TWILIO_FROM_PHONE=+15551234567
supabase secrets set STRIPE_SECRET_KEY=sk_test_your-secret-key
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

For production, set `APP_ORIGIN` to the deployed Warp-Out site URL.

## 3. Deploy Edge Functions

```bash
supabase functions deploy send-checkin-link
supabase functions deploy create-lumper-payment
supabase functions deploy stripe-webhook
```

## 4. Stripe Webhook

In Stripe, create a webhook endpoint pointing to:

```text
https://YOUR_PROJECT_REF.supabase.co/functions/v1/stripe-webhook
```

Listen for:

```text
checkout.session.completed
```

## 5. Storage

The migration creates private buckets:

- `load-documents`
- `signature-packets`

The app stores BOL, POD, seal photos, lumper receipts, and signature packets there.

## 6. Security Model

Data access is organization based. A user can read and work with a load only when their organization is connected to the load as broker, carrier, shipper, receiver, or assigned driver.

The Twilio and Stripe functions require a signed-in user token and verify load access before using server-only credentials.
