insert into public.organizations (id, name, kind) values
  ('00000000-0000-4000-8000-000000000001', 'Clear Freight Solutions', 'brokerage'),
  ('00000000-0000-4000-8000-000000000002', 'Warp Logistics', 'carrier'),
  ('00000000-0000-4000-8000-000000000003', 'Riverside Foods', 'shipper'),
  ('00000000-0000-4000-8000-000000000004', 'Central Hub A', 'receiver')
on conflict do nothing;

insert into public.facilities (id, organization_id, name, address, latitude, longitude, check_in_rules, amenities) values
  (
    '00000000-0000-4000-8000-000000000101',
    '00000000-0000-4000-8000-000000000004',
    'Central Hub A',
    '1200 Industrial Pkwy, Sector 7',
    39.828300,
    -98.579500,
    '["Verify phone number", "Upload BOL", "Confirm trailer and seal", "Stay in cab until door assignment", "Capture receiver signature"]'::jsonb,
    '{"overnightParking": true, "driverLounge": true, "restrooms": true, "showers": false}'::jsonb
  )
on conflict do nothing;

insert into public.doors (id, facility_id, door_number, status, load_type) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101', '18-A', 'available', 'dry'),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000101', '22-C', 'available', 'reefer'),
  ('00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000101', '24-B', 'occupied', 'dry'),
  ('00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000101', '31-D', 'available', 'dry')
on conflict do nothing;

insert into public.loads (
  id,
  public_id,
  broker_org_id,
  carrier_org_id,
  shipper_org_id,
  receiver_org_id,
  destination_facility_id,
  assigned_door_id,
  driver_name,
  driver_phone,
  truck_number,
  trailer_number,
  appointment_at,
  status,
  miles_out,
  paperwork_status
) values (
  '00000000-0000-4000-8000-000000001094',
  'WO-12094',
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000003',
  '00000000-0000-4000-8000-000000000004',
  '00000000-0000-4000-8000-000000000101',
  '00000000-0000-4000-8000-000000000203',
  'Alex Mercer',
  '+15552108820',
  'WO-882',
  'TRL-4482',
  now() + interval '2 hours',
  'checked_in',
  0.10,
  'Receiver signature needed'
) on conflict do nothing;

insert into public.messages (load_id, sender_label, body) values
  ('00000000-0000-4000-8000-000000001094', 'broker', 'You are cleared for phone check-in.'),
  ('00000000-0000-4000-8000-000000001094', 'driver', 'Checked in. Backing into 24-B now.')
on conflict do nothing;

insert into public.lumper_fees (load_id, amount_cents, status) values
  ('00000000-0000-4000-8000-000000001094', 18500, 'broker_approval_needed')
on conflict do nothing;
