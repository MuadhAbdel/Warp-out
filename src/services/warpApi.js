import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js';

export const backendReady = isSupabaseConfigured;

export const fetchLoads = async () => {
  if (!supabase) return { data: null, error: null };

  const { data, error } = await supabase
    .from('loads')
    .select(`
      *,
      assigned_door:doors(door_number, status),
      lumper_fees(amount_cents, status, payment_url),
      messages(sender_label, body, created_at),
      documents(document_type, file_name, storage_path, signed_at)
    `)
    .order('created_at', { ascending: false });

  return { data, error };
};

export const sendDriverCheckInLink = async (loadId, phone) => {
  if (!supabase) return demoResponse('SMS link queued in demo mode.');

  const { data, error } = await supabase.functions.invoke('send-checkin-link', {
    body: { loadId, phone }
  });

  return { data, error };
};

export const sendLoadMessage = async ({ loadId, senderLabel, body }) => {
  if (!supabase) return demoResponse('Message saved in demo mode.');

  const { data, error } = await supabase
    .from('messages')
    .insert({ load_id: loadId, sender_label: senderLabel, body })
    .select()
    .single();

  return { data, error };
};

export const assignDoor = async ({ loadId, doorId }) => {
  if (!supabase) return demoResponse('Door assigned in demo mode.');

  const { data, error } = await supabase
    .from('loads')
    .update({ assigned_door_id: doorId, status: 'checked_in', updated_at: new Date().toISOString() })
    .eq('id', loadId)
    .select()
    .single();

  return { data, error };
};

export const uploadLoadDocument = async ({ loadId, file, documentType }) => {
  if (!supabase) return demoResponse('Document upload simulated in demo mode.');

  const user = await supabase.auth.getUser();
  const userId = user.data.user?.id;
  if (!userId) return { data: null, error: new Error('Sign in before uploading documents.') };

  const storagePath = `${userId}/${loadId}/${Date.now()}-${file.name}`;
  const bucket = documentType === 'signature_packet' ? 'signature-packets' : 'load-documents';
  const upload = await supabase.storage.from(bucket).upload(storagePath, file, { upsert: false });
  if (upload.error) return { data: null, error: upload.error };

  const { data, error } = await supabase
    .from('documents')
    .insert({
      load_id: loadId,
      uploaded_by_profile_id: userId,
      document_type: documentType,
      storage_path: storagePath,
      file_name: file.name
    })
    .select()
    .single();

  return { data, error };
};

export const createLumperPaymentLink = async ({ loadId, amountCents }) => {
  if (!supabase) return demoResponse('Payment link created in demo mode.');

  const { data, error } = await supabase.functions.invoke('create-lumper-payment', {
    body: { loadId, amountCents }
  });

  return { data, error };
};

const demoResponse = (message) => ({
  data: { demo: true, message },
  error: null
});
