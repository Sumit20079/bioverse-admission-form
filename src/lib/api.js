import { createClient } from '@supabase/supabase-js';
import { extOf } from './compress';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

export const supabase = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;

// School names other applicants already used, for the suggestion list. Failing here is fine: the field still works by typing.
export async function loadSchools() {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.rpc('school_suggestions');
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// Upload the marksheet first (private folder), then send the application. Returns the admission ID.
export async function submitApplication(buildPayload, file) {
  if (!supabase) throw new Error('This form is not connected yet. Please contact Bio-Verse.');

  let path = '';
  if (file) {
    path = `incoming/${crypto.randomUUID()}.${extOf(file)}`;
    const { error } = await supabase.storage.from('marksheets').upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error('We could not upload the file. Please check your internet and try again.');
  }

  const { data, error } = await supabase.rpc('submit_application', { p: buildPayload(path) });
  if (error) {
    const msg = String(error.message || '');
    if (msg.includes('too fast')) throw new Error('That was very quick. Please check your answers and press Submit again.');
    throw new Error('We could not send your application. Please check your internet and try again.');
  }
  return data;
}
