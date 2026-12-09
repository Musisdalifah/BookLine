
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;

// Tes koneksi tabel kategori
export async function testSupabaseConnection() {
  if (!supabase) {
    console.error('Supabase belum dikonfigurasi!');
    return;
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*');

  if (error) {
    console.error('Supabase Error:', error.message);
    return;
  }

  console.log('Supabase Connected!', data);
}
