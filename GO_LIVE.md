# Warp-Out Go-Live Checklist

## Demo Today

1. Open the local preview.
2. Start on `Overview`.
3. Click `Create Load` to show a new load entering the system.
4. Click `Send Driver Link` to show phone-number check-in flow.
5. Go to `Driver App` to show the driver experience from the cab.
6. Go to `Facility OS` and assign a dock door.
7. Go to `Broker Desk` and message the driver.
8. Go to `Paperwork` to show BOL/POD/signature packet handling.
9. Go to `Lumper Fees` and send/mark fee payment.

The current demo works without live keys. It uses demo fallback behavior and browser storage so actions feel real during a presentation.

## Live Backend

1. Create a Supabase project.
2. Add the variables from `.env.example`.
3. Run the SQL migration in `supabase/migrations`.
4. Deploy the Supabase Edge Functions:

```bash
supabase functions deploy send-checkin-link
supabase functions deploy create-lumper-payment
supabase functions deploy stripe-webhook
```

5. Add Supabase Edge Function secrets:

```bash
supabase secrets set APP_ORIGIN=https://your-live-site.com
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
supabase secrets set TWILIO_ACCOUNT_SID=your-twilio-sid
supabase secrets set TWILIO_AUTH_TOKEN=your-twilio-token
supabase secrets set TWILIO_FROM_PHONE=your-twilio-phone
supabase secrets set STRIPE_SECRET_KEY=your-stripe-secret
supabase secrets set STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
```

6. Configure Stripe webhook:

```text
https://YOUR_SUPABASE_PROJECT.supabase.co/functions/v1/stripe-webhook
```

Event:

```text
checkout.session.completed
```

## Website Deployment

Use Vercel, Netlify, or Supabase hosting.

Build command:

```bash
pnpm run build
```

Output folder:

```text
dist
```

Frontend environment variables:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_APP_URL
VITE_STRIPE_PUBLISHABLE_KEY
```

## What Becomes Real After Keys Are Added

- SMS check-in links send through Twilio.
- Loads, messages, doors, documents, and fees save in PostgreSQL.
- BOL/POD/signature files upload to Supabase Storage.
- Lumper fee links are created through Stripe Checkout.
- Stripe webhook marks paid lumper fees automatically.
