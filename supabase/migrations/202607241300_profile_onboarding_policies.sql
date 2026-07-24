-- The initial migration never granted insert rights on organizations/profiles,
-- so a signed-in user had no way to create the org+profile row that every
-- other RLS policy depends on. This closes that gap for self-serve onboarding.

create policy "create organization while onboarding" on public.organizations
for insert to authenticated
with check (true);

create policy "create own profile" on public.profiles
for insert to authenticated
with check (id = auth.uid());
