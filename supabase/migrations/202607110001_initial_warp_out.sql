create extension if not exists "pgcrypto";

create type public.user_role as enum ('driver', 'broker', 'shipper', 'receiver', 'facility_admin');
create type public.load_status as enum ('pending', 'en_route', 'arrived', 'checked_in', 'loading', 'unloading', 'unloaded', 'released', 'cancelled');
create type public.door_status as enum ('available', 'reserved', 'occupied', 'offline');
create type public.document_type as enum ('bol', 'pod', 'seal_photo', 'lumper_receipt', 'signature_packet', 'osd', 'other');
create type public.fee_status as enum ('draft', 'requested', 'broker_approval_needed', 'payment_link_sent', 'paid', 'cancelled');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('brokerage', 'carrier', 'shipper', 'receiver', 'facility')),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  role public.user_role not null,
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  address text not null,
  timezone text not null default 'America/New_York',
  latitude numeric(9,6),
  longitude numeric(9,6),
  geofence_radius_miles numeric(6,2) not null default 0.50,
  check_in_rules jsonb not null default '[]'::jsonb,
  amenities jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.doors (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id) on delete cascade,
  door_number text not null,
  status public.door_status not null default 'available',
  load_type text,
  notes text,
  unique (facility_id, door_number)
);

create table public.loads (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  broker_org_id uuid references public.organizations(id) on delete set null,
  carrier_org_id uuid references public.organizations(id) on delete set null,
  shipper_org_id uuid references public.organizations(id) on delete set null,
  receiver_org_id uuid references public.organizations(id) on delete set null,
  origin_facility_id uuid references public.facilities(id) on delete set null,
  destination_facility_id uuid references public.facilities(id) on delete set null,
  assigned_door_id uuid references public.doors(id) on delete set null,
  driver_user_id uuid references public.profiles(id) on delete set null,
  driver_name text not null,
  driver_phone text not null,
  truck_number text,
  trailer_number text,
  appointment_at timestamptz,
  eta_at timestamptz,
  status public.load_status not null default 'pending',
  current_latitude numeric(9,6),
  current_longitude numeric(9,6),
  miles_out numeric(7,2),
  paperwork_status text not null default 'Not started',
  check_in_token text not null default encode(extensions.gen_random_bytes(24), 'hex'),
  check_in_token_expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.load_events (
  id uuid primary key default gen_random_uuid(),
  load_id uuid not null references public.loads(id) on delete cascade,
  actor_profile_id uuid references public.profiles(id) on delete set null,
  label text not null,
  details text,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  load_id uuid not null references public.loads(id) on delete cascade,
  sender_profile_id uuid references public.profiles(id) on delete set null,
  sender_label text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  load_id uuid not null references public.loads(id) on delete cascade,
  uploaded_by_profile_id uuid references public.profiles(id) on delete set null,
  document_type public.document_type not null,
  storage_path text not null,
  file_name text not null,
  signed_at timestamptz,
  signature_name text,
  created_at timestamptz not null default now()
);

create table public.lumper_fees (
  id uuid primary key default gen_random_uuid(),
  load_id uuid not null references public.loads(id) on delete cascade,
  requested_by_profile_id uuid references public.profiles(id) on delete set null,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'usd',
  status public.fee_status not null default 'requested',
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  payment_url text,
  receipt_document_id uuid references public.documents(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.driver_check_in_links (
  id uuid primary key default gen_random_uuid(),
  load_id uuid not null references public.loads(id) on delete cascade,
  phone text not null,
  token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  sent_at timestamptz,
  expires_at timestamptz not null default (now() + interval '7 days'),
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index loads_phone_idx on public.loads(driver_phone);
create index loads_orgs_idx on public.loads(broker_org_id, carrier_org_id, shipper_org_id, receiver_org_id);
create index messages_load_idx on public.messages(load_id, created_at);
create index documents_load_idx on public.documents(load_id, created_at);
create index fees_load_idx on public.lumper_fees(load_id, created_at);

create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id from public.profiles where id = auth.uid()
$$;

create or replace function public.user_can_access_load(target_load_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.loads l
    where l.id = target_load_id
      and (
        l.broker_org_id = public.current_org_id()
        or l.carrier_org_id = public.current_org_id()
        or l.shipper_org_id = public.current_org_id()
        or l.receiver_org_id = public.current_org_id()
        or l.driver_user_id = auth.uid()
      )
  )
$$;

create or replace function public.user_can_access_facility(target_facility_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.facilities f
    where f.id = target_facility_id
      and f.organization_id = public.current_org_id()
  )
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.facilities enable row level security;
alter table public.doors enable row level security;
alter table public.loads enable row level security;
alter table public.load_events enable row level security;
alter table public.messages enable row level security;
alter table public.documents enable row level security;
alter table public.lumper_fees enable row level security;
alter table public.driver_check_in_links enable row level security;

create policy "read own organization" on public.organizations
for select to authenticated
using (id = public.current_org_id());

create policy "read own profile" on public.profiles
for select to authenticated
using (id = auth.uid() or organization_id = public.current_org_id());

create policy "update own profile" on public.profiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "read own facilities" on public.facilities
for select to authenticated
using (organization_id = public.current_org_id());

create policy "manage own facilities" on public.facilities
for all to authenticated
using (organization_id = public.current_org_id())
with check (organization_id = public.current_org_id());

create policy "read own facility doors" on public.doors
for select to authenticated
using (public.user_can_access_facility(facility_id));

create policy "manage own facility doors" on public.doors
for all to authenticated
using (public.user_can_access_facility(facility_id))
with check (public.user_can_access_facility(facility_id));

create policy "read accessible loads" on public.loads
for select to authenticated
using (public.user_can_access_load(id));

create policy "insert organization loads" on public.loads
for insert to authenticated
with check (
  broker_org_id = public.current_org_id()
  or carrier_org_id = public.current_org_id()
  or shipper_org_id = public.current_org_id()
  or receiver_org_id = public.current_org_id()
);

create policy "update accessible loads" on public.loads
for update to authenticated
using (public.user_can_access_load(id))
with check (public.user_can_access_load(id));

create policy "read accessible load events" on public.load_events
for select to authenticated
using (public.user_can_access_load(load_id));

create policy "create accessible load events" on public.load_events
for insert to authenticated
with check (public.user_can_access_load(load_id));

create policy "read accessible messages" on public.messages
for select to authenticated
using (public.user_can_access_load(load_id));

create policy "create accessible messages" on public.messages
for insert to authenticated
with check (public.user_can_access_load(load_id));

create policy "read accessible documents" on public.documents
for select to authenticated
using (public.user_can_access_load(load_id));

create policy "create accessible documents" on public.documents
for insert to authenticated
with check (public.user_can_access_load(load_id));

create policy "read accessible fees" on public.lumper_fees
for select to authenticated
using (public.user_can_access_load(load_id));

create policy "manage accessible fees" on public.lumper_fees
for all to authenticated
using (public.user_can_access_load(load_id))
with check (public.user_can_access_load(load_id));

create policy "read accessible check in links" on public.driver_check_in_links
for select to authenticated
using (public.user_can_access_load(load_id));

create policy "manage accessible check in links" on public.driver_check_in_links
for all to authenticated
using (public.user_can_access_load(load_id))
with check (public.user_can_access_load(load_id));

insert into storage.buckets (id, name, public)
values
  ('load-documents', 'load-documents', false),
  ('signature-packets', 'signature-packets', false)
on conflict (id) do nothing;

create policy "read own load document objects"
on storage.objects for select to authenticated
using (
  bucket_id in ('load-documents', 'signature-packets')
  and exists (
    select 1
    from public.documents d
    where d.storage_path = name
      and public.user_can_access_load(d.load_id)
  )
);

create policy "upload document objects"
on storage.objects for insert to authenticated
with check (
  bucket_id in ('load-documents', 'signature-packets')
  and split_part(name, '/', 1) = auth.uid()::text
);
