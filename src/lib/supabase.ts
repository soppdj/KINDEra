import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.demo';

export const isDemoMode = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('xxxxxxxx');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const TABLE_PREFIX = import.meta.env.VITE_TABLE_PREFIX || 'kindera_';
export function getTableName(name: string) {
  return `${TABLE_PREFIX}${name}`;
}

export default supabase;
