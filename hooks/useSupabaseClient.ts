import { createClient } from '@supabase/supabase-js';

// Demo configuration - replace with your actual Supabase credentials
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'demo-key';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const useSupabaseClient = () => {
  return supabase;
};

export default supabase;